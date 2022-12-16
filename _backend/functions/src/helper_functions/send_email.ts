import * as functions from "firebase-functions";
// @ts-ignore
import formidable from "formidable-serverless";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import admin from "firebase-admin";
import { Response, Request } from "express"
import {
    Firestore,
} from "@google-cloud/firestore";

// Sendgrid Config
import sgMail from "@sendgrid/mail";
import { ErrorType } from "../constants/types";
import { renderScreenshotFromID } from "./inspirationCreation";
import { DatabaseHandler } from "../misc/firebase_db";
import { createUserProjectID } from "../util/editor_util";
import { EDITOR_FUNCTION_SaveEditorProject } from "./editor_api_helper";
import { Cart_SaveProjectSettingsAndReturnCart } from "./cart_api_helper";
import { DB_ProjectStateType } from "../constants/DB_TYPES";

// const API_KEY = functions.config().sendgrid.key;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
// const API_KEY = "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";
const API_KEY = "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";
// const TEMPLATE_ID = functions.config().sendgrid.template;
const TEMPLATE_ID = "d-73afa37a3fa94246be231b0e54ac057f";

sgMail.setApiKey(API_KEY)


export const sendReminderEmailToAddress = async (email: string, subject: string, body: string): Promise<any> => {
    console.log("Sending email to:", email);
    return Promise.resolve();
};

export const API_SaveUserProjectAndSetReminder = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const db: Firestore = admin.firestore();
    // Read the email. document
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        console.log("fields:", fields)
        const recipient = fields.authorEmail;
        let projectID = fields.projectID;
        if (!projectID) {
            projectID = createUserProjectID()
        }
        const projectObject: DB_ProjectStateType = JSON.parse(fields.editorSettings) as DB_ProjectStateType;
        let aspectRatio = projectObject.dropdown.options[projectObject.dropdown.selected].width / projectObject.dropdown.options[projectObject.dropdown.selected].height
        aspectRatio = projectObject.imagePos.options.rotate ? 1 / aspectRatio : aspectRatio
        const cartID = fields.cartID
        await EDITOR_FUNCTION_SaveEditorProject(projectID, projectObject, db)
        const response: any = await renderScreenshotFromID(
            projectID,
            false,
            aspectRatio,
        );
        const thumbnail = response

        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SAVED_PROJECT_REMINDERS, projectID, {
            authorEmail: recipient,
            project_thumbnail: thumbnail,
            link: "https://www.artsifai.com/edit/projectID=" + projectID
        }, db)
        return Cart_SaveProjectSettingsAndReturnCart(projectID, projectObject, db, cartID, res)

    });

}


export const saveConfirmationEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SAVED_PROJECT_REMINDERS + "/{id}").onCreate(async (change, context) => {
    // const db: Firestore = admin.firestore();
    // Read the email. document
    // const reminderSnap = await db.collection(FIRESTORE_COLLECTION.USER_SAVED_REMIDER_PROJECTS).doc(context.params.id).get()

    // Raw data
    const email = change.data() || {};
    // const email = reminderSnap.data() || {};

    console.log("Email: ", email);

    const msg = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": email.authorEmail
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Info Artsifai.com'
        },
        "replyTo": {
            "email": 'karol.wojtulewicz@artsifai.com',
            "name": 'Info Artsifai.com'
        },
        "subject": "Artsifai: Project Saved",
        "templateId": TEMPLATE_ID,
        // @ts-ignore
        "dynamic_template_data": {
            "project_thumbnail": email.project_thumbnail,
            "project_link": email.link
        }
    }

    sgMail.send(msg).then((res: any) => {
        console.log("Successfully sent the email with response: ", res)
        return Promise.resolve(res)
    }).catch((error: any) => {
        console.log("Failed to send the email: ", error)
        return Promise.reject(error)
    })

})


export const sendTestEmail = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const msg = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": 'basketballmylove@hotmail.com'
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Info Artsifai.com'
        },
        "replyTo": {
            "email": 'karol.wojtulewicz@artsifai.com',
            "name": 'Info Artsifai.com'
        },
        "subject": "Artsifai: Project Saved",
        "templateId": TEMPLATE_ID,
        // @ts-ignore
        "dynamic_template_data": {
            "project_thumbnail": "https://storage.googleapis.com/download/storage/v1/b/" + process.env.USER_FILES_BUCKET_NAME + "/o/adminFiles%2Finspirations%2F39e4bffc-e81b-49b0-aff1-755a6849d19a_bg%2Fthumb_39e4bffc-e81b-49b0-aff1-755a6849d19a_bg.jpg?generation=1663177203328874&alt=media",
            "project_link": "https://www.artsifai.com/edit/projectID=39e4bffc-e81b-49b0-aff1-755a6849d19a_bg"
        }
    }
    // const msg = {
    //     to: 'wojaczek27@gmail.com',
    //     from: 'info@artsifai.com', // Use the email address or domain you verified above
    //     subject: 'Sending with Twilio SendGrid is Fun',
    //     text: 'and easy to do anywhere, even with Node.js',
    //     html: '<strong>and easy to do anywhere, even with Node.js</strong>',
    // };
    //ES6
    return sgMail
        .send(msg)
        .then((result: any) => {
            console.log("success", result)
            return res.status(200).send("")
        }, (error: any) => {
            console.error(error);

            console.error(error.response.body)
            return res.status(500).send({ error: error })
        });


    // sgMail.send(msg).then((res: any) => {
    //     console.log("Successfully sent the email with response: ", res)
    //     return res.status(200).send(res)
    // }).catch((error: any) => {
    //     console.log("Failed to send the email: ", error)
    //     return res.status(500).send({ error: error })
    // })
}