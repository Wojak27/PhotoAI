import * as functions from "firebase-functions";
import app from "./express_backend";
import { saveConfirmationEmail } from "./helper_functions/send_email";
import 'source-map-support/register'
import {
  // cartCleanup,
  editorSettingsCleanup,
  inspirationEditorProjectProcessing,
  userEditorProjectProcessing,
  // userOrderPlacement,
} from "./pubsub";


import admin from "firebase-admin";
admin.initializeApp();
const backend = functions.region("europe-west3").runWith({
  // Ensure the function has enough memory and time
  // to process large files
  timeoutSeconds: 300,
  memory: "1GB",
}).https.onRequest(app);

// // Start writing Firebase Functions
// // https://firebase.google.com/docs/functions/typescript
//
// const helloWorld = functions
//   .region("europe-west3")
//   .https.onRequest((request, response) => {
//     functions.logger.info("Hello logs!", { structuredData: true });
//     response.send("Hello from Firebase!");
//   });

export {
  backend,
  // resizeImage,
  // cartCleanup,
  editorSettingsCleanup,
  // userOrderPlacement,
  saveConfirmationEmail,
  userEditorProjectProcessing,
  inspirationEditorProjectProcessing
};
