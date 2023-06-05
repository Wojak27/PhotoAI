import { BasePriceObjectType, DB_ProjectStateType, DB_SIZE_MENU_TYPE, DB_StyleObjectType } from "../constants/DB_TYPES";
import { PAPER_TYPES } from "../constants/constants_backend";
import { BackgroundRemovalStyleType, CanvasSizeType, CurrencyType, DB_EXCHANGE_RATES_TYPE, PriceType } from '../constants/types';

export function timeout(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// Create a function that returns time in milliseconds given a number of days or number of
// hours or number of minutes or number of seconds with only one of them being defined
// Example of an input object:
// {"days":1} or {"hours":1} or {"minutes":1} or {"seconds":1}
//
// The function will return the number of milliseconds in the given time
// only one of the parameters can be defined
export function getMillisecondsFromTimeObject(timeObject: { days?: number, hours?: number, minutes?: number, seconds?: number }) {
    let milliseconds = 0;
    if (timeObject.days) {
        milliseconds += timeObject.days * 24 * 60 * 60 * 1000;
    }
    if (timeObject.hours) {
        milliseconds += timeObject.hours * 60 * 60 * 1000;
    }
    if (timeObject.minutes) {
        milliseconds += timeObject.minutes * 60 * 1000;
    }
    if (timeObject.seconds) {
        milliseconds += timeObject.seconds * 1000;
    }
    return milliseconds;
}


export const getBasePriceID = (size: CanvasSizeType, paper?: "premium" | "classic" | "museum") => {
    switch (size) {
        case "large":
            return PAPER_TYPES.PREMIUM.LARGE
        case "medium":
            return PAPER_TYPES.PREMIUM.MEDIUM
        case "small":
            return PAPER_TYPES.PREMIUM.SMALL
    }
}



// Can't have firebase admin import if used in nextjs
// https://www.reddit.com/r/Firebase/comments/sbhg4b/firebase_and_nextjs_middleware_for_authentication/
// https://github.com/firebase/firebase-admin-node/issues/1855#issuecomment-1362105996

export const getProjectPriceFromState = (
    projectState: DB_ProjectStateType,
    style_list_object: { [key: string]: DB_StyleObjectType },
    base_price_object: BasePriceObjectType,
    exchangeRates: DB_EXCHANGE_RATES_TYPE,
    availableCurrencies: CurrencyType[],
    params?: {
        size?: CanvasSizeType | undefined,
    }
): PriceType => {
    if (!projectState?.dropdown) return { "SEK": 500 }
    const size: DB_SIZE_MENU_TYPE | undefined = projectState.dropdown
    let selectedSize: CanvasSizeType = params?.size || size.selected
    let price: PriceType = Object.assign({}, base_price_object[getBasePriceID(selectedSize)]) as PriceType
    let promo = 0
    if (base_price_object["PROMO"] && typeof base_price_object["PROMO"] === "number")
        promo = base_price_object["PROMO"]
    delete base_price_object["PROMO"]

    // @ts-ignore
    const selectedStyle: DB_StyleObjectType =
        style_list_object[projectState.style.selected]

    const bgrmStyle: BackgroundRemovalStyleType =
        projectState.background?.options.deeplab!



    if (selectedStyle?.currencies) {
        const baseSEKprice = selectedStyle.currencies["SEK"] || 0
        for (const avCurr of availableCurrencies) {
            try{
                if (avCurr !== "SEK") {
                    price[avCurr] += baseSEKprice * exchangeRates[`SEK_${avCurr}`].rate
                } else {
                    price[avCurr] += selectedStyle.currencies[avCurr]
                }
                if (promo > 0) {
                    price[avCurr] = price[avCurr] * ((100 - promo) / 100)
                }
            }catch(e){
                console.log("Error in getProjectPriceFromState", e)
                return { "SEK": 500 }
            }
        }

    }
    if (bgrmStyle?.active && style_list_object["deeplab"]?.currencies && style_list_object["deeplab"].currencies) {
        for (const avCurr of availableCurrencies) {
            try{
                if (avCurr !== "SEK") {
                    price[avCurr] += style_list_object["deeplab"].currencies[avCurr] * exchangeRates[`SEK_${avCurr}`].rate
                } else {
                    price[avCurr] += style_list_object["deeplab"].currencies[avCurr]
                }
            }catch(e){
                console.log("Error in getProjectPriceFromState", e)
                return { "SEK": 500 }
            }
        }
    }
    return price
}