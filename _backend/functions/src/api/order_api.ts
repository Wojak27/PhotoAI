import { Request, Response } from "express"
import { ErrorType } from '../constants/types';
import FormData from 'form-data';
// @ts-ignore
import formidable from "formidable-serverless";
import { FIREBASE_STORAGE } from '../constants/routes_firestore';
import { getProjectFromID } from '../helper_functions/editor_api_helper';
import StorageManagerHelper from '../misc/firebase_storage';
import axiosRetry from 'axios-retry';
import { DatabaseHandler } from '../misc/firebase_db';
import axios from "axios";
import { renderPDFFromID } from "../helper_functions/inspirationCreation";

export const API_Order_Start = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    if (process.env.MODE !== "DEV") {
        return res.status(403).send({ message: "Not available" })
    }
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        if (!fields.projectID) return res.status(500).send({
            error: "Project not found",
        });
        const projectID = fields.projectID
        const pdfURL = await Create_PDF_From_ProjectID(projectID)
        console.log("Save gallery template", fields);
        return res.status(200).send({
            resurl: pdfURL
        });
    })
}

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
        formData.append("img_name", tmpName.replace(".png","")+".png" )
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

export const API_TestPDF_Creation = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    if (process.env.MODE !== "DEV") {
        return res.status(403).send({ message: "Not available" })
    }
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        if (!fields.projectID) return res.status(500).send({
            error: "Project not found",
        });
        const projectID = fields.projectID
        const pdfStyle = fields.pdfStyle
        const pdfURL = await renderPDFFromID(projectID,pdfStyle)
        console.log("Save gallery template", fields);
        return res.status(200).send({
            resurl: pdfURL
        });
    })
}