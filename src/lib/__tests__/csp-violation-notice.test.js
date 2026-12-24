import {
    canReviewCspViolations,
    getAppDisplayName,
    parseCspViolationMessage,
    violationKey,
} from '../csp-violation-notice.js'

const ORIGIN = 'https://play.dhis2.org'

const message = (data, origin = ORIGIN) => ({ origin, data })

const valid = {
    type: 'dhis2.csp.violation',
    version: 1,
    app: 'facility-map',
    entrypoint: 'app',
    directive: 'img-src',
    blocked: 'https://tile.openstreetmap.org',
}

describe('parseCspViolationMessage', () => {
    it('returns the violation from a valid message', () => {
        expect(parseCspViolationMessage(message(valid), ORIGIN)).toEqual({
            app: 'facility-map',
            entrypoint: 'app',
            directive: 'img-src',
            blocked: 'https://tile.openstreetmap.org',
        })
    })

    it('accepts keyword sources and a missing app or entrypoint', () => {
        expect(
            parseCspViolationMessage(
                message({
                    ...valid,
                    app: null,
                    entrypoint: null,
                    directive: 'script-src-elem',
                    blocked: 'inline',
                }),
                ORIGIN
            )
        ).toEqual({
            app: null,
            entrypoint: null,
            directive: 'script-src-elem',
            blocked: 'inline',
        })
    })

    it('ignores messages from another origin', () => {
        expect(
            parseCspViolationMessage(
                message(valid, 'https://evil.example'),
                ORIGIN
            )
        ).toBeNull()
    })

    it('ignores other message types and versions', () => {
        expect(
            parseCspViolationMessage(
                message({ ...valid, type: 'something.else' }),
                ORIGIN
            )
        ).toBeNull()
        expect(
            parseCspViolationMessage(message({ ...valid, version: 2 }), ORIGIN)
        ).toBeNull()
        expect(parseCspViolationMessage(message('a string'), ORIGIN)).toBeNull()
        expect(parseCspViolationMessage(message(null), ORIGIN)).toBeNull()
    })

    it('rejects fields that are not in the shape the notice script sends', () => {
        const bad = [
            { directive: 'img-src; script-src *' },
            { directive: 42 },
            { blocked: 'https://tile.openstreetmap.org/1/2/3.png' },
            { blocked: '<img src=x onerror=alert(1)>' },
            { blocked: 'javascript:alert(1)' },
            { app: '<b>app</b>' },
            { app: 'x'.repeat(101) },
            { entrypoint: 'App Entry' },
        ]
        bad.forEach((fields) => {
            expect(
                parseCspViolationMessage(
                    message({ ...valid, ...fields }),
                    ORIGIN
                )
            ).toBeNull()
        })
    })
})

describe('violationKey', () => {
    it('is the same for the same app, directive and source', () => {
        expect(violationKey({ ...valid, entrypoint: 'plugin' })).toBe(
            violationKey(valid)
        )
        expect(violationKey({ ...valid, blocked: 'eval' })).not.toBe(
            violationKey(valid)
        )
    })
})

describe('canReviewCspViolations', () => {
    it('is true for the authorities that can review reports', () => {
        expect(canReviewCspViolations(['ALL'])).toBe(true)
        expect(canReviewCspViolations(['F_SYSTEM_SETTING'])).toBe(true)
        expect(canReviewCspViolations(['M_dhis-web-app-management'])).toBe(true)
    })

    it('is false otherwise', () => {
        expect(canReviewCspViolations(['M_dhis-web-dashboard'])).toBe(false)
        expect(canReviewCspViolations([])).toBe(false)
        expect(canReviewCspViolations(undefined)).toBe(false)
    })
})

describe('getAppDisplayName', () => {
    const modules = [
        { name: 'dhis-web-maps', displayName: 'Maps' },
        { name: 'facility-map', displayName: 'Facility map' },
    ]

    it('finds core and custom apps', () => {
        expect(getAppDisplayName('maps', modules)).toBe('Maps')
        expect(getAppDisplayName('facility-map', modules)).toBe('Facility map')
    })

    it('falls back to the key, or null without one', () => {
        expect(getAppDisplayName('unknown', modules)).toBe('unknown')
        expect(getAppDisplayName('unknown', undefined)).toBe('unknown')
        expect(getAppDisplayName(null, modules)).toBeNull()
    })
})
