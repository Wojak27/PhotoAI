import { FIREBASE_STORAGE, FIRESTORE_COLLECTION, USER_FILES_BUCKET_NAME } from "../constants/routes_firestore";
import admin from 'firebase-admin'
import { DatabaseHandler } from "./firebase_db";
import { DB_StorageRelationType } from "../constants/DB_TYPES";
import { v4 as uuidv4 } from 'uuid';

export class StorageRelationHandler {
    static async createNewEntry(originProjectID: string) {
        const newRelation: DB_StorageRelationType = {
            origProjectID: originProjectID,
            linkedProjectID: originProjectID,
            timestamp: Date.now()
        }

        const newRelationID = uuidv4()
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, newRelationID, newRelation)
    }

    static async addNewDependency(originProjectID: string, newProjectID: string, asFinalInspiration?: boolean) {
        try {

            // Check the count of documents in the collection that match the originProjectID
            const count = await DatabaseHandler.getCollectionCount(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, [{ field: "origProjectID", operator: "==", value: originProjectID }])
            if (count === 0) {
                // Create a new entry
                await StorageRelationHandler.createNewEntry(originProjectID)
            }
            // Check if the relation already exists
            const relationDocument: number = await DatabaseHandler.getCollectionCount(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, [{
                field: "origProjectID",
                operator: "==",
                value: originProjectID
            }, {
                field: "linkedProjectID",
                operator: "==",
                value: newProjectID
            }])
            if (relationDocument && relationDocument > 0) {
                // The relation already exists, return
                return true
            }

            // The document exists, add the new relation
            const newRelation: DB_StorageRelationType = {
                origProjectID: originProjectID,
                linkedProjectID: newProjectID,
                timestamp: Date.now()
            }
            await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, uuidv4(), newRelation)
            console.log(`Added relation: ${newProjectID} to ${originProjectID}`)
            return true
        } catch (e: any) {
            console.log("StorageRelationHandler error: ", e)
            return false
        }

    }

    static async removeDependency(originProjectID: string, projectIDToRemove: string): Promise<boolean> {
        /**
         * Add file removal mechanism
         */
        try {
            // Get the current relation
            let relationIDs = await DatabaseHandler.getCollectionIDs(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS,
                [{
                    field: "origProjectID",
                    operator: "==",
                    value: originProjectID
                }, {
                    field: "linkedProjectID",
                    operator: "==",
                    value: projectIDToRemove
                }]
            )
            // If the document does not exist, return
            // This could mean that a migration is in progress
            if (relationIDs) {
                // should only be one document
                // Delete all documents that match the relation
                relationIDs.forEach(async (relationID: string) => {
                    await DatabaseHandler.deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, relationID)
                })
                const remainingRelations = await DatabaseHandler.getCollectionCount(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, [{
                    field: "origProjectID",
                    operator: "==",
                    value: originProjectID
                }])
                if (remainingRelations !== 0) {
                    // There are still relations, return
                    console.log("There are still relations for project", originProjectID, "returning, no files deleted")
                    return true
                }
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