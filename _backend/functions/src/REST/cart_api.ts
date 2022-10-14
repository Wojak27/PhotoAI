import { DocumentSnapshot } from 'firebase-functions/v1/firestore'
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore'
import {
  deleteCart,
  getCartCountFromID,
  getCartItemsFromID,
  getCartImageThumbnailSnapshot,
  getCartItemsLengthFromID,
  getPriceAndItemsFromCartIDAndLocalization,
  getCartSnapshot,
} from '../helper_functions/cart_api_helper'
import { renderPDFFromID } from '../helper_functions/inspirationCreation'
import admin from 'firebase-admin';
// @ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import axios from 'axios'
import { getTaxProcentage } from '../helper_functions/cart_api_helper'
import {
  CartStateType,
  DB_CartObjectType,
  ErrorType,
} from '../constants/types'
import { Request, Response } from 'express'

export const API_Cart_AddItemToCart = async (req: Request, res: Response): Promise<Response<CartStateType | ErrorType>> => {
  // TODO: write this function
  const cartID: string = req.params.cartID
  if (!cartID) return res.status(400).send({ error: "cartID not provided" })
  const db = admin.firestore()
  console.log('add_to_cart: ', cartID)
  const cartRef = await db.collection(FIRESTORE_COLLECTION.USER_CART).doc(cartID).get()
  if (!cartRef.exists) {
    // Create a new cart and add items if the cart does not exist
    return API_Cart_CreateCart_And_AddItems(req, res)
  }
  const items: DB_CartObjectType = await getCartItemsFromID(cartID) as DB_CartObjectType;

  var form = new formidable.IncomingForm()
  let itemId
  // TODO: Fix overwrite of items in firestore
  return form.parse(req, async (err: any, fields: any, files: any) => {
    itemId = fields.item
    if (!itemId) return res.status(500).send({ error: `No valid itemId: ${itemId}` })
    // TODO: fix the check
    if (items[itemId]) {
      return res.status(200).send({ exists: true })
    }
    items[itemId] = {
      product_id: itemId,
      amount: 1,
      type: "project"
    }


    const dict = {
      ...cartRef.data(),
      items: items,
      total: await getCartCountFromID(cartID),
      last_modified: Date.now(),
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
 * 
 * Remove item from cart
 * 
 * In:
 * 
 * /:cartID
 * {
 * 
 * } 
 * 
 * @param req Request from express we recieve
 * @param res Response to the request we sent
 */

export const API_Cart_RemoveItemFromCart = async (req: Request, res: Response): Promise<Response<CartStateType>> => {
  return res.status(200)
}
/**
 * Get current state of the cart in the Database and return it to frontend
 * 
 * In the case when the cartID does not exist, return em
 * @param req 
 * @param res 
 */
export const API_Cart_GetCartItemsFromID = async (req: Request, res: Response): Promise<Response<CartStateType>> => {

  return res.status(200)
}

export const API_Cart_CreateCart_And_AddItems = async (req: Request, res: Response): Promise<Response<CartStateType | ErrorType>> => {
  const db = admin.firestore()
  const uid = uuidv4()
  console.log('create cart', uid)
  const cartRef = db.collection(FIRESTORE_COLLECTION.USER_CART).doc(uid)
  var form = new formidable.IncomingForm()
  let items
  return form.parse(req, async (err: any, fields: any, files: any) => {
    // console.log("items", JSON.parse(fields.items).sadsad);
    if (!fields.item) {
      return res.status(500).send({
        error: "Item not send"
      })
    }
    items = fields.item
    console.log('fields', fields)
    await cartRef.set({
      id: uid,
      items: items,
      total: 1,
      last_modified: Date.now(),
    })
    return res.status(200).send({
      id: uid,
      items: items,
    })
  })

}

export const API_Cart_DeleteCart_From_ID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const uid: string = req.params.uid
  console.log('delete cart', uid)
  await deleteCart(uid)
  return res.status(200).send({ message: "ok" })
}

export const API_DeleteItem_From_CartObject = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const uid: string = req.params.uid
  console.log('delete cart item', uid)
  const cartRef: DocumentSnapshot = await getCartSnapshot(uid)
  if (!cartRef.exists) return res.status(500).send('Cart not found')
  let tmp = cartRef.get('items')
  console.log('tmp:', tmp)

  var form = new formidable.IncomingForm()
  let itemId
  // TODO: Fix overwrite of items in firestore
  return form.parse(req, async (err: any, fields: any, files: any) => {
    itemId = fields.itemId
    if (!itemId) return res.status(500).send(`No valid itemId: ${itemId}`)
    if (!tmp[itemId]) {
      return res.status(200).send(`Item ${itemId} not found`)
    }
    console.log(Object.getOwnPropertyNames(tmp).length)
    if (Object.getOwnPropertyNames(tmp).length < 2) {
      await deleteCart(uid)
      console.log('Deleted cart')
      tmp = {}
    }
    console.log('itemId', itemId)
    delete tmp[itemId]

    const dict = {
      ...cartRef.data(),
      items: tmp,
      total: Object.keys(tmp).length,
      last_modified: Date.now(),
    }

    await cartRef.ref.set(dict)
    return res.status(200).send({ items: tmp })
  })
}

export const API_UpdateItemAmount_In_CartObject = async (
  req: any,
  res: any
) => {
  const uid: string = req.params.uid
  console.log('Update item', uid)
  const cartRef: DocumentSnapshot = await getCartSnapshot(uid)
  if (!cartRef.exists) return res.status(500).send('Cart not found')
  let tmp: DB_CartObjectType = cartRef.get('items')
  console.log('tmp:', tmp)

  var form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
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
  const companyRef = db.collection(FIRESTORE_COLLECTION.USER_ORDERS).doc(uid)
  var form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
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
export const RestGetKlarnaIFrame = async (req: any, result: any) => {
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
  if (!totPrice || !purchasedItems) result.status(200).send({
    error: "Failed to create Klarna iFrame: "
  })

  if (totPrice === 0) {
    return result.status(200).send({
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
      "terms": 'https://www.example.com/terms.html',
      "checkout": 'https://www.example.com/checkout.html',
      "confirmation": 'https://www.example.com/confirmation.html',
      "push": 'https://www.example.com/api/push',
    },
  })

  try {
    const res = await axios({
      method: 'post',
      url: 'https://api.playground.klarna.com/checkout/v3/orders',
      data: data,
      auth: {
        // TODO: This should be an env variable
        username: 'PK52042_b380d3113f27',
        password: 'whRNqi9PGht08Zti',
      },
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json;charset=UTF-8',
      },
    })
    console.log('REs: ', res)
    return result.status(200).send({
      iframe: res.data.html_snippet,
    })
  } catch (error: any) {
    return result.status(500).send({
      error: "Failed to create Klarna iFrame: " + error
    })
  }

}

export const RestCreatePDFFromID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  console.log('Create PDF')
  const editorSettingsID: string = req.params.editorSettingsID
  await renderPDFFromID(editorSettingsID, false)
  return res.status(200).send({
    status: 'OK!',
  })
}


// ******** New backend ***************
