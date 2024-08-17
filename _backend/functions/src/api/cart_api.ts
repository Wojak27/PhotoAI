import { DocumentSnapshot } from 'firebase-functions/v1/firestore'
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore'
import {
  getCartItemsFromID,
  getCartItemsLengthFromID,
  getPriceAndItemsFromCartIDAndLocalization,
  getCartSnapshot,
  createNewEmptyCart,
  getCartReduxStateFrom_DB_State,
  isProjectIDValid,
  Cart_SaveProjectSettingsAndReturnCart,
} from '../helper_functions/cart_api_helper'
import admin from 'firebase-admin';
// @ts-ignore
import formidable from 'formidable-serverless'
import axios from 'axios'
import { getTaxProcentage } from '../helper_functions/cart_api_helper'
import {
  CartReduxStateType,
  CurrencyType,
  ErrorType,
  LocalizationReducerType,
  LocalizationSettingsType,
  LocalizationType,
  PriceType,
  RESPONSE_TYPE_PROJECT_ADDED,
  ThresholdType,
} from '../constants/types'
import { Request, Response } from 'express'
import { Editor_CreateUserProjectID, doesInspirationExistWithID, doesUserProjectExistWithID } from '../util/editor_util';
import { DB_CartItemsObjectType, DB_CartState, DB_ProjectStateType, BasePriceObjectType, DB_StyleObjectType, DB_Discount } from '../constants/DB_TYPES';
import { DatabaseHandler } from '../misc/firebase_db';

/**
 * Adds the item to the cart and returns the current state of the cart 
 * with CartStateType type
 * 
 * If the item already exists, the endpoint returns the current cart state
 * 
 * If item does exists, but not the cart a new cartID gets generated and
 * added to the request as CartStateType type
 * 
 * @param req {
 *  params: cartID,
 *  formData: {
 *    item: string, product_id
 *  }
 * }
 * @param res 
 * @returns 
 */

export const API_Cart_AddItemToCart = async (req: Request, res: Response<CartReduxStateType | ErrorType>) => {
  // TODO: write this function
  const cartID: string = req.params.cartID || ""
  const db = admin.firestore()
  const cartRef = await db.collection(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS).doc(cartID).get()
  if (!cartRef.exists) {
    // Create a new cart and add items if the cart does not exist
    return API_Cart_GetCartItemsFromID(req, res)
  }
  const items: DB_CartItemsObjectType = await getCartItemsFromID(cartID) as DB_CartItemsObjectType;

  var form = new formidable.IncomingForm()
  let itemId
  // TODO: Fix overwrite of items in firestore
  return form.parse(req, async (_err: any, fields: any, _files: any) => {
    itemId = fields.item
    if (!itemId) return res.status(500).send({ error: `No valid itemId: ${itemId}` })
    // TODO: fix the check
    if (items[itemId]) {
      return API_Cart_GetCartItemsFromID(req, res)
    }
    items[itemId] = {
      product_id: itemId,
      amount: 1,
      type: "project"
    }

    const dict: DB_CartState = {
      ...cartRef.data() as DB_CartState,
      items: items,
    }
    try {
      await cartRef.ref.set(dict)
      return API_Cart_GetCartItemsFromID(req, res)

    } catch (e: any) {
      return res.status(500).send({
        error: "Failed to add item " + itemId + " to cart " + e
      })
    }
  })
}


/**
 * API_Cart_AddCurrentProjectToCart
 * **********************************
 * @returns {RESPONSE_TYPE_PROJECT_ADDED}
 * The function returns the current cartState read
 * from DB, but also returns a rendered thumbnail for the cart
 * 
 * 1. Validate if the projectID is inspiration or user project
 * 
 * 2. If the project is user project
 *    1. Update the projects state
 *    2. Save to cart and send the updated cart state
 * 
 * 3. If the project is an inspiration
 *    1. Create an id for the project
 *    2. Save the project state with the project id in a new document
 * @param req 
 * @param res 
 */
export const API_Cart_AddCurrentProjectToCart = async (req: Request, res: Response<CartReduxStateType | ErrorType>): Promise<Response<RESPONSE_TYPE_PROJECT_ADDED | ErrorType>> => {
  /** Input:
   * currentProjectID: string,
   * cartID: cartID === "" ? undefined : cartID,
   * currentProjectObject: JSON.stringify(currentProjectObject)
   */

  let locale: string = req.query.loc as string || "sv"
  let currency: string = req.query.curr as CurrencyType || "SEK"
  const localization: LocalizationSettingsType = {
    localization: locale as LocalizationType,
    currency: currency as CurrencyType
  }

  const form = new formidable.IncomingForm()

  return form.parse(req, async (_err: any, fields: { currentProjectID: string, cartID: string | undefined, currentProjectObject: string, duplicate?: boolean }, _files: any) => {
    const projectID: string = fields.currentProjectID;
    const cartID: string | null = fields.cartID || null;
    const projectSettings: DB_ProjectStateType = JSON.parse(fields.currentProjectObject) as DB_ProjectStateType
    const duplicate = fields.duplicate || false

    if (!projectID || !projectSettings) {
      return res.status(401).send({ error: "Missing parameters" })
    }
    /**
     * Validate id the project exists on id
     * That applies even if the user is duplicating the inspiration, validate the inspiration then
     */

    const db = admin.firestore()

    const isProjectID = isProjectIDValid(projectID)
    if (!isProjectID) return res.status(401).send({ error: "Invalid project name " + projectID })
    const isInspiration = projectID.includes("_inspiration") ? true : false
    let pID = projectID
    if (!isInspiration) {
      // Already existing user project
      // Just save the current project settings and then return the cart

      // Check if the inspiration exists
      pID = projectID
      const doesProjectExistOnID = await doesUserProjectExistWithID(pID)
      if (!doesProjectExistOnID) return res.status(403).send({ error: "Project does not exist " + projectID })
      if (duplicate) {
        pID = Editor_CreateUserProjectID()
        projectSettings.params = {
          shouldCompute: false
        }
      }
    } else {
      // Project made from original inspiration
      // Create project with the settings sent, just edit the id 
      // and then return the cart

      // Check if the inspiration exists
      const doesInspirationExistOnID = await doesInspirationExistWithID(pID)
      pID = Editor_CreateUserProjectID()
      if (!doesInspirationExistOnID) return res.status(403).send({ error: "Inspiration does not exist " + pID })
    }
    return Cart_SaveProjectSettingsAndReturnCart(pID, projectSettings, db, cartID, res, localization, duplicate)
  })
}

/**
 * Remove item from cart
 * 
 * If cart not exists, return a new empty cart
 * 
 * If exists and item not in the cart, return the original cart object
 * 
 * If item exists on cart delete the item and return updated object
 * 
 * In:
 * 
 * /:cartID
 * 
 * @returns {CartReduxStateType}
 * @param req Request from express we recieve
 * @param res Response to the request we sent
 */



export const API_Cart_RemoveItemFromCart = async (req: Request, res: Response<CartReduxStateType | ErrorType>): Promise<Response<CartReduxStateType | ErrorType>> => {
  const cartID: string = req.params.cartID
  console.log('delete cart item', cartID)
  const cartRef: DocumentSnapshot = await getCartSnapshot(cartID)
  if (!cartRef.exists) return res.status(500).send(createNewEmptyCart())
  const dbCartState: DB_CartState = cartRef.data() as DB_CartState
  const tmp: DB_CartItemsObjectType = dbCartState.items

  var form = new formidable.IncomingForm()
  let itemId
  // TODO: Fix overwrite of items in firestore
  return form.parse(req, async (_err: any, fields: { localization: LocalizationReducerType, itemId: string }, _files: any) => {
    itemId = fields.itemId
    let localization: LocalizationSettingsType = fields.localization

    // Give default settings if localization is not set
    if (!localization) {
      localization = {
        currency: "SEK",
        localization: "sv"
      }
    }

    if (!itemId) return res.status(200).send()
    if (!tmp[itemId]) {
      return res.status(200).send({ error: `Item ${itemId} not found in cart` })
    }
    console.log('Deleted ', itemId, " from cart ", cartID)
    delete tmp[itemId]

    const new_DB_CartState: DB_CartState = {
      ...cartRef.data() as DB_CartState,
      items: tmp,
    }
    const new_Redux_CartState = await getCartReduxStateFrom_DB_State(new_DB_CartState, localization)

    await cartRef.ref.set(new_DB_CartState)
    return res.status(200).send(new_Redux_CartState)
  })
}


/**
 * Get current state of the cart in the Database and return it to frontend
 * 
 * In the case when the cartID does not exist, return em
 * @param req 
 * @param res 
 */

export const API_Cart_GetCartItemsFromID = async (req: Request, res: Response<CartReduxStateType | ErrorType>) => {
  let cartID = req.params.cartID;
  if (!cartID) {
    return res.status(200).send(createNewEmptyCart())
  }
  const cartRef = await getCartSnapshot(cartID.toString())

  const locale: string = req.query.loc as string || "sv"
  const currency: string = req.query.curr as string || "SEK"
  const localization: LocalizationSettingsType = {
    currency: currency as CurrencyType,
    localization: locale as LocalizationType
  }

  // Get the cart table in Firebase
  // if cart document exists, return it
  if (cartRef.exists) {
    const dbCartState: DB_CartState = cartRef.data() as DB_CartState
    const new_Redux_CartState: CartReduxStateType = await getCartReduxStateFrom_DB_State(dbCartState, localization)

    return res.status(200).send(new_Redux_CartState)
  }
  return res.status(200).send(createNewEmptyCart())
}

export const API_UpdateItemAmount_In_CartObject = async (
  req: any,
  res: any
) => {
  const uid: string = req.params.uid
  console.log('Update item', uid)
  const cartRef: DocumentSnapshot = await getCartSnapshot(uid)
  if (!cartRef.exists) return res.status(500).send('Cart not found')
  let tmp: DB_CartItemsObjectType = cartRef.get('items')
  // console.log('tmp:', tmp)

  var form = new formidable.IncomingForm()
  form.parse(req, async (_err: any, fields: any, _files: any) => {
    const itemId = fields.itemId
    // TODO: Create doesProjectExist function
    if (!itemId) return res.status(500).send(`No valid itemId: ${itemId}`)
    if (!tmp[itemId]) {
      return res.status(200).send(`Item ${itemId} not found`)
    }
    const newAmount = fields.newAmount
    tmp[itemId] = { ...tmp[itemId], amount: newAmount }

    const dict = {
      ...cartRef.data(),
      items: tmp,
      total: getCartItemsLengthFromID(uid),
      last_modified: Date.now(),
    }

    await cartRef.ref.set(dict)
  })
  return res.status(200).send({ items: tmp })
}

// /projectID?loc=sv
export const API_Cart_GetKlarnaConfirmationIFrame = async (req: any, response: any) => {
  console.log('Get klarna iframe')
  // Create a klarna Iframe based on the cart provided
  // TODO: Make a function for getting a price for a project
  // TODO: Make automatic price calc on project update
  const orderID = req.params.orderID

  try {
    const res = await axios({
      method: 'get',
      url: process.env.KLARNA_BASE_URL + '/checkout/v3/orders/' + orderID,
      auth: {
        // TODO: This should be an env variable
        username: process.env.KLARNA_API_USERNAME as string,
        password: process.env.KLARNA_API_PASS as string,
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
    })
    // console.log('REs: ', res)
    return response.status(200).send({
      iframe: res.data.html_snippet,
    })
  } catch (error: any) {
    return response.status(500).send({
      error: "Failed to create Klarna iFrame: " + error
    })
  }

}


// /projectID?loc=sv
export const API_GetKlarnaIFrame = async (req: any, response: any) => {
  console.log('Get klarna iframe')
  // Create a klarna Iframe based on the cart provided
  const cartID = req.params.cartID
  const locale = req.query.locale
  const currency = req.query.currency
  const purchaseCountry = req.query.country
  const [basePriceList, thresholdDoc] = await Promise.all([
    DatabaseHandler.getDocumentsFromCollection(FIRESTORE_COLLECTION.BASE_PRICES._),
    (await admin.firestore().doc(FIRESTORE_COLLECTION.SETTINGS.FREE_SHIPPING_THRESHOLD).get()).data()
  ]);

  if (!basePriceList || basePriceList.length === 0) return response.status(200).send({
    error: 'No base price list found',
  })
  // basePriceList[0].snapshot.data()
  let basePriceObject: BasePriceObjectType = {}
  basePriceList.forEach((doc: any) => {
    basePriceObject = {
      ...basePriceObject,
      [doc.id]: doc.snapshot.data()
    }
  })
  const freeShippingThreshold = thresholdDoc ? thresholdDoc as ThresholdType : null

  // Check if a discount code is provided
  const discountCode = req.query.discountCode;
  let discount = null;

  if (discountCode) {
    // Fetch the discount code from Firestore
    discount = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.DISCOUNTS._, {
      queries: [{
        field: "code",
        operator: "==",
        value: discountCode
      }]
    }) as DB_Discount | null;
    // @ts-ignore
    if (discount && (discount.endDate.toDate() < Date.now() || discount.startDate.toDate() > Date.now())) {
      discount = null;
    }
    // TODO: Fix this
    // if(discount && discount.maxUses !== 0 && (discount?.maxUses || 0) <= (discount?.uses || 0)) {
    //   discount = null;
    // }
  }

  const stylesListLegacy = await DatabaseHandler.getDocumentsFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY)
  const stylesListImage = await DatabaseHandler.getDocumentsFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES)
  if (!stylesListLegacy || stylesListLegacy.length === 0) return response.status(200).send({
    error: 'No styles found',
  })
  if (!stylesListImage || stylesListImage.length === 0) return response.status(200).send({
    error: 'No styles found',
  })
  const stylesList = stylesListLegacy.concat(stylesListImage)
  if (!stylesList || stylesList.length === 0) return response.status(200).send({
    error: 'No styles found',
  })
  let stylesObject: { [key: string]: DB_StyleObjectType } = {}
  stylesList.forEach((doc: any) => {
    stylesObject = {
      ...stylesObject,
      [doc.id]: doc.snapshot.data()
    }
  })

  let [totPrice, purchasedItems] = await getPriceAndItemsFromCartIDAndLocalization(cartID, currency, stylesObject, basePriceObject)
  if (!totPrice || !purchasedItems) return response.status(200).send({
    error: "Failed to create Klarna iFrame: "
  })

  if (discount) {
    let discountAmount = 0;
    // Process the discount code
    if (discount.type === 'percent') {
      // Calculate the new total price
      discountAmount = -(totPrice * (discount.value / 100));
    } else if (discount.type === 'currency') {
      // Calculate the new total price
      discountAmount = -discount.value;
    }
    purchasedItems.push({
      "type": "physical",
      "reference": discount.code,
      "name": discount.code + " discount",
      "quantity": 1,
      "tax_rate": getTaxProcentage('SE') * 10000,
      "total_amount": Math.floor(discountAmount * 100),
      "total_tax_amount": Math.floor((discountAmount! - (discountAmount!) / (1 + getTaxProcentage('SE'))) * 100),
      "unit_price": Math.floor(discountAmount * 100)
    })
    totPrice = totPrice + discountAmount;

  }



  if (totPrice <= 0) {
    return response.status(200).send({
      error: 'Price equal or less than 0',
    })
  }
  // Handle shipping based on threshold
  let shippingC: PriceType = Object.assign({}, basePriceObject["SHIPPING"]) as PriceType

  if (freeShippingThreshold && !(totPrice >= freeShippingThreshold[currency])) {
    const shippingCost = shippingC[currency] * 100
    const shippingTaxAmount = (shippingCost - shippingCost / (getTaxProcentage('SE') + 1))
    totPrice += shippingC[currency]
    const shippingItem = {
      "type": "shipping_fee",
      "reference": "SHIPPING",
      "name": "Shipping",
      "quantity": 1,
      "tax_rate": getTaxProcentage('SE') * 10000,
      "total_amount": Math.round(shippingCost),
      "total_tax_amount": shippingTaxAmount,
      "unit_price": Math.round(shippingCost)
    }
    purchasedItems.push(shippingItem)
  }
  /**
   * shipping countries
   *  ["AD", "AE", "AG", "AI", "AL", "AM", "AQ", "AR", "AS", "AT", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BE", "BF", "BG", "BH", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BW", "BY", "BZ", "CA", "CF", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CU", "CV", "CW", "CX", "CY", "CZ", "DE", "DJ", "DK", "DM", "DO", "DZ", "EC", "EE", "EG", "ER", "ES", "ET", "FI", "FJ", "FK", "FM", "FO", "FR", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GR", "GS", "GT", "GU", "GY", "HK", "HN", "HR", "HU", "ID", "IE", "IL", "IM", "IN", "IS", "IT", "JE", "JM", "JO", "JP", "KE", "KG", "KI", "KM", "KN", "KR", "KW", "KY", "KZ", "LA", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LT", "LU", "LV", "MA", "MC", "MD", "ME", "MF", "MG", "MH", "MK", "MK", "ML", "MM", "MN", "MO", "MP", "MQ", "MR", "MT", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NF", "NG", "NI", "NL", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PL", "PM", "PR", "PS", "PT", "PW", "PY", "QA", "RE", "RO", "RS", "RU", "RW", "SA", "SB", "SC", "SE", "SG", "SH", "SI", "SJ", "SK", "SL", "SM", "SN", "SR", "ST", "SV", "SX", "SZ", "TC", "TF", "TG", "TH", "TJ", "TK", "TL", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "UM", "US", "UY", "UZ", "VA", "VC", "VG", "VI", "VN", "VU", "WF", "WS", "XK", "YT", "ZA", "ZM", "ZW"]
   * eu_countries = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"]

   */
  // TODO: Make the purchase country and currency automatic, SEK for now
  const d = {
    "purchase_country": purchaseCountry,
    "purchase_currency": currency,
    "locale": locale,
    "order_amount": totPrice! * 100,
    "order_tax_amount": Math.floor((totPrice! - (totPrice!) / (1 + getTaxProcentage('SE'))) * 100), // ??????
    "order_lines": purchasedItems,
    "merchant_urls": {
      "terms": process.env.FRONTEND_DOMAIN + '/terms',
      "checkout": process.env.FRONTEND_DOMAIN + '/checkout?klarna_order_id={checkout.order.id}',
      "confirmation": (process.env.FRONTEND_DOMAIN || process.env.FRONTEND_DOMAIN) + "/" + locale + '/order_confirmation?klarna_order_id={checkout.order.id}',
      "push": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_confirmation?klarna_order_id={checkout.order.id}',
      // "validation": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_validation',
      // "notification": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_notification',
    },
    "shipping_countries": ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"]
    ,
    "options": {
      "allow_separate_shipping_address": true,
      "shipping_details": 'Delivered within 3-5 working days',
      "enable_discount_module": true,
      "additional_checkbox": {
        "text": "I agree to the Artsifais terms and conditions and the processing of my data in accordance with Artsifais privacy policy.",
        "checked": false,
        "required": true,
      },
      "additional_checkboxes": [
        {
          "text": "I want to receive Artsifais newsletter with news and offers.",
          "checked": false,
          "required": false,
          "id": "newsletter"
        }
      ],
    }
  }
  const data = JSON.stringify(d)

  try {
    const res = await axios({
      method: 'post',
      url: process.env.KLARNA_BASE_URL + '/checkout/v3/orders',
      data: data,
      auth: {
        username: process.env.KLARNA_API_USERNAME as string,
        password: process.env.KLARNA_API_PASS as string,
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
        'Klarna-Partner': "string"
      },
    })
    // console.log('REs: ', res)
    return response.status(200).send({
      iframe: res.data.html_snippet,
      discount: discountCode && discount ? "success" : discountCode ? "error" : null,
      order_id: res.data.order_id
    })
  } catch (error: any) {
    return response.status(500).send({
      error: "Failed to create Klarna iFrame: " + error
    })
  }

}
