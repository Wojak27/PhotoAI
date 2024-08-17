import admin from "firebase-admin";
import {
  CollectionReference,
  DocumentData,
  Firestore,
  Query,
  QuerySnapshot,
} from "@google-cloud/firestore";
import { DocumentSnapshot } from "firebase-functions/v1/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import {
  PriceType,
  CartReduxStateType,
  CartItemsObjectType,
  ErrorType,
  KlarnaOrderItemType,
  KlarnaDiscountType,
  LocalizationSettingsType,
  KlarnaOrderShippingType,
} from "../constants/types";
import { EDITOR_FUNCTION_SaveEditorProject, getProjectFromID } from "./editor_api_helper";
import { DELETE_FUNCTION_ProjectFromID } from "./delete_project";
import { sendReminderEmailToAddress } from "./send_email";
import { v4 as uuidv4 } from 'uuid';
// @ts-ignore
import formidable from "formidable-serverless";
import { Response } from "express";
import { BasePriceObjectType, DB_CartItemsObjectType, DB_CartItemType, DB_CartState, DB_ProjectStateType, DB_SIZE_MENU_TYPE, DB_StyleObjectType } from '../constants/DB_TYPES';
import { doesInspirationExistWithID, doesUserProjectExistWithID } from "../util/editor_util";
import { DatabaseHandler } from '../misc/firebase_db';
import { CurrencyType } from '../constants/types';
import { getProjectPriceFromState } from "../util/util";


export const isProjectIDValid = async (projectID: string): Promise<boolean> => {
  // Perform a single check for the postfix
  if (!projectID.includes("_inspiration") || !projectID.includes("_bg")) return false
  if (projectID.includes("_inspiration")) {
    // check if the mach was on the last parts of the ID
    let lastProjectStringSlice = projectID.slice(projectID.length - 1 - "_inspiration".length, projectID.length);
    if (lastProjectStringSlice.length !== 2) return false
    if (lastProjectStringSlice[1] !== "_inspiration") return false
    const exists = await doesUserProjectExistWithID(projectID)
    if (!exists) return false
  } else {
    // check if the mach was on the last parts of the ID
    let lastProjectStringSlice = projectID.slice(projectID.length - 1 - "_bg".length, projectID.length);
    if (lastProjectStringSlice.length !== 2) return false
    if (lastProjectStringSlice[1] !== "_bg") return false

    // Check if the project exists withi this id
    const exists = await doesInspirationExistWithID(projectID)
    if (!exists) return false
  }
  return true
}


export const deleteCarts = async (collectionCart: string, collectionEditorSettings: string, CUT_OFF_TIME_DELETE: number): Promise<any> => {
  const snapshot: QuerySnapshot = await getSnapshot(collectionCart, CUT_OFF_TIME_DELETE);
  const docs: Array<DocumentData> = snapshot.docs;
  for (let doc of docs) {
    console.log(`Document found at path: ${doc.ref.path}`);
    // Delete the document.
    await deleteCartAndContents(doc as DocumentSnapshot, collectionEditorSettings);
  }
  return Promise.resolve();
};

export const sendReminderCart = async (collection: string, CUT_OFF_TIME_REMINDER: number): Promise<any> => {
  const db: Firestore = admin.firestore();
  const ref: CollectionReference = db.collection(collection);
  const now: number = Date.now();
  const cutoff = now - CUT_OFF_TIME_REMINDER;
  const oldItemsQuery: Query = ref.where("last_modified", "<", cutoff);
  const snapshot: QuerySnapshot = await oldItemsQuery.get();
  const docs: Array<DocumentData> = snapshot.docs;
  for (let doc of docs) {
    console.log(`Document found at path: ${doc.ref.path}`);
    // Delete the document.
    if (doc.data().userEmail && !doc.data().reminded) {
      await sendReminderEmailToAddress(
        doc.data().userEmail,
        "Your cart is about to expire",
        "Your cart is about to expire"
      );
      doc.ref.update({ reminded: true });
    }
  }
  return Promise.resolve();
};


export const getSnapshot = async (collection: string, CUT_OFF_TIME: number): Promise<QuerySnapshot> => {
  const db: Firestore = admin.firestore();
  const ref: CollectionReference = db.collection(collection);
  const now: number = Date.now();
  const cutoff = now - CUT_OFF_TIME;
  // https://googleapis.dev/nodejs/firestore/latest/CollectionReference.html#where
  const oldItemsQuery: Query = ref.where("last_modified", "<", cutoff);
  const snapshot: QuerySnapshot = await oldItemsQuery.get();
  return snapshot;
}
/**
 * Adds item to cart
 * 
 * If cart does not exist it will be created
 * 
 * If given projectID exists in cart, price will be updated
 * @param product_id 
 * @param cID 
 * @returns 
 */
export const Cart_Add_UserProject = async (product_id: string, cID?: string | null): Promise<{ cartID: string, cartState: DB_CartState } | null> => {
  const db = admin.firestore()
  let cartID = uuidv4()
  if (cID) {
    cartID = cID
  }
  console.log('create cart', cartID)
  const cartRef = db.collection(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS).doc(cartID)

  // cretate item
  const newItem: DB_CartItemType = {
    product_id: product_id,
    type: "project",
    amount: 1
  }
  const oldCartState: DB_CartState | undefined = (await cartRef.get()).data() as DB_CartState
  const newCartState: DB_CartState = {
    cartID: cartID,
    items: {
      ...oldCartState?.items,
      [product_id]: newItem
    },
    last_modified: Date.now(),
  }
  try {
    await cartRef.set(newCartState)
  } catch (e) {
    console.log("Coldn't create cart ", cartID, e)
    return null
  }
  return { cartID: cartID, cartState: newCartState }
}

export const Cart_SaveProjectSettingsAndReturnCart = async (
  projectID: string, projectSettings: DB_ProjectStateType, db: Firestore, cartID: string | null, res: Response<CartReduxStateType | ErrorType>, localization: LocalizationSettingsType, duplicate?: boolean)
  : Promise<Response<CartReduxStateType | ErrorType>> => {
  // Save the project with the settings from request
  try {
    await EDITOR_FUNCTION_SaveEditorProject(projectID, projectSettings, db, false)
  } catch (e) {
    return res.status(500).send({ error: "Error saving project" })
  }
  let cID: string
  let newCartState: DB_CartState
  try {
    const response = await Cart_Add_UserProject(projectID, cartID)
    if (!response) return res.status(401).send({
      error: `Could not add item: ${projectID} to cart ${cartID}`
    })
    cID = response.cartID
    newCartState = response.cartState
  } catch (e) {
    return res.status(401).send({
      error: `Could not add item: ${projectID} to cart ${cartID}`
    })
  }
  if (cID && !!newCartState) {
    try {
      // return the updated cart state
      return await Cart_GetCartItems(cID, newCartState, projectSettings, localization, res)
    } catch (e) {
      return res.status(401).send({
        error: "Could not get cart from id: " + cID
      })
    }
  }
  return res.status(401).send({
    error: `Could not add item: ${projectID} to cart ${cID}, something went wrong, last function return`
  })
}

export const Cart_GetCartItems = async (cartID: string, cartObject: DB_CartState, newProjectState: DB_ProjectStateType, localization: LocalizationSettingsType, res: Response<CartReduxStateType | ErrorType>): Promise<Response<CartReduxStateType | ErrorType>> => {

  const new_Redux_CartState: CartReduxStateType = await getCartReduxStateFrom_DB_State(cartObject, localization, newProjectState)

  return res.status(200).send(new_Redux_CartState)

}

export const getCartCountFromIDOrObject = async ({ cartID, cartObject }: { cartID?: string, cartObject?: DB_CartItemsObjectType }): Promise<number | null> => {
  if (!cartID && !cartObject) return null
  let cartState: DB_CartItemType[];
  if (cartObject) {
    cartState = Object.values(cartObject);
  } else {
    const cartObj = await getCartItemsFromID(cartID as string)
    if (!cartObj) {
      cartState = []
    } else {
      cartState = Object.values(cartObj) as DB_CartItemType[];
    }

  }
  if (!cartState) return null;
  let items = 0;
  for (let i = 0; i < cartState.length; i++) {

    const cartItem: DB_CartItemType = cartState[i];
    if (cartItem.type === "project") {
      items += cartItem.amount;
    }
    // TODO: add another one for frames
  }
  return items
}

export const getCartPriceFromIDOrObject = async ({ cartID, cartObject, newProjectState, localization }: { cartID: string, cartObject?: DB_CartState, newProjectState?: DB_ProjectStateType, localization: LocalizationSettingsType }): Promise<PriceType | null> => {

  let cartState: DB_CartItemType[];
  if (!!cartObject) {
    cartState = Object.values(cartObject.items) as DB_CartItemType[]
  } else {
    const cartObj = await getCartItemsFromID(cartID as string)
    if (!cartObj) {
      cartState = []
    } else {
      cartState = Object.values(cartObj) as DB_CartItemType[];
    }
  }
  if (!cartState) return null;
  let price: PriceType = {};
  for (let i = 0; i < cartState.length; i++) {
    const cartItem: DB_CartItemType = cartState[i];
    if (cartItem.type === "project") {
      let projectState = await getProjectFromID({ projectID: cartItem.product_id, isUserProject: true });
      if (!projectState && newProjectState) {
        projectState = newProjectState
      }
      if (projectState) {
        if (projectState.price) {
          for (let currency in projectState.price) {
            if (price[currency] === undefined) price[currency] = 0;
            price[currency] += projectState.price![currency] as number;
          }
        }
      }
    }
    // add another one for frames
  }
  return price

}

export const deleteCartAndContents = async (doc: DocumentSnapshot, collectionEditorSettings: string): Promise<any> => {
  for (let editorSettingsID in doc.get("items")) {
    console.log("Deleting editorSettingsID: ", editorSettingsID);
    DELETE_FUNCTION_ProjectFromID({ projectID: editorSettingsID });

  }
  return Promise.resolve(doc.ref.delete());
}


export const createNewEmptyCart = (): CartReduxStateType => {
  const id = uuidv4()
  return {
    cartID: id,
    items: {},
    totPrice: {},
    count: 0,
    last_modified: Date.now()
  }
}

export const getCartSnapshot = async (uid: string): Promise<DocumentSnapshot> => {
  const db: Firestore = admin.firestore();
  const cartRef = await db.collection(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS).doc(uid).get();
  return cartRef;
}

export async function validateCartState(cartState: DB_CartState): Promise<DB_CartState | null> {
  const cartItems = cartState.items
  const newCartItems: DB_CartItemsObjectType = {}
  for (let key in cartItems) {
    const cartItem = cartItems[key]
    if (cartItem.type === "project") {
      const projectExists = await getProjectFromID({ projectID: cartItem.product_id, isUserProject: true })
      if (projectExists) {
        newCartItems[key] = cartItem
      }
      continue
    }
    // For frames etc
    newCartItems[key] = cartItem
  }
  if (Object.keys(newCartItems).length === 0) {
    return null
  }

  const updatedCartState: DB_CartState = {
    cartID: cartState.cartID,
    items: newCartItems,
    last_modified: cartState.last_modified
  }

  await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS, cartState.cartID, updatedCartState)
  return updatedCartState
}

export const getCartReduxStateFrom_DB_State = async (dbCartState: DB_CartState, localization: LocalizationSettingsType, newProjectState?: DB_ProjectStateType): Promise<CartReduxStateType> => {
  const updatedDBCartState = await validateCartState(dbCartState)
  if (!updatedDBCartState) return createNewEmptyCart()
  const cartCount: number | null = await getCartCountFromIDOrObject({ cartObject: updatedDBCartState.items })
  const totPrice: PriceType = await getCartPriceFromIDOrObject({ cartID: updatedDBCartState.cartID, cartObject: updatedDBCartState, localization: localization }) || {}
  const cartItems: CartItemsObjectType = await getCartItemsContainer(updatedDBCartState.items, newProjectState) || 0
  const cartState: CartReduxStateType = {
    cartID: updatedDBCartState.cartID,
    items: cartItems,
    totPrice: totPrice,
    count: cartCount,
    last_modified: Date.now()
  }
  return cartState
}

export const getPriceAndItemsFromCartIDAndLocalization = async (
  cartID: string,
  currency: CurrencyType,
  style_list_object: { [key: string]: DB_StyleObjectType },
  base_price_object: BasePriceObjectType,
): Promise<[number | null, (KlarnaOrderItemType | KlarnaDiscountType | KlarnaOrderShippingType)[] | null]> => {
  const promise = new Promise<[number | null, KlarnaOrderItemType[] | null]>(
    async (resolve: any, reject: any) => {
      let cartState: DB_CartItemType[];
      const cartObj = await getCartItemsFromID(cartID as string)
      if (!cartObj) {
        cartState = []
      } else {
        cartState = Object.values(cartObj) as DB_CartItemType[];
      }
      if (!cartState) {
        console.log('Cart not found')
        resolve([null, null])
        return
      }
      let totPrice = 0
      const klarnaItemsList: KlarnaOrderItemType[] = []
      for (let i = 0; i < cartState.length; i++) {
        const cartItem: DB_CartItemType = cartState[i]
        const projectID = cartItem.product_id
        const firebaseState: DB_ProjectStateType | null = await getProjectFromID(
          {
            projectID: projectID,
            isUserProject: true
          }
        )
        if (!firebaseState) continue;

        const size: DB_SIZE_MENU_TYPE | undefined = firebaseState.dropdown
        // get the the exchange rates from database
        const availableCurrRef = admin.firestore().collection(FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._)
        const availableCurrencies = [...(await availableCurrRef.get()).docs.map((doc) => doc.id), "SEK"] as CurrencyType[]

        const exchangeRatesRef = admin.firestore().collection(FIRESTORE_COLLECTION.EXCHANGE_RATES._)
        const exchangeRates = (await exchangeRatesRef.get()).docs.reduce((obj, item) => ({ ...obj, [item.id]: item.data() }), {})


        const price = getProjectPriceFromState(firebaseState, style_list_object, base_price_object, exchangeRates, availableCurrencies)[currency]

        const taxProcentage = getTaxProcentage('SE')
        klarnaItemsList.push({
          name: firebaseState.inspirationName + " " + firebaseState?.dropdown.options[firebaseState.dropdown.selected].text || 'test',
          type: 'physical',
          reference: projectID,
          quantity: cartItem.amount,
          quantity_unit: 'pcs',
          unit_price: price * 100,
          tax_rate: taxProcentage * 10000,
          image_url: firebaseState.inspirationThumbnail,
          product_identifiers: {
            size: size.selected,
            brand: "Artsifai",
          },
          product_url: `${process.env.FRONTEND_DOMAIN}/edit/s?projectID=${firebaseState.inspirationID}`,
          total_amount: cartItem.amount * price * 100,
          total_discount_amount: 0,
          total_tax_amount: ((cartItem.amount * price) - ((cartItem.amount * price) / (1 + taxProcentage))) * 100,
        })
        totPrice += price
      }
      console.log('resolve prices', totPrice)
      resolve([totPrice, klarnaItemsList])
    }
  )
  return promise
}

export const getCartItemsLengthFromID = async (
  cartID: string
): Promise<number | null> => {
  const cartObj = await getCartItemsFromID(cartID)
  const cartState = !!cartObj ? Object.values(cartObj) as DB_CartItemType[] : null
  if (!cartState) {
    return null
  }
  let totAmount = 0
  cartState.forEach((item: DB_CartItemType) => {
    totAmount += item.amount
  })
  return totAmount
}

// export const documentExistsOnPath()

export const getCartItemsFromID = async (
  cartID: string,
): Promise<DB_CartItemsObjectType | null> => {
  const db = admin.firestore()
  const snapshot: DocumentSnapshot = await db
    .collection(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS).doc(cartID).get()
  if (!snapshot.exists) {
    return null
  };
  const data = snapshot.data() as any;
  if (!data) {
    return null
  };
  const cartState: DB_CartItemsObjectType = data.items
  return cartState
}

export const getCartItemsContainer = async (it: DB_CartItemsObjectType, newProjectState?: DB_ProjectStateType): Promise<CartItemsObjectType> => {
  const items = Object.values(it) as DB_CartItemType[]

  const return_items: CartItemsObjectType = {}
  for (let i = 0; i < items.length; i++) {
    const item: DB_CartItemType = items[i]
    if (item.type === 'project') {
      const projectID = item.product_id
      let firebaseState: DB_ProjectStateType | null = await getProjectFromID(
        {
          projectID: projectID,
          isUserProject: true
        }
      )
      if (!firebaseState && newProjectState) {
        firebaseState = newProjectState
      }
      if (!firebaseState) continue
      return_items[item.product_id] = {
        ...item,
        price: firebaseState.price as PriceType,
        thumbnailURL: firebaseState.thumbnail as string,
        title: firebaseState.inspirationName as string,
        size: {
          type: firebaseState.dropdown!.selected,
          text: firebaseState.dropdown!.options[
            firebaseState.dropdown!.selected
          ].text as any,
        },
      }
    }
    if (item.type === "frame") {
      // ToDO: need to implement this ##############################3 <=========
      return_items[item.product_id] = {
        ...item,
        price: { [""]: 0 },
        thumbnailURL: "frame_url_here",
        title: "frame 1",
        size: {
          type: "large",
          text: "70 x 100cm",
        },
      }
    }
  }
  return return_items

}

export const getTaxProcentage = (purchaseCountry: string) => {
  switch (purchaseCountry) {
    case "SE":
      return 0.25
    default:
      return 0.25
  }
}


