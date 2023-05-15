import { Firestore, DocumentSnapshot } from "@google-cloud/firestore";
import { DocumentData, WhereFilterOp } from "firebase-admin/firestore";
import crypto from 'crypto'
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore';
import { DefaultLogEntry, ProjectsFulfillmentStatusType } from '../constants/types';
import { DB_DefaultLogEntry, DB_OrderFulfillmentType, DB_Order_Type } from '../constants/DB_TYPES';
import admin from 'firebase-admin';
import { getOrderFulfillment } from "../helper_functions/order_api_helper";
import { QueryDocumentSnapshot } from "firebase-functions/v1/firestore";


export class DatabaseHandler {

  static async setDocumentInCollection<T>(
    collection: string,
    documentName: string,
    documentData: T | any
  ): Promise<boolean> {
    const db: Firestore = admin.firestore();
    if (collection.substring(collection.length - 1) !== "/") {
      collection = collection + "/"
    }
    console.log(`create new document ${documentName} in collection ${collection}`);
    try {
      await db.doc(collection + documentName).set(documentData)
      return true
    } catch (e: any) {
      console.log("Error setting file in collection: ", e)
      return false
    }

  };

  static getCollectionCount = async (
    collection: string,
    queries?: QueryConditionType[]
  ): Promise<number> => {
    const db: Firestore = admin.firestore();
    let col = db.collection(collection)
    if (!!queries) {
      col = queries.reduce((res, query) => res.where(query.field, query.operator, query.value), col as any) as any
    }
    const snapshot = await col.count().get();
    return snapshot.data().count
  }

  static getCollectionIDs = async function (collection: string,
    queries?: QueryConditionType[]): Promise<string[]> {
    const db: Firestore = admin.firestore();
    let col = db.collection(collection)
    if (!!queries) {
      // chain the queries
      col = queries.reduce((res, query) => res.where(query.field, query.operator, query.value), col as any) as any

    }
    const snapshot = await col.get();
    return snapshot.docs.map((doc) => doc.id);
  }

  static doesDocumentExistInCollection = async (
    collection: string,
    documentName: string
  ): Promise<boolean> => {
    const db: Firestore = admin.firestore();
    const doc = db.doc(collection + "/" + documentName)
    const snapshot = await doc.get()
    return snapshot.exists
  }

  static getDocumentsFromCollection = async (
    collection: string,
  ): Promise<{ id: string, snapshot: QueryDocumentSnapshot }[] | false> => {
    const db: Firestore = admin.firestore();
    const col = db.collection(collection)
    try {
      const snapShot = await col.get()
      const res = snapShot.docs.map((doc) => { return { id: doc.id, snapshot: doc } })
      return res
    } catch (error: any) {
      console.log("Error getting documents: ", error)
      return false
    }
  }

  static deleteDocumentFromCollection = async (
    collection: string,
    documentName: string
  ) => {
    const db: Firestore = admin.firestore();
    console.log(`Delete document ${documentName} from collection ${collection}`);
    try {
      await db.collection(collection).doc(documentName).delete()
      return { status: 200 };
    } catch (e: any) {
      console.log("Error deleting email:", e)
      return { status: 500, error: e };
    }
  };

  static encryptValue = (message: string) => {
    const hash = crypto.createHmac('sha256', process.env.CRYPTO_HASH as string);
    let data: any = hash.update(message).digest('base64');
    data = data.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

    if (data) {
      console.log(data.toString('hex'));
      return data
      // Prints:
      //  6a2da20943931e9834fc12cfe5bb47bbd9ae43489a30726962b576f4e3993e50
    } else {
      return null;
    }
  };


  static moveDocumentToCollection = async (
    collectionFrom: string,
    collectionTo: string,
    documentName: string
  ) => {
    const db: Firestore = admin.firestore();
    const promise = new Promise(async (resolve: any, reject: any) => {
      console.log(`Move document ${documentName} from collection ${collectionFrom} to collection ${collectionTo}`);
      // Get the document from current collection with async await
      const documentSnapshot: DocumentSnapshot = await db.collection(collectionFrom).doc(documentName).get()
      // See if the document exists
      if (documentSnapshot.exists) {
        try {
          // Get the document data
          const documentData = documentSnapshot.data()!
          // Delete the document from the current collection
          await db.collection(collectionFrom).doc(documentName).delete()
          // Create the new document in the new collection
          await db.collection(collectionTo).doc(documentName).set(documentData)
          // Resolve the promise
          resolve({ status: 200 })
        } catch (error: any) {
          console.log("Error moving document:", error)
          reject(error)
        }
      } else {
        // Reject the promise
        reject({ status: 500, error: "Document does not exist" })
      }
    }
    )
    return promise
  };


  static copyDocumentToCollection = async (
    collectionFrom: string,
    collectionTo: string,
    documentName: string
  ) => {
    const db: Firestore = admin.firestore();
    const promise = new Promise(async (resolve: any, reject: any) => {
      console.log(`Move document ${documentName} from collection ${collectionFrom} to collection ${collectionTo}`);
      // Get the document from current collection with async await
      const documentSnapshot: DocumentSnapshot = await db.collection(collectionFrom).doc(documentName).get()
      // See if the document exists
      if (documentSnapshot.exists) {
        try {
          // Get the document data
          const documentData = documentSnapshot.data()!
          // Create the new document in the new collection
          await db.collection(collectionTo).doc(documentName).set(documentData)
          // Resolve the promise
          resolve({ status: 200 })
        } catch (error: any) {
          console.log("Error moving document:", error)
          reject(error)
        }
      } else {
        // Reject the promise
        reject({ status: 500, error: "Document does not exist" })
      }
    }
    )
    return promise
  };

  static updateDocumentInCollection = async (
    collection: string,
    documentName: string,
    documentData: any,
  ) => {
    const db: Firestore = admin.firestore();
    console.log(`Update document ${documentName} in collection ${collection}`);
    return db.collection(collection).doc(documentName)
      .update(documentData)
      .then(() => {
        return { status: 200 }
      }
      )
      .catch((error: any) => {
        return { status: 500, error: error }
      }
      );
  }

  static getDocumentFromCollection = async (
    collection: string,
    { documentName,
      queries }:
      {
        documentName?: string,
        queries?: QueryConditionType[]
      }
  ): Promise<DocumentData | null> => {
    const db = admin.firestore()
    if (documentName) {
      console.log(`Get document ${documentName} from collection ${collection}`);
      try {
        const doc = await db.collection(collection).doc(documentName).get()
        if (doc && doc.exists) {
          return doc.data() as DocumentData;
        } else {
          return null;
        }

      } catch (e: any) {
        return null
      }
    } else {
      if (!queries) {
        return null
      }

      let col = db.collection(collection)
      col = queries.reduce((res, query) => res.where(query.field, query.operator, query.value), col as any) as any
      const documents = await col.get()
      const document = documents.docs[0]?.data() as DocumentData
      return document

    }
  }

  static createLogEntry = async (logEntry: DefaultLogEntry): Promise<void> => {
    const dateNow = Date.now()
    const log: DB_DefaultLogEntry = { ...logEntry, timestamp: dateNow }
    DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.LOGS._, dateNow.toString(), log)
    return
  }
  static updateOrderFulfillmentStatus = async (fulfillmentID: string): Promise<void> => {
    const orderFulfillment = await getOrderFulfillment(fulfillmentID)
    if (orderFulfillment) {
      const orderFulfillmentData: DB_OrderFulfillmentType = { ...orderFulfillment, fulfillmentDate: Date.now() }
      DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, fulfillmentID, orderFulfillmentData)
    }
    return
  }
  static createOrderFullfillment = async (orderID: string, fulfillmentID: string, productIDs: string[]): Promise<void> => {

    // Check if projects exist
    let projectsExist = true
    const tmpProductIDs: ProjectsFulfillmentStatusType = {}
    // map productIDs to object
    productIDs.forEach((productID: string) => {
      tmpProductIDs[productID] = "PENDING"
    })
    Object.keys(productIDs).forEach(async (productID: string) => {
      // TODO: v1.1.0: Filter projects from frames
      const project = await this.doesDocumentExistInCollection(FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS, productID)
      if (!project) {
        console.log("Fullfillment failed, project does not exist: ", productID)
        projectsExist = false
        tmpProductIDs[productID] = "FAILED"
      }
    })
    if (!projectsExist) {
      // Update fulfillment status to failed
      const orderFulfillmentFailedData: DB_OrderFulfillmentType =
      {
        orderID: orderID,
        fulfillmentStatus: "FAILED",
        creationDate: Date.now(),
        fulfillmentDate: null,
        projectIDs: tmpProductIDs,
      }
      await this.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, fulfillmentID, orderFulfillmentFailedData)
      return
    }

    const orderFulfillmentData: DB_OrderFulfillmentType =
    {
      orderID: orderID,
      fulfillmentStatus: "UNFULFILLED",
      creationDate: Date.now(),
      fulfillmentDate: null,
      projectIDs: tmpProductIDs,
    }
    DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, fulfillmentID, orderFulfillmentData)
    return
  }

  static createUserID = (email: string): string => {
    return DatabaseHandler.encryptValue(email.replace(/[^a-zA-Z0-9]/g, ""))
  }
  static getOrder = async (orderID: string): Promise<DB_Order_Type | null> => {
    const orderDoc = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, { documentName: orderID })
    if (!orderDoc) {
      console.log("No order doc for orderID: " + orderID)
      return null
    }
    return orderDoc as DB_Order_Type
  }
}


export type QueryConditionType = {
  field: string,
  operator: WhereFilterOp,
  value: any
}