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
import { deleteProjectFromID } from "./projects";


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
            await sendEmailToAddress(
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

const sendEmailToAddress = async (address: string, subject: string, body: string): Promise<any> => {
    console.log("Sending email to:", address);
    return Promise.resolve();
};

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

