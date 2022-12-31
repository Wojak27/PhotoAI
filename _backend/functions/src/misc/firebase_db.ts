import { Firestore, DocumentSnapshot } from "@google-cloud/firestore";
import { DocumentData } from "firebase-admin/firestore";
import crypto from 'crypto'
import { FIRESTORE_COLLECTION } from '../constants/routes_firestore';
import { LogEntry } from "../constants/types";
import { DB_LogEntry } from "../constants/DB_TYPES";
import admin from 'firebase-admin';
const hash = crypto.createHmac('sha256', "2OJB:#bc{8yNIUq");


export class DatabaseHandler {

  static setDocumentInCollection = async (
    collection: string,
    documentName: string,
    documentData: any,
    db: Firestore
  ): Promise<boolean> => {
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

  static getDocumentsFromCollection = async (
    collection: string,
    db: Firestore,
    limit?: number,
    page?: number,
    orderBy?: string,
  ) => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const col: any = db.collection(collection)
      console.log(`Getting all documents from collection: ${collection}`)
      if (limit && page && orderBy) {
        console.log(`Getting all documents from collection: ${collection}, page: ${page}, limit:${limit}, startAt: ${page * limit}`);
        const startAtDocumentSnapshot = await col.orderBy(orderBy, "desc").limit(page * limit + 1).get()
        const startAtDocument = startAtDocumentSnapshot.docs[startAtDocumentSnapshot.docs.length - 1]
        col.orderBy(orderBy, "desc").startAt(startAtDocument).limit(limit).get().then(async (snapShot: any) => {
          const res = snapShot.docs.map((doc: any) => { return { id: doc.id, data: doc.data() } })
          console.log(res.length)
          const total = (await col.get()).docs.length
          resolve({ res: res, total: total })
        }).catch((error: any) => {
          reject(error)
        })
      } else {
        col.get().then((snapShot: any) => {
          const res = snapShot.docs.map((doc: any) => { return { id: doc.id, data: doc.data() } })
          resolve(res)
        }).catch((error: any) => {
          reject(error)
        })
      }
    });
    return promise;
  }

  static deleteDocumentFromCollection = async (
    collection: string,
    documentName: string,
    db: Firestore
  ) => {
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
    documentName: string,
    db: Firestore
  ) => {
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
    documentName: string,
    db: Firestore
  ) => {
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
    db: Firestore
  ) => {
    const promise = new Promise((resolve, reject) => {
      console.log(`Update document ${documentName} in collection ${collection}`);
      db.collection(collection).doc(documentName)
        .update(documentData)
        .then(() => {
          resolve({ status: 200 });
        }
        )
        .catch((error: any) => {
          reject({ status: 500, error: error });
        }
        );
    });
    return promise;
  }

  static getDocumentFromCollection = async (
    collection: string,
    documentName: string,
    db: Firestore
  ): Promise<DocumentData | null> => {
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
  }

  static createLogEntry = async (logEntry: LogEntry): Promise<void> => {
    const db: Firestore = admin.firestore();
    const dateNow = Date.now()
    const log: DB_LogEntry = { ...logEntry, timestamp: dateNow }
    DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.LOGS._, dateNow.toString(), log, db)
  }
}
