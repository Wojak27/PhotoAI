import { FIREBASE_STORAGE, FIRESTORE_COLLECTION, USER_FILES_BUCKET_NAME } from "../constants/routes_firestore";
import admin from 'firebase-admin'
import { DatabaseHandler } from "./firebase_db";
import { DB_StorageRelationType } from "../constants/DB_TYPES";

export class StorageRelationHandler {
    static async createNewEntry(originProjectID: string) {
        const db = admin.firestore()
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, {
            [originProjectID]: Date.now()
        }, db)
    }
    static async addNewDependency(originProjectID: string, newProjectID: string, asFinalInspiration?: boolean) {
        const db = admin.firestore()
        try {
            // Get the current relation
            let relationDocument: DB_StorageRelationType | null = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, db)
            if (relationDocument) {
                relationDocument = {
                    ...relationDocument,
                    [newProjectID]: asFinalInspiration ? "final" : Date.now()
                }
                await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, relationDocument, db)
                console.log(`Added relation: ${newProjectID} to ${originProjectID}`)
                return true
            }
            return false
        } catch (e: any) {
            console.log("StorageRelationHandler error: ", e)
            return false
        }

    }

    static async removeDependency(originProjectID: string, projectIDToRemove: string): Promise<boolean> {
        const db = admin.firestore()
        /**
         * Add file removal mechanism
         */
        try {
            // Get the current relation
            let relationDocument: DB_StorageRelationType | null = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, db)
            if (relationDocument) {
                delete relationDocument[projectIDToRemove]
                if (!!Object.keys(relationDocument).length && Object.keys(relationDocument).length > 0) {
                    console.log(`Removed relation: ${projectIDToRemove} from ${originProjectID}`)
                    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, relationDocument, db)
                    return true
                }
                await DatabaseHandler.deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, originProjectID, db)
                // No relations to the document, delete files
                const isOriginalInspiration = originProjectID.includes("inspiration")
                const urlPath = isOriginalInspiration
                    ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
                    : FIREBASE_STORAGE.USER_PROJECTS

                const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME);
                const destination = urlPath + "/" + originProjectID
                const options = {
                    prefix: destination,
                };

                console.log("Deleting project", destination);
                //delete project files
                await bucket.deleteFiles(options).catch((error: any) => ({ error: "Couldn't delete project files" + originProjectID }));
                console.log(`Deleted projects ${originProjectID} files from path ${options} `);
                return true
            }
            return false
        } catch (e: any) {
            console.log("StorageRelationHandler error: ", e)
            return false
        }

    }
} 