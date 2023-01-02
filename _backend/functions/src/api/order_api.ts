import { Request, Response } from "express"
import { ErrorType } from '../constants/types';
// @ts-ignore
import formidable from "formidable-serverless";

import { renderPDFFromID } from "../helper_functions/inspirationCreation";
import { Create_PDF_From_ProjectID } from "../helper_functions/order_api_helper";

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