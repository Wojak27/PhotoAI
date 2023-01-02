import * as functions from "firebase-functions";
import app from "./express_backend";
import { saveConfirmationEmail } from "./helper_functions/send_email";
import 'source-map-support/register'
import {
  editorSettingsCleanup,
  inspirationEditorProjectProcessing,
  userEditorProjectProcessing,
} from "./pubsub";


import admin from "firebase-admin";
import { orderFulfillmentCreated, orderFulfillmentUpdate } from './pubsub';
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
  saveConfirmationEmail,
  userEditorProjectProcessing,
  inspirationEditorProjectProcessing,
  orderFulfillmentCreated,
  orderFulfillmentUpdate,
};
