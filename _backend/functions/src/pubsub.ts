import * as functions from "firebase-functions";
import { deleteCarts, sendReminderCart } from "./helper_functions/cart_api_helper";
import { PUBSUB_PROCESS_InspirationProject, PUBSUB_PROCESS_UserProject } from "./helper_functions/editor_api_helper";
import { FIRESTORE_COLLECTION } from "./constants/routes_firestore";
import { EventContext } from "firebase-functions/v1";
import { EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete } from "./helper_functions/editor_api_helper"
import { PUBSUB_OrderFulfillmentUpdated, PUBSUB_OrderFulfillmentCreated } from "./helper_functions/order_api_helper";

// Use firebase functions:shell to test the functions

/**
 * Run once a day at midnight, to cleanup the users
 * Manually run the task here https://console.cloud.google.com/cloudscheduler
 */
// Cut off time. Child nodes older than this will be deleted.

// The time is in miliseconds
const days_remind = 1;
// const days_removed = 2;
const hours = 24;
const minutes = 60;
const seconds = 60;

// This is a week, should be held in the DB in the future (soon)
// const CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART = days_removed * hours * minutes * seconds * 1000;
const CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART = 7 * 24 * 60 * 60 * 1000;

// This is a day. The temporary inspirations will not be kept for longer than needed
// const CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS = days_removed * 24 * 60 * 60 * 1000;
const CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS = 1 * 24 * 60 * 60 * 1000;

// This should be 2 or 3 days
const CUT_OFF_TIME_REMINDER = days_remind * hours * minutes * seconds * 1000;

/**
 * This database triggered function will check for child nodes that are older than the
 * cut-off time. Each child needs to have a `timestamp` attribute.
 * 
 * 
 */
const cleanupCarts = async (context: EventContext) => {
  await sendReminderCart(FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS, CUT_OFF_TIME_REMINDER);
  await deleteCarts(
    FIRESTORE_COLLECTION.USER_TABLES.CART.USER_CARTS,
    FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS,
    CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART
  );
  // Create a query against the collection
  return;
};

/**
 * Dangerous, don't run!
 * 
 * @param context 
 * @returns 
 */

// const cleanUpFiles = async (context: EventContext) => {
//   // Create a query against the collection
//   await deleteFilesFromStorage();
//   return;
// };

const cleanUpEditorSettings = async (context: EventContext) => {
  // Create a query against the collection

  // Delete all user projects that are older than a week
  await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(
    FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS,
    CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART
  );
  // Delete all temporary  inspirations that are older than a week
  await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(
    FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
    CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS
  );


  return;
};
export const cartCleanup = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(cleanupCarts);

export const editorSettingsCleanup = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(cleanUpEditorSettings);


// export const userOrderPlacement = functions
//   .region("europe-west3")
//   .runWith({
//     // Ensure the function has enough memory and time
//     // to process large files
//     timeoutSeconds: 540,
//     memory: "1GB",
//   })
//   .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS + `/{uid}`)
//   .onCreate(placeOrder);

export const userEditorProjectProcessing = functions
  .region("europe-west3")
  .runWith({
    // Ensure the function has enough memory and time
    // to process large files
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS + `/{uid}`)
  .onCreate(PUBSUB_PROCESS_UserProject);

export const inspirationEditorProjectProcessing = functions
  .region("europe-west3")
  .runWith({
    // Ensure the function has enough memory and time
    // to process large files
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION + `/{uid}`)
  .onCreate(PUBSUB_PROCESS_InspirationProject);

export const orderFulfillment = functions
  .region("europe-west3")
  .runWith({
    // Ensure the function has enough memory and time
    // to process large files
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT + `/{uid}`)
  .onCreate(PUBSUB_OrderFulfillmentCreated);

export const orderFulfillmentComplete = functions
  .region("europe-west3")
  .runWith({
    // Ensure the function has enough memory and time
    // to process large files
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT + `/{uid}`)
  .onUpdate(PUBSUB_OrderFulfillmentUpdated);