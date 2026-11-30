import { useConfig } from '@dhis2/app-runtime'
import React from 'react'
import { useCustomColorContext } from './custom-color-context.jsx'
import { LogoImage } from './logo-image.jsx'

export const Logo = () => {
    const { baseUrl } = useConfig()
    const { shade, shadeBackground } = useCustomColorContext()

    // The hover and the divider are the same shade as the status pill. The
    // divider needs a plain colour, so a custom colour that isn't hex keeps
    // the old faint line.
    const hoverBackground = shadeBackground || '#10436a'
    const dividerColor = shade || 'rgba(32, 32, 32, 0.15)'

    return (
        <div data-test="headerbar-logo">
            <a href={baseUrl + '/apps/'}>
                <LogoImage />
            </a>

            <style jsx>{`
                div {
                    box-sizing: border-box;
                    min-inline-size: 41px;
                    max-block-size: 40px;
                    margin-block: 0;
                    margin-inline-end: 8px;
                    margin-inline-start: 0;
                    border-inline-end: 1px solid ${dividerColor};
                }
                div:hover {
                    background: ${hoverBackground};
                }

                a,
                a:hover,
                a:focus,
                a:active,
                a:visited {
                    user-select: none;
                }
                a:focus {
                    outline: 2px solid white;
                    outline-offset: -2px;
                }
                a:focus:not(:focus-visible) {
                    outline: none;
                }
            `}</style>
        </div>
    )
}
