import {
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
  FIREBASE_STORAGE,
} from "../constants/routes_firestore";
import admin from "firebase-admin";
import { ErrorType } from "../constants/types";
import { getProjectFromID } from "./editor_api_helper";
import { StorageRelationHandler } from "../misc/storageRelationHandler";
import { DatabaseHandler } from "../misc/firebase_db";
import { DB_ProjectStateType } from "../constants/DB_TYPES";

type DELETE_PROJECT_FUNCTION_TYPE = {
  projectID: string
}

export const DELETE_FUNCTION_ProjectFromID = async ({
  projectID,
}: DELETE_PROJECT_FUNCTION_TYPE): Promise<true | ErrorType> => {
  const mode = projectID.split("_")[1] === "inspiration" ? "inspiration_creator" : projectID.split("_")[1]
  let firestorePath = mode === "bg"
    ? FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS // if mode is "bg", its a user project
    : FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION // if mode is "inspiration", its an admin project

  const storagePath = mode === "bg"
    ? FIREBASE_STORAGE.USER_PROJECTS
    : FIREBASE_STORAGE.ADMIN_INSPIRATIONS
  const projectSettings: DB_ProjectStateType = await getProjectFromID({ projectID: projectID, isUserProject: mode === "bg" }) as any
  try {
    await DatabaseHandler.deleteDocumentFromCollection(firestorePath, projectID)
    console.log("Document successfully deleted!", firestorePath);
  } catch (error: any) {
    console.error("Error removing document: ", error);
  }

  const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME);
  const destination = storagePath + "/" + projectID
  const options = {
    prefix: destination,
  };
  try{
    console.log("Deleting project", destination);
    if (!projectSettings.origStorageID || projectSettings.origStorageID !== projectID) {
      //delete project files if the project uses different files
      // That means that the files will only contain the thumbnail or pdf
      await bucket.deleteFiles(options).catch((error: any) => ({ error: "Couldn't delete project " + projectID }));
      console.log(`Deleted project ${projectID} from collection ${firestorePath} and files from path ${options} `);
    }
  
    // Delete the relation to the files
    await StorageRelationHandler.removeDependency(projectSettings.origStorageID, projectID)
    console.log(`Deleted project ${projectID} from collection ${firestorePath}, no files have been deleted`);
  }catch(e){
    console.error("Error removing files, possibly not exist", e);
  }
  return true
};
