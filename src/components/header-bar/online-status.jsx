import {
    useDhis2ConnectionStatus,
    useOnlineStatusMessage,
} from '@dhis2/app-runtime'
import cx from 'classnames'
import PropTypes from 'prop-types'
import React, { useEffect, useRef, useState } from 'react'
import i18n from '../../locales/index.js'
import useOnlineStatusStyles from './online-status.styles.jsx'
import { onlineStatusTokens } from './online-status.tokens.js'

const { glyph, motion } = onlineStatusTokens

/**
 * A flash over the pill each time the connection changes, unless the last
 * flash was less than the cooldown ago. The status itself never waits on
 * this. The count keys the flash element, so each new flash restarts its
 * animation.
 */
function useChangeFlash(online, enabled) {
    const [flash, setFlash] = useState(0)
    const previous = useRef(online)
    const lastFlashAt = useRef(-Infinity)

    useEffect(() => {
        if (previous.current === online) {
            return
        }
        previous.current = online
        if (!enabled) {
            return
        }
        // performance.now() only counts up, unlike the wall clock
        const now = performance.now()
        if (now - lastFlashAt.current < motion.changeFlash.cooldownMs) {
            return
        }
        lastFlashAt.current = now
        setFlash((n) => n + 1)
    }, [online, enabled])

    // Removed on a timer rather than on animationend: below 480px the pill
    // is hidden, so its animation never runs and would never end
    useEffect(() => {
        if (!flash) {
            return
        }
        const timer = setTimeout(
            () => setFlash(0),
            motion.changeFlash.durationMs
        )
        return () => clearTimeout(timer)
    }, [flash])

    return (
        flash > 0 && <span key={flash} className="flash" aria-hidden="true" />
    )
}

/**
 * The connection to the DHIS2 server, shown in the header bar as a small
 * badge: two arrows passing each other and the word "Online" or "Offline".
 * Offline, the arrows break. An app's status message (Data Entry uses it for
 * changes saved locally that haven't reached the server yet) sits inside the
 * badge, before the glyph.
 */
export function OnlineStatus({ dense }) {
    const { styles, style } = useOnlineStatusStyles()
    const { isConnected: online } = useDhis2ConnectionStatus()
    const { onlineStatusMessage } = useOnlineStatusMessage()
    // Only the pill flashes, not the full-width bar on narrow screens
    const flash = useChangeFlash(online, !dense)

    const displayStatus = online ? i18n.t('Online') : i18n.t('Offline')
    const paths = online ? glyph.paths.online : glyph.paths.offline
    const isStroke = glyph.mode !== 'fill'

    const icon = (
        <svg
            className={cx('icon', online ? 'online' : 'offline')}
            viewBox={glyph.viewBox}
            aria-hidden="true"
            focusable="false"
        >
            <g
                fill={isStroke ? 'none' : 'currentColor'}
                stroke={isStroke ? 'currentColor' : 'none'}
                strokeLinecap={glyph.strokeLinecap}
                strokeLinejoin={glyph.strokeLinejoin}
            >
                {paths.map((d) => (
                    <path key={d} d={d} />
                ))}
            </g>
        </svg>
    )

    if (dense) {
        return (
            <div
                className={cx('container', 'bar', { offline: !online })}
                style={style}
                data-test="headerbar-online-status"
            >
                {icon}
                <span className="label unselectable">{displayStatus}</span>
                {onlineStatusMessage && (
                    <span className="info-dense unselectable">
                        {onlineStatusMessage}
                    </span>
                )}
                <style jsx>{styles}</style>
            </div>
        )
    }

    return (
        <div
            className="container badge"
            data-test="headerbar-online-status"
            style={style}
        >
            <div
                className={cx('pill', {
                    offline: !online,
                    'has-message': Boolean(onlineStatusMessage),
                })}
            >
                {onlineStatusMessage && (
                    <span className="info unselectable">
                        {onlineStatusMessage}
                    </span>
                )}
                {icon}
                <span className="label unselectable">{displayStatus}</span>
                {flash}
            </div>
            <style jsx>{styles}</style>
        </div>
    )
}
OnlineStatus.propTypes = {
    /** If true, displays as a sub-bar instead of a badge */
    dense: PropTypes.bool,
}
