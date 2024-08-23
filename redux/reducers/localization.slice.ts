import { ACTIONS_LOCALIZATION } from '../actions'
import { CurrencyType, DB_EXCHANGE_RATES_TYPE, LocalizationReducerType, LocalizationType } from '@backend_types'
import store from '@redux/store'
import { AnyAction } from '@reduxjs/toolkit';
import Router from 'next/router';

export const initialLocalizationType: LocalizationReducerType = { localization: "sv", currency: "SEK", rates: {}, activeCurrencies: [], freeShippingThreshold: {}, translations: {} };


export default function localizationReducer(
    state = initialLocalizationType,
    action: AnyAction
): LocalizationReducerType {
    switch (action.type) {
        case ACTIONS_LOCALIZATION.SET_TRANSLATIONS:
            return {
                ...state,
                translations: Object.keys(action.payload).reduce((updatedTranslations, localeId) => {
                    updatedTranslations[localeId] = {
                        ...state.translations[localeId],
                        ...action.payload[localeId]
                    };
                    return updatedTranslations;
                }, { ...state.translations })
            }
        case ACTIONS_LOCALIZATION.SET_CURRENCY:
            return {
                ...state,
                currency: action.payload
            }
        case ACTIONS_LOCALIZATION.SET_ACTIVE_CURRENCIES:
            return {
                ...state,
                activeCurrencies: action.payload
            }
        case ACTIONS_LOCALIZATION.SET_LANGUAGE:
            return {
                ...state,
                localization: action.payload
            }
        case ACTIONS_LOCALIZATION.SET_RATES:
            return {
                ...state,
                rates: action.payload
            }
        case ACTIONS_LOCALIZATION.SET_GLOBAL_DISCOUNT:
            return {
                ...state,
                globalDiscount: action.payload
            }
        case ACTIONS_LOCALIZATION.UPDATE_FREE_SHIPPING_THRESHOLD:
            return {
                ...state,
                freeShippingThreshold: action.payload
            }
        default:
            return state
    }
}

export const ReduxSlice_Localization = {
    setCurrency: function (newCurrency: CurrencyType) {
        const router = Router
        const dispatch = store.dispatch
        dispatch({ type: ACTIONS_LOCALIZATION.SET_CURRENCY, payload: newCurrency })
        router.replace({
            pathname: router.pathname,
            query: { ...router.query, curr: newCurrency },
        }, undefined, { shallow: true });
    },
    setLanguage: function (newLanguage: LocalizationType) {
        const dispatch = store.dispatch
        dispatch({ type: ACTIONS_LOCALIZATION.SET_LANGUAGE, payload: newLanguage })
    },
    setExchangeRates: function (newRates: DB_EXCHANGE_RATES_TYPE) {
        const dispatch = store.dispatch
        dispatch({ type: ACTIONS_LOCALIZATION.SET_RATES, payload: newRates })
    },
    setActiveCurrencies: function (newActiveCurrencies: CurrencyType[]) {
        const dispatch = store.dispatch
        dispatch({ type: ACTIONS_LOCALIZATION.SET_ACTIVE_CURRENCIES, payload: newActiveCurrencies })
    },
    setGlobalDiscount: function (newGlobalDiscount: CurrencyType[]) {
        const dispatch = store.dispatch
        dispatch({ type: ACTIONS_LOCALIZATION.SET_GLOBAL_DISCOUNT, payload: newGlobalDiscount })
    }
}
