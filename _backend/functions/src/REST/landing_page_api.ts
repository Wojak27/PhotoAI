import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { updateGallery, updateLandingPageDraft } from "../helper_functions/editor_api_helper";

const admin = require("firebase-admin");
const formidable = require("formidable-serverless");

export const RestSaveLandingPageDraft = async (req: any, res: any) => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    updateLandingPageDraft(fields, db)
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

export const RestSaveLandingPagePublic = async (req: any, res: any) => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    updateLandingPageDraft(fields, db, true)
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

export const RestSaveGalleryPageDraft = async (req: any, res: any) => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    console.log("Save gallery template", fields);
    updateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.ADMIN_PAGE_GALLERY_DRAFT)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
      )
      .catch((err: any) => {
        res.status(500).send({
          message:
            "Something went wrong while updating the gallery template",
          error: err,
        });
      });
  });
}

export const RestSaveGalleryPagePublic = async (req: any, res: any) => {
  const db = admin.firestore();
  const form = new formidable.IncomingForm();
  form.parse(req, async (err: any, fields: any, files: any) => {
    console.log("Save gallery template", fields);
    updateGallery(JSON.parse(fields.data), db, FIRESTORE_COLLECTION.PAGE_GALLERY_FINAL)
      .then(() =>
        res.status(200).send({ message: "Gallery template updated" })
      )
      .catch((err: any) => {
        res.status(500).send({
          message:
            "Something went wrong while updating the gallery template",
          error: err,
        });
      });
  });
}