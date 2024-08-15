import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import { ErrorType, GalleryPageType } from "../constants/types";
import { GALLERY_FUNCTION_UpdateGallery, LANDING_FUNCTION_UpdateLandingPageDraft, getProjectFromID } from "../helper_functions/editor_api_helper";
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
    try {
      const galleryData = JSON.parse(fields.data) as GalleryPageType;
      const styleInspirationMap: { [key: string]: string } = {};

      // Process each gallery subsection
      for (const subsection of Object.values(galleryData)) {
        for (const inspiration of subsection.inspirations) {
          const inspirationID = inspiration.data.inspirationID;
          const projectSettings = await getProjectFromID({
            projectID: inspirationID,
            isUserProject: false,
          });

          if (projectSettings) {
            // Extract main style ID
            const mainStyleID = projectSettings.style.selected;
            if (mainStyleID) {
              styleInspirationMap[mainStyleID] = inspirationID;
            }



            // Check if midas_small is active and if so add the background2 style to the map
            const midasSmall = projectSettings.background.options.midas_small;
            if (midasSmall && midasSmall.active) {
              const backgroundStyle = projectSettings.background.options.background2;
              if (backgroundStyle && typeof backgroundStyle === 'object' && 'value' in backgroundStyle) {
                styleInspirationMap[backgroundStyle.value] = inspirationID;
              }
            }
          }
        }
      }

      // Clear existing data in the collection
      const styleInspirationMapRef = db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES_TO_PROCESS);
      const existingDocs = await styleInspirationMapRef.get();
      const batch = db.batch();

      existingDocs.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      // Add new style-inspiration mappings
      Object.entries(styleInspirationMap).forEach(([styleID, inspirationID]) => {
        const docRef = styleInspirationMapRef.doc(styleID);
        batch.set(docRef, { inspirationID });
      });

      await batch.commit();

      // Update the gallery as before
      await GALLERY_FUNCTION_UpdateGallery(
        galleryData,
        db,
        FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION
      );

      return res.status(200).send({ message: "Gallery template updated and style-inspiration map created" });
    } catch (error) {
      console.error("Error updating gallery and creating style-inspiration map:", error);
      return res.status(500).send({
        message: "Something went wrong while updating the gallery template and creating style-inspiration map",
        error: error,
      });
    }
  });
};