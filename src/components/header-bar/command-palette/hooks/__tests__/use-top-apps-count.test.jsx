import { CustomDataProvider } from '@dhis2/app-runtime'
import { renderHook, waitFor } from '@testing-library/react'
import PropTypes from 'prop-types'
import React from 'react'
import { DEFAULT_TOP_APPS_COUNT } from '../../utils/constants.js'
import { parseTopAppsCount, useTopAppsCount } from '../use-top-apps-count.js'

const TOP_APPS_COUNT_RESOURCE = 'userDataStore/global-shell/topAppsCount'

describe('parseTopAppsCount', () => {
    it('returns a valid integer as is', () => {
        expect(parseTopAppsCount(12)).toBe(12)
    })

    it.each([0, -1, 2.5, '12', null])(
        'falls back to the default for an invalid value: %p',
        (value) => {
            expect(parseTopAppsCount(value)).toBe(DEFAULT_TOP_APPS_COUNT)
        }
    )
})

describe('useTopAppsCount', () => {
    const renderWithData = (data) => {
        const wrapper = ({ children }) => (
            <CustomDataProvider data={data}>{children}</CustomDataProvider>
        )
        wrapper.propTypes = { children: PropTypes.node }
        return renderHook(() => useTopAppsCount(), { wrapper })
    }

    it('returns the stored value', async () => {
        const { result } = renderWithData({ [TOP_APPS_COUNT_RESOURCE]: 12 })

        await waitFor(() => expect(result.current).toBe(12))
    })

    it('returns the default when no value is stored (404)', async () => {
        // the data layer logs failed queries, keep the test output clean
        const consoleError = jest
            .spyOn(console, 'error')
            .mockImplementation(() => {})
        const notFound = jest.fn(() => {
            const error = new Error('Not found')
            error.details = { httpStatusCode: 404 }
            throw error
        })
        const { result } = renderWithData({
            [TOP_APPS_COUNT_RESOURCE]: notFound,
        })

        await waitFor(() => expect(notFound).toHaveBeenCalled())
        expect(result.current).toBe(DEFAULT_TOP_APPS_COUNT)
        consoleError.mockRestore()
    })
})
