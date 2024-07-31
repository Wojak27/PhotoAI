import { FIRESTORE_COLLECTION } from "./constants/routes_firestore";
import * as functions from "firebase-functions";
import { PUBSUB_PROCESS_UserProject, PUBSUB_PROCESS_InspirationProject } from "./helper_functions/editor_api_helper";
import { PUBSUB_OrderCreated, PUBSUB_OrderFulfillmentCreated, PUBSUB_OrderFulfillmentUpdated } from "./helper_functions/order_api_helper";
import { PUBSUB_ProcessImageStyleExampleImages } from "./helper_functions/stylecreation_api_helper";

export const userEditorProjectProcessing = functions
  .region("europe-west3")
  .runWith({
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS + `/{uid}`)
  .onCreate(PUBSUB_PROCESS_UserProject);

export const inspirationEditorProjectProcessing = functions
  .region("europe-west3")
  .runWith({
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION + `/{uid}`)
  .onCreate(PUBSUB_PROCESS_InspirationProject);


export const orderCreated = functions
  .region("europe-west3")
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS + `/{uid}`)
  .onCreate(PUBSUB_OrderCreated)

export const orderFulfillmentCreated = functions
  .region("europe-west3")
  .runWith({
    timeoutSeconds: 540,
    memory: "4GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT + `/{uid}`)
  .onCreate(PUBSUB_OrderFulfillmentCreated);

export const orderFulfillmentUpdate = functions
  .region("europe-west3")
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT + `/{uid}`)
  .onUpdate(PUBSUB_OrderFulfillmentUpdated);

export const processExampleImages_ImageStyle = functions
  .region("europe-west3").runWith({
    timeoutSeconds: 540,
  })
  .firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES + `/{uid}`)
  .onCreate(PUBSUB_ProcessImageStyleExampleImages)