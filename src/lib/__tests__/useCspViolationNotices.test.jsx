import { CustomDataProvider, useAlerts } from '@dhis2/app-runtime'
// The runtime's alerts provider, without the config and offline providers
// that the full runtime Provider needs
import { AlertsProvider } from '@dhis2/app-service-alerts'
import { act, render, screen } from '@testing-library/react'
import PropTypes from 'prop-types'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { useCspViolationNotices } from '../useCspViolationNotices.js'

const notice = (fields = {}, origin = window.location.origin) =>
    new MessageEvent('message', {
        origin,
        data: {
            type: 'dhis2.csp.violation',
            version: 1,
            app: 'facility-map',
            entrypoint: 'app',
            directive: 'img-src',
            blocked: 'https://tile.openstreetmap.org',
            ...fields,
        },
    })

const post = async (event) => {
    await act(async () => {
        window.dispatchEvent(event)
    })
}

const AlertList = () => {
    const alerts = useAlerts()
    return (
        <ul>
            {alerts.map((alert) => (
                <li key={alert.id} data-test="alert">
                    {alert.message}
                    {alert.options.actions?.map((action) => (
                        <button key={action.label}>{action.label}</button>
                    ))}
                </li>
            ))}
        </ul>
    )
}

const Shell = ({ modules }) => {
    useCspViolationNotices({ modules })
    return <AlertList />
}
Shell.propTypes = { modules: PropTypes.array }

const renderShell = (authorities) =>
    render(
        <AlertsProvider>
            <CustomDataProvider data={{ me: { authorities } }}>
                <MemoryRouter initialEntries={['/facility-map']}>
                    <Shell
                        modules={[
                            {
                                name: 'facility-map',
                                displayName: 'Facility map',
                            },
                        ]}
                    />
                </MemoryRouter>
            </CustomDataProvider>
        </AlertsProvider>
    )

// Let the `me` query resolve
const settle = () =>
    act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0))
    })

describe('useCspViolationNotices', () => {
    it('shows one alert that lists each blocked source once', async () => {
        renderShell(['M_facility-map'])
        await settle()

        await post(notice())
        await post(notice())
        await post(notice({ directive: 'script-src', blocked: 'eval' }))

        const alerts = screen.getAllByTestId('alert')
        expect(alerts).toHaveLength(1)
        expect(alerts[0]).toHaveTextContent(
            'The security policy blocked content in Facility map (img-src: https://tile.openstreetmap.org, script-src: eval). Parts of the app may not work.'
        )
        expect(screen.queryByText('Review')).not.toBeInTheDocument()
    })

    it('ignores messages from another origin or of another type', async () => {
        renderShell(['ALL'])
        await settle()

        await post(notice({}, 'https://evil.example'))
        await post(notice({ type: 'other' }))

        expect(screen.queryAllByTestId('alert')).toHaveLength(0)
    })

    it('gives administrators a link to the violation reports', async () => {
        renderShell(['ALL'])
        await settle()

        await post(notice())

        expect(screen.getByText('Review')).toBeInTheDocument()
    })

    it('lists three sources and counts the rest', async () => {
        renderShell([])
        await settle()

        for (let i = 0; i < 5; i++) {
            await post(notice({ blocked: `https://host${i}.example.org` }))
        }

        expect(screen.getByTestId('alert')).toHaveTextContent(
            '(img-src: https://host0.example.org, img-src: https://host1.example.org, img-src: https://host2.example.org and 2 more)'
        )
    })
})
