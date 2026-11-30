import css from 'styled-jsx/css'
import { useCustomColorContext } from './custom-color-context.jsx'
import { onlineStatusTokens } from './online-status.tokens.js'

const { badge, dense, background, motion } = onlineStatusTokens

/*
 * Sizes come from the tokens and never change. Colours depend on the header
 * colour, which can change while the page is open, so they come in as custom
 * properties on the container: styled-jsx's css tag only takes values once.
 */
const styles = css`
    .container {
        display: flex;
        align-items: center;
        flex-shrink: 0;
        color: rgb(var(--os-ink));
    }

    .unselectable {
        cursor: default;
        user-select: none;
    }

    /*
         * Glyph. styled-jsx doesn't scope the SVG, so its rules reach it with
         * :global() from inside the scoped container.
         */
    .container :global(.icon) {
        display: block;
        flex: none;
        overflow: visible;
    }

    /* Badge, in the header bar */
    .badge {
        margin-inline-end: ${badge.marginInlineEnd}px;
    }
    .pill {
        display: flex;
        align-items: center;
        gap: ${badge.gapToLabel}px;
        block-size: ${badge.height}px;
        padding-inline: ${badge.paddingInlineStart}px
            ${badge.paddingInlineEnd}px;
        border-radius: ${badge.borderRadius}px;
        background: var(--os-shade);
    }
    /* A message starts the pill with text, so it gets the text-side padding */
    .pill.has-message {
        padding-inline-start: ${badge.paddingInlineEnd}px;
    }
    .pill :global(.icon) {
        inline-size: ${badge.glyphSize}px;
        block-size: ${badge.glyphSize}px;
        stroke-width: ${badge.strokeWidth};
        translate: 0 ${badge.glyphOffsetY}px;
    }
    .pill .label {
        font-size: ${badge.label.fontSize}px;
        font-weight: ${badge.label.fontWeight};
        letter-spacing: ${badge.label.letterSpacing}px;
        white-space: nowrap;
        translate: 0 ${badge.label.offsetY}px;
    }
    .pill.offline .label {
        animation: label-enter ${motion.labelEnterMs}ms
            ${motion.labelEnterEasing};
    }
    :global([dir='rtl']) .pill.offline .label {
        animation-name: label-enter-rtl;
    }
    /* "Offline" comes out from the glyph's side */
    @keyframes label-enter {
        from {
            opacity: 0;
            transform: translateX(-${motion.labelEnterDistance}px);
        }
    }
    @keyframes label-enter-rtl {
        from {
            opacity: 0;
            transform: translateX(${motion.labelEnterDistance}px);
        }
    }
    .info {
        /* The pill's gap plus this makes message.gap */
        margin-inline-end: ${badge.message.gap - badge.gapToLabel}px;
        color: rgba(var(--os-ink), var(--os-message-opacity));
        font-size: ${badge.message.fontSize}px;
        font-weight: ${badge.message.fontWeight};
        letter-spacing: ${badge.label.letterSpacing}px;
        white-space: nowrap;
    }

    /* Bar, below the header on narrow screens */
    .bar {
        display: none;
        justify-content: center;
        min-block-size: ${dense.minHeight}px;
        padding: 0 ${dense.paddingInline}px;
        background: var(--os-shade);
        font-size: ${dense.fontSize}px;
    }
    .bar :global(.icon) {
        inline-size: ${dense.glyphSize}px;
        block-size: ${dense.glyphSize}px;
        margin-inline-end: ${dense.gapToLabel}px;
        stroke-width: ${dense.strokeWidth};
    }
    .info-dense {
        margin-inline-start: ${dense.messageGap}px;
        font-size: ${dense.messageFontSize}px;
    }

    @media (max-width: 480px) {
        .container.badge {
            display: none;
        }
        .container.bar {
            display: flex;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .pill.offline .label,
        :global([dir='rtl']) .pill.offline .label {
            animation-name: label-fade;
        }
    }
    @keyframes label-fade {
        from {
            opacity: 0;
        }
    }
`

const useOnlineStatusStyles = () => {
    const { color, shadeBackground } = useCustomColorContext()

    // The header's text colour is white or black, picked for contrast
    const onBlack = color === 'black'
    return {
        styles,
        style: {
            '--os-ink': onBlack ? '0, 0, 0' : '255, 255, 255',
            '--os-message-opacity': onBlack
                ? badge.message.opacity.onBlack
                : badge.message.opacity.onWhite,
            // A deeper shade of the header (worked out in
            // custom-color-context.jsx, and shared with the buttons' hover).
            // Without a colour provider, the default header's shade.
            '--os-shade': shadeBackground || background.default,
        },
    }
}

export default useOnlineStatusStyles
