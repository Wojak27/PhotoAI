import admin from "firebase-admin";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { renderPDFFromID } from "./inspirationCreation";
import { Firestore } from "@google-cloud/firestore";
import { DocumentSnapshot } from "firebase-functions/v1/firestore";

const sendOrderToGilatto = async (orderID: string): Promise<any> => {
  console.log("Sending order to Gilatto ");
  const db: Firestore = admin.firestore();
  const promise = new Promise((resolve, reject) => {
    db.collection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS)
      .doc(orderID)
      .onSnapshot(async (doc: DocumentSnapshot) => {
        console.log(`${doc.id} => ${Object.keys((doc.data() as any).items)}`);
        let itemsProcessed = 0;
        Object.keys((doc.data() as any).items).forEach(async (key: string) => {
          // Render pdf with puppeteer
          await renderPDFFromID(key, false);
          if (
            itemsProcessed ===
            Object.keys((doc.data() as any).items).length - 1
          ) {
            resolve("done");
          }
        });
      });
  });
  return promise;
  // TODO: Create a function that creates the canvases and sends them to gilatto

  // Send pdfs to gilatto
  // Send email to user
};

export { sendOrderToGilatto };
