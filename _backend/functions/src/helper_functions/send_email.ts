import * as functions from "firebase-functions";
// @ts-ignore
import formidable from "formidable-serverless";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import admin from "firebase-admin";
import { Response, Request } from "express"
import { v4 as uuidv4 } from 'uuid';
import {
    Firestore,
} from "@google-cloud/firestore";

// Sendgrid Config
import sgMail from "@sendgrid/mail";
import { SupportEmailContentType, ErrorType, OrderConfirmationEmailType, OrderSentEmailType, LocalizationSettingsType, CurrencyType } from '../constants/types';
import { DatabaseHandler } from "../misc/firebase_db";
import { createUserProjectID } from "../util/editor_util";
import { EDITOR_FUNCTION_SaveEditorProject } from "./editor_api_helper";
import { Cart_SaveProjectSettingsAndReturnCart } from "./cart_api_helper";
import { DB_ProjectStateType, DB_ReminderEmailType } from "../constants/DB_TYPES";
import { renderThumbnailFromID } from "./inspirationCreation";
import { uniqueId } from "lodash";
import Ajv from "ajv";
import { Schema_SupportEmail } from '../constants/json_validators';
import StorageManagerHelper from '../misc/firebase_storage';

// const API_KEY = functions.config().sendgrid.key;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
// const API_KEY = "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";
const API_KEY = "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";
// const TEMPLATE_ID = functions.config().sendgrid.template;
const PROJECT_SAVED_CONFIRMATION_TEMPLATE = "d-73afa37a3fa94246be231b0e54ac057f";
const ORDER_CONFIRMATION_TEMPLATE = "d-80cb179ea20f42e3aef6731e4bfdcd1f";
const ORDER_SENT_TEMPLATE = "d-d494737d1fb14723a1f66fdbe13a1ce0";
const PROJECT_REMINDER_TEMPLATE = "d-aac07f8d12b84e8bb44c356ff494220a";
const SUPPORT_TEMPLATE_ADMIN = "d-5d4fb376270849fc9d4e3c4afce318f7";
const SUPPORT_TEMPLATE_USER = "d-8bcbe11212a54c50b619736d364c1c04";

sgMail.setApiKey(API_KEY)


export const sendReminderEmailToAddress = async (email: string, subject: string, body: string): Promise<any> => {
    console.log("Sending email to:", email);
    return Promise.resolve();
};

export async function API_SaveUserProjectAndSetReminder(req: Request, res: Response): Promise<Response<any | ErrorType>> {
    const db: Firestore = admin.firestore();
    const locale: string = req.query.loc as string;
    const currency: string = req.query.curr as string;
    const localization: LocalizationSettingsType = {
        localization: locale as "en" | "sv",
        currency: currency as CurrencyType
    }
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
        await EDITOR_FUNCTION_SaveEditorProject(projectID, projectObject, db, false)
        const response: any = await renderThumbnailFromID(
            projectID,
            false,
            aspectRatio
        );
        const thumbnail = response
        projectObject.thumbnail = thumbnail
        projectObject.email = recipient
        // Save it again with thumbnail
        await EDITOR_FUNCTION_SaveEditorProject(projectID, { ...projectObject }, db, false)

        await DatabaseHandler.setDocumentInCollection<DB_ReminderEmailType>(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SAVED_PROJECT_CONFIRMATION, projectID, {
            authorEmail: recipient,
            project_thumbnail: thumbnail,
            link: process.env.FRONTEND_DOMAIN + "/edit/projectID=" + projectID
        })
        return Cart_SaveProjectSettingsAndReturnCart(projectID, projectObject, db, cartID, res, localization)

    });

}

export async function API_SendSupportEmail(req: Request, res: Response): Promise<Response<any | ErrorType>> {
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: SupportEmailContentType & { images: { url: string }[] }, files: any) => {
        const ajv = new Ajv()
        const validate = ajv.compile(Schema_SupportEmail)
        const valid = validate(fields)
        if (!valid) {
            console.log("Order fulfillment doc is not valid")
            return res.status(403).send({
                error: "Invalid request"
            })
        }
        if (files) {
            fields.images = []
            for (const fileK in Object.values(files)) {
                const file = Object.values(files)[fileK]
                const fileName = await StorageManagerHelper.saveImageFromEmail(file)
                if (fileName !== false) {
                    fields.images.push({ url: fileName })
                }
            }
        }

        await DatabaseHandler.setDocumentInCollection<SupportEmailContentType>(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SUPPORT, uuidv4(), fields)
        // Form is valid
        return res.status(200).send({
            message: "Email sent"
        })

    })
}


/**
 
Test: 
supportEmail({
    "typeOfSupport": "suggestion",
"userEmail": "wojaczek27@gmail.com",
"userFirstName": "Karol",
"emailHeader": "Knamskifdjbnask sakjhdn",
"emailText": "skadjnf kasdjnf kdsjn"
})
 */

export const supportEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SUPPORT + "/{id}").onCreate(async (change, context) => {
    const email = change.data() as SupportEmailContentType & { images: { url: string }[] };
    const msgUser = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": email.userEmail,
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Artsifai'
        },
        "replyTo": {
            "email": 'karol.wojtulewicz@artsifai.com',
            "name": 'Info Artsifai.com'
        },
        "subject": "Thank you for contacting us",
        "templateId": SUPPORT_TEMPLATE_USER,
        // @ts-ignore
        "dynamic_template_data": {
            "userName": email.userFirstName,
        }
    }

    const msgSupport = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": "karol.wojtulewicz@artsifai.com",
                    },
                ],
            },
            {
                "to": [
                    {
                        "email": "tabea@artsifai.com",
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Support Artsifai.com'
        },
        "subject": "Support request for " + email.typeOfSupport,
        "templateId": SUPPORT_TEMPLATE_ADMIN,
        "dynamic_template_data": {
            "userName": email.userFirstName,
            "userEmail": email.userEmail,
            "userMessage": email.emailText,
            "emailType": email.typeOfSupport,
            "subject": email.emailHeader,
            "orderID": email.orderNumber ? email.orderNumber : "None provided",
            "images": email.images ? email.images : []
        }
    }

    try {
        await sgMail.send(msgUser)
        console.log("Successfully sent support email to user")
        await sgMail.send(msgSupport)
        console.log("Successfully sent support email to support")
        return
    } catch (error: any) {
        console.log("Failed to send the email: ", error)
        return
    }
})




export const projectReminderEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.PROJECT_REMINDER + "/{id}").onCreate(async (change, context) => {
    // const db: Firestore = admin.firestore();
    // Read the email. document
    // const reminderSnap = await db.collection(FIRESTORE_COLLECTION.USER_SAVED_REMIDER_PROJECTS).doc(context.params.id).get()

    // Raw data
    const email = change.data() as DB_ReminderEmailType;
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
            "name": 'Artsifai'
        },
        "subject": "Project Saved",
        "templateId": PROJECT_REMINDER_TEMPLATE,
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

export const savedProjectConfirmationEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.SAVED_PROJECT_CONFIRMATION + "/{id}").onCreate(async (change, context) => {
    // const db: Firestore = admin.firestore();
    // Read the email. document
    // const reminderSnap = await db.collection(FIRESTORE_COLLECTION.USER_SAVED_REMIDER_PROJECTS).doc(context.params.id).get()

    // Raw data
    const email = change.data() as DB_ReminderEmailType;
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
            "name": 'Artsifai'
        },
        "subject": "Your project is waiting!",
        "templateId": PROJECT_SAVED_CONFIRMATION_TEMPLATE,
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


export const orderSentEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_SENT + "/{id}").onCreate(async (change, context) => {
    const emailBody = change.data() as OrderSentEmailType;

    console.log("Email: ", emailBody);

    const msg = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": emailBody.email
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Artsifai'
        },
        "subject": "Your order is on the way!",
        "templateId": ORDER_SENT_TEMPLATE,
        "dynamic_template_data": {
            "order_number": emailBody.order_number,
            "first_name": emailBody.first_name,
            "last_name": emailBody.last_name,
            "address_line_1": emailBody.address_line_1,
            "address_line_2": emailBody.address_line_2 || "",
            "city": emailBody.city,
            "postal_code": emailBody.postal_code,
            "country": emailBody.country,
            "email": emailBody.email,
            "order_total": emailBody.order_total,
            "order_currency": emailBody.order_currency,
            "order_date": emailBody.order_date,
            "billing_address_line_1": emailBody.billing_address_line_1,
            "billing_address_line_2": emailBody.billing_address_line_2 || "",
            "billing_city": emailBody.billing_city,
            "billing_postal_code": emailBody.billing_postal_code,
            "billing_country": emailBody.billing_country,
            "items": emailBody.items,
            "tracking": emailBody.tracking,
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




export const orderConfirmationEmail = functions.region("europe-west3").firestore.document(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_CONFIRMATION + "/{id}").onCreate(async (change, context) => {
    const emailBody = change.data() as OrderConfirmationEmailType;

    console.log("Email: ", emailBody);

    const msg = {
        "personalizations": [
            {
                "to": [
                    {
                        "email": emailBody.email
                    },
                ],
            }
        ],
        "from": {
            "email": 'info@artsifai.com',
            "name": 'Artsifai'
        },
        "subject": "Thank you for your order",
        "templateId": ORDER_CONFIRMATION_TEMPLATE,
        "dynamic_template_data": {
            "order_number": emailBody.order_number,
            "first_name": emailBody.first_name,
            "last_name": emailBody.last_name,
            "address_line_1": emailBody.address_line_1,
            "address_line_2": emailBody.address_line_2 || "",
            "city": emailBody.city,
            "postal_code": emailBody.postal_code,
            "country": emailBody.country,
            "email": emailBody.email,
            "order_total": emailBody.order_total,
            "order_currency": emailBody.order_currency,
            "order_date": emailBody.order_date,
            "billing_address_line_1": emailBody.billing_address_line_1,
            "billing_address_line_2": emailBody.billing_address_line_2 || "",
            "billing_city": emailBody.billing_city,
            "billing_postal_code": emailBody.billing_postal_code,
            "billing_country": emailBody.billing_country,
            "items": emailBody.items,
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
            "name": 'Artsifai'
        },
        "subject": "Project Saved",
        "templateId": PROJECT_SAVED_CONFIRMATION_TEMPLATE,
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

const testOrderJson = {
    address_line_1: "Bråddgatan 1",
    address_line_2: "",
    billing_address_line_1: "Bråddgatan 1",
    billing_address_line_2: "",
    billing_city: "Norrköping",
    billing_country: "SE",
    billing_first_name: "Karol",
    billing_last_name: "Wojtulewicz",
    billing_postal_code: "602 22",
    city: "Norrköping",
    country: "SE",
    current_year: 2023,
    email: "wojaczek27@gmail.com",
    first_name: "Karol",
    items: [
        {
            imageUrl: "https://storage.googleapis.com/download/storage/v1/b/artsifai-demo.appspot.com/o/adminFiles%2Finspirations%2F6874132a-25de-4924-a264-086b6603e046_inspiration%2Fthumb_6874132a-25de-4924-a264-086b6603e046_inspiration.jpg?generation=1671765781477017&alt=media",
            name: "Portimao Flat",
            price: "200",
            quantity: "1",
            size: "medium"
        }
    ],
    last_name: "Wojtulewicz",
    order_currency: "SEK",
    order_date: "2023-01-14T22:22:29.000Z",
    order_number: "3aead9c2-408f-48cc-9ac8-bea914d03c7c",
    order_total: "200",
    postal_code: "602 22"
}

export const API_TEST_SEND_ORDER_CONFIRMATION_EMAIL = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    if (process.env.MODE !== "DEV") {
        return res.status(403).send({ message: "Not available" })
    }

    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_CONFIRMATION, uniqueId(), testOrderJson)
    return res.status(200).send("Test order email sent")
}