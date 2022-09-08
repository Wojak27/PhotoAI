// import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
// import { setDocumentInCollection } from "../misc/firebase_db";

// const admin = require("firebase-admin");
const formidable = require("formidable-serverless");

// TODO: Add validation for the fields and create the appropriate error messages
export const RestAddTranslation = async (req: any, res: any) => {
    // const db = admin.firestore();
    const form = new formidable.IncomingForm();
    form.parse(req, async (err: any, fields: any, files: any) => {
        console.log("Update translation text", fields);
        // setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TRANSLATIONS_COLLECTION, fields.id, fields)
    });
}

// TODO: Add validation for the fields and create the appropriate error messages
export const RestRemoveTranslation = async (req: any, res: any) => {
    // const db = admin.firestore();
    const form = new formidable.IncomingForm();
    form.parse(req, async (err: any, fields: any, files: any) => {
        console.log("Update translation text", fields);
        // setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TRANSLATIONS_COLLECTION, fields.id, fields)
    });
}