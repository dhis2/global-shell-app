import PropTypes from 'prop-types'
import React, { createContext, useContext, useMemo } from 'react'
import { onlineStatusTokens } from './online-status.tokens.js'
import { deepTone, sameHueShade } from './same-hue-shade.js'

export const DEFAULT_HEADER_BAR_BG_COLOR = '#165c92'

const customColorContext = createContext({})

const { tone, default: DEFAULT_SHADE } = onlineStatusTokens.background
// Dark yellows read as olive without a stronger turn towards amber
const AVATAR_WARM_YELLOWS = 12

/**
 * A deeper shade of the header colour: the connection status pill's
 * background, and the hover background of the header's buttons. On the
 * default header it's the old badge colour; on a custom colour it's worked
 * out from that colour. `shade` is a plain colour, or null when a custom
 * colour isn't hex. `shadeBackground` is always usable as a CSS background:
 * the shade, or a light black layer over the header colour.
 */
const getShade = ({ bgColor, color }) => {
    const shade = sameHueShade(bgColor, {
        darken: color === 'black' ? tone.darkenOnBlack : tone.darkenOnWhite,
        saturation: tone.saturation,
        warmYellows: tone.warmYellows,
    })
    return {
        shade,
        // The avatar's initials circle: a deep tone of the header's hue that
        // keeps its white initials readable
        avatarColor: deepTone(bgColor, {
            onLightHeader: color === 'black',
            saturation: tone.saturation,
            warmYellows: AVATAR_WARM_YELLOWS,
        }),
        shadeBackground:
            shade ||
            `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.1)) ${bgColor}`,
    }
}

export const CustomColorProvider = ({ color, bgColor, children }) => {
    const contextValue = useMemo(() => {
        const hasCustomColor =
            Boolean(bgColor) &&
            bgColor.trim().toLowerCase() !== DEFAULT_HEADER_BAR_BG_COLOR
        return {
            color,
            bgColor,
            hasCustomColor,
            ...(hasCustomColor
                ? getShade({ bgColor, color })
                : {
                      shade: DEFAULT_SHADE,
                      shadeBackground: DEFAULT_SHADE,
                      avatarColor: null,
                  }),
        }
    }, [color, bgColor])
    return (
        <customColorContext.Provider value={contextValue}>
            {children}
        </customColorContext.Provider>
    )
}
CustomColorProvider.propTypes = {
    bgColor: PropTypes.string,
    children: PropTypes.node,
    color: PropTypes.string,
}

export const useCustomColorContext = () => useContext(customColorContext)
