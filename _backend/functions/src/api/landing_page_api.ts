import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { ErrorType } from "../constants/types";
import { GALLERY_FUNCTION_UpdateGallery, LANDING_FUNCTION_UpdateLandingPageDraft } from "../helper_functions/editor_api_helper";
import { Request, Response } from "express"

import admin from "firebase-admin";
// @ts-ignore
import formidable from "formidable-serverless";

export const RestSaveLandingPageDraft = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    return LANDING_FUNCTION_UpdateLandingPageDraft(fields, db)
      .then(() =>
        res.status(200).send({ error: "Landing page draft updated" })
      )
      .catch((err: any) => {
        res.status(500).send({
          message:
            "Something went wrong while updating the draft for landing page",
          error: err,
        });
      });
  });
}

export const RestSaveLandingPagePublic = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    return LANDING_FUNCTION_UpdateLandingPageDraft(fields, db, true)
      .then(() =>
        res.status(200).send({ message: "Landing page draft updated" })
      )
      .catch((err: any) => {
        res.status(500).send({
          message:
            "Something went wrong while updating the draft for landing page",
          error: err,
        });
      });
  });
}

export const API_Gallery_SavePageDraft = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    console.log("Save gallery template", fields);
<<<<<<< HEAD:_backend/functions/src/api/landing_page_api.ts
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
=======
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.ADMIN_PUBLIC_COLLECTION_PAGE_DRAFT)
      .then(() =>{

       return res.status(200).send({ message: "Gallery template updated" })
      }
>>>>>>> admin-panel-fix:_backend/functions/src/REST/landing_page_api.ts
      )
      .catch((err: any) => {
        return res.status(500).send({
          message:
            "Something went wrong while updating the gallery template",
          error: err,
        });
      });
  });
}

export const RestSaveGalleryPagePublic = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    console.log("Save gallery template", fields);
<<<<<<< HEAD:_backend/functions/src/api/landing_page_api.ts
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
=======
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.PAGE_GALLERY_FINAL)
      .then(() =>{
        
        return res.status(200).send({ message: "Gallery template updated" })
      }
>>>>>>> admin-panel-fix:_backend/functions/src/REST/landing_page_api.ts
      )
      .catch((err: any) => {
        return res.status(500).send({
          message:
            "Something went wrong while updating the gallery template",
          error: err,
        });
      });
  });
}