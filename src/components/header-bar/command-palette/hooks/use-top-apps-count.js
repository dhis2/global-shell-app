import { useDataQuery } from '@dhis2/app-runtime'
import { useEffect } from 'react'
import {
    DEFAULT_TOP_APPS_COUNT,
    GLOBAL_SHELL_NAMESPACE,
    MAX_TOP_APPS_COUNT,
    TOP_APPS_COUNT_KEY,
} from '../utils/constants.js'

const namespacesQuery = {
    namespaces: {
        resource: 'userDataStore',
    },
}

const valueQuery = {
    topAppsCount: {
        resource: `userDataStore/${GLOBAL_SHELL_NAMESPACE}/${TOP_APPS_COUNT_KEY}`,
    },
}

export const parseTopAppsCount = (value) => {
    const count = Number(value)
    return Number.isInteger(count) && count >= 1
        ? Math.min(count, MAX_TOP_APPS_COUNT)
        : DEFAULT_TOP_APPS_COUNT
}

export const useTopAppsCount = () => {
    const { data: namespacesData } = useDataQuery(namespacesQuery)
    const hasNamespace = namespacesData?.namespaces?.includes(
        GLOBAL_SHELL_NAMESPACE
    )
    const { data, refetch } = useDataQuery(valueQuery, { lazy: true })

    useEffect(() => {
        if (hasNamespace) {
            refetch()
        }
    }, [hasNamespace, refetch])

    return parseTopAppsCount(data?.topAppsCount)
}
