import { ACTIONS_LOCALIZATION } from '../actions'
import { CurrencyType, LocalizationReducerType, LocalizationType } from '@backend_types'
import store from '@redux/store'
import { AnyAction } from '@reduxjs/toolkit';

export const initialLocalizationType: LocalizationReducerType = { localization: "sv", currency: "SEK" };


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

export const ReduxSlice_Localization = {
    setCurrency:function(newCurrency:CurrencyType){
        const dispatch = store.dispatch
        dispatch({type:ACTIONS_LOCALIZATION.SET_CURRENCY, payload:newCurrency})
    },
    setLanguage:function(newLanguage:LocalizationType){
        const dispatch = store.dispatch
        dispatch({type:ACTIONS_LOCALIZATION.SET_LANGUAGE, payload:newLanguage})
    }
}
