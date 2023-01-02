import { FIREBASE_STORAGE, FIRESTORE_COLLECTION } from '../constants/routes_firestore';
import { getProjectFromID } from '../helper_functions/editor_api_helper';
import StorageManagerHelper from '../misc/firebase_storage';
import axiosRetry from 'axios-retry';
import { DatabaseHandler } from '../misc/firebase_db';
import axios from "axios";
import FormData from 'form-data';
import { renderPDFFromID } from './inspirationCreation';
import { DocumentData } from 'firebase-admin/firestore';
import { DB_OrderFulfillmentType } from '../constants/DB_TYPES';
import { EventContext } from 'firebase-functions/lib/v1/cloud-functions';
import { Schema_DB_OrderFulfillment } from '../constants/json_validators';
import Ajv from 'ajv';

export const Create_PDF_From_ProjectID = async (projectID: string): Promise<string | boolean> => {
    axiosRetry(axios)
    if (!projectID.includes("_bg") || projectID.includes("_inspiration")) return false
    // Get the project from the database
    const projectSettings = await getProjectFromID({ projectID: projectID, isUserProject: true })

    if (!projectSettings) return false // Project does not exist, return
    // Determine if the image is using a style on top or color
    if (projectSettings.style.selected !== "color") {
        // Get the files location (could be the original inspiration files or user images)
        let storageLocation = FIREBASE_STORAGE.USER_PROJECTS + "/" + projectID
        if (projectSettings.params?.shouldCompute === false) {
            storageLocation = FIREBASE_STORAGE.ADMIN_INSPIRATIONS + "/" + projectSettings.inspirationID
        }
        // TODO: Add option for original image printout
        // If the selected style is not color, upscale the image

        const storageHelper = new StorageManagerHelper()
        // Get the originally sized image encrypted name
        let tmpList = (projectSettings.style.options[projectSettings.style.selected].value!).split("/")
        let tmpName: string = tmpList[tmpList.length - 1].replace("thumb_", "nothumb_")
        if (projectSettings.style.checkbox.value === true) {
            tmpName = tmpName.split(".png")[0] + "_orig.png"
        }
        let encryptedName = DatabaseHandler.encryptValue(tmpName) + ".png"
        // Handle cases for encrypted names with .png (bug from before)
        let file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        if (!file) {
            encryptedName = encryptedName.replace(".png", "")
            file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        }
        if (!file) {
            tmpName = tmpName.split(".png")[0] // this should give us the original image name
            encryptedName = DatabaseHandler.encryptValue(tmpName) + ".png"
            file = await storageHelper.getFileFromPath(`${storageLocation}/${encryptedName}`)
        }
        if (typeof (file) === "boolean") return false
        // file exists, create a pdf
        const formData = new FormData()
        formData.append("image", file, encryptedName)
        formData.append("projectID", projectID)
        formData.append("img_name", tmpName.replace(".png", "") + ".png")
        const res = await axios.post((process.env.COMPUTATIONAL_SERVER as string) + "/upscale", formData)
        console.log("Image upscaled")
        if (!res.data) {
            console.log("No data provided from the upscaling")
            DatabaseHandler.createLogEntry({ message: "PDF failed", param: projectID, error: "No data provided from the upscaling", type: "INFO" })
            return false
        }
        return createPDF(projectID, res.data.resurl)

    } else {
        return createPDF(projectID)
    }
}

const createPDF = async (projectID: string, imageUrl?: string) => {
    try {
        const pdfUrl = await renderPDFFromID(projectID, imageUrl)
        DatabaseHandler.createLogEntry({ message: "PDF created", param: projectID, error: null, type: "INFO" })
        return pdfUrl
    } catch (e: any) {
        let errorText = e.message; // error under useUnknownInCatchVariables 
        DatabaseHandler.createLogEntry({ message: "PDF failed", param: projectID, error: errorText, type: "ERROR" })
        return false
    }
}


// get current order fullfilment document
export const getOrderFulfillment = async (fulfillmentID: string): Promise<DB_OrderFulfillmentType | null> => {
    const snapshot: DocumentData = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, fulfillmentID) as any
    const firebaseState: DB_OrderFulfillmentType = snapshot as DB_OrderFulfillmentType
    return firebaseState
}


export const PUBSUB_OrderFulfillmentCreated = async (change: any, context: EventContext) => {
    // Create a query against the collection
    const orderFulfillmentDoc = await getOrderFulfillment(context.params.uid)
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
    const pdfPromises = Object.keys(orderFulfillmentDoc.projectIDs).map(async (projectID: string) => {
        const pdfUrl = await Create_PDF_From_ProjectID(projectID)
        if (pdfUrl && typeof (pdfUrl) === "string") {
            tmpProjects[projectID] = {
                pdfUrl: pdfUrl
            }
            return { projectID: projectID, status: "SUCCESS" }
        }
        else {
            tmpProjects[projectID] = "FAILED"
            return { projectID: projectID, status: "FAILED" }
        }
    })
    const pdfResults = await Promise.all(pdfPromises)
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

export const PUBSUB_OrderFulfillmentUpdated = async (change: any, context: EventContext) => {

    // Create a query against the collection
    const orderFulfillmentDoc = await getOrderFulfillment(context.params.uid)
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
        // TODO: Send order request to Gelatto
        return
    }

    return;
};