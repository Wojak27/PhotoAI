import * as functions from "firebase-functions";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
// const admin = require("firebase-admin");
// import {
//     Firestore,
// } from "@google-cloud/firestore";

// Sendgrid Config
import * as sgMail from "@sendgrid/mail";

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

export const sendSaveConfirmationEmail = async (email: string, projectURL: string, projectThumbnail: string) => {
    return Promise.resolve()
}

export const saveConfirmationEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.USER_SAVED_REMIDER_PROJECTS + "/{id}").onCreate(async (change, context) => {
    // const db: Firestore = admin.firestore();
    // Read the email. document
    // const reminderSnap = await db.collection(FIRESTORE_COLLECTION.USER_SAVED_REMIDER_PROJECTS).doc(context.params.id).get()

    // Raw data
    const email = change.data() || {};
    // const email = reminderSnap.data() || {};

    console.log("Email: ", email);
    const msg: sgMail.MailDataRequired = {
        to: email.authorEmail,
        from: "info@artsifai.com",
        subject: "Artsifai: Project Saved",
        templateId: TEMPLATE_ID,
        dynamicTemplateData: {
            project_thumbnail: email.project_thumbnail,
            project_link: email.link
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

export const sendTestEmail = async (req: any, res: any) => {
    sgMail.setApiKey(API_KEY)

    const msg: sgMail.MailDataRequired = {
        to: "wojaczek27@gmail.com",
        from: "info@artsifai.com",
        subject: "Artsifai: Project Saved",
        templateId: TEMPLATE_ID,
        dynamicTemplateData: {
            project_thumbnail: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Finspirations%2F39e4bffc-e81b-49b0-aff1-755a6849d19a_bg%2Fthumb_39e4bffc-e81b-49b0-aff1-755a6849d19a_bg.jpg?generation=1663177203328874&alt=media",
            project_link: "https://www.artsifai.com/edit/projectID=39e4bffc-e81b-49b0-aff1-755a6849d19a_bg"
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
    sgMail
        .send(msg)
        .then(() => {
            console.log("success")
            return res.status(200).send("")
        }, error => {
            console.error(error);

            if (error.response) {
                console.error(error.response.body)
                return res.status(500).send({ error: error })
            }
        });

    // sgMail.send(msg).then((res: any) => {
    //     console.log("Successfully sent the email with response: ", res)
    //     return res.status(200).send(res)
    // }).catch((error: any) => {
    //     console.log("Failed to send the email: ", error)
    //     return res.status(500).send({ error: error })
    // })
}