import { Firestore } from "@google-cloud/firestore";
import {
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
  FIREBASE_STORAGE,
} from "../constants/routes_firestore";
import admin from "firebase-admin";
import { DB_ProjectStateType, ErrorType } from "../constants/types";
import { getProjectFromID } from "./editor_api_helper";
import { StorageRelationHandler } from "../misc/storageRelationHandler";

type DELETE_PROJECT_FUNCTION_TYPE = {
  projectID: string, db: Firestore, isFinal?: boolean
}

export const DELETE_FUNCTION_ProjectFromID = async ({
  projectID,
  db,
  isFinal = false,
}: DELETE_PROJECT_FUNCTION_TYPE): Promise<true | ErrorType> => {
  const mode = projectID.split("_")[1] === "inspiration" ? "inspiration_creator" : projectID.split("_")[1]
  let firestorePath = mode === "bg"
    ? FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION // if mode is "bg", its a user project
    : FIRESTORE_COLLECTION.ADMIN_INSPIRATION_COLLECTION // if mode is "inspiration", its an admin project

  if (isFinal) {

    /**
     * DANGEROUS, should be used with caution.
     * 
     * Final inspirations are the inspirations that we put up for sale
     * Should be deifficult to delete since they will appear on the 
     * Gallery listings
     * 
     */

    firestorePath = FIRESTORE_COLLECTION.ADMIN_INSPIRATION_COLLECTION
  }
  const storagePath = mode === "bg"
    ? FIREBASE_STORAGE.USER_PROJECTS
    : FIREBASE_STORAGE.ADMIN_INSPIRATIONS
  const projectSettings: DB_ProjectStateType = getProjectFromID({ projectID: projectID, isUserProject: mode === "bg" }) as any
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
  if (!projectSettings.origStorageID || projectSettings.origStorageID !== projectID) {
    //delete project files if the project uses different files
    // That means that the files will only contain the thumbnail or pdf
    await bucket.deleteFiles(options).catch((error: any) => ({ error: "Couldn't delete project " + projectID }));
    console.log(`Deleted project ${projectID} from collection ${destination} and files from path ${options} `);
    return true
  }

  // Delete the relation to the files
  await StorageRelationHandler.removeDependency(projectSettings.origStorageID, projectID)
  console.log(`Deleted project ${projectID} from collection ${destination}, no files have been deleted`);
  return true
};
