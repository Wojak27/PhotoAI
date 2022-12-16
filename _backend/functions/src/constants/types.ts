import { DB_CartItemType, DB_StyleObjectType } from "./DB_TYPES"

export type ErrorType = {
  error: string
}

export type Editor_Modes = "bg" | "inspiration"

export type CartProductType = 'project' | 'frame'

export type PosterSizeType = {
  type: CanvasSizeType
  text: CanvasSizeText
}

export type CartItemContainerType = DB_CartItemType & {
  currency?: PriceType
  title: string
  thumbnailURL: string
  price: PriceType
  size: PosterSizeType
}

export type CanvasSizeType = 'medium' | 'small' | 'large'
export type CanvasSizeText = '50 x 70cm' | '30 x 40cm' | '70 x 100cm'


export type CurrencyType = 'SEK' | 'EUR'
export const Currencies: CurrencyType[] = [
  'SEK', 'EUR'
]

export type PriceType = {
  [key: CurrencyType | string]: number
}
export type LocalizationType = 'sv' | 'en' | 'de' | 'pl'
export const Localizations: LocalizationType[] = [
  'sv', 'en', 'de', 'pl'
]

export type LocalizationReducerType = {
  localization: LocalizationType
  currency: CurrencyType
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

export type BackgroundRemovalStyleType = DB_StyleObjectType & {
  active: boolean
}

export type CartItemsObjectType = {
  [key: string]: CartItemContainerType
}

export type CartReduxStateType = {
  cartID: string
  items: CartItemsObjectType
  KlarnaOrderID: string | null
  count: number | null
  totPrice: PriceType | null
  last_modified: number,
}

export type RESPONSE_TYPE_PROJECT_ADDED = {
  cartState: CartReduxStateType | null
  newProjectURL: string
}

export type CALL_TYPE_PROJECT_ADDED = {
  cartID?: string
  currentProjectID: string
  currentProjectObject: string
}