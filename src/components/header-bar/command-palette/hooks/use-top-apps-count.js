import { useDataQuery } from '@dhis2/app-runtime'
import { DEFAULT_TOP_APPS_COUNT } from '../utils/constants.js'

const query = {
    topAppsCount: {
        resource: 'userDataStore/global-shell/topAppsCount',
    },
}

export const parseTopAppsCount = (value) =>
    Number.isInteger(value) && value >= 1 ? value : DEFAULT_TOP_APPS_COUNT

export const useTopAppsCount = () => {
    const { data } = useDataQuery(query)

    return parseTopAppsCount(data?.topAppsCount)
}
