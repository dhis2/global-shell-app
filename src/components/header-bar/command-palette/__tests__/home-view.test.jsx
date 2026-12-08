import { fireEvent } from '@testing-library/dom'
import { userEvent } from '@testing-library/user-event'
import React from 'react'
import { BrowserRouter } from 'react-router'
import CommandPalette from '../command-palette.jsx'
import {
    headerBarIconTest,
    minAppsNum,
    render,
    testApps,
    testCommands,
    testShortcuts,
} from './command-palette.test.jsx'

const WrappedCommandPalette = () => (
    <BrowserRouter>
        <CommandPalette
            apps={testApps}
            shortcuts={testShortcuts}
            commands={testCommands}
        />
    </BrowserRouter>
)

describe('Command Palette - Home View', () => {
    beforeAll(() => {
        // Testing environment does not support the <dialog> component yet so it has to mocked
        // linked issue: https://github.com/jsdom/jsdom/issues/3294
        HTMLDialogElement.prototype.showModal = jest.fn()
        HTMLDialogElement.prototype.close = jest.fn()
    })
    it('shows the full default view upon opening the Command Palette', async () => {
        const user = userEvent.setup()
        const {
            getByTestId,
            queryByTestId,
            getAllByText,
            getByPlaceholderText,
            queryAllByText,
            queryByText,
            getAllByRole,
            queryAllByTestId,
        } = render(<WrappedCommandPalette />)
        // headerbar icon button
        await await user.click(getByTestId(headerBarIconTest))

        // Search field
        const searchField = getByPlaceholderText(
            'Search apps, shortcuts, commands'
        )
        expect(searchField).toHaveValue('')

        // Top Apps
        expect(queryByTestId('headerbar-top-apps-list')).toBeInTheDocument()
        expect(getAllByText(/Test App/)).toHaveLength(8)

        // Actions menu
        // since apps > top apps count (default 8)
        expect(queryByTestId('headerbar-browse-apps')).toBeInTheDocument()
        // since commands > 1
        expect(queryByTestId('headerbar-browse-commands')).toBeInTheDocument()
        // since shortcuts > 1
        expect(queryByTestId('headerbar-browse-shortcuts')).toBeInTheDocument()
        // default action
        expect(queryByTestId('headerbar-logout')).toBeInTheDocument()

        // check for navigation keys legend
        expect(
            queryByTestId('headerbar-navigation-keys-legend')
        ).toBeInTheDocument()
        // list multi-direction navigation icon
        expect(
            queryByTestId('multi-direction-navigation-icon')
        ).toBeInTheDocument()

        // full search across apps, shortcuts, commands
        await await user.type(searchField, 'Test')
        expect(searchField).toHaveValue('Test')

        expect(queryByTestId('headerbar-top-apps-list')).not.toBeInTheDocument()

        const listItems = queryAllByTestId('headerbar-list-item')
        // 9 apps + 1 command + 1 shortcut
        expect(listItems.length).toBe(11)
        expect(queryAllByText(/Test App/).length).toBe(9)
        expect(queryByText(/Test Command/)).toBeInTheDocument()
        expect(queryByText(/Test Shortcut/)).toBeInTheDocument()

        // clear field
        const clearButton = getAllByRole('button')[1]
        await user.click(clearButton)
        expect(searchField).toHaveValue('')

        // back to default view
        expect(queryByTestId('headerbar-top-apps-list')).toBeInTheDocument()
    })

    it('handles right arrow navigation in the grid on the home view', async () => {
        const user = userEvent.setup()
        const { container, queryByTestId } = render(<WrappedCommandPalette />)

        // open modal with (Ctrl + k) keys
        fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

        // topApps
        const appsGrid = queryByTestId('headerbar-top-apps-list')
        expect(appsGrid).toBeInTheDocument()

        const topApps = appsGrid.querySelectorAll('.item')
        expect(topApps.length).toBe(minAppsNum)
        const firstApp = topApps[0]

        // first highlighted item
        expect(firstApp).toHaveClass('highlighted')
        expect(firstApp.querySelector('span')).toHaveTextContent('Test App 1')

        // move right through the first row of items (0 - 3)
        for (
            let prevIndex = 0;
            prevIndex < topApps.length / 2 - 1;
            prevIndex++
        ) {
            const activeIndex = prevIndex + 1
            expect(topApps[prevIndex]).toHaveClass('highlighted')

            // move to next item
            await user.keyboard('{ArrowRight}')
            expect(topApps[prevIndex]).not.toHaveClass('highlighted')
            expect(topApps[activeIndex]).toHaveClass('highlighted')
            expect(
                topApps[activeIndex].querySelector('span')
            ).toHaveTextContent(`Test App ${activeIndex + 1}`)
        }

        // loops back to the first item
        await user.keyboard('{ArrowRight}')
        expect(firstApp).toHaveClass('highlighted')
    })

    it('handles left arrow navigation in the grid on the home view', async () => {
        const user = userEvent.setup()
        const { container, getByTestId } = render(<WrappedCommandPalette />)

        // open modal with (Ctrl + k) keys
        fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

        // topApps
        const appsGrid = getByTestId('headerbar-top-apps-list')

        const topApps = appsGrid.querySelectorAll('.item')
        expect(topApps.length).toBe(minAppsNum)
        const firstApp = topApps[0]
        const lastAppInFirstRow = topApps[3]

        // first highlighted item
        expect(firstApp).toHaveClass('highlighted')
        expect(firstApp.querySelector('span')).toHaveTextContent('Test App 1')

        // loops to last item in the row
        await user.keyboard('{ArrowLeft}')
        expect(firstApp).not.toHaveClass('highlighted')
        expect(lastAppInFirstRow).toHaveClass('highlighted')
        expect(lastAppInFirstRow.querySelector('span')).toHaveTextContent(
            'Test App 4'
        )

        // move left through the first row of items (3 - 0)
        for (
            let prevIndex = topApps.length / 2 - 1;
            prevIndex > 0;
            prevIndex--
        ) {
            const activeIndex = prevIndex - 1
            expect(topApps[prevIndex]).toHaveClass('highlighted')

            // move to next item
            await user.keyboard('{ArrowLeft}')
            expect(topApps[prevIndex]).not.toHaveClass('highlighted')
            expect(topApps[activeIndex]).toHaveClass('highlighted')
            expect(
                topApps[activeIndex].querySelector('span')
            ).toHaveTextContent(`Test App ${activeIndex + 1}`)
        }
    })

    it('reverses left and right arrow navigation in the grid in RTL mode', async () => {
        document.documentElement.dir = 'rtl'
        try {
            const user = userEvent.setup()
            const { container, getByTestId } = render(<WrappedCommandPalette />)

            // open modal with (Ctrl + k) keys
            fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

            const topApps = getByTestId(
                'headerbar-top-apps-list'
            ).querySelectorAll('.item')
            const firstApp = topApps[0]
            const secondApp = topApps[1]
            const lastAppInFirstRow = topApps[3]
            expect(firstApp).toHaveClass('highlighted')

            // left moves to the next item (visually left in RTL)
            await user.keyboard('{ArrowLeft}')
            expect(firstApp).not.toHaveClass('highlighted')
            expect(secondApp).toHaveClass('highlighted')

            // right moves back to the previous item
            await user.keyboard('{ArrowRight}')
            expect(firstApp).toHaveClass('highlighted')

            // right from the first item loops to the end of the row
            await user.keyboard('{ArrowRight}')
            expect(lastAppInFirstRow).toHaveClass('highlighted')
        } finally {
            document.documentElement.dir = ''
        }
    })

    it('handles down arrow navigation on the home view', async () => {
        const user = userEvent.setup()
        const { queryByTestId, container } = render(<WrappedCommandPalette />)

        // open modal with (Ctrl + k) keys
        fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

        // topApps
        const appsGrid = queryByTestId('headerbar-top-apps-list')
        expect(appsGrid).toBeInTheDocument()

        const topApps = appsGrid.querySelectorAll('.item')
        expect(topApps.length).toBe(minAppsNum)
        const rowOneFirstApp = topApps[0]
        const rowTwoFirstApp = topApps[4]

        // first highlighted item
        expect(rowOneFirstApp).toHaveClass('highlighted')
        expect(rowOneFirstApp.querySelector('span')).toHaveTextContent(
            'Test App 1'
        )

        await user.keyboard('{ArrowDown}')
        expect(rowOneFirstApp).not.toHaveClass('highlighted')
        expect(rowTwoFirstApp).toHaveClass('highlighted')
        expect(rowTwoFirstApp.querySelector('span')).toHaveTextContent(
            'Test App '
        )

        // actions menu
        await user.keyboard('{ArrowDown}')
        expect(queryByTestId('headerbar-browse-apps')).toHaveClass(
            'highlighted'
        )

        await user.keyboard('{ArrowDown}')
        expect(queryByTestId('headerbar-browse-commands')).toHaveClass(
            'highlighted'
        )

        await user.keyboard('{ArrowDown}')
        expect(queryByTestId('headerbar-browse-shortcuts')).toHaveClass(
            'highlighted'
        )

        await user.keyboard('{ArrowDown}')
        expect(queryByTestId('headerbar-logout')).toHaveClass('highlighted')

        // loop back to grid
        await user.keyboard('{ArrowDown}')
        expect(rowOneFirstApp).toHaveClass('highlighted')
    })

    it('handles up arrow navigation on the home view', async () => {
        const user = userEvent.setup()
        const { container, getByTestId, queryByTestId } = render(
            <WrappedCommandPalette />
        )

        // open modal with (Ctrl + k) keys
        fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

        // topApps
        const appsGrid = getByTestId('headerbar-top-apps-list')
        const topApps = appsGrid.querySelectorAll('.item')

        const rowOneFirstApp = topApps[0]
        const rowTwoFirstApp = topApps[4]

        // first highlighted item
        expect(rowOneFirstApp).toHaveClass('highlighted')
        expect(rowOneFirstApp.querySelector('span')).toHaveTextContent(
            'Test App 1'
        )

        // goes to bottom of actions menu
        await user.keyboard('{ArrowUp}')
        expect(rowOneFirstApp).not.toHaveClass('highlighted')
        expect(queryByTestId('headerbar-logout')).toHaveClass('highlighted')

        await user.keyboard('{ArrowUp}')
        expect(queryByTestId('headerbar-browse-shortcuts')).toHaveClass(
            'highlighted'
        )

        await user.keyboard('{ArrowUp}')
        expect(queryByTestId('headerbar-browse-commands')).toHaveClass(
            'highlighted'
        )

        await user.keyboard('{ArrowUp}')
        expect(queryByTestId('headerbar-browse-apps')).toHaveClass(
            'highlighted'
        )

        // moves to grid
        await user.keyboard('{ArrowUp}')
        expect(rowTwoFirstApp).toHaveClass('highlighted')
        expect(rowTwoFirstApp.querySelector('span')).toHaveTextContent(
            'Test App 5'
        )

        await user.keyboard('{ArrowUp}')
        expect(rowOneFirstApp).toHaveClass('highlighted')
    })

    describe('custom top apps count', () => {
        const renderWithCount = (topAppsCount) =>
            render(
                <BrowserRouter>
                    <CommandPalette
                        apps={testApps}
                        shortcuts={testShortcuts}
                        commands={testCommands}
                        topAppsCount={topAppsCount}
                    />
                </BrowserRouter>
            )
        const getTopApps = (getByTestId) =>
            getByTestId('headerbar-top-apps-list').querySelectorAll('.item')

        it('shows the given number of apps', () => {
            const { container, getByTestId, queryByTestId } = renderWithCount(6)

            fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

            expect(getTopApps(getByTestId).length).toBe(6)
            // 9 apps > 6
            expect(queryByTestId('headerbar-browse-apps')).toBeInTheDocument()
        })

        it('shows all apps and hides "Browse apps" when the count covers all apps', () => {
            const { container, getByTestId, queryByTestId } = renderWithCount(
                testApps.length + 5
            )

            fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

            expect(getTopApps(getByTestId).length).toBe(testApps.length)
            expect(
                queryByTestId('headerbar-browse-apps')
            ).not.toBeInTheDocument()
        })

        it('moves to the nearest item of a partly filled row with the up and down arrows', async () => {
            const user = userEvent.setup()
            // 7 apps in 4 columns: the second row has only 3 items
            const { container, getByTestId } = renderWithCount(7)

            fireEvent.keyDown(container, { key: 'k', ctrlKey: true })

            const topApps = getTopApps(getByTestId)
            expect(topApps.length).toBe(7)

            // go to the last item of the first row
            await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
            expect(topApps[3]).toHaveClass('highlighted')

            // the second row has no 4th item: the last one is highlighted
            await user.keyboard('{ArrowDown}')
            expect(topApps[6]).toHaveClass('highlighted')

            // back to the first row in the same column
            await user.keyboard('{ArrowUp}')
            expect(topApps[2]).toHaveClass('highlighted')
        })
    })
})
