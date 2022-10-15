import { ACTIONS_LOCALIZATION } from '../actions'
import { LocalizationReducerType } from '@backend_types'
import { AnyAction } from '@reduxjs/toolkit';

export const initialLocalizationType: LocalizationReducerType = { localization: "sv", currency: "SEK", purchaseCountry: "SE" };


export default function localizationReducer(
    state = initialLocalizationType,
    action: AnyAction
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
