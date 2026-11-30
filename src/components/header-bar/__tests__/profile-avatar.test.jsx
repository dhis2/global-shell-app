import { render } from '@testing-library/react'
import React from 'react'
import { CustomColorProvider } from '../custom-color-context.jsx'
import Profile from '../profile.jsx'
import { deepTone } from '../same-hue-shade.js'

/*
 * On custom header colours, profile.jsx gives the avatar's initials circle a
 * deep tone of the header colour by styling @dhis2-ui/user-avatar's inner
 * `.text-avatar` class. That class isn't a public API, so these tests fail if
 * a library update renames it, instead of the avatar quietly going back to
 * the library's grey.
 */

const renderProfile = ({ bgColor, color }) =>
    render(
        <CustomColorProvider bgColor={bgColor} color={color}>
            <Profile name="John Traore" username="admin" helpUrl="" />
        </CustomColorProvider>
    )

// The CSS styled-jsx has put on the page
const pageCss = () =>
    [...document.querySelectorAll('style')]
        .map((style) => style.textContent)
        .join('\n')

describe('Profile avatar on custom header colours', () => {
    it('still renders the library avatar with a .text-avatar element', () => {
        const { container } = renderProfile({
            bgColor: '#f5c518',
            color: 'black',
        })
        expect(container.querySelector('.text-avatar')).not.toBeNull()
    })

    it('styles .text-avatar with a deep tone of the header colour', () => {
        renderProfile({ bgColor: '#f5c518', color: 'black' })
        const tone = deepTone('#f5c518', {
            onLightHeader: true,
            saturation: 1.2,
            warmYellows: 12,
        })
        expect(pageCss()).toMatch(
            new RegExp(
                `\\.text-avatar\\)?\\s*\\{\\s*background-color:\\s*${tone}`
            )
        )
    })

    it('leaves the library avatar alone on the default header', () => {
        renderProfile({ bgColor: '#165c92', color: 'white' })
        expect(pageCss()).not.toMatch(
            /\.text-avatar\)?\s*\{\s*background-color:\s*#/
        )
    })
})
