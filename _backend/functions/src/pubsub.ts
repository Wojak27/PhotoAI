const functions = require("firebase-functions");
import { deleteCarts, sendReminderCart } from "./helper_functions/cart_api_helper";
import {
  deleteFilesFromStorage,
  deleteUserEditorSettings,
} from "./helper_functions/editor_api_helper";
import { FIRESTORE_COLLECTION } from "./constants/routes_firestore";
import { EventContext } from "firebase-functions/v1";
import { sendOrderToGilatto } from "./helper_functions/orders";

// Use firebase functions:shell to test the functions

/**
 * Run once a day at midnight, to cleanup the users
 * Manually run the task here https://console.cloud.google.com/cloudscheduler
 */
// Cut off time. Child nodes older than this will be deleted.
const days_remind = 1;
const days_removed = 2;
const hours = 24;
const minutes = 60;
const seconds = 60;
const CUT_OFF_TIME_DELETE = days_removed * hours * minutes * seconds * 1000;
const CUT_OFF_TIME_REMINDER = days_remind * hours * minutes * seconds * 1000;

/**
 * This database triggered function will check for child nodes that are older than the
 * cut-off time. Each child needs to have a `timestamp` attribute.
 */
const cleanupCarts = async (context: EventContext) => {
  await sendReminderCart(FIRESTORE_COLLECTION.USER_CART, CUT_OFF_TIME_REMINDER);
  await deleteCarts(
    FIRESTORE_COLLECTION.USER_CART,
    FIRESTORE_COLLECTION.USER_PROJECTS,
    CUT_OFF_TIME_DELETE
  );
  // Create a query against the collection
  return;
};

const cleanUpFiles = async (context: EventContext) => {
  // Create a query against the collection
  await deleteFilesFromStorage();
  return;
};

const cleanUpEditorSettings = async (context: EventContext) => {
  // Create a query against the collection

  // Delete all user projects that are older than a week
  await deleteUserEditorSettings(
    FIRESTORE_COLLECTION.USER_PROJECTS,
    CUT_OFF_TIME_DELETE
  );
  // Delete all temporary  inspirations that are older than a week
  await deleteUserEditorSettings(
    FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION,
    CUT_OFF_TIME_DELETE
  );
  return;
};

const placeOrder = async (change: any, context: EventContext) => {
  // Create a query against the collection
  await sendOrderToGilatto(context.params.uid);
  return;
};

export const cartCleanup = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(cleanupCarts);
export const filesCleanup = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(cleanUpFiles);
export const editorSettingsCleanup = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(cleanUpEditorSettings);
export const userOrderPlacement = functions
  .region("europe-west3")
  .runWith({
    // Ensure the function has enough memory and time
    // to process large files
    timeoutSeconds: 540,
    memory: "1GB",
  })
  .firestore.document(FIRESTORE_COLLECTION.USER_ORDERS + `/{uid}`)
  .onCreate(placeOrder);
