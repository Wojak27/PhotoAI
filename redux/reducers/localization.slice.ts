import { ACTIONS_LOCALIZATION } from '../actions'
import { LocalizationReducerType } from '@backend_types'

export const initialLocalizationType: LocalizationReducerType = { localization: "sv", currency: "SEK", purchaseCountry: "SE" };


export default function localizationReducer(
    state = initialLocalizationType,
    action: any
): LocalizationReducerType {
    switch (action.type) {
        case ACTIONS_LOCALIZATION.SET_CURRENCY:
            return {
                ...state,
                currency: action.payload
            }
        case ACTIONS_LOCALIZATION.SET_LANGUAGE:
            return {
                ...state,
                localization: action.payload
            }
        default:
            return state
    }
}
