import { CurrencyType } from "./types";

export const DB_Allowed_Currencies: CurrencyType[] = ["SEK"]

export const INCH_FOR_MM = 0.03937007874
export const PRINT_DPI = 150

export const PAPER_TYPES = {
    PREMIUM:{
        SMALL: "premium_300x400",
        MEDIUM: "premium_500x700",
        LARGE: "premium_700x1000",
    }
}

export const GELATTO_ITEMS = {
    VERTICAL: {
        CLASSIC_MATE: {
            SMALL: "flat_300x400-mm-12x16-inch_170-gsm-65lb-uncoated_4-0_ver",
            MEDIUM: "flat_500x700-mm-20x28-inch_170-gsm-65lb-uncoated_4-0_ver",
            LARGE: "flat_700x1000-mm-28x40-inch_170-gsm-65lb-uncoated_4-0_ver",
        },
        PREMIUM_MATE: {
            SMALL: "flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver",
            MEDIUM: "flat_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_ver",
            LARGE: "flat_700x1000-mm-28x40-inch_200-gsm-80lb-uncoated_4-0_ver",
        },
        MUSEUM: {
            SMALL: "flat_300x400-mm-12x16-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver",
            MEDIUM: "flat_500x700-mm-20x28-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver",
            LARGE: "flat_700x1000-mm-28x40-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver",
        }
    },
    HORIZONTAL: {
        CLASSIC_MATE: {
            SMALL: "flat_400x300-mm-16x12-inch_170-gsm-65lb-uncoated_4-0_hor",
            MEDIUM: "flat_700x500-mm-28x20-inch_170-gsm-65lb-uncoated_4-0_hor",
            LARGE: "flat_1000x700-mm-40x28-inch_170-gsm-65lb-uncoated_4-0_hor",
        },
        PREMIUM_MATE: {
            SMALL: "flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_hor",
            MEDIUM: "flat_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_hor",
            LARGE: "flat_700x1000-mm-28x40-inch_200-gsm-80lb-uncoated_4-0_hor",
        },
        MUSEUM: {
            SMALL: "flat_300x400-mm-12x16-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor",
            MEDIUM: "flat_500x700-mm-20x28-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor",
            LARGE: "flat_700x1000-mm-28x40-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor",
        }
    }
}