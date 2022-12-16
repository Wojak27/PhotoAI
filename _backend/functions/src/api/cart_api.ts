import { DocumentSnapshot } from 'firebase-functions/v1/firestore'
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore'
import {
  getCartItemsFromID,
  getCartImageThumbnailSnapshot,
  getCartItemsLengthFromID,
  getPriceAndItemsFromCartIDAndLocalization,
  getCartSnapshot,
  createNewEmptyCart,
  getCartReduxStateFrom_DB_State,
  isProjectIDValid,
  doesInspirationExistWithID,
  EDITOR_doesProjectExistWithID,
  Cart_SaveProjectSettingsAndReturnCart,
} from '../helper_functions/cart_api_helper'
import { renderPDFFromID } from '../helper_functions/inspirationCreation'
import admin from 'firebase-admin';
// @ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import axios from 'axios'
import { getTaxProcentage } from '../helper_functions/cart_api_helper'
import {
  CartReduxStateType,
  ErrorType,
  KLARNA_ORDER_OBJECT_TYPE,
  RESPONSE_TYPE_PROJECT_ADDED,
} from '../constants/types'
import { Request, Response } from 'express'
import { Editor_CreateUserProjectID } from '../util/editor_util';
import { DB_CartItemsObjectType, DB_CartState, DB_Order_Type, DB_ProjectStateType } from '../constants/DB_TYPES';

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
  console.log('add_to_cart: ', cartID)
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
  const form = new formidable.IncomingForm()

  return form.parse(req, async (_err: any, fields: { currentProjectID: string, cartID: string | undefined, currentProjectObject: string }, _files: any) => {
    const projectID: string = fields.currentProjectID;
    const cartID: string | null = fields.cartID || null;
    const projectSettings: DB_ProjectStateType = JSON.parse(fields.currentProjectObject) as DB_ProjectStateType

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
      const doesProjectExistOnID = EDITOR_doesProjectExistWithID(pID)
      if (!doesProjectExistOnID) return res.status(403).send({ error: "Project does not exist " + projectID })
    } else {
      // Project made from original inspiration
      // Create project with the settings sent, just edit the id 
      // and then return the cart

      // Check if the inspiration exists
      const doesInspirationExistOnID = await doesInspirationExistWithID(pID)
      pID = Editor_CreateUserProjectID()
      if (!doesInspirationExistOnID) return res.status(403).send({ error: "Inspiration does not exist " + pID })
    }
    return Cart_SaveProjectSettingsAndReturnCart(pID, projectSettings, db, cartID, res)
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
  return form.parse(req, async (_err: any, fields: any, _files: any) => {
    itemId = fields.itemId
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
    const new_Redux_CartState = await getCartReduxStateFrom_DB_State(new_DB_CartState)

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

  // Get the cart table in Firebase
  // if cart document exists, return it
  if (cartRef.exists) {
    const dbCartState: DB_CartState = cartRef.data() as DB_CartState
    const new_Redux_CartState: CartReduxStateType = await getCartReduxStateFrom_DB_State(dbCartState)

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
  console.log('tmp:', tmp)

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
9
export const RestGetCartUserProjectThumbnail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const uid: string = req.params.uid
  console.log('get cart items', uid)
  const cartSnapshot: DocumentSnapshot = await getCartImageThumbnailSnapshot(
    uid
  )
  if (!cartSnapshot.exists) return res.status(200).send(false)
  const items = cartSnapshot.get('thumbnail')

  return res.status(200).send({ thumbnail: items })
}

export const RestCreateOrder = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  console.log('create order')
  // TODO: write this function so that it creates images after the order is created
  const db = admin.firestore()
  const uid = uuidv4()
  const companyRef = db.collection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS).doc(uid)
  var form = new formidable.IncomingForm()
  form.parse(req, async (_err: any, fields: any, _files: any) => {
    const items = JSON.parse(fields.items)
    await companyRef.set({
      id: uid,
      items: items,
      total: Object.keys(items).length,
      userEmail: req.body.userEmail ? req.body.userEmail : null,
      last_modified: Date.now(),
    })
  })
  return res.status(200).send({
    id: uid,
  })
}


// /projectID?loc=sv
export const RestGetKlarnaConfirmationIFrame = async (req: any, response: any) => {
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
    console.log('REs: ', res)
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
export const RestGetKlarnaIFrame = async (req: any, response: any) => {
  console.log('Get klarna iframe')
  // Create a klarna Iframe based on the cart provided
  // TODO: Make a function for getting a price for a project
  // TODO: Make automatic price calc on project update
  const cartID = req.params.cartID
  const locale = req.query.locale
  const currency = req.query.currency
  const purchaseCountry = req.query.country

  const [totPrice, purchasedItems] =
    await getPriceAndItemsFromCartIDAndLocalization(cartID, currency)
  if (!totPrice || !purchasedItems) response.status(200).send({
    error: "Failed to create Klarna iFrame: "
  })

  if (totPrice === 0) {
    return response.status(200).send({
      error: 'Price was 0',
    })
  }
  // TODO: Make the purchase country and currency automatic, SEK for now
  const data = JSON.stringify({
    "purchase_country": purchaseCountry,
    "purchase_currency": currency,
    "locale": locale,
    "order_amount": totPrice! * 100,
    "order_tax_amount": (totPrice! - (totPrice!) / (1 + getTaxProcentage('SE'))) * 100, // ??????
    "order_lines": purchasedItems,
    "merchant_urls": {
      "terms": process.env.PRINT_DOMAIN + '/terms',
      "checkout": process.env.PRINT_DOMAIN + '/checkout?klarna_order_id={checkout.order.id}',
      "confirmation": process.env.PRINT_DOMAIN + "/" + locale + '/order_confirmation?klarna_order_id={checkout.order.id}',
      "push": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_confirmation?klarna_order_id={checkout.order.id}',
      // "validation": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_validation',
      // "notification": process.env.KLARNA_PUSH_DOMAIN + '/backend/order_notification',
    },
    "shipping_countries": ["SE"],
    "options": {
      "allow_separate_shipping_address": true,
      "shipping_details": 'Delivered within 3-5 working days',
      "enable_discount_module": true,
    }
  })

  try {
    const res = await axios({
      method: 'post',
      url: process.env.KLARNA_BASE_URL + '/checkout/v3/orders',
      data: data,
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
    console.log('REs: ', res)
    return response.status(200).send({
      iframe: res.data.html_snippet,
      order_id: res.data.order_id
    })
  } catch (error: any) {
    return response.status(500).send({
      error: "Failed to create Klarna iFrame: " + error
    })
  }

}

export const API_Order_KLARNA_Push = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  console.log("Got Order Push from Klarna: ")
  console.log("Got Order Validation from Klarna: ", req.body)
  const klarnaOrderID = req.query.klarna_order_id as string
  if (!klarnaOrderID) return res.status(500).send({})

  // Create a new order in the database
  // This will trigger a cloud function
  // That will start the order creation (image upscaling, pdf creation)
  // And later be sent to Gelatto
  const db = admin.firestore()
  const orderRef = db.collection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS).doc(klarnaOrderID)
  try {
    const orderResponse = await axios({
      method: 'get',
      url: process.env.KLARNA_BASE_URL + '/ordermanagement/v1/orders/' + klarnaOrderID,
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
    if (orderResponse.status !== 200) return res.status(404).send({ error: "Order not found in Klarna" })
    // The order exists
    // Full content of klarnaOrderData can be found at:
    // https://developers.klarna.com/api/#order-management-api-get-order
    const klarnaOrderData: KLARNA_ORDER_OBJECT_TYPE = orderResponse.data
    const newOrderObject: DB_Order_Type = { ...klarnaOrderData, gelattoOrderResponse: null }
    try {
      // If succeded, this will inser a new order that will be 
      // processed by a cloud function triggered by the order creation
      orderRef.set(newOrderObject)
      console.log("Saved order credentials with Klarna ID: ", klarnaOrderID)
    } catch (e) {
      console.log("Could not create an order object")
      return res.status(500).send({})
    }

  } catch (error: any) {
    console.log("Error Fetching an order with id: ", klarnaOrderID)
    return res.status(500).send({})
  }
  try {
    await axios({
      method: 'post',
      url: process.env.KLARNA_BASE_URL + '/ordermanagement/v1/orders/' + klarnaOrderID + '/acknowledge',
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
    console.log("Agknowleged order with Klarna ID: ", klarnaOrderID)
    return res.status(200).send({ message: "Order agknowlegd" })
  } catch (e) {
    return res.status(500).send({})

  }
}

// const API_Order_KLARNA_Validation = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {

// }

// const API_Order_KLARNA_Notification = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
//   console.log("Got Order Notification from Klarna: ", req.body)
//   return res.status(200).send({})
// }

export const RestCreatePDFFromID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  console.log('Create PDF')
  const editorSettingsID: string = req.params.editorSettingsID
  await renderPDFFromID(editorSettingsID, false)
  return res.status(200).send({
    status: 'OK!',
  })
}


// ******** New backend ***************
