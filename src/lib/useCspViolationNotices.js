import { useAlert, useDataQuery } from '@dhis2/app-runtime'
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import i18n from '../locales/index.js'
import {
    canReviewCspViolations,
    getAppDisplayName,
    parseCspViolationMessage,
    violationKey,
} from './csp-violation-notice.js'

// Blocked items listed in the alert; the rest are counted
const MAX_LISTED = 3

const ME_QUERY = {
    me: { resource: 'me', params: { fields: 'authorities' } },
}

const formatItems = (items) => {
    const listed = items
        .slice(0, MAX_LISTED)
        .map(({ directive, blocked }) => `${directive}: ${blocked}`)
        .join(', ')
    const more = items.length - MAX_LISTED
    return more > 0
        ? i18n.t('{{listed}} and {{count}} more', {
              listed,
              count: more,
              interpolation: { escapeValue: false },
          })
        : listed
}

const formatMessage = ({ appName, items }) =>
    appName
        ? i18n.t(
              'The security policy blocked content in {{appName}} ({{items}}). Parts of the app may not work.',
              {
                  appName,
                  items: formatItems(items),
                  interpolation: { escapeValue: false },
              }
          )
        : i18n.t(
              'The security policy blocked content in this app ({{items}}). Parts of the app may not work.',
              {
                  items: formatItems(items),
                  interpolation: { escapeValue: false },
              }
          )

/**
 * Shows an alert when dhis2-core reports that the Content-Security-Policy
 * blocked something in the app running in the shell, instead of leaving it
 * only in the browser console. There is one alert, listing what was blocked
 * in the current app; administrators get a link to the violation reports in
 * App Management.
 */
export const useCspViolationNotices = ({ modules } = {}) => {
    const location = useLocation()
    const navigate = useNavigate()
    const { data } = useDataQuery(ME_QUERY)
    const canReview = canReviewCspViolations(data?.me?.authorities)

    const { show, hide } = useAlert(formatMessage, ({ canReview }) => ({
        warning: true,
        actions: canReview
            ? [
                  {
                      label: i18n.t('Review'),
                      onClick: () =>
                          navigate('/app-management#/csp-violations'),
                  },
              ]
            : [],
    }))

    // What was blocked, per app, since the user opened the current app
    const blockedRef = useRef(new Map())
    const appPath = location.pathname
    useEffect(() => {
        blockedRef.current = new Map()
        hide()
    }, [appPath, hide])

    // Keep the latest values in a ref so the listener isn't re-added on every render
    const latest = useRef({ show, canReview, modules })
    latest.current = { show, canReview, modules }

    useEffect(() => {
        const onMessage = (event) => {
            const violation = parseCspViolationMessage(
                event,
                window.location.origin
            )
            if (!violation) {
                return
            }
            const appKey = violation.app ?? ''
            const blocked = blockedRef.current.get(appKey) ?? new Map()
            const key = violationKey(violation)
            if (blocked.has(key)) {
                return
            }
            blocked.set(key, violation)
            blockedRef.current.set(appKey, blocked)

            const { show, canReview, modules } = latest.current
            show({
                appName: getAppDisplayName(violation.app, modules),
                items: Array.from(blocked.values()),
                canReview,
            })
        }
        window.addEventListener('message', onMessage)
        return () => window.removeEventListener('message', onMessage)
    }, [])
}
