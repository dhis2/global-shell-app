import { render as originalRender } from '@testing-library/react'
import PropTypes from 'prop-types'
import React from 'react'
import { CommandPaletteContextProvider } from './context/command-palette-context.jsx'
import { APP, COMMAND, MIN_APPS_NUM, SHORTCUT } from './utils/constants.js'

const CommandPaletteProviderWrapper = ({ children }) => {
    return (
        <CommandPaletteContextProvider>
            {children}
        </CommandPaletteContextProvider>
    )
}

CommandPaletteProviderWrapper.propTypes = {
    children: PropTypes.node,
}

export const render = (ui, options) =>
    originalRender(ui, { wrapper: CommandPaletteProviderWrapper, ...options })

export const headerBarIconTest = 'headerbar-apps-icon'
export const modalTest = 'headerbar-menu'
export const minAppsNum = MIN_APPS_NUM // 8

export const testApps = new Array(minAppsNum + 1)
    .fill(null)
    .map((_, index) => ({
        name: `Test App ${index + 1}`,
        displayName: `Test App ${index + 1}`,
        icon: '',
        defaultAction: '',
        type: APP,
    }))

export const testCommands = [
    {
        name: 'Test Command 1',
        displayName: 'Test Command 1',
        icon: '',
        defaultAction: '',
        type: COMMAND,
    },
]

export const testShortcuts = [
    {
        name: 'Test Shortcut 1',
        displayName: 'Test Shortcut 1',
        icon: '',
        defaultAction: '',
        type: SHORTCUT,
    },
]
