import { FIREBASE_STORAGE, FIRESTORE_COLLECTION } from '../constants/routes_firestore';
import { getProjectFromID } from '../helper_functions/editor_api_helper';
import StorageManagerHelper from '../misc/firebase_storage';
import axiosRetry from 'axios-retry';
import { DatabaseHandler } from '../misc/firebase_db';
import axios, { AxiosResponse } from "axios";
import { renderPDFFromID, renderThumbnailFromID } from './inspirationCreation';
import { DB_GelatoLogEntry, DB_OrderFulfillmentType, DB_Order_Type, DB_ProjectStateType } from '../constants/DB_TYPES';
import { Change, EventContext } from 'firebase-functions/lib/v1/cloud-functions';
import { Schema_DB_OrderFulfillment } from '../constants/json_validators';
import Ajv from 'ajv';
import { QueryDocumentSnapshot } from 'firebase-functions/v1/firestore';
import { ProjectsFulfillmentStatusType, GELATO_ORDER_REQUEST_TYPE, GelatoItemRequest, CanvasSizeType, OrderConfirmationEmailType, CurrencyType, EmailItemTypes } from '../constants/types';
import { GELATTO_ITEMS } from '../constants/constants_backend';
import internal from 'stream';
import Replicate from "replicate";

export const PUBSUB_OrderCreated = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
    const orderObj: DB_Order_Type = snapshot.data() as DB_Order_Type
    let projects = orderObj.order_lines.map((line) => [line.reference, "PENDING"])
    const projectsObj: ProjectsFulfillmentStatusType = Object.fromEntries(projects)
    // Create a fulfillment object
    const fulfillment: DB_OrderFulfillmentType = {
        orderID: snapshot.id,
        fulfillmentStatus: "UNFULFILLED",
        creationDate: Date.now(),
        fulfillmentDate: null,
        projectIDs: projectsObj,
    }

    const order_lines: EmailItemTypes[] = []
    for (let i = 0; i < orderObj.order_lines.length; i++) {
        const line = orderObj.order_lines[i]
        const url = await renderThumbnailFromID(line.reference, false)
        order_lines.push({
            name: line.name,
            quantity: line.quantity.toString(),
            price: (line.unit_price / 100).toString(),
            size: line.product_identifiers.size as string,
            imageUrl: url || "",
        })
    }
    // send email to customer
    const emailBody: OrderConfirmationEmailType = {
        order_number: orderObj.order_id,
        order_date: orderObj.created_at,
        order_total: (orderObj.order_amount / 100).toString(),
        order_currency: orderObj.purchase_currency as CurrencyType,
        first_name: orderObj.shipping_address.given_name,
        last_name: orderObj.shipping_address.family_name,
        postal_code: orderObj.shipping_address.postal_code,
        city: orderObj.shipping_address.city,
        country: orderObj.shipping_address.country,
        address_line_1: orderObj.shipping_address.street_address,
        order_tax: (orderObj.order_amount * 0.2 / 100).toString(),
        address_line_2: orderObj.shipping_address.street_address2,
        billing_first_name: orderObj.billing_address.given_name,
        billing_last_name: orderObj.billing_address.family_name,
        billing_address_line_1: orderObj.billing_address.street_address,
        billing_address_line_2: orderObj.billing_address.street_address2,
        billing_city: orderObj.billing_address.city,
        billing_country: orderObj.billing_address.country,
        billing_postal_code: orderObj.billing_address.postal_code,
        email: orderObj.shipping_address.email,
        current_year: new Date().getFullYear(),
        items: order_lines,
    }

    // Send email to customer by inserting it to the email table
    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_CONFIRMATION, orderObj.order_id, emailBody)
    // Add the fulfillment object to the database
    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, snapshot.id, fulfillment)
    return
}
/**
 * 
 * 
 * TEST DATA
 orderFulfillmentCreated({"creationDate": 1674404657514,
"fulfillmentStatus": "UNFULFILLED",
"orderID": "508ac90f-bba9-4898-b1d9-2d551f9ade15",
"projectIDs":{
"0a89e1fe-2027-4027-ac5d-de9cbaeda9d2_bg": "PENDING",
"527e9cec-5d9f-4d2d-9882-ecd728327edc_bg": "PENDING",
"5c24307f-8a72-4e3b-99d8-b0b3eb53ed6e_bg": "PENDING",
"7df47618-f0fc-4994-8cf6-4ed2ec477283_bg": "PENDING",
"a00c86c7-d799-4afa-88d5-791aa9911b97_bg": "PENDING",
"b721cea1-f2a6-4d75-a438-3a24f52f9caf_bg": "PENDING",
"cd9e7a33-1701-4704-91b9-d017e212976d_bg": "PENDING"}
}, {params: {uid: "508ac90f-bba9-4898-b1d9-2d551f9ade15"}})

 */
export const PUBSUB_OrderFulfillmentCreated = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
    console.log("Processing order fulfillment: " + context.params.uid)
    // Create a query against the collection
    const orderFulfillmentDoc = snapshot.data() as DB_OrderFulfillmentType
    if (!orderFulfillmentDoc) {
        console.log("No order fulfillment doc")
        return
    }
    // Validate json schema with ajv
    const ajv = new Ajv()
    const validate = ajv.compile(Schema_DB_OrderFulfillment)
    const valid = validate(orderFulfillmentDoc)
    if (!valid) {
        console.log("Order fulfillment doc is not valid")
        return
    }

    if (orderFulfillmentDoc.fulfillmentStatus === "FAILED") {
        console.log("Order fulfillment failed, projects not found")
        return
    }
    // All of the projects exist, create the pdfs
    const tmpProjects = orderFulfillmentDoc.projectIDs
    const pdfResults: { projectID: string, status: string }[] = []
    let promises: Promise<any>[] = []
    const promiseLimit = 2
    const projectIDs = Object.keys(tmpProjects)
    for (let i = 0; i < projectIDs.length; i++) {
        const projectID = projectIDs[i]
        if (promises.length < promiseLimit) {
            const projectImages = Create_PDF_And_Thumb_From_ProjectID(projectID)
            promises.push(projectImages)
        }

        if (promises.length === promiseLimit || i === projectIDs.length - 1) {

            const results = await Promise.all(promises)
            promises = []
            for (const projectResults of results) {

                if (projectResults && typeof (projectResults) !== "boolean") {
                    tmpProjects[projectResults.projectID] = {
                        pdfUrl: projectResults.pdfUrl
                    }
                    pdfResults.push({ projectID: projectResults.projectID, status: "SUCCESS" })
                }
                else {
                    tmpProjects[projectID] = "FAILED"
                    pdfResults.push({ projectID: projectResults.projectID, status: "FAILED" })
                }
            }
        }
    }
    // Check if all of the pdfs were created
    const failedProjects = pdfResults.filter((result: any) => result.status === "FAILED")
    if (failedProjects.length > 0) {
        console.log("Failed to create pdfs for projects")
        const updatedOrderFulfillment: DB_OrderFulfillmentType = {
            ...orderFulfillmentDoc,
            fulfillmentStatus: "FAILED",
            projectIDs: orderFulfillmentDoc.projectIDs,
        }
        await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, context.params.uid, updatedOrderFulfillment)
        return
    }
    console.log("Order fulfillment successful, order", context.params.uid, "has been fulfilled")
    // All of the pdfs were created, update the order fulfillment document
    const updatedOrderFulfillment: DB_OrderFulfillmentType = {
        ...orderFulfillmentDoc,
        fulfillmentStatus: "FULFILLED",
        projectIDs: tmpProjects,
        fulfillmentDate: Date.now()
    }
    await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, context.params.uid, updatedOrderFulfillment)
    return;
};

export const PUBSUB_OrderFulfillmentUpdated = async (change: Change<QueryDocumentSnapshot>, context: EventContext) => {

    // Create a query against the collection
    const orderFulfillmentDoc = change.after.data() as DB_OrderFulfillmentType
    if (!orderFulfillmentDoc) {
        console.log("No order fulfillment doc")
        return
    }
    // Check if order fulfillment failed
    if (orderFulfillmentDoc.fulfillmentStatus === "FAILED") {
        console.log("Order fulfillment failed")
        // TODO: Send email to admin
        return
    }
    if (orderFulfillmentDoc.fulfillmentStatus === "FULFILLED") {
        // Get the order document
        let orderObj: DB_Order_Type = await DatabaseHandler.getOrder(orderFulfillmentDoc.orderID) as any

        // Create Gelatto order object
        const gelattoOrderBody: GELATO_ORDER_REQUEST_TYPE = {
            orderType: "draft",
            orderReferenceId: orderFulfillmentDoc.orderID,
            customerReferenceId: DatabaseHandler.createUserID(orderObj.shipping_address.email),
            currency: orderObj.purchase_currency,
            items: orderObj.order_lines.map(project => {
                return {
                    itemReferenceId: project.reference,
                    productUid: getGelatoProductUID(project.product_identifiers.size as CanvasSizeType),
                    files: [{ type: "default", url: (orderFulfillmentDoc.projectIDs[project.reference] as any).pdfUrl }],
                    quantity: project.quantity,
                } as GelatoItemRequest
            }),
            shipmentMethodUid: "normal",
            shippingAddress: {
                firstName: orderObj.shipping_address.given_name,
                lastName: orderObj.shipping_address.family_name,
                addressLine1: orderObj.shipping_address.street_address,
                addressLine2: orderObj.shipping_address.street_address2,
                city: orderObj.shipping_address.city,
                postCode: orderObj.shipping_address.postal_code,
                country: orderObj.shipping_address.country,
                email: orderObj.shipping_address.email,
            },
        }
        axiosRetry(axios, { retries: 3, retryDelay: axiosRetry.exponentialDelay })
        console.log("Sending order fulfillment request to Gelatto")
        console.log("Gelatto order body: ", gelattoOrderBody)
        try {
            const gelattoResponse = await axios.post(process.env.GELATO_API_URL + "/v4/orders" as string, gelattoOrderBody, {
                headers: {
                    "Content-Type": "application/json",
                    "X-API-KEY": process.env.GELATO_API_KEY
                }
            })
            if (gelattoResponse.status !== 200) {
                console.log("Gelatto order request failed")
                orderObj.gelattoFullfillmentStatus = "failed"
                await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, orderObj.order_id, { ...orderObj })
                return
            }
            console.log("Order fulfillment fulfilled", gelattoResponse.data)
            // Update the order document
            orderObj.gelattoFullfillmentStatus = "created"
            orderObj.gelattoOrderResponse = orderObj.order_id
            await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, orderObj.order_id, { ...orderObj })

            // Create gelato order object
            // await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.GELATO_ORDERS, orderObj.order_id, gelattoResponse.data())
        } catch (e: any) {
            console.log("Gelatto order request failed", e?.message || e)
            // Log the error with gelato request
            const errorLog: DB_GelatoLogEntry = {
                order_id: orderObj.order_id,
                error: e?.message || e,
                timestamp: Date.now(),
                status: "failed",
                request_body: gelattoOrderBody
            }
            orderObj.gelattoFullfillmentStatus = "failed"
            await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, orderObj.order_id, { ...orderObj })
            await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.LOGS.GELATO, orderObj.order_id, errorLog)
            return
        }




        return
    }

    return;
};

export const getGelatoProductUID = (size: CanvasSizeType) => {
    switch (size) {
        case "large":
            return GELATTO_ITEMS.VERTICAL.PREMIUM_MATE.LARGE
        case "medium":
            return GELATTO_ITEMS.VERTICAL.PREMIUM_MATE.MEDIUM
        case "small":
            return GELATTO_ITEMS.VERTICAL.PREMIUM_MATE.SMALL
        default:
            return GELATTO_ITEMS.VERTICAL.PREMIUM_MATE.SMALL
    }
}

async function getUpscaledImage(projectID: string, projectSettings: DB_ProjectStateType, storageLocation: string, styleID: string, isOrig?: boolean): Promise<AxiosResponse<any, any> | boolean> {
    const storageHelper = new StorageManagerHelper()
    const replicate = new Replicate({
        auth: process.env.REPLICATE_API_TOKEN,
    });
    let tmpName = ""
    let publicUrl: string | boolean = false
    // TODO: Add option for original image printout
    // If the selected style is not color, upscale the image
    let file: boolean | internal.Readable = false
    let encryptedName: string | boolean = ""
    if (styleID !== "none") {
        let tmpList = (projectSettings.style.options[styleID].value!).split("/")
        tmpName = tmpList[tmpList.length - 1]
        // tmpName = tmpList[tmpList.length - 1].replace("thumb_", "nothumb_")
        if (isOrig !== undefined ? isOrig : projectSettings.style.checkbox.value === true) {
            tmpName = tmpName.split(".png")[0] + "_orig.png"
        }
        //make file public
        publicUrl = await storageHelper.makePublic(`${storageLocation}/${tmpName}`)
        // encryptedName = DatabaseHandler.encryptValue(tmpName) + ".png"
        // // Handle cases for encrypted names with .png (bug from before)
        // file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        // if (!file) {
        //     encryptedName = encryptedName.replace(".png", "")
        //     file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        // }
        // if (!file) {
        //     tmpName = tmpName.split(".png")[0] // this should give us the original image name
        //     encryptedName = DatabaseHandler.encryptValue(tmpName)
        //     file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        // }
        // if (!file) {
        //     encryptedName = encryptedName + ".png"
        //     file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        // }
    } else {
        file = await storageHelper.getFileFromPath((projectSettings.style.options["none"] as any).fb_id)
        if (!!file) {
            encryptedName = "none.png"
            tmpName = "none.png"
        }
        // make file public
        publicUrl = await storageHelper.makePublic(`${storageLocation}/${encryptedName}`)
    }

    // Get the originally sized image encrypted name

    if (typeof (publicUrl) === "boolean") return false
    // // file exists, create a pdf
    // const formData = new FormData()
    // formData.append("image", file, encryptedName)
    // formData.append("projectID", projectID)
    // formData.append("img_name", tmpName.replace(".png", "") + ".png")
    try {
        // const res = await axios.post((process.env.COMPUTATIONAL_SERVER as string) + "/upscale", formData)
        console.log("Using replicate to upscale image")
        const output = await replicate.run(
            "daanelson/real-esrgan-a100:499940604f95b416c3939423df5c64a5c95cfd32b464d755dacfe2192a2de7ef",
            {
                input: {
                    image: publicUrl,
                    scale: 10,
                    face_enhance: false
                }
            }
        );
        console.log("Image upscaled with replicate")

        // output is just the url in string format
        // console.log(output);
        // return res

        // save the image from the url in the project bucket
        if (typeof output !== "string") return false
        const upscaledUrl = `${storageLocation}/${tmpName.replace(".png", "_upscaled.png")}`
        const res = await storageHelper.saveFileFromURL(output, upscaledUrl)
        const upscalePublicUrl = await storageHelper.makePublic(upscaledUrl)
        if (!res) return false

        // it needs to have .data.resurl to be a valid response
        // @ts-ignore 
        return {
            data: {
                resurl: upscalePublicUrl
            }
        }
    } catch (e: any) {
        console.log("Upscaling failed", e)
        return false
    }
}


export async function Create_PDF_And_Thumb_From_ProjectID(projectID: string): Promise<{ pdfUrl: string, projectID: string } | boolean> {
    axiosRetry(axios)
    if (!projectID.includes("_bg") || projectID.includes("_inspiration")) return false
    // Get the project from the database
    const projectSettings = await getProjectFromID({ projectID: projectID, isUserProject: true })

    if (!projectSettings) {
        // Project does not exist, return
        console.log("Project does not exist")
        return false
    }
    // Determine if the image is using a style on top or color
    if ((projectSettings.style.selected !== "color") || (projectSettings.background.options.background2?.value !== (undefined && null))) {
        // Get the files location (could be the original inspiration files or user images)
        let storageLocation = FIREBASE_STORAGE.USER_PROJECTS + "/" + projectID
        if (projectSettings.params?.shouldCompute === false && !projectSettings.origStorageID.includes("_bg")) {
            storageLocation = FIREBASE_STORAGE.ADMIN_INSPIRATIONS + "/" + projectSettings.origStorageID
        }
        if (projectSettings.params?.shouldCompute === false && projectSettings.origStorageID.includes("_bg")) {
            storageLocation = FIREBASE_STORAGE.USER_PROJECTS + "/" + projectSettings.origStorageID
        }

        const foregroundImageRes = await getUpscaledImage(projectID, projectSettings, storageLocation, projectSettings.style.selected)
        console.log("Image upscaled")
        if (typeof foregroundImageRes === "boolean" || !(foregroundImageRes as AxiosResponse).data) {
            console.log("No data provided from the upscaling")
            await DatabaseHandler.createLogEntry({ message: "PDF failed", param: projectID, error: "No data provided from the upscaling", type: "INFO" })
            return false
        }
        if (projectSettings.background.selected === "background2" && projectSettings.background.options.background2?.value !== (undefined && null)) {

            const backgroundImageRes = await getUpscaledImage(projectID, projectSettings, storageLocation, projectSettings.background.options.background2!.value, !!projectSettings.background.checkbox?.value)
            if (typeof backgroundImageRes === "boolean" || !(backgroundImageRes as AxiosResponse).data) {
                console.log("No data provided from the upscaling")
                await DatabaseHandler.createLogEntry({ message: "PDF failed", param: projectID, error: "No data provided from the upscaling", type: "INFO" })
                return false
            }
            return await createPDF(projectID, projectSettings, foregroundImageRes.data.resurl, backgroundImageRes.data.resurl)

        }
        return await createPDF(projectID, projectSettings, foregroundImageRes.data.resurl)

    } else {
        return await createPDF(projectID, projectSettings)
    }
}



async function createPDF(projectID: string, projectSettings: DB_ProjectStateType, imageUrl?: string, backgroundImageUrl?: string): Promise<{ pdfUrl: string, projectID: string } | boolean> {
    try {
        const pdfUrl = await renderPDFFromID(projectID, imageUrl, backgroundImageUrl)
        DatabaseHandler.createLogEntry({ message: "PDF created", param: projectID, error: null, type: "INFO" })
        if (pdfUrl === false) return false
        return { pdfUrl: pdfUrl, projectID: projectID }
    } catch (e: any) {
        let errorText = e.message; // error under useUnknownInCatchVariables 
        DatabaseHandler.createLogEntry({ message: "PDF failed", param: projectID, error: errorText, type: "ERROR" })
        return false
    }
}


// get current order fullfilment document
export const getOrderFulfillment = async (fulfillmentID: string): Promise<DB_OrderFulfillmentType | null> => {
    const snapshot = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, { documentName: fulfillmentID })
    if (!snapshot) {
        console.log("No order fulfillment doc")
        return null
    }
    const firebaseState: DB_OrderFulfillmentType = snapshot as DB_OrderFulfillmentType
    return firebaseState
}

