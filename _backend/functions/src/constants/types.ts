import { DB_CartItemType, DB_Discount, DB_StyleObjectType, DB_Translation, GelatoStatusType } from './DB_TYPES';

export interface ThresholdType {
  [currency: string]: number;
}

export type GalleryItemType = {
  src: string,
  buttonText: string,
  data: {
    inspirationID: string,
    projectID?: string,
    title?: string,
    description?: string,
    id?: number | string,
    name: string,
    inspirationName?: string,
    price: PriceType
    inspirationHoverImage?: string | null
    origStorageID?: string
  },
}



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
export const DefaultCurrencies: CurrencyType[] = [
  'SEK', 'EUR'
]

export type DB_EXCHANGE_RATES_TYPE = { [key: `${'SEK_'}${string}`]: { rate: number } }

export type PriceType = {
  [key: CurrencyType | string]: number
}
export type LocalizationType = 'sv' | 'en'
// | 'de' | 'pl'
export const Localizations: LocalizationType[] = [
  'sv', 'en'
  // , 'de', 'pl'
]

export type LocalizationSettingsType = {
  localization: LocalizationType
  currency: CurrencyType
  globalDiscount?: DB_Discount
}
export type ReduxTranslationsType = { [localeId: string]: { [objectID: string]: DB_Translation } }
export type LocalizationReducerType = LocalizationSettingsType & { rates: DB_EXCHANGE_RATES_TYPE, activeCurrencies: CurrencyType[], freeShippingThreshold: ThresholdType, translations: ReduxTranslationsType }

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

// export type KlarnaItemsType = {
//   type: string
//   reference: string
//   name: string
//   quantity: number
//   quantity_unit: string
//   unit_price: number
//   tax_rate: number
//   total_amount: number
//   total_discount_amount: number
//   total_tax_amount: number
// }

export type BackgroundRemovalStyleType = DB_StyleObjectType & {
  active: boolean
  value?: string | "NO_SEGMENTATION"
  image?: string
  currencies?: PriceType
  styleID?: string
  styleName?: string
  styleImage?: string
}

export type CartItemsObjectType = {
  [key: string]: CartItemContainerType
}

export type CartReduxStateType = {
  cartID: string
  items: CartItemsObjectType
  // KlarnaOrderID: string | null
  count: number | null
  totPrice: PriceType | null
  isCartDrawerOpen?: boolean
  last_modified: number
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


export type KLARNA_ORDER_OBJECT_TYPE = {
  billing_address: BillingAddress
  captured_amount: number
  captures: Capture[]
  created_at: string
  customer: Customer
  expires_at: string
  fraud_status: string
  initial_payment_method: InitialPaymentMethod
  klarna_reference: string
  locale: string
  merchant_data: string
  merchant_reference1: string
  merchant_reference2: string
  order_amount: number
  order_id: string
  order_lines: KlarnaOrderItemType[]
  original_order_amount: number
  purchase_country: string
  purchase_currency: string
  refunded_amount: number
  refunds: Refund[]
  remaining_authorized_amount: number
  selected_shipping_option: SelectedShippingOption
  shipping_address: BillingAddress
  status: string
}

interface SelectedShippingOption {
  carrier: string
  carrier_product: CarrierProduct
  class: string
  id: string
  location: Location
  method: string
  name: string
  price: number
  selected_addons: SelectedAddon[]
  tax_amount: number
  tax_rate: number
  timeslot: Timeslot
  tms_reference: string
  type: string
}

interface Timeslot {
  cutoff: string
  end: string
  id: string
  price: number
  start: string
}

interface SelectedAddon {
  external_id: string
  price: number
  type: string
  user_input: string
}

interface Location {
  address: Address
  id: string
  name: string
  price: number
}

interface Address {
  city: string
  country: string
  postal_code: string
  region: string
  street_address: string
  street_address__2: string
}

interface CarrierProduct {
  identifier: string
  name: string
}

interface Refund {
  credit_invoice: boolean
  description: string
  order_lines: KlarnaOrderItemType[]
  reference: string
  refund_id: string
  refunded_amount: number
  refunded_at: string
}

interface InitialPaymentMethod {
  description: string
  number_of_installments: number
  type: string
}

interface Customer {
  date_of_birth: string
  national_identification_number: string
}

interface Capture {
  billing_address: BillingAddress
  capture_id: string
  captured_amount: number
  captured_at: string
  description: string
  klarna_reference: string
  order_lines: KlarnaOrderItemType[]
  reference: string
  refunded_amount: number
  shipping_address: BillingAddress
  shipping_info: Shippinginfo[]
}

interface Shippinginfo {
  return_shipping_company: string
  return_tracking_number: string
  return_tracking_uri: string
  shipping_company: string
  shipping_method: string
  tracking_number: string
  tracking_uri: string
}

export type KlarnaDiscountType = {
  name: string;
  quantity: number;
  reference: string;
  tax_rate: number;
  total_amount: number;
  total_tax_amount: number;
  type: "physical" | "discount";
  unit_price: number;
}
export type KlarnaOrderShippingType = {
  quantity: number;
  tax_rate: number;
  name: string;
  total_amount: number;
  total_tax_amount: number;
  unit_price: number;
  type: string;
};

export type KlarnaOrderItemType = {
  type: string
  name: string
  product_identifiers: Productidentifiers
  product_url: string
  quantity: number
  quantity_unit: string
  reference: string
  tax_rate: number
  total_amount: number
  total_discount_amount: number
  total_tax_amount: number
  unit_price: number
  image_url?: string
  merchant_data?: string
  subscription?: Subscription
}

interface Subscription {
  interval: string
  interval_count: number
  name: string
}

interface Productidentifiers {
  brand: string
  size: string
  category_path?: string
  color?: string
  global_trade_item_number?: string
  manufacturer_part_number?: string
}

export interface BillingAddress {
  attention: string
  city: string
  country: string
  email: string
  family_name: string
  given_name: string
  organization_name: string
  phone: string
  postal_code: string
  region: string
  street_address: string
  street_address2: string
  title: string
}

export interface GELATO_ORDER_REQUEST_TYPE {
  orderType: "order" | "draft"
  orderReferenceId: string
  customerReferenceId: string
  currency: string
  items: GelatoItemRequest[]
  shipmentMethodUid: GelatoShippingMethodType
  shippingAddress: ShippingAddressRequest
  returnAddress?: ReturnAddressRequest
}

interface ReturnAddressRequest {
  companyName: string
}

interface ShippingAddressRequest {
  companyName?: string
  firstName: string
  lastName: string
  addressLine1: string
  addressLine2?: string
  state?: string
  city: string
  postCode: string
  country: string
  email: string
  phone?: string
}

export interface GelatoItemRequest {
  itemReferenceId: string
  productUid: string
  files: GelatoFile[]
  quantity: number
}

interface GelatoFile {
  type: "default"
  url: string
}

export interface GELATO_ORDER_RESPONSE_TYPE {
  id: string
  clientId: string
  orderReferenceId: string
  customerReferenceId: string
  fulfillmentStatus: string
  financialStatus: string
  currency: string
  shippingAddress: ShippingAddress
  items: GelatoItemResponse[]
  shipment: Shipment
  receipts: Receipt[]
  createdAt: string
  refusalReason?: any
  channel: string
  storeId?: any
  orderedByUserId?: any
  orderType: string
  metadata: any[]
  billingEntity: BillingEntity
  retailCurrency?: any
  paymentMethodType?: any
  paymentMethodId?: any
  orderedAt: string
  updatedAt: string
  connectedOrderIds: string[]
  discounts: Discount[]
  returnAddress: ReturnAddress
  iossNumber?: any
  refusalReasonCode?: any
}

interface ReturnAddress {
  id: string
  country?: any
  addressLine1?: any
  addressLine2?: any
  city?: any
  postCode?: any
  state?: any
  email?: any
  phone?: any
  companyName: string
}

interface Discount {
  id: string
  type: string
  code?: any
  discountId: string
  title: string
  expireAt?: any
  status: string
}

interface Receipt {
  id: string
  orderId: string
  type: string
  currency: string
  items: Item2[]
  createdAt: string
  updatedAt: string
  receiptNumber: string
  billingEntity: BillingEntity
  billingTag: string
  transactionType: string
  productsPriceInitial: number
  productsPriceDiscount: number
  productsPrice: number
  productsPriceVat: number
  productsPriceInclVat: number
  shippingPriceInitial: number
  shippingPriceDiscount: number
  shippingPrice: number
  shippingPriceVat: number
  shippingPriceInclVat: number
  packagingPriceInitial: number
  packagingPriceDiscount: number
  packagingPrice: number
  packagingPriceVat: number
  packagingPriceInclVat: number
  discount: number
  discountVat: number
  discountInclVat: number
  totalInitial: number
  total: number
  totalVat: number
  totalInclVat: number
}

interface BillingEntity {
  id: number
  companyName: string
  companyNumber: string
  companyVatNumber: string
  companyVatNumbers: any[]
  countryIsoCode: string
  country: string
  recipientName: string
  addressLine1: string
  addressLine2?: any
  city: string
  postCode: string
  stateCode: string
  state: string
  email: string
  phone: string
  currencyIsoCode: string
  currency: string
  status: number
  iossNumber?: any
}

interface Item2 {
  id: string
  receiptId: string
  orderId?: any
  clientId: string
  type: string
  referenceId: string
  title: string
  currency: string
  priceBase: number
  amount: number
  priceInitial: number
  discount: number
  price: number
  vat: number
  priceInclVat: number
  pricePlanId?: string
  createdAt: string
  updatedAt: string
}

interface Shipment {
  id: string
  orderProductId?: any
  shippingAddressId: string
  promiseUid: string
  packageCount: number
  shipmentMethodUid: string
  shipmentMethodName: string
  isCheapest: boolean
  minDeliveryDays: number
  maxDeliveryDays: number
  minDeliveryDate: string
  maxDeliveryDate: string
  totalWeight: number
  price: number
  status?: any
  packages: any[]
  fulfillmentCountry: string
  fulfillmentFacilityId: string
  retailShippingPriceInclVat?: any
}

interface GelatoItemResponse {
  id: string
  itemReferenceId: string
  productUid: string
  storeProductVariantId?: any
  storeProductId?: any
  files: GelatoFile[]
  processedFileUrl?: any
  quantity: number
  options: any[]
  category: string
  productCategoryUid: string
  productTypeUid: string
  productNameUid: string
  productName: string
  fulfillmentStatus: string
  pageCount?: any
  printJobs: any[]
  eventLog: any[]
  previews: any[]
  designId?: any
  productFileMimeType: string
  finalProductUid: string
  metadata: any[]
  retailPriceInclVat?: any
  attributes: Attribute[]
  itemReferenceName?: any
  isIgnored: boolean
  price: number
  customTrim?: any
  fileUrl: string
}

interface Attribute {
  name: string
  title: string
  value: string
  formattedValue: string
}

interface ShippingAddress {
  id: string
  orderId: string
  country: string
  firstName: string
  lastName: string
  companyName: string
  addressLine1: string
  addressLine2: string
  city: string
  postCode: string
  state: string
  email: string
  phone: string
  isBusiness: boolean
  federalTaxId?: any
  stateTaxId?: any
  registrationState?: any
}

export type Gallery_SubsectionComponent = {
  id: string
  converImage: string | null
  hoverImage: string | null
  name: string
  nameID?: string // Identifier for translations
  order?: number
  inspirations: GalleryItemType[]
}

export type GalleryPageType = { [key: string]: Gallery_SubsectionComponent }


export type LogType = "ERROR" | "INFO"

export type DefaultLogEntry = {
  message: string,
  error: string | null,
  param?: string,
  type: LogType
}

export type FulfillmentStatusType = "FULFILLED" | "UNFULFILLED" | "FAILED"
export type ProjectsFulfillmentStatusType = {
  [key: string]: "PENDING" | "FAILED" | { pdfUrl: string }
}

export type GelatoClassicMattePosterVerType =
  "flat_300x400-mm-12x16-inch_170-gsm-65lb-uncoated_4-0_ver" |
  "flat_500x700-mm-20x28-inch_170-gsm-65lb-uncoated_4-0_ver" |
  "flat_700x1000-mm-28x40-inch_170-gsm-65lb-uncoated_4-0_ver"

export type GelatoPremiumMattePosterVerType =
  "flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver" |
  "flat_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_ver" |
  "flat_700x1000-mm-28x40-inch_200-gsm-80lb-uncoated_4-0_ver"

export type GelatoMuseumPosterVerType =
  "flat_300x400-mm-12x16-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver" |
  "flat_500x700-mm-20x28-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver" |
  "flat_700x1000-mm-28x40-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_ver"

export type GelatoClassicMattePosterHorType =
  "flat_400x300-mm-16x12-inch_170-gsm-65lb-uncoated_4-0_hor" |
  "flat_700x500-mm-28x20-inch_170-gsm-65lb-uncoated_4-0_hor" |
  "flat_1000x700-mm-40x28-inch_170-gsm-65lb-uncoated_4-0_hor"

export type GelatoPremiumMattePosterHorType =
  "flat_400x300-mm-16x12-inch_200-gsm-80lb-uncoated_4-0_hor" |
  "flat_700x500-mm-28x20-inch_200-gsm-80lb-uncoated_4-0_hor" |
  "flat_1000x700-mm-40x28-inch_200-gsm-80lb-uncoated_4-0_hor"

export type GelatoMuseumPosterHorType =
  "flat_400x300-mm-16x12-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor" |
  "flat_700x500-mm-28x20-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor" |
  "flat_1000x700-mm-40x28-inch_250-gsm-100lb-uncoated-offwhite-archival_4-0_hor"

export type GelatoShippingMethodType = "normal" | "express"


export type EmailItemTypes = {
  name: string,
  quantity: string,
  price: string,
  size: CanvasSizeText | string
  imageUrl: string,
  total?: string,
}

export type OrderConfirmationEmailType = {
  first_name: string,
  last_name: string,
  address_line_1: string,
  address_line_2?: string,
  postal_code: string,
  city: string,
  country: string,
  order_number: string,
  items: EmailItemTypes[],
  order_total: string,
  order_tax: string,
  order_currency: CurrencyType,
  order_date: string,
  billing_first_name: string,
  billing_last_name: string,
  billing_address_line_1: string,
  billing_address_line_2?: string,
  billing_postal_code: string,
  billing_city: string,
  billing_country: string,
  current_year: number,
  email: string,
}

export type OrderSentEmailType = OrderConfirmationEmailType & {
  tracking: { url: string, number: string }[],
}

export type CRON_DELETE_PROJECT_RETURN_TYPE = "DELETED" | "NOT DELETED VALID TIME" | "DELETED, VALID TIME" | "DELETED, FILES SAVED, USING FINAL INSPIRATION FILES" | "FUNCTION FINISHED" | "NOT DELETED, FINAL INSPIRATION"


export type GetProjectFromID_Type = {
  projectID: string,
  isUserProject: boolean,
}

export interface GelatoStatusUpdateType {
  id: string;
  object: string;
  orderReferenceId: string;
  orderId: string;
  storeId: null;
  fulfillmentStatus: GelatoStatusType;
  comment: string;
  items: GelatoItem[];
}

export interface GelatoItem {
  itemReferenceId: string;
  fulfillmentStatus: string;
  fulfillments: GelatoFulfillment[];
}

export interface GelatoFulfillment {
  trackingCode: string;
  trackingUrl: string;
  shipmentMethodName: string;
  shipmentMethodUid: string;
  fulfillmentCountry: string;
  fulfillmentStateProvince: string;
  fulfillmentFacilityId: string;
}


export interface KlarnaCaptureType {
  captured_amount: number;
  description: GelatoStatusType;
  order_lines?: OrderLine[];
  reference: string;
  shipping_delay: number;
  shipping_info: ShippingInfo[];
}

export interface OrderLine {
  image_url: string;
  merchant_data: string;
  name: string;
  product_identifiers: ProductIdentifiers;
  product_url: string;
  quantity: number;
  quantity_unit: string;
  reference: string;
  subscription?: KlarnaSubscription;
  tax_rate: number;
  total_amount: number;
  total_discount_amount: number;
  total_tax_amount: number;
  type: string;
  unit_price: number;
}

export interface ProductIdentifiers {
  brand: string;
  category_path: string;
  color: string;
  global_trade_item_number: string;
  manufacturer_part_number: string;
  size: string;
}

export interface KlarnaSubscription {
  interval: string;
  interval_count: number;
  name: string;
}

export interface ShippingInfo {
  return_shipping_company: string;
  return_tracking_number: string;
  return_tracking_uri: string;
  shipping_company: string;
  shipping_method: string;
  tracking_number: string;
  tracking_uri: string;
}


export type SupportTypeType =
  | 'suggestion'
  | 'order'
  | 'delivery'
  | 'print_quality'


export type SupportEmailContentType = {
  userEmail: string
  emailText: string
  userFirstName: string
  emailHeader: string
  typeOfSupport: SupportTypeType
  orderNumber?: string
}