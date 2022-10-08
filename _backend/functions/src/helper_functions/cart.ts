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
import { BackgroundRemovalStyleType, CartItemType, FirebaseStateType, FIREBASE_SIZE_MENU_TYPE, KlarnaItemsType } from "../constants/types";
import { getProjectFromID } from "./editorSettings";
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
): Promise<[number, KlarnaItemsType[]]> => {
  const promise = new Promise<[number, KlarnaItemsType[]]>(
    async (resolve: any, reject: any) => {
      console.log('Get prices')
      const cartState = await getCartFromID(cartID)
      if (!cartState) {
        console.log('Cart not found')
        reject('No cart found')
      }
      let totPrice = 0
      const klarnaItemsList: KlarnaItemsType[] = []
      for (let i = 0; i < cartState.length; i++) {
        const cartItem: CartItemType = cartState[i]
        const projectID = cartItem.projectID
        const firebaseState: FirebaseStateType = await getProjectFromID(
          projectID,
          true
        )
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
          name: firebaseState.inspirationName || '',
          type: 'physical',
          reference: projectID,
          quantity: cartItem.amount,
          quantity_unit: 'pcs',
          unit_price: price,
          tax_rate: price * 0.25,
          total_amount: cartItem.amount * price,
          total_discount_amount: 0,
          total_tax_amount: cartItem.amount * price * taxProcentage,
        })
        totPrice += price
      }
      console.log('resolve prices', totPrice)
      resolve([totPrice, klarnaItemsList])
    }
  )
  return promise
}

export const getCartFromID = async (
  cartID: string
): Promise<CartItemType[]> => {
  const db = admin.firestore()
  const promise = new Promise<CartItemType[]>(
    async (resolve: any, reject: any) => {
      const snapshot: DocumentSnapshot = await db
        .doc(FIRESTORE_COLLECTION.USER_CART + '/' + cartID)
        .get()
      const cartState: CartItemType[] = Object.values((snapshot.data() as any).items) as CartItemType[]
      resolve(cartState)
    }
  )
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