import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { ErrorType } from "../constants/types";
import { GALLERY_FUNCTION_UpdateGallery, LANDING_FUNCTION_UpdateLandingPageDraft } from "../helper_functions/editor_api_helper";
import { Request, Response } from "express"

import admin from "firebase-admin";
// @ts-ignore
import formidable from "formidable-serverless";

export const API_SaveLandingPageDraft = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    return LANDING_FUNCTION_UpdateLandingPageDraft(fields, db)
      .then(() =>
        res.status(200).send({ error: "Landing page draft updated" })
      )
      .catch((err: any) => {
        return res.status(500).send({
          message:
            "Something went wrong while updating the draft for landing page",
          error: err,
        });
      });
  });
}

export const API_SaveLandingPagePublic = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    return LANDING_FUNCTION_UpdateLandingPageDraft(fields, db, true)
      .then(() =>
        res.status(200).send({ message: "Landing page draft updated" })
      )
      .catch((err: any) => {
        return res.status(500).send({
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
    // console.log("Save gallery template", fields);
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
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

export const API_SaveGalleryPagePublic = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: any, files: any) => {
    // console.log("Save gallery template", fields);
    return GALLERY_FUNCTION_UpdateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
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