import admin from 'firebase-admin'
// @ts-ignore
import streamToBlob from 'stream-to-blob'
import fs from 'fs'
import { v4 as uuidv4 } from 'uuid'
import {
  FIREBASE_STORAGE,
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
} from '../constants/routes_firestore'
// @ts-ignore
import FormData from 'form-data';
import { Firestore, QuerySnapshot } from '@google-cloud/firestore'
import { DELETE_FUNCTION_ProjectFromID } from './delete_project'
import { DocumentSnapshot, QueryDocumentSnapshot } from 'firebase-functions/v1/firestore'
import { CRON_DELETE_PROJECT_RETURN_TYPE, Editor_Modes, ErrorType, GetProjectFromID_Type } from '../constants/types'
import _ from 'lodash'
import { Response, Request } from 'express'
import { EventContext } from 'firebase-functions/v1'
import axios from 'axios'
import { Readable } from 'stream';
import { StorageRelationHandler } from '../misc/storageRelationHandler';
import { DatabaseHandler } from '../misc/firebase_db';
import { DocumentData, Query } from 'firebase-admin/firestore';
import { DB_FOREGROUND_TYPE, DB_ProjectStateType, DB_StyleObjectType, DB_ReminderEmailType, DB_BACKGROUND_TYPE, DB_StyleImageObjectType } from '../constants/DB_TYPES';
import sharp from 'sharp'

// @ts-ignore
import formidable from 'formidable-serverless'

process.setMaxListeners(Infinity); // <== Important line
// import axiosRetry from 'axios-retry';

// axiosRetry(axios, {
//   retries: 2,
//   onRetry: (retryCount: number, error: AxiosError<unknown, any>, requestConfig: AxiosRequestConfig<any>) => console.log("Retrying computational request ", retryCount, " Axios error: ", error.message),
//   retryCondition: (error: AxiosError<unknown, any>) => true
// },)

export const EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete = async (
  collectionEditorSettings: string,
  cutoffTimes: { cutoffIN_Default: number, cutoffIN_Purchased: number, cutoffReminder: number }
): Promise<CRON_DELETE_PROJECT_RETURN_TYPE> => {
  const db: Firestore = admin.firestore()
  const now: number = Date.now()
  const cutoff_DEFAULT = now - cutoffTimes.cutoffIN_Default
  const cutoff_PURCHASED = now - cutoffTimes.cutoffIN_Purchased
  const cutoff_REMINDER = now - cutoffTimes.cutoffReminder
  await db.collection(collectionEditorSettings)
    .get()
    .then((querySnapshot: QuerySnapshot) => {
      return querySnapshot.forEach(async (doc: DocumentSnapshot) => {
        /**
         * This is an important module, since it deletes files periodically
         * We should not allow anyone to delete a project themselves, we handle that automatically
         * 
         * The above includes the admins
         */
        console.log(`checking: ${doc.id}`)
        const editorSettings: DB_ProjectStateType = doc.data() as DB_ProjectStateType

        // Prevent automatic deletion of final inspirations

        if (editorSettings.isFinal && !doc.id.includes("_bg")) {

          console.log("NOT DELETED, FINAL INSPIRATION")
          return
        }
        /**
         * User has own files, if time is not valid anymore, delete
         */

        if (doc.id.includes("_bg") && editorSettings.isPurchased && (editorSettings.last_modified > cutoff_PURCHASED)) {

          console.log("NOT DELETED, FINAL INSPIRATION")
          return
        }

        if (!editorSettings.last_modified || editorSettings.last_modified < cutoff_DEFAULT) {
          return DELETE_FUNCTION_ProjectFromID({
            projectID: doc.id
          }).then(() => {
            console.log("DELETED Project: ", doc.id)
            return
          })
        }

        if (editorSettings.email && editorSettings.last_modified < cutoff_REMINDER) {
          console.log("SENDING REMINDER")
          await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.PROJECT_REMINDER, doc.id, {
            link: "artsifai.com/editor/e?projectID=" + doc.id,
            authorEmail: editorSettings.email,
            project_thumbnail: editorSettings.thumbnail,
          } as DB_ReminderEmailType)
        }
        console.log("NOT DELETED, VALID TIME")
        return
      })
    })
  console.log("Editor settings cleanup finished")
  return "FUNCTION FINISHED"
}

export async function EDITOR_CreateProject_From_Image_And_State(projectID: string, projectState: DB_ProjectStateType, outputPath: string, mode: Editor_Modes, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> {
  const db = admin.firestore()
  const filename = uuidv4() + '_none' // Rename the original image to format with the same uuid4 as the project
  const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
  console.log('mode', mode)
  let destination =
    mode === 'bg'
      ? FIREBASE_STORAGE.USER_PROJECTS
      : FIREBASE_STORAGE.ADMIN_INSPIRATIONS
  destination += '/'

  const options = {
    destination: destination + projectID + '/' + filename,
    public: true,
  }
  console.log('Uploading file to bucket')
  //upload image
  try {
    let up = await bucket.upload(outputPath, options)
    await bucket.file(destination + projectID + '/' + filename).setMetadata({
      temporaryHold: false,
    })
    projectState = await EDITOR_ResetStyle_Values(projectState)
    const origImageObject = {
      value: up[0].metadata.mediaLink,
      fb_id: up[0].metadata.name
    }
    projectState.style.options = {
      ...projectState.style.options,
      none: origImageObject
    }
  }
  catch (error: any) { return res.status(500).send(error) }
  const newEditorState: DB_ProjectStateType = { ...projectState, projectID: mode === "bg" ? projectID : null, inspirationID: mode === "inspiration" ? projectID : projectState.inspirationID || null, params: { shouldCompute: true } }
  const response = await EDITOR_FUNCTION_SaveEditorProject(projectID, newEditorState, db, mode === "inspiration")

  // Add the new relation to the relations table
  await StorageRelationHandler.createNewEntry(projectID)

  // console.log(up[0].metadata.selfLinkup[0].metadata.mediaLink); //get link
  return res.status(200).send(response)
}


export async function EDITOR_FUNCTION_SaveEditorProject(
  projectID: string,
  newEditorState: DB_ProjectStateType,
  db: Firestore,
  isInspiration: boolean
): Promise<DB_ProjectStateType | string | { id: string }> {
  const url = isInspiration
    ? FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
    : FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
  console.log(
    'updateFirebaseProject: ',
    url,
    'isinspiration: ',
    isInspiration
  )
  console.log('updateFirebaseProject: ', url + '/' + projectID)
  try {
    const snapshot = await db.doc(url + '/' + projectID)
      .get()
    // TODO: check if data is valid
    // Project exists, update the values
    if (isInspiration) {
      const newSettings = { ...newEditorState, last_modified: Date.now() }
      const url = FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
      await db.doc(url + '/' + projectID).set(newSettings)
      return newSettings

    }
    newEditorState.projectID = projectID
    const newSettings = { ...newEditorState, last_modified: Date.now() }
    // Add the new relation to the relations table
    await StorageRelationHandler.addNewDependency(
      newEditorState.origStorageID,
      projectID
    )
    console.log('Updating project', projectID)
    await snapshot.ref.set(newSettings)
    return newSettings
  } catch (error: any) {
    // Project does not exist return error
    console.log('Error updating project', error)
    return 'Project does not exist' + error
  }
}

export async function GENERAL_FUNCTION_DeleteCollection(db: Firestore, collectionPath: string, batchSize: number) {
  const collectionRef = db.collection(collectionPath)
  const query = collectionRef.orderBy('__name__').limit(batchSize)

  return new Promise((resolve, reject) => {
    GENERAL_FUNCTION_DeleteQueryBatch(db, query, resolve).catch(reject)
  })
}

export async function GENERAL_FUNCTION_DeleteQueryBatch(db: Firestore, query: Query<DocumentData>, resolve: any) {
  const snapshot = await query.get()

  const batchSize = snapshot.size
  if (batchSize === 0) {
    // When there are no documents left, we are done
    resolve()
    return
  }

  // Delete documents in a batch
  const batch = db.batch()
  snapshot.docs.forEach((doc: any) => {
    batch.delete(doc.ref)
  })
  await batch.commit()

  // Recurse on the next process tick, to avoid
  // exploding the stack.
  process.nextTick(() => {
    GENERAL_FUNCTION_DeleteQueryBatch(db, query, resolve)
  })
}

export async function GALLERY_FUNCTION_UpdateGallery(data: any, db: Firestore, path: string) {
  const promise = new Promise(async (resolve: any, reject: any) => {
    const url = path
    console.log('updateGalleryTemplate: ', url)
    await GENERAL_FUNCTION_DeleteCollection(db, url, 100)
    Object.keys(data).forEach(async (key: string) => {
      await db.collection(url).doc(key).delete()
      if (data[key]?.inspirations[0]?.inspirationID) {
        // The data is comming from the version 1 of the page
        const inspirations: any[] = data[key].inspirations
        const newInspirations: string[] = []
        for (let i = 0; i < inspirations.length; i++) {
          const inspirationID = inspirations[i].inspirationID
          newInspirations.push(inspirationID)
        }
        data[key].inspirations = newInspirations
        await db.collection(url).doc(key).set(data[key])
      } else if (data[key]?.inspirations[0]?.src) {
        // The data is comming from the version 2 of the page
        const inspirations: any[] = data[key].inspirations
        const newInspirations: string[] = []
        for (let i = 0; i < inspirations.length; i++) {
          const inspirationID = inspirations[i].data.inspirationID
          newInspirations.push(inspirationID)
        }
        data[key].inspirations = newInspirations
        await db.collection(url).doc(key).set(data[key])
      } else {
        return reject('Invalid data')
      }
    })
    return resolve('Gallery template updated')
  })
  return promise
}

export async function LANDING_FUNCTION_UpdateLandingPageDraft(
  fields: any,
  db: Firestore,
  isPublic?: boolean
) {
  const promise = new Promise((resolve, reject) => {
    if (
      !fields.firstCol
    ) {
      reject('Not enough columns')
    }
    const colArr = [
      JSON.parse(fields.firstCol)
    ]

    const getName = (index: number) => {
      return 'firstCol'
    }
    const url = isPublic
      ? FIRESTORE_COLLECTION.TEMPLATES.PAGES.LANDING_PAGE_FINAL
      : FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.LANDING_PAGE_DRAFT
    colArr.forEach(async (col: any, index: number) => {
      // Delete the old document
      console.log('For each', url + '/' + getName(index))
      await db.collection(url).doc(getName(index)).delete()
      // Create a new document
      await db.collection(url).doc(getName(index)).set({ inspirations: col })
    })
    resolve('Update okej!')
  })
  return promise
}


export async function getProjectFromID(
  { projectID,
    isUserProject }: GetProjectFromID_Type
): Promise<DB_ProjectStateType | null> {
  const url = isUserProject
    ? FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
    : FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION

  const exists = await DatabaseHandler.doesDocumentExistInCollection(url, projectID)
  if (!exists) {
    return null
  }
  const snapshot: DocumentData = await DatabaseHandler.getDocumentFromCollection(url, { documentName: projectID }) as any
  // const t = snapshot.get("last_modified")
  const firebaseState: DB_ProjectStateType =
    snapshot as DB_ProjectStateType

  return firebaseState
}


// here is the issue
export const EDITOR_ResetStyle_Values = async (projectState: DB_ProjectStateType): Promise<DB_ProjectStateType> => {
  const styles: {
    [key: string]: DB_StyleObjectType
  } = projectState.style.options as any
  const db = admin.firestore()
  const styleSnap = await db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY).get()
  const imageStyleToProcessRef = await db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES_TO_PROCESS).get()
  const imageStyleToProcessSnap = imageStyleToProcessRef.docs

  // Fetch all image styles
  const imageStyleRef = await db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES).get()
  const allImageStylesSnap = imageStyleRef.docs

  const allImageStyles = allImageStylesSnap.reduce((acc, doc) => {
    acc[doc.id] = doc.data() as DB_StyleObjectType
    return acc
  }, {} as { [key: string]: DB_StyleObjectType })
  let segmentation: any = {}
  for (const style of styleSnap.docs) {
    const data = style.data() as any
    if (data.styleID === 'deeplab') {
      segmentation['deeplab'] = data
    } else {
      styles[data.styleID] = {
        ...data,
      }
    }
  }
  for (const style of imageStyleToProcessSnap) {
    const styleID = style.id
    styles[styleID] = {
      ...allImageStyles[styleID],
    }
  }
  const newState: DB_ProjectStateType = { ...projectState }
  // @ts-ignore
  newState.style.options = { ...styles, color: projectState.style.options.color || "#f3f" }
  newState.background.options.svgurl = {
    ...newState.background.options.svgurl,
    value: ""
  }
  return newState
}

export const PROCESS_InspirationProject = async (editorState: DB_ProjectStateType, projectID: string) => {

  // check if should compute
  if (!editorState) return
  if (!editorState.params?.shouldCompute) return

  // Create a queue for all of the styles
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, projectID)
  console.log("Inspiration project processed")

  return;
}

export const PROCESS_UserProject = async (editorState: DB_ProjectStateType, projectID: string) => {

  // check if should compute
  if (!editorState) return
  if (!editorState.params?.shouldCompute) return

  // Create a queue for all of the styles
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, false, projectID)
  console.log("Inspiration project processed")

  return;
}

export const PUBSUB_PROCESS_UserProject = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
  // Create a query against the collection
  // await sendOrderToGilatto(context.params.uid);
  const editorState = snapshot.data() as DB_ProjectStateType
  console.log("Request for processing: ", editorState)
  if (!editorState) {
    console.log("No editor state")
    return
  }
  if (editorState.params?.shouldCompute !== true) return
  await PROCESS_UserProject(editorState, context.params.uid)
  return
};

export const PUBSUB_PROCESS_InspirationProject = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
  // Create a query against the collection
  const editorState = snapshot.data() as DB_ProjectStateType
  console.log("Request for processing: ", editorState)
  if (!editorState) {
    console.log("No editor state")
    return
  }
  if (editorState.params?.shouldCompute !== true) return
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, editorState.inspirationID!)
  console.log("Inspiration project processed")
  return;
};


export const EDITOR_COMPUTE_StyleProcessing_QUEUE = async (editorState: DB_ProjectStateType, isInspiration: boolean, projectID: string): Promise<void> => {
  // Try:
  // https://curlconverter.com/node-axios/
  const origImagePath = (editorState.style.options.none as DB_StyleObjectType).fb_id
  if (!origImagePath) return
  const ref = admin.storage().bucket(USER_FILES_BUCKET_NAME).file(origImagePath)
  if (!ref.exists) return

  const filePath = "/tmp/" + origImagePath.split('/').pop()
  await ref.download({ destination: filePath })
  const resizedPath = "/tmp/" + origImagePath.split('/').pop() + "_resized"
  await sharp(filePath).resize(1024).withMetadata().toFile(resizedPath)
  let stream = fs.createReadStream(resizedPath)
  stream.on('error', function (error) {
    console.log(`error: ${error.message}`);
  })

  stream.on('data', (chunk) => {
    // console.log(chunk);
  })

  let promises: Promise<any>[] = [Promise.resolve(0)] // The empty promise is to make the promise chain work
  // TODO: Run inference on all of the styles
  const availStyles: DB_FOREGROUND_TYPE = editorState.style
  const background: DB_BACKGROUND_TYPE = editorState.background
  if (!availStyles) return
  console.log('Run style')
  if (availStyles.selected !== "color" && availStyles.selected !== "none") {
    const styleObject = availStyles.options[availStyles.selected] as DB_StyleObjectType | DB_StyleImageObjectType
    promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
      editorState, availStyles.selected, styleObject, "style"
    ))
  }

  if (background.options.midas_small?.active && typeof background.options.background2?.value === "string") {
    const styleObject = availStyles.options[background.options.background2.value] as DB_StyleObjectType | DB_StyleImageObjectType
    promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
      editorState, background.options.background2.value, styleObject, "style"
    ))
  }
  const styleObject = availStyles.options['midas_small'] as DB_StyleObjectType | DB_StyleImageObjectType
  // promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration, editorState, 'deeplab', 'background'))
  promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration, editorState, 'midas_small', styleObject, 'depth'))
  try {
    await Promise.all(promises)
  } catch (e) {
    console.log(e)
  }
  console.log("Main style processing done")
  promises = []
  const keys = Object.keys(availStyles.options)
  for (let i = 0; i < keys.length; i++) {
    const styleID = keys[i]

    if (
      styleID !== 'none' &&
      styleID !== 'color' &&
      styleID !== availStyles.selected &&
      styleID !== 'bg' &&
      styleID !== 'deeplab' &&
      styleID !== 'midas_small' &&
      (background.options.midas_small?.active !== true || typeof background.options.background2?.value !== styleID)
    ) {
      console.log("Pushing: ", styleID)
      const s = fs.createReadStream(resizedPath)
      const styleObject = availStyles.options[styleID] as DB_StyleObjectType | DB_StyleImageObjectType
      promises.push(EDITOR_COMPUTE_style(s, projectID, isInspiration,
        editorState, styleID, styleObject, "style"
      ))
      console.log("Pushed: ", styleID)
    }
    if (promises.length >= ((process.env.MODE as string) === "DEV" ? 2 : 2) || i === keys.length - 1) {
      try {
        await Promise.all(promises)
      } catch (e) {
        console.log(e)
      }
      promises = []
    }
  }
  return Promise.resolve()
}

export type ProcessingModes = "style" | "background" | "depth"


export async function EDITOR_COMPUTE_style(
  imageFile: Readable,
  projectID: string,
  isInspiration: boolean,
  editorState: DB_ProjectStateType,
  styleID: string,
  styleObject: DB_StyleObjectType | DB_StyleImageObjectType,
  mode: ProcessingModes
): Promise<string | void> {
  const promise = new Promise<string | void>(async (resolve, reject) => {
    const db: Firestore = admin.firestore();
    console.log("Processing: ", styleID, " mode: ", mode, " isInspiration: ", isInspiration, " projectID: ", projectID);

    if (!styleID) throw new Error('Model name is not defined');
    if (!mode) throw new Error('Key is not defined');
    if (styleID === 'none' || styleID === 'color' || (mode === "style" && styleID === "midas_small")) {
      console.log("Skipping: ", styleID, "mode: ", mode);
      return reject(`Skipping: ${styleID} mode: ${mode}`);
    }

    const formData = new FormData();
    formData.append('image', imageFile, 'orig.jpg');
    formData.append('projectID', projectID);

    // Check if the styleObject is of type DB_StyleImageObjectType and has an imagePath
    const tmp = styleObject as DB_StyleImageObjectType;
    if (tmp.isFavorite && tmp.imagePath) {
      try {
        // Download the image from Firebase Storage
        const [imageBuffer] = await admin.storage().bucket(USER_FILES_BUCKET_NAME).file(tmp.imagePath).download();
        const styleImageStream = Readable.from(imageBuffer);

        // Add the style image to the form data
        formData.append('style_image', styleImageStream, {
          filename: 'style.png',
          contentType: 'image/png'
        });

        console.log(`Downloaded and added style image from path: ${tmp.imagePath}`);
      } catch (error) {
        console.error(`Error downloading image from path: ${tmp.imagePath}`, error);
        return reject(`Error downloading image for style: ${styleID}`);
      }
    }

    let params: any = {};
    if (mode === 'background') {
      params = { segmentation: styleID };
    } else if (mode === 'style') {
      params = { style: styleID };
    } else if (mode === 'depth') {
      params = { depth: styleID };
    }
    formData.append('mode', "s_bg");
    formData.append('params', JSON.stringify(params));

    try {
      console.log("Sending request to: ", process.env.COMPUTATIONAL_SERVER + "/predict" as string);
      const response = await axios({
        url: process.env.COMPUTATIONAL_SERVER + "/predict" as string,
        method: "post",
        data: formData,
        headers: {
          "Content-Type": "multipart/form-data",
          "Connection": "keep-alive",
          ...formData.getHeaders()
        },
        timeout: 1000 * 60
      });

      formData.destroy();
      console.log("Response received");

      const newState = editorState;
      if (mode === 'depth') {
        newState.background.options.midas_small.value = response.data.resurl;
      } else if (mode === 'style') {
        newState.style.options[styleID].value = response.data.resurl;
        //@ts-ignore
        newState.style.options[styleID].thumb = "mini_" + response.data.resurl;
      }

      if (response.data.svgurl) {
        newState.background.options.svgurl.value = response.data.svgurl;
      }

      try {
        console.log("Saving computed project: ", styleID);
        await EDITOR_FUNCTION_SaveEditorProject(projectID, newState, db, isInspiration);
        console.log("Saved computed project: ", styleID);
        return resolve();
      } catch (e) {
        console.log("Could not save project: ", e);
        return reject("Could not process style: " + styleID);
      }
    } catch (e) {
      console.log("Could not process style: ", styleID, " error: ", e);
      return reject("Could not process style: " + styleID + " error: " + e);
    }
  });

  return promise;
}

export const API_TEST_RecomputeStyleForProject = async (req: Request, res: Response): Promise<any> => {
  if (process.env.MODE !== "DEV") {
    return res.status(403).send({ message: "Not available" })
  }
  const form = new formidable.IncomingForm();

  return form.parse(req, async (err: any, fields: formidable.Fields) => {
    if (err) {

      return res.status(400).send("Error parsing form data");
    }

    const projectID = fields.projectID as string;
    const isInspiration = projectID.includes("_inspiration");

    try {
      const editorState = await getProjectFromID({ projectID, isUserProject: !isInspiration });
      if (!editorState) {

        return res.status(404).send("Project not found");
      }

      const styleID = fields.styleID as string;
      // const styleObject = editorState.style.options[styleID] as DB_StyleObjectType | DB_StyleImageObjectType;
      // get style from db
      const styleObject = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES, { documentName: styleID }) as DB_StyleObjectType | DB_StyleImageObjectType;

      if (!styleObject || styleID === 'none' || styleID === 'color') {

        return res.status(404).send("Style not found");
      }

      if (!(editorState.style.options.none as DB_StyleObjectType).fb_id) {

        return res.status(404).send("Original image not found");
      }

      const origImagePath = (editorState.style.options.none as DB_StyleObjectType).fb_id
      if (!origImagePath) return
      const ref = admin.storage().bucket(USER_FILES_BUCKET_NAME).file(origImagePath)
      if (!ref.exists) return

      const filePath = "/tmp/" + origImagePath.split('/').pop()
      await ref.download({ destination: filePath })
      const resizedPath = "/tmp/" + origImagePath.split('/').pop() + "_resized"
      await sharp(filePath).resize(1024).withMetadata().toFile(resizedPath)
      let stream = fs.createReadStream(resizedPath)
      stream.on('error', function (error) {
        console.log(`error: ${error.message}`);
      })

      stream.on('data', (chunk) => {
        // console.log(chunk);
      });
      const imageFile = fs.createReadStream(resizedPath)

      await EDITOR_COMPUTE_style(imageFile, projectID, isInspiration, editorState, styleID, styleObject, "style");

      return res.status(200).send(`Processed style: ${styleID} for project: ${projectID}`);

    } catch (error) {
      console.error("Error processing style:", error);
      return res.status(500).send("Internal server error");
    }
  });
};

export const API_TEST_PROCESS_InspirationProject = async (req: Request, res: Response): Promise<any> => {
  if (process.env.MODE !== "DEV") {
    return res.status(403).send({ message: "Not available" })
  }
  // Create a query against the collection
  // const editorState = snapshot.data() as DB_ProjectStateType
  // console.log("Request for processing: ", editorState)
  // if (!editorState) {
  //   console.log("No editor state")
  //   return
  // }
  // if (editorState.params?.shouldCompute !== true) return
  // await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, editorState.inspirationID!)
  // console.log("Inspiration project processed")
  // return;
  const form = new formidable.IncomingForm();
  return form.parse(req, async (err: any, fields: formidable.Fields) => {
    if (err) {
      return res.status(400).send("Error parsing form data");
    }

    const projectID = fields.projectID as string;
    const isInspiration = projectID.includes("_inspiration");

    try {
      const editorState = await getProjectFromID({ projectID, isUserProject: !isInspiration });
      if (!editorState) {
        return res.status(404).send("Project not found");
      }
      if (editorState.params?.shouldCompute !== true) return
      await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, editorState.inspirationID!)
      console.log("Inspiration project processed")



      return res.status(200).send(`Processed inspiration project: ${projectID}`);
    } catch (error) {
      console.error("Error processing inspiration project:", error);
      return res.status(500).send("Internal server error");
    }
  });
};