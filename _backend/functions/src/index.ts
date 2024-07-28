import * as functions from "firebase-functions";
import app from "./express_backend";
import { orderConfirmationEmail, orderSentEmail, projectReminderEmail, savedProjectConfirmationEmail, supportEmail } from './helper_functions/send_email';
import 'source-map-support/register'
// @ts-ignore
import { editorSettingsCleanup, cartCleanup, migrations } from './pubsub';


import admin from "firebase-admin";
// @ts-ignore
import { userEditorProjectProcessing, inspirationEditorProjectProcessing, orderFulfillmentCreated, orderFulfillmentUpdate, processExampleImages_ImageStyle } from "./firestore_functions";
admin.initializeApp();
const backend = functions.region("europe-west3").runWith({
  // Ensure the function has enough memory and time
  // to process large files
  timeoutSeconds: 300,
  memory: "1GB"
}).https.onRequest(app);

export {
  backend,
  editorSettingsCleanup,
  cartCleanup,
  orderConfirmationEmail,
  savedProjectConfirmationEmail,
  projectReminderEmail,
  orderSentEmail,
  userEditorProjectProcessing,
  inspirationEditorProjectProcessing,
  orderFulfillmentCreated,
  orderFulfillmentUpdate,
  supportEmail,
  processExampleImages_ImageStyle
  // migrations
};
