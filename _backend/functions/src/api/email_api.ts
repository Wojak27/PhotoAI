// @ts-ignore
import formidable from "formidable-serverless";
import admin from "firebase-admin";
import { Firestore } from "@google-cloud/firestore";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { sendTestEmail } from "../helper_functions/send_email";
import { v4 as uuidv4 } from "uuid";
import { Request, Response } from "express";
import { ErrorType } from "../constants/types";
import { DatabaseHandler } from "../misc/firebase_db";

export const RestSendEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    console.log("Params:", req.params)
    console.log("Delete project");
    const form = new formidable.IncomingForm();
    const db: Firestore = admin.firestore();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        const recipient = fields.recipient;
        const title = fields.title;
        const message = fields.message;
        console.log("fields:", fields)
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SEND_EMAILS, uuidv4(), {
            timestamp: Date.now(),
            to: recipient,
            message: {
                subject: title,
                text: message,
                html: message,
            },
        }, db)
        return res.status(200).send({ status: "Email sent to " + recipient })

    });
}

export const RestSendTestEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    return sendTestEmail(req, res)
}
export const RestGetAllEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const db: Firestore = admin.firestore();
    const page = parseInt(req.params.page);
    const limit = parseInt(req.query.pageSize as string)
    return DatabaseHandler.getDocumentsFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SEND_EMAILS, db, limit, page, "timestamp").then((docs: any) => {
        return res.status(200).send({ docs: docs })
    }).catch((error: any) => {
        return res.status(500).send({ error: "Something went wrong getting emails" + error })
    })
}

export const RestDeleteEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const db: Firestore = admin.firestore();
    const id = req.params.id;
    console.log("Delete email:", id)
    return DatabaseHandler.deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SEND_EMAILS, id, db).then((response: any) => {
        return res.status(200).send({ message: "ok" })
    }).catch((error: any) => {
        console.log("Error deleting email", error)
        return res.status(500).send({ error: "Something went wrong while deleting email" + error })
    })
}

export const RestResendEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const id = req.params.id;
    const form = new formidable.IncomingForm();
    const db: Firestore = admin.firestore();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        const recipient = fields.recipient;
        const title = fields.title;
        const message = fields.message;
        console.log("fields:", fields)
        await DatabaseHandler.deleteDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SEND_EMAILS, id, db)
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SEND_EMAILS, uuidv4(), {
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