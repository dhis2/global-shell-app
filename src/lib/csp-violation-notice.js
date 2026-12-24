// Messages that dhis2-core's /api/security/csp/violation-notice.js posts from an
// app page to its same-origin parent frames when the Content-Security-Policy
// blocks something: { type, version, app, entrypoint, directive, blocked }
export const CSP_VIOLATION_MESSAGE_TYPE = 'dhis2.csp.violation'
const SUPPORTED_VERSION = 1

// Same shapes the notice script sends. Any same-origin page can post a message,
// so check each field again and only ever render the result as text.
const KEYWORD = /^[a-z][a-z-]{0,39}$/
const ORIGIN = /^https?:\/\/[A-Za-z0-9.-]{1,253}(:\d{1,5})?$/
const APP_KEY = /^[A-Za-z0-9._-]{1,100}$/

const optional = (value, pattern) =>
    value === null || value === undefined
        ? null
        : typeof value === 'string' && pattern.test(value)
        ? value
        : undefined

/**
 * Returns the violation in a message event, or null when the event is not a
 * valid CSP violation notice from this origin.
 */
export const parseCspViolationMessage = (event, origin) => {
    if (!event || event.origin !== origin) {
        return null
    }
    const data = event.data
    if (
        !data ||
        typeof data !== 'object' ||
        data.type !== CSP_VIOLATION_MESSAGE_TYPE ||
        data.version !== SUPPORTED_VERSION
    ) {
        return null
    }
    const { directive, blocked } = data
    if (typeof directive !== 'string' || !KEYWORD.test(directive)) {
        return null
    }
    if (
        typeof blocked !== 'string' ||
        !(KEYWORD.test(blocked) || ORIGIN.test(blocked))
    ) {
        return null
    }
    const app = optional(data.app, APP_KEY)
    const entrypoint = optional(data.entrypoint, KEYWORD)
    if (app === undefined || entrypoint === undefined) {
        return null
    }
    return { app, entrypoint, directive, blocked }
}

export const violationKey = ({ app, directive, blocked }) =>
    `${app ?? ''} ${directive} ${blocked}`

// Authorities that can review CSP reports and overrides in App Management
const REVIEW_AUTHORITIES = [
    'ALL',
    'F_SYSTEM_SETTING',
    'M_dhis-web-app-management',
]

export const canReviewCspViolations = (authorities) =>
    Array.isArray(authorities) &&
    authorities.some((authority) => REVIEW_AUTHORITIES.includes(authority))

/**
 * The display name of an app key from the apps/menu modules, falling back to
 * the key itself.
 */
export const getAppDisplayName = (appKey, modules) => {
    if (!appKey) {
        return null
    }
    const module = modules?.find(
        (m) => m.name === appKey || m.name === 'dhis-web-' + appKey
    )
    return module?.displayName || appKey
}
