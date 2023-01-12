import { EventContext } from "firebase-functions/v1";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { DatabaseHandler } from '../misc/firebase_db';
import { DB_StorageRelationType, DB_StorageRelationType_v1 } from '../constants/DB_TYPES';
import { v4 as uuidv4 } from 'uuid';
import { QueryDocumentSnapshot } from 'firebase-functions/v1/firestore';
import { getProjectFromID } from "./editor_api_helper";


export async function runMigrations(context: EventContext) {
    await addRelationData()
    // await deleteOldRelationFormat()

}

export async function deleteOldRelationFormat() {
    // Get all the documents in the collection
    // For each document, get the data
    // For each data entry, create a new document with the new format
    // Delete the old document
    const storageRelations: { id: string, snapshot: QueryDocumentSnapshot }[] | false = await DatabaseHandler.getDocumentsFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS)
    if (!storageRelations) return
    storageRelations.forEach(async (relationRow: { id: string, snapshot: QueryDocumentSnapshot }) => {
        console.log("Processing relation ", relationRow.id)
        let relationData: QueryDocumentSnapshot | DB_StorageRelationType_v1 = relationRow.snapshot
        const currID = relationRow.id // This is the originalStorageID 
        if (!relationData.exists || !currID) return
        relationData = relationData.data() as DB_StorageRelationType_v1
        if (relationData.linkedProjectID && relationData.origProjectID) return // This is the new format, skip
        await DatabaseHandler.deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, currID)
    })
}

async function addRelationData() {
    // For inspirations
    const inspirationIDs = await DatabaseHandler.getCollectionIDs(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION)
    inspirationIDs.forEach(async (inspirationID) => {
        const inspirationData = await getProjectFromID({ projectID: inspirationID, isUserProject: false })
        if (!inspirationData) {
            console.log("Could not find inspiration ", inspirationID)
            return
        }
        const origStorageID = inspirationData.origStorageID
        // Check if the relation already exists
        const count = await DatabaseHandler.getCollectionCount(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, [
            {
                field: "origProjectID",
                operator: "==",
                value: origStorageID
            },
            {
                field: "linkedProjectID",
                operator: "==",
                value: inspirationID
            }
        ])
        if (count > 0) {
            // This new format already exists, skip
            // But remove duplicates new format
            console.log("Relation already exists for ", origStorageID, " and ", inspirationID)
            return
        }
        const newRelation: DB_StorageRelationType = {
            origProjectID: origStorageID,
            linkedProjectID: inspirationID,
            timestamp: inspirationData.isFinal ? "final" : Date.now()
        }
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, uuidv4(), newRelation)
        console.log("Created new relation for ", origStorageID, " and ", inspirationID)
    })
    // For user projects
    const projectIDs = await DatabaseHandler.getCollectionIDs(FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS)
    projectIDs.forEach(async (projectID) => {
        const inspirationData = await getProjectFromID({ projectID: projectID, isUserProject: true })
        if (!inspirationData) {
            console.log("Could not find user project ", projectID)
            return
        }
        const origStorageID = inspirationData.origStorageID
        // Check if the relation already exists
        const count = await DatabaseHandler.getCollectionCount(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, [
            {
                field: "origProjectID",
                operator: "==",
                value: origStorageID
            },
            {
                field: "linkedProjectID",
                operator: "==",
                value: projectID
            }
        ])
        if (count > 0) {
            // This new format already exists, skip
            console.log("Relation already exists for ", origStorageID, " and ", projectID)
            return
        }
        const newRelation: DB_StorageRelationType = {
            origProjectID: origStorageID,
            linkedProjectID: projectID,
            timestamp: Date.now()
        }
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.STORAGE_RELATIONS, uuidv4(), newRelation)
        console.log("Created new relation for ", origStorageID, " and ", projectID)
    })
}
