const admin = require("firebase-admin");
import {
  CollectionReference,
  DocumentData,
  Firestore,
  Query,
  QuerySnapshot,
} from "@google-cloud/firestore";
import { DocumentSnapshot } from "firebase-functions/v1/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { BackgroundRemovalStyleType, CartItemContainerType, PriceType, DB_CartItemType, DB_CartObjectType, DB_ProjectStateType, FIREBASE_SIZE_MENU_TYPE, KlarnaItemsType, CartItemsObjectType } from "../constants/types";
import { getProjectFromID } from "./editor_api_helper";
import { deleteProjectFromID } from "./projects";
import { sendReminderEmailToAddress } from "./send_email";


const deleteCarts = async (collectionCart: string, collectionEditorSettings: string, CUT_OFF_TIME_DELETE: number): Promise<any> => {
  const snapshot: QuerySnapshot = await getSnapshot(collectionCart, CUT_OFF_TIME_DELETE);
  const docs: Array<DocumentData> = snapshot.docs;
  for (let doc of docs) {
    console.log(`Document found at path: ${doc.ref.path}`);
    // Delete the document.
    await deleteCartAndContents(doc as DocumentSnapshot, collectionEditorSettings);
  }
  return Promise.resolve();
};

const sendReminderCart = async (collection: string, CUT_OFF_TIME_REMINDER: number): Promise<any> => {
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

export { deleteCarts, sendReminderCart };

// **************************** HELPER FUNCTIONS ****************************

const getSnapshot = async (collection: string, CUT_OFF_TIME: number): Promise<QuerySnapshot> => {
  const db: Firestore = admin.firestore();
  const ref: CollectionReference = db.collection(collection);
  const now: number = Date.now();
  const cutoff = now - CUT_OFF_TIME;
  // https://googleapis.dev/nodejs/firestore/latest/CollectionReference.html#where
  const oldItemsQuery: Query = ref.where("last_modified", "<", cutoff);
  const snapshot: QuerySnapshot = await oldItemsQuery.get();
  return snapshot;
}


export const getCartCountFromID = async (cartID: string): Promise<number | null> => {
  const promise = new Promise<number>(async (resolve: any, reject: any) => {
    const cartState: DB_CartItemType[] = Object.values(await getCartItemsFromID(cartID)) as DB_CartItemType[];
    if (!cartState) return resolve(null);
    let items = 0;
    for (let i = 0; i < cartState.length; i++) {
      const cartItem: DB_CartItemType = cartState[i];
      if (cartItem.type === "project") {
        items += cartItem.amount;
      }
      // add another one for frames
    }
    resolve(items)
  })
  return promise
}

export const getCartPriceFromID = async (cartID: string): Promise<PriceType | null> => {
  const promise = new Promise<PriceType>(async (resolve: any, reject: any) => {
    const cartState: DB_CartItemType[] = Object.values(await getCartItemsFromID(cartID)) as DB_CartItemType[]
    if (!cartState) return resolve(null);
    let price = 0;
    for (let i = 0; i < cartState.length; i++) {
      const cartItem: DB_CartItemType = cartState[i];
      if (cartItem.type === "project") {
        const projectState = await getProjectFromID(cartItem.product_id, true);
        price += projectState.price!["SEK"] as number;
      }
      // add another one for frames
    }
    return resolve(price)
  })
  return promise
}





export const deleteCartAndContents = async (doc: DocumentSnapshot, collectionEditorSettings: string): Promise<any> => {
  console.log("Deleting items: ", doc);
  for (let editorSettingsID in doc.get("items")) {
    console.log("Deleting editorSettingsID: ", editorSettingsID);
    deleteProjectFromID(editorSettingsID, admin.firestore());

  }
  return Promise.resolve(doc.ref.delete());
}


export const deleteCart = async (uid: string): Promise<any> => {
  const cartRef = await getCartSnapshot(uid);
  await deleteCartAndContents(cartRef, FIRESTORE_COLLECTION.USER_PROJECTS);
  return Promise.resolve();
};

export const getCartSnapshot = async (uid: string): Promise<DocumentSnapshot> => {
  const db: Firestore = admin.firestore();
  const cartRef: DocumentSnapshot = await db.collection(FIRESTORE_COLLECTION.USER_CART).doc(uid).get();
  console.log("doc get items delete cart", cartRef.get("items"));
  return Promise.resolve(cartRef);
}

export const getCartImageThumbnailSnapshot = async (uid: string): Promise<DocumentSnapshot> => {
  const db: Firestore = admin.firestore();
  const thumbRef: DocumentSnapshot = await db.collection(FIRESTORE_COLLECTION.USER_PROJECTS).doc(uid).get();
  return Promise.resolve(thumbRef);
}

export const getPriceAndItemsFromCartIDAndLocalization = async (
  cartID: string,
  currency: string
): Promise<[number | null, KlarnaItemsType[] | null]> => {
  const promise = new Promise<[number | null, KlarnaItemsType[] | null]>(
    async (resolve: any, reject: any) => {
      console.log('Get prices')
      const cartState = Object.values(await getCartItemsFromID(cartID)) as DB_CartItemType[]
      if (!cartState) {
        console.log('Cart not found')
        resolve([null, null])
        return
      }
      let totPrice = 0
      const klarnaItemsList: KlarnaItemsType[] = []
      for (let i = 0; i < cartState.length; i++) {
        const cartItem: DB_CartItemType = cartState[i]
        const projectID = cartItem.product_id
        const firebaseState: DB_ProjectStateType = await getProjectFromID(
          projectID,
          true
        )
        if (!firebaseState) continue;
        console.log('projectState', firebaseState)

        const size: FIREBASE_SIZE_MENU_TYPE | undefined = firebaseState.dropdown
        let price = (size && size.options[size.selected]?.price) || 0
        // @ts-ignore
        const selectedStyle: StyleObjectType =
          firebaseState.style?.options[firebaseState.style.selected]

        const bgrmStyle: BackgroundRemovalStyleType =
          firebaseState.background?.options.deeplab!

        if (selectedStyle?.currencies) {
          price += selectedStyle.currencies[currency]
        }
        if (bgrmStyle.active && bgrmStyle.currencies) {
          price += bgrmStyle.currencies![currency]
        }

        const taxProcentage = getTaxProcentage('SE')
        klarnaItemsList.push({
          name: firebaseState.inspirationName || 'test',
          type: 'physical',
          reference: projectID,
          quantity: cartItem.amount,
          quantity_unit: 'pcs',
          unit_price: price * 100,
          tax_rate: taxProcentage * 10000,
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
  const promise = new Promise<number | null>(
    async (resolve: any, reject: any) => {
      const cartState = Object.values(await getCartItemsFromID(cartID)) as DB_CartItemType[]
      if (!cartState) {
        resolve(null)
      }
      let totAmount = 0
      cartState.forEach((item: DB_CartItemType) => {
        totAmount += item.amount
      })
      resolve(totAmount)
    }
  )
  return promise
}

// export const documentExistsOnPath()

export const getCartItemsFromID = async (
  cartID: string,
): Promise<DB_CartObjectType> => {
  const db = admin.firestore()
  const promise = new Promise<DB_CartObjectType>(
    async (resolve: any, reject: any) => {
      const snapshot: DocumentSnapshot = await db
        .collection(FIRESTORE_COLLECTION.USER_CART).doc(cartID)
      if (!snapshot.exists) {
        resolve(null)
        return
      };
      const data = snapshot.data() as any;
      if (!data) {
        resolve(null)
        return
      };
      const cartState: DB_CartObjectType = data.items
      return resolve(cartState)
      return resolve(cartState)
    }
  )
  return promise
}

export const getCartItemsContainer = async (it: DB_CartObjectType): Promise<CartItemContainerType[]> => {
  const items = Object.values(it) as DB_CartItemType[]

  const promise = new Promise<CartItemContainerType[]>(async (resolve: any, reject: any) => {
    const return_items: CartItemContainerType[] = []
    for (let i = 0; i < items.length; i++) {
      const item: DB_CartItemType = items[i]
      if (item.type === 'project') {
        const projectID = item.product_id
        const firebaseState: DB_ProjectStateType = await getProjectFromID(
          projectID,
          true
        )
        return_items.push({
          ...item,
          price: firebaseState.price as PriceType,
          thumbnailURL: firebaseState.thumbnail as string,
          title: firebaseState.inspirationName as string,
          size: {
            type: firebaseState.dropdown!.selected,
            text: firebaseState.dropdown!.options[
              firebaseState.dropdown!.selected
            ].text,
          },
        })
      }
      if (item.type === "frame") {
        // ToDO: need to implement this ##############################3 <=========
        return_items.push({
          ...item,
          price: { [""]: 0 },
          thumbnailURL: "frame_url_here",
          title: "frame 1",
          size: {
            type: "large",
            text: "70 x 100cm",
          },
        })
      }
    }
    return resolve(return_items)
  })
  return promise
}

export const getTaxProcentage = (purchaseCountry: string) => {
  switch (purchaseCountry) {
    case "SE":
      return 0.25
    default:
      return 0.25
  }
}