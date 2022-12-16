// import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
// import { setDocumentInCollection } from "../misc/firebase_db";

import { ErrorType } from "../constants/types";
import { Response, Request } from "express";

// const admin = require("firebase-admin");
// @ts-ignore
import formidable from "formidable-serverless";

// TODO: Add validation for the fields and create the appropriate error messages
export const RestAddTranslation = async (req: Request, res: Response): Promise<Response<string | ErrorType>> => {
    // const db = admin.firestore();
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        console.log("Update translation text", fields);
        // setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TRANSLATIONS_COLLECTION, fields.id, fields)
        return ""
    });
}

// TODO: Add validation for the fields and create the appropriate error messages
export const RestRemoveTranslation = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    // const db = admin.firestore();
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        console.log("Update translation text", fields);
        // setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TRANSLATIONS_COLLECTION, fields.id, fields)
    });
}