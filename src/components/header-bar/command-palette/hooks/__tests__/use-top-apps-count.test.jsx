import { CustomDataProvider } from '@dhis2/app-runtime'
import { act, renderHook, waitFor } from '@testing-library/react'
import PropTypes from 'prop-types'
import React from 'react'
import {
    DEFAULT_TOP_APPS_COUNT,
    GLOBAL_SHELL_NAMESPACE,
    MAX_TOP_APPS_COUNT,
    TOP_APPS_COUNT_KEY,
} from '../../utils/constants.js'
import { parseTopAppsCount, useTopAppsCount } from '../use-top-apps-count.js'

const NAMESPACES_RESOURCE = 'userDataStore'
const TOP_APPS_COUNT_RESOURCE = `userDataStore/${GLOBAL_SHELL_NAMESPACE}/${TOP_APPS_COUNT_KEY}`

describe('parseTopAppsCount', () => {
    it.each([
        [12, 12],
        ['12', 12],
        [MAX_TOP_APPS_COUNT + 1, MAX_TOP_APPS_COUNT],
    ])('accepts %p and returns %p', (value, expected) => {
        expect(parseTopAppsCount(value)).toBe(expected)
    })

    it.each([0, -1, 2.5, 'abc', undefined])(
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

    afterEach(() => {
        jest.restoreAllMocks()
    })

    it('returns the stored value', async () => {
        const { result } = renderWithData({
            [NAMESPACES_RESOURCE]: [GLOBAL_SHELL_NAMESPACE],
            [TOP_APPS_COUNT_RESOURCE]: 12,
        })

        await waitFor(() => expect(result.current).toBe(12))
    })

    it('does not request the value when the namespace does not exist', async () => {
        const getNamespaces = jest.fn(() => ['other-app'])
        const getValue = jest.fn(() => 12)
        const { result } = renderWithData({
            [NAMESPACES_RESOURCE]: getNamespaces,
            [TOP_APPS_COUNT_RESOURCE]: getValue,
        })

        await waitFor(() => expect(getNamespaces).toHaveBeenCalled())
        await act(async () => {})

        expect(getValue).not.toHaveBeenCalled()
        expect(result.current).toBe(DEFAULT_TOP_APPS_COUNT)
    })

    it('returns the default when the namespace exists but no value is stored (404)', async () => {
        // the data layer logs failed queries, keep the test output clean
        jest.spyOn(console, 'error').mockImplementation(() => {})
        const getValue = jest.fn(() => {
            const error = new Error('Not found')
            error.details = { httpStatusCode: 404 }
            throw error
        })
        const { result } = renderWithData({
            [NAMESPACES_RESOURCE]: [GLOBAL_SHELL_NAMESPACE],
            [TOP_APPS_COUNT_RESOURCE]: getValue,
        })

        await waitFor(() => expect(getValue).toHaveBeenCalled())
        await act(async () => {})

        expect(getValue).toHaveBeenCalledTimes(1) // no retry loop
        expect(result.current).toBe(DEFAULT_TOP_APPS_COUNT)
    })
})
