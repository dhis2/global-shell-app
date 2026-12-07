import { act, render } from '@testing-library/react'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { NotificationIcon } from '../notification-icon.jsx'

const renderIcon = (count) => {
    const ui = (n) => (
        <MemoryRouter>
            <NotificationIcon
                count={n}
                path="/messages"
                kind="message"
                dataTestId="headerbar-messages"
                title="Messages"
                aria-label="Messages"
            />
        </MemoryRouter>
    )
    const result = render(ui(count))
    return { ...result, setCount: (n) => result.rerender(ui(n)) }
}

const pillOf = (container) => container.querySelector('span.pill')
const has = (container, name) => pillOf(container).classList.contains(name)
const wait = (ms) => act(() => jest.advanceTimersByTime(ms))

describe('NotificationIcon badge', () => {
    beforeEach(() => jest.useFakeTimers())
    afterEach(() => jest.useRealTimers())

    it('shows the count on load, then collapses on its own', () => {
        const { container } = renderIcon(3)
        expect(has(container, 'is-expanded')).toBe(true)

        wait(3000)
        expect(has(container, 'is-expanded')).toBe(false)
        expect(has(container, 'is-auto-hiding')).toBe(true)

        wait(300)
        expect(has(container, 'is-expanded')).toBe(false)
        expect(has(container, 'is-auto-hiding')).toBe(false)
    })

    it('reveals a new count again while collapsing', () => {
        const { container, setCount } = renderIcon(3)
        wait(3100)
        expect(has(container, 'is-auto-hiding')).toBe(true)

        setCount(4)
        expect(has(container, 'is-expanded')).toBe(true)
        expect(has(container, 'is-auto-hiding')).toBe(false)

        // The earlier collapse's timer doesn't cut the new reveal short
        wait(2900)
        expect(has(container, 'is-expanded')).toBe(true)
        wait(100)
        expect(has(container, 'is-auto-hiding')).toBe(true)
    })

    it('has no badge without unread items', () => {
        const { container } = renderIcon(0)
        expect(pillOf(container)).toBeNull()
    })
})
