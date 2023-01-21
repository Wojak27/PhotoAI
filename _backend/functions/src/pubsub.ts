import * as functions from "firebase-functions";
import { deleteCarts } from "./helper_functions/cart_api_helper";
import { FIRESTORE_COLLECTION } from "./constants/routes_firestore";
import { EventContext } from "firebase-functions/v1";
import { EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete } from "./helper_functions/editor_api_helper"
import { getMillisecondsFromTimeObject } from "./util/util";
import { runMigrations } from "./helper_functions/migrations";

// Use firebase functions:shell to test the functions

/**
 * Run once a day at midnight, to cleanup the users
 * Manually run the task here https://console.cloud.google.com/cloudscheduler
 */
// Cut off time. Child nodes older than this will be deleted.

// This is a week, should be held in the DB in the future (soon)
const CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART = getMillisecondsFromTimeObject({days:parseInt(process.env.CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART as string)})
const CUT_OFF_TIME_PROJECT_REMINDER = getMillisecondsFromTimeObject({days:parseInt(process.env.CUT_OFF_TIME_PROJECT_REMINDER as string)})

// const CUT_OFF_TIME_SEND_REMINDER = getMillisecondsFromTimeObject({days:1})

// This is a day. The temporary inspirations will not be kept for longer than needed
const CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS = getMillisecondsFromTimeObject({days:parseInt(process.env.CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS as string)})
const CUT_OFF_TIME_DELETE_PURCHASED_USER_PROJECT = getMillisecondsFromTimeObject({days:parseInt(process.env.CUT_OFF_TIME_DELETE_PURCHASED_USER_PROJECT as string)})

/**
 * This database triggered function will check for child nodes that are older than the
 * cut-off time. Each child needs to have a `timestamp` attribute.
 * 
 * 
 */
const cleanupCarts = async (context: EventContext) => {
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

const cleanUpEditorSettings = async (context: EventContext) => {
  // Create a query against the collection
  console.log("Cleaning up editor settings", context.params.id)
  // TODO: Send a reminder notification to the user that the project will be deleted in 48 hours

  await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(
    FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS,
    {cutoffIN_Default:CUT_OFF_TIME_DELETE_USER_PROJECTS_AND_CART, cutoffIN_Purchased:CUT_OFF_TIME_DELETE_PURCHASED_USER_PROJECT, cutoffReminder:CUT_OFF_TIME_PROJECT_REMINDER}
  );
  // Delete all temporary  inspirations that are older than a week
  await EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete(
    FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
    {cutoffIN_Default:CUT_OFF_TIME_DELETE_TEMPORARY_INSPIRATIONS, cutoffIN_Purchased:CUT_OFF_TIME_DELETE_PURCHASED_USER_PROJECT, cutoffReminder:CUT_OFF_TIME_PROJECT_REMINDER}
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

export const migrations = functions
  .region("europe-west3")
  .pubsub.schedule("every 24 hours")
  .onRun(runMigrations);
