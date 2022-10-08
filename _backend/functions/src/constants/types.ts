export type DB_ProjectStateType = {
    last_modified?: number,
    dropdown?: FIREBASE_SIZE_MENU_TYPE | undefined
    imagePos?: FIREBASE_IMAGE_POSITION_TYPE | undefined
    background?: FIREBASE_BACKGROUND_TYPE | undefined
    position?: FIREBASE_POSITION_TYPE | undefined
    style?: FIREBASE_FOREGROUND_TYPE | undefined
    texts?: FIREBASE_TEXT_TYPE | undefined
    adjustments?: FIREBASE_ADJUSTMENTS_TYPE | undefined
    thumbnail?: string
    price?: CurrenciesType
    inspirationThumbnail?: string
    inspirationName?: string
}

export type CartProductType = "project" | "frame"

export type DB_CartItemType = {
    product_id: string,
    type: CartProductType,
    title: string,
    thumbnailURL: string,
    amount: number
}

export type DB_CartObjectType = {
    [key: string]: DB_CartItemType
}

export type CartItemContainerType = DB_CartItemType & {
    currency: CurrenciesType,
    price: number
}

export type CanvasSizeType = "medium" | "small" | "large"

export type FIREBASE_SIZE_MENU_TYPE = {
    type: "dropdown",
    icon: "MdPhotoSizeSelectLarge",
    required: true,
    selected: CanvasSizeType,
    order: 0,
    options: {
        medium: {
            width: 50,
            text: "50/70cm",
            value: 0.71428571428,
            height: 70
            price: number
        },
        small: {
            width: 30,
            text: "30/40cm",
            value: 0.75,
            height: 40,
            price: number
        },
        large: {
            height: 100,
            text: "70/100cm",
            value: 0.7,
            width: 70,
            price: number
        }
    }
}

export type FIREBASE_IMAGE_POSITION_TYPE = {
    options: {
        scale: {
            min: 0.1,
            step: 0.1,
            max: 3,
            value: 1.3671875
        },
        eraser: "",
        position: {
            left: "0px",
            top: "0px"
        },
        rotate: true
    },
    type: "position"
}

export type FIREBASE_FOREGROUND_COLOR_TYPE = {
    value: string
}

export type FIREBASE_FOREGROUND_TYPE = {
    icon: "FaMagic",
    options: {
        [key: "color" | "none" | string]: DB_StyleObjectType | FIREBASE_FOREGROUND_COLOR_TYPE
    },
    selected: string,
    type: "selection",
    order: 1,
    checkbox: {
        text: "origcolors",
        value: boolean
    }
}

export type FIREBASE_POSITION_TYPE = {
    order: 20,
    icon: "FaBorderAll",
    type: "ranges",
    options: {
        rotate: {
            value: 0,
            step: 1,
            max: 180,
            min: -180
        },
        borderSize: {
            value: 4,
            buttons: {
                big: {
                    text: "Big",
                    value: 4
                },
                none: {
                    text: "None",
                    value: 0
                },
                cover: {
                    text: "Cover",
                    value: -1
                },
                small: {
                    value: 2,
                    text: "Small"
                }
            },
            max: 4,
            min: 0,
            step: 0.5
        }
    }
}

export type FIREBASE_SVG_TYPE = {
    active: boolean,
    value: string | null
}

export type FIREBASE_BACKGROUND_TYPE = {
    order: 3,
    selected: string,
    type: "drop",
    options: {
        color: {
            value: string
        },
        original: string,
        none: string,
        deeplab: BackgroundRemovalStyleType,
        background1: {
            value: string
        },
        svgurl: FIREBASE_SVG_TYPE
    },
    icon: "BsBack"
}

export type FIREBASE_TEXT_TYPE = {
    order: 4,
    options: {
        title: {
            type: "short",
            text: string,
            maxLen: 0
        },
        description: {
            type: "short",
            text: string,
            maxLen: 30
        },
        overlay: {
            maxLen: 50,
            text: string,
            is_active: true,
            type: "long"
        },
        fontfamily: {
            options: {
                [key: string]: {
                    text: string,
                    value: string
                }
            },
            selected: string,
            type: "dropdown"
        }
    },
    icon: "MdTextFields",
    font_type: string,
    type: "texts"
}

export type FIREBASE_ADJUSTMENTS_TYPE = {
    type: "ranges",
    order: "6",
    options: {
        opacity: {
            min: 0,
            max: 100,
            value: 100,
            step: 1
        },
        grayscale: {
            value: 0,
            step: 0.1,
            min: 0,
            max: 100
        },
        brightness: {
            step: 1,
            max: 200,
            min: 0,
            value: 100
        },
        blur: {
            max: 10,
            min: 0,
            value: 0,
            step: 1
        },
        invert: {
            step: 1,
            value: 0,
            max: 100,
            min: 0
        },
        saturate: {
            min: 0,
            step: 1,
            value: 100,
            max: 200
        },
        hueRotate: {
            max: 180,
            value: 1,
            step: 1,
            min: -180
        },
        contrast: {
            step: 1,
            min: 0,
            max: 200,
            value: 100
        },
        sepia: {
            value: 0,
            step: 1,
            min: 0,
            max: 100
        }
    },
    icon: "FaAdjust"
}

export type CurrencyType = "SEK"

export type CurrenciesType = {
    [key: CurrencyType | string]: number
}

export type DB_StyleObjectType = {
    styleID: string,
    styleName: string,
    styleImage?: string,
    value?: string,
    active?: boolean,
    currencies?: CurrenciesType,
    selectedCurrency?: CurrencyType
}


export type LocalizationType = 'sv'

export type LocalizationReducerType = {
    localization: LocalizationType
    currency: CurrencyType
    purchaseCountry: "SE"
}

// type: 'physical',
// reference: '19-402-USA',
// name: 'Red T-Shirt',
// quantity: 5,
// quantity_unit: 'pcs',
// unit_price: 10000,
// tax_rate: 1000,
// total_amount: 50000,
// total_discount_amount: 0,
// total_tax_amount: 4545,

export type KlarnaItemsType = {
    type: string
    reference: string
    name: string
    quantity: number
    quantity_unit: string
    unit_price: number
    tax_rate: number
    total_amount: number
    total_discount_amount: number
    total_tax_amount: number
}


export type BackgroundRemovalStyleType = DB_StyleObjectType & { active: boolean }