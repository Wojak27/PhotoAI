const formidable = require("formidable-serverless");
const admin = require("firebase-admin");
import { Firestore } from "@google-cloud/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { sendTestEmail } from "../helper_functions/send_email";
import { deleteDocumentFromCollection, getDocumentsFromCollection, setDocumentInCollection } from "../misc/firebase_db";
const { v4: uuidv4 } = require("uuid");

export const RestSendEmail = async (req: any, res: any) => {
    console.log("Params:", req.params)
    console.log("Delete project");
    const form = new formidable.IncomingForm();
    const db: Firestore = admin.firestore();
    form.parse(req, async (err: any, fields: any, files: any) => {
        const recipient = fields.recipient;
        const title = fields.title;
        const message = fields.message;
        console.log("fields:", fields)
        await setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_EMAILS_COLLECTION, uuidv4(), {
            timestamp: Date.now(),
            to: recipient,
            message: {
                subject: title,
                text: message,
                html: message,
            },
        }, db)
        return res.status(200).send({ status: "ok" })

    });
}

export const RestSendTestEmail = async (req: any, res: any) => {
    return sendTestEmail(req, res)
}
export const RestGetAllEmail = async (req: any, res: any) => {
    const db: Firestore = admin.firestore();
    const page = req.params.page;
    const limit = parseInt(req.query.pageSize)
    getDocumentsFromCollection(FIRESTORE_COLLECTION.ADMIN_EMAILS_COLLECTION, db, limit, page, "timestamp").then((docs: any) => {
        return res.status(200).send({ docs: docs })
    }).catch((error: any) => {
        return res.status(500).send({ error: error, message: "Something went wrong getting emails" })
    })
}

export const RestDeleteEmail = async (req: any, res: any) => {
    const db: Firestore = admin.firestore();
    const id = req.params.id;
    console.log("Delete email:", id)
    deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_EMAILS_COLLECTION, id, db).then((response: any) => {
        return res.status(200).send({ message: "ok" })
    }).catch((error: any) => {
        console.log("Error deleting email", error)
        return res.status(500).send({ error: error, message: "Something went wrong while deleting email" })
    })
}

export const RestResendEmail = async (req: any, res: any) => {
    const id = req.params.id;
    const form = new formidable.IncomingForm();
    const db: Firestore = admin.firestore();
    form.parse(req, async (err: any, fields: any, files: any) => {
        const recipient = fields.recipient;
        const title = fields.title;
        const message = fields.message;
        console.log("fields:", fields)
        await deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_EMAILS_COLLECTION, id, db)
        await setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_EMAILS_COLLECTION, uuidv4(), {
            timestamp: Date.now(),
            to: recipient,
            message: {
                subject: title,
                text: message,
                html: message,
            },
        }, db)
        return res.status(200).send({ status: "ok" })

    });
}