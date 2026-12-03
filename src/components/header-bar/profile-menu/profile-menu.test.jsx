// Author: Morten Svanæs <msvanaes@dhis2.org>
import { clearSensitiveCaches } from '@dhis2/app-runtime'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { ProfileMenu } from './profile-menu.jsx'

jest.mock('@dhis2/app-runtime', () => ({
    ...jest.requireActual('@dhis2/app-runtime'),
    useConfig: () => ({ baseUrl: 'https://domain.tld/' }),
    clearSensitiveCaches: jest.fn(),
}))

describe('ProfileMenu logout', () => {
    let submittedForms

    beforeEach(() => {
        submittedForms = []
        clearSensitiveCaches.mockResolvedValue(true)
        jest.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(
            function () {
                submittedForms.push(this)
            }
        )
    })

    afterEach(() => {
        jest.restoreAllMocks()
        clearSensitiveCaches.mockReset()
        document.body.innerHTML = ''
    })

    const renderProfileMenu = () =>
        render(
            <MemoryRouter>
                <ProfileMenu
                    name="John Doe"
                    username="john_doe"
                    hideProfileMenu={() => {}}
                    showDebugInfoModal={() => {}}
                />
            </MemoryRouter>
        )

    it('clears sensitive caches and then logs out with a POST', async () => {
        renderProfileMenu()

        fireEvent.click(screen.getByText('Log out'))

        await waitFor(() => expect(submittedForms).toHaveLength(1))
        expect(clearSensitiveCaches).toHaveBeenCalledTimes(1)
        expect(clearSensitiveCaches.mock.invocationCallOrder[0]).toBeLessThan(
            HTMLFormElement.prototype.submit.mock.invocationCallOrder[0]
        )
        const [form] = submittedForms
        expect(form.method).toBe('post')
        expect(form.action).toBe(
            'https://domain.tld/dhis-web-commons-security/logout.action'
        )
        expect(document.body.contains(form)).toBe(true)
    })

    it('does not link to the logout URL', () => {
        renderProfileMenu()

        const logoutButton = screen.getByTestId('headerbar-profile-menu-logout')
        expect(logoutButton.tagName).toBe('BUTTON')
        expect(logoutButton.querySelector('a[href]')).toBeNull()
    })

    it('keeps the loading mask while the logout form is submitted', async () => {
        renderProfileMenu()

        fireEvent.click(screen.getByText('Log out'))

        await waitFor(() => expect(submittedForms).toHaveLength(1))
        expect(
            screen.getByTestId('headerbar-profile-menu-loading-mask')
        ).toBeInTheDocument()
        expect(
            screen.getByTestId('headerbar-profile-menu-logout')
        ).toBeDisabled()

        fireEvent.click(screen.getByText('Log out'))
        expect(clearSensitiveCaches).toHaveBeenCalledTimes(1)
    })
})
