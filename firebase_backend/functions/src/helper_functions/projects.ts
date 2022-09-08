import { Firestore } from "@google-cloud/firestore";
import {
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
  FIREBASE_STORAGE,
} from "../constants/routes_firestore";
const admin = require("firebase-admin");

export const deleteProjectFromID = async (projectID: string, db: Firestore, isFinal: boolean = false) => {
  const promise = new Promise(async (resolve: any, reject: any) => {
    const mode = projectID.split("_")[1] === "inspiration" ? "inspiration_creator" : projectID.split("_")[1]
    console.log("mode:", mode)
    let firestorePath = mode === "bg" ? FIRESTORE_COLLECTION.USER_PROJECTS : FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION
    if (isFinal) {
      firestorePath = FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATION_COLLECTION
    }
    const storagePath = mode === "bg" ? FIREBASE_STORAGE.USER_PROJECTS : FIREBASE_STORAGE.ADMIN_INSPIRATIONS
    db.collection(firestorePath)
      .doc(projectID)
      .delete()
      .then(function () {
        console.log("Document successfully deleted!", firestorePath);
      })
      .catch(function (error) {
        console.error("Error removing document: ", error);
      });
    const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME);
    const destination = storagePath + "/" + projectID
    const options = {
      prefix: destination,
    };
    console.log("Deleting project", destination);
    //delete project
    await bucket.deleteFiles(options).catch((error: any) => reject(error));
    resolve("done");
  });
  return promise;
};
