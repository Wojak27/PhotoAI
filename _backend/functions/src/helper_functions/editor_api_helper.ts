import admin from 'firebase-admin'
// @ts-ignore
import streamToBlob from 'stream-to-blob'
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
import { DocumentSnapshot } from 'firebase-functions/v1/firestore'
import StorageManagerHelper from '../misc/firebase_storage'
import {  Editor_Modes, ErrorType } from '../constants/types'
import _ from 'lodash'
import { Response } from 'express'
import { EventContext } from 'firebase-functions/v1'
import axios from 'axios'
import { Readable } from 'stream';
import { StorageRelationHandler } from '../misc/storageRelationHandler';
import { createInspirationProjectID } from '../util/editor_util';
import { DatabaseHandler } from '../misc/firebase_db';
import { DocumentData, Query } from 'firebase-admin/firestore';
import { DB_FOREGROUND_TYPE, DB_ProjectStateType, DB_StyleObjectType } from '../constants/DB_TYPES';
import axiosRetry from 'axios-retry';

/**
 * Merges the Editor settings and returns the updated object
 * 
 * Use this when user drops an image from an inspiration
 *   
 * @param stateFrom 
 * @param stateTo 
 * @returns {DB_ProjectStateType | null}
 */
export const handleProjectMergeAndReturnUpdatedProject = (stateFrom: DB_ProjectStateType, stateTo: DB_ProjectStateType): DB_ProjectStateType | null => {

  if (!stateTo || !stateFrom) return null

  const s: DB_ProjectStateType = { ...stateFrom }
  _.merge(s, stateFrom)
  if (!s.background || !stateTo.background) return null
  s.background.options.deeplab.value =
    stateTo.background.options.deeplab.value
  s.background.options.svgurl.value =
    stateTo.background.options.svgurl.value
  s.background.options.deeplab.active = stateFrom.background!.options
    .deeplab.active
    ? true
    : false

  return s
}


export type CRON_DELETE_PROJECT_RETURN_TYPE = "DELETED" | "NOT DELETED VALID TIME" | "DELETED, VALID TIME" | "DELETED, FILES SAVED, USING FINAL INSPIRATION FILES" | "FUNCTION FINISHED" | "NOT DELETED, FINAL INSPIRATION"

export const EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete = async (
  collectionEditorSettings: string,
  cutoffIN: number
): Promise<CRON_DELETE_PROJECT_RETURN_TYPE> => {
  const db: Firestore = admin.firestore()
  const now: number = Date.now()
  const cutoff = now - cutoffIN
  await db.collection(collectionEditorSettings)
    .get()
    .then((querySnapshot: QuerySnapshot) => {
      return querySnapshot.forEach((doc: DocumentSnapshot) => {
        /**
         * This is an important module, since it deletes files periodically
         * We should not allow anyone to delete a project themselves, we handle that automatically
         * 
         * The above includes the admins
         */
        console.log(`${doc.id}`)
        const editorSettings: DB_ProjectStateType = doc.data() as DB_ProjectStateType

        // Prevent automatic deletion of final inspirations

        if (editorSettings.isFinal) return "OT DELETED, FINAL INSPIRATION"
        /**
         * User has own files, if time is not valid anymore, delete
         */

        if (!editorSettings.last_modified || editorSettings.last_modified < cutoff) {
          return DELETE_FUNCTION_ProjectFromID({
            projectID: doc.id,
            db: db,
          }).then(() => {
            return "DELETED"
          })
        }
        return "NOT DELETED, VALID TIME"
      })
    })
  return "FUNCTION FINISHED"
}

export const EDITOR_PROJECTS_CloneEditorProject = async (
  sourceCollectionPath: string,
  targetCollectionPath: string,
  storageSourcePath: string,
  storageTargetPath: string,
  projectIDToClone: string,
  postfix: '_inspiration' | '_bg',
  copy_files?: boolean
): Promise<DB_ProjectStateType | null> => {
  console.log('Clone editor settings')
  const db: Firestore = admin.firestore()
  try {
    const editorSettingsSnapshot: DocumentSnapshot = await db
      .collection(sourceCollectionPath)
      .doc(projectIDToClone)
      .get()
    if (!editorSettingsSnapshot.exists) {
      return null
    }
    if (!editorSettingsSnapshot.data()) {
      return null
    }

    const editorSettings: DB_ProjectStateType =
      editorSettingsSnapshot.data() as DB_ProjectStateType
    const clonedEditorSettings: DB_ProjectStateType = {
      ...editorSettings,
      last_modified: Date.now(),
    }
    // Create a new project ID
    const { v4: uuidv4 } = require('uuid')
    const clonedProjectID = uuidv4() + postfix
    if (!EDITOR_PROJECTS_ValidateIfShouldDeleteAndDelete) return null

    /**
     * If you are cloning a user project (like when a user wanted to buy something
     * without using their own image) don't copy the files
     */
    if (copy_files) {
      // Clone the files in the storage bucket
      const storageManager = new StorageManagerHelper()
      const copyResponse = await storageManager.copyFilesInFolder(
        storageSourcePath + '/' + projectIDToClone,
        storageTargetPath + '/' + clonedProjectID
      )

      const getPublicURL = async (styleID: string): Promise<string> => {
        for (let a = 0; a < copyResponse.length; a++) {
          const copy = copyResponse[a];
          const file = copy[0];
          console.log("File name: ", file.name)
          if (styleID === "styleNone") {
            if (clonedEditorSettings.style!.options["none"].value?.includes(file.name.split("/").slice(-1).pop() as string)) {
              const url = file.publicUrl().replace("https://storage.googleapis.com/" + process.env.USER_FILES_BUCKET_NAME + "/", '/image/')
              return url
            }
            continue
          }
          if (copy[0].publicUrl().includes(styleID)) {
            const url = file.publicUrl().replace("https://storage.googleapis.com/" + process.env.USER_FILES_BUCKET_NAME + "/", '/image/')
            return url
          }
        }
        return ""
      }
      // adjust url paths for style models
      await Promise.all(Object.keys(clonedEditorSettings.style?.options!).map(async (key: any) => {
        if (key === 'color' || key === "none") return
        console.log("replacing: ", clonedEditorSettings.style?.options[key].value, " ", projectIDToClone, clonedProjectID!)
        console.log('Key, entry', key)
        if (!clonedEditorSettings.style) return
        clonedEditorSettings.style.options[key].value = await getPublicURL(key!)
        console.log("Replaced: ", clonedEditorSettings.style.options[key].value)
      }))
      console.log("Replacing deeplab")
      clonedEditorSettings.background!.options["deeplab"].value = await getPublicURL("deeplab")

      console.log("Replacing svg")
      clonedEditorSettings.background!.options["svgurl"].value = await getPublicURL("test.svg")

      console.log("Replacing thumbnail")
      clonedEditorSettings.thumbnail = await getPublicURL(clonedProjectID + ".jpg")
    }

    // Save the project in new location
    await db
      .collection(targetCollectionPath)
      .doc(clonedProjectID)
      .set(clonedEditorSettings)
    // change all url addesses

    console.log('Cloned project: ', clonedProjectID)
    return clonedEditorSettings
  } catch (error: any) {
    console.log('Error cloning project', error)
    return null
  }
}

export const deleteFilesFromStorage = async (): Promise<any> => {
  // TODO: Delete files from storage periodically every two months
  console.log('Deleting files from storage', USER_FILES_BUCKET_NAME)
  const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
  // @ts-ignore
  bucket.getFiles(async (err: Error, files: Array<any>) => {
    console.log('Files: ', files)
    if (!err) {
      for (let file of files) {
        console.log('Deleting file: ', file.name)
        // files is an array of File objects.
        if (file && (await file.exists())) {
          file.getExpirationDate().then(function (expirationDate: any) {
            console.log('expirationDate: ', expirationDate)
          })
        }
        await file.setMetadata({
          temporaryHold: false,
        })
        await file.delete()
      }
      return Promise.resolve()
    } else {
      console.log('Error: ', err)
      return Promise.reject(err)
    }
  })
}

export const EDITOR_CreateProject_From_Image_And_State = async (projectID: string, projectState: DB_ProjectStateType, outputPath: string, mode: Editor_Modes, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {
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


export const EDITOR_FUNCTION_SaveEditorProject = async (
  projectID: string,
  newEditorState: DB_ProjectStateType,
  db: Firestore,
  isInspiration = false,
): Promise<DB_ProjectStateType | string | { id: string }> => {
  const promise = new Promise<DB_ProjectStateType | string | { id: string }>((resolve, reject) => {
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
    return db.doc(url + '/' + projectID)
      .get()
      .then(async (snapshot: DocumentSnapshot) => {
        // TODO: check if data is valid
        // Project exists, update the values
        if (isInspiration) {
          const newSettings = { ...newEditorState, last_modified: Date.now() }
          const url = FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
          db.doc(url + '/' + projectID)
            .set(newSettings)
            .then(() => {
              resolve({ id: projectID })
            })
            .catch((error: any) => {
              reject(error)
            })
          resolve(newSettings)
        }
        const newSettings = { ...newEditorState, last_modified: Date.now() }
        console.log('Updating project', projectID)
        await snapshot.ref.set(newSettings)
        resolve(newSettings)
      })
      .catch(async (error: any) => {
        // Project does not exist return error
        console.log('Error updating project', error)
        reject('Project does not exist' + error)
      })
  })
  return promise
}

/**
 * Saves project files as a final inspiration project
 * 
 * The function creates a new entry in the inspirations table
 * and update the storage relation
 * 
 * After this the inspiration is locked and cannot be edited, only cloned
 * 
 * @param projectID 
 * @param editorSettings 
 * @param db 
 * @returns 
 */

export const EDITOR_FUNCTION_SaveAsFinalInspiration = async (
  editorSettings: DB_ProjectStateType,
  db: Firestore
): Promise<string | null> => {
  const newInspirationID = createInspirationProjectID()

  const origDocumentID = editorSettings.origStorageID
  if (!origDocumentID) return null

  // mark the inspiration as final
  let newEditorSettings: DB_ProjectStateType = {
    ...editorSettings,
    isFinal: true
  }

  // Create the inspiration 
  await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION, newInspirationID, newEditorSettings)

  // find if the data for inspiration exists
  let relationDocument = await StorageRelationHandler.addNewDependency(origDocumentID, newInspirationID, true)
  if (relationDocument) {
    return newInspirationID
  }
  return null

}

export const EDITOR_FUNCTION_UpdateFinalInspiration = (
  projectID: string,
  fields: any,
  db: Firestore
) => {
  const promise = new Promise((resolve: any, reject: any) => {
    EDITOR_FUNCTION_SaveEditorProject(projectID, fields, db, true)
      .then((response: any) => {
        resolve(response)
      })
      .catch((error: any) => reject(error))
  })

  return promise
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

export const GALLERY_FUNCTION_UpdateGallery = async (data: any, db: Firestore, path: string) => {
  const promise = new Promise(async (resolve: any, reject: any) => {
    const url = path
    console.log('updateGalleryTemplate: ', url)
    await GENERAL_FUNCTION_DeleteCollection(db, url, 100)
    Object.keys(data).forEach(async (key: string) => {
      await db.collection(url).doc(key).delete()
      if(data[key]?.inspirations[0]?.inspirationID){
        // The data is comming from the version 1 of the page
        const inspirations:any[] = data[key].inspirations
        const newInspirations:string[] =[]
        for(let i = 0; i < inspirations.length; i++){
          const inspirationID = inspirations[i].inspirationID
          newInspirations.push(inspirationID)
        }
        data[key].inspirations = newInspirations
        await db.collection(url).doc(key).set(data[key])
      }else{
        await db.collection(url).doc(key).set(data[key])
      }
    })
    return resolve('Gallery template updated')
  })
  return promise
}

export const LANDING_FUNCTION_UpdateLandingPageDraft = async (
  fields: any,
  db: Firestore,
  isPublic?: boolean
) => {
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

export type GetProjectFromID_Type = {
  projectID: string,
  isUserProject: boolean,
}

export const getProjectFromID = async (
  { projectID,
    isUserProject }: GetProjectFromID_Type

): Promise<DB_ProjectStateType | null> => {
  const url = isUserProject
    ? FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
    : FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION

  const exists = await DatabaseHandler.doesDocumentExistInCollection(url, projectID)
  if(!exists){
    return null
  }
  const snapshot: DocumentData = await DatabaseHandler.getDocumentFromCollection(url, projectID) as any
  // const t = snapshot.get("last_modified")
  const firebaseState: DB_ProjectStateType =
    snapshot as DB_ProjectStateType

  return firebaseState
}



export const EDITOR_ResetStyle_Values = async (projectState: DB_ProjectStateType): Promise<DB_ProjectStateType> => {
  const styles: {
    [key: string]: DB_StyleObjectType
  } = projectState.style.options as any
  const db = admin.firestore()
  const styleSnap = await db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL).get()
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
  const newState: DB_ProjectStateType = { ...projectState }
  // @ts-ignore
  newState.style.options = { ...styles, color: projectState.style.options.color || "#f3f" }
  newState.background.options.deeplab = {
    ...segmentation.deeplab,
    value: ""
  }
  newState.background.options.svgurl = {
    ...newState.background.options.svgurl,
    value: ""
  }
  return newState
}

export const PROCESS_InspirationProject = async (projectID: string) => {

  // Validate if the project should be processed
  const editorState = await getProjectFromID({ projectID: projectID, isUserProject: false })

  // check if should compute
  if (!editorState) return
  if (!editorState.params?.shouldCompute) return

  // Create a queue for all of the styles
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, projectID)
  console.log("Inspiration project processed")

  return;
}

export const PROCESS_UserProject = async (projectID: string) => {

  // Validate if the project should be processed
  const editorState = await getProjectFromID({ projectID: projectID, isUserProject: true })

  // check if should compute
  if (!editorState) return
  if (!editorState.params?.shouldCompute) return

  // Create a queue for all of the styles
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, false, projectID)
  console.log("Inspiration project processed")

  return;
}



export const PUBSUB_PROCESS_UserProject = async (change: any, context: EventContext) => {
  // Create a query against the collection
  // await sendOrderToGilatto(context.params.uid);
  const editorState = await getProjectFromID({ projectID: context.params.uid, isUserProject: true })
  console.log("Request for processing: ", editorState)
  if (!editorState) {
    console.log("No editor state")
    return
  }
  if (editorState.params?.shouldCompute !== true) return
  return PROCESS_UserProject(context.params.uid)

};

export const PUBSUB_PROCESS_InspirationProject = async (change: any, context: EventContext) => {
  // Create a query against the collection
  const editorState = await getProjectFromID({ projectID: context.params.uid, isUserProject: false })
  console.log("Request for processing: ", editorState)
  if (!editorState) {
    console.log("No editor state")
    return
  }
  if (editorState.params?.shouldCompute !== true) return
  await EDITOR_COMPUTE_StyleProcessing_QUEUE(editorState, true, context.params.uid)
  console.log("Inspiration project processed")
  return;
};


export const EDITOR_COMPUTE_StyleProcessing_QUEUE = async (editorState: DB_ProjectStateType, isInspiration: boolean, projectID: string): Promise<void> => {
  console.log('Create promises')
  /**
   * 
   * 
   * 
   * FIX THE IMAGE!!!!!
   * 
   * 
   * 
   * 
   */
  const origImagePath = (editorState.style.options.none as DB_StyleObjectType).fb_id
  if (!origImagePath) return
  const ref = admin.storage().bucket(USER_FILES_BUCKET_NAME).file(origImagePath)
  if (!ref.exists) return
  const file = (await ref.get())[0]
  const stream = file.createReadStream()
  stream.on('error', function (error) {
    console.log(`error: ${error.message}`);
  })

  stream.on('data', (chunk) => {
    // console.log(chunk);
  })
  // const blob = await streamToBlob(stream)
  // const imageFile: File = new File(
  //   blob,
  //   'image.png',
  //   {
  //     type: blob.type,
  //     lastModified: new Date().getTime()
  //   }
  // )
  const promise = new Promise<void>(async (resolve: any, reject_: any) => {

    let promises: Promise<any>[] = [Promise.resolve(0)] // The empty promise is to make the promise chain work
    // TODO: Run inference on all of the styles
    const availStyles: DB_FOREGROUND_TYPE = editorState.style
    if (!availStyles) return
    console.log('Run style')
    if (availStyles.selected !== "color") {
      promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
        editorState, availStyles.selected, "style"
      ))
    }
    promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration, editorState, 'deeplab', 'background'))
    // await Promise.all(promises)
    // promises = [Promise.resolve(0)]
    Object.keys(availStyles.options).forEach((key: string) => {
      if (
        key !== 'none' &&
        key !== 'color' &&
        key !== availStyles.selected &&
        key !== 'bg'
      ) {
        promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
          editorState, key, "style"
        ))
        if (promises.length === 6) {
          Promise.all(promises).then(() => {
            promises = [Promise.resolve(0)]
          })
        }
      }
    })
    resolve(await Promise.all(promises))
  })
  return promise
}

export type ProcessingModes = "style" | "background"


export const EDITOR_COMPUTE_style = async (imageFile: Readable, projectID: string, isInspiration: boolean, editorState: DB_ProjectStateType, modelName: string, mode: ProcessingModes) => {
  const db: Firestore = admin.firestore()
  axiosRetry(axios, { retries: 3 });

  const promise = new Promise((resolve: any, reject: any) => {
    if (!modelName) throw new Error('Model name is not defined')
    if (!mode) throw new Error('Key is not defined')
    if (mode === 'style' && modelName === 'none') {
      return resolve()
    }
    if (modelName === 'none') {
      return resolve()
    }

    const formData = new FormData()
    formData.append(
      'image',
      imageFile,
      'image_name'
    )
    formData.append('projectID', projectID)
    let params: any = {}
    if (mode === 'background') {
      params = {
        segmentation: modelName,
      }
    } else if (mode === 'style') {
      params = {
        style: modelName,
      }
    }
    params['mode'] = mode
    formData.append('params', JSON.stringify(params))
    axios
      .post(process.env.COMPUTATIONAL_SERVER + "/predict" as string, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
      })
      .then(async (response: any) => {
        const newState = editorState

        if (mode === "background") {
          newState.background.options.deeplab.value = response.data.resurl
        }

        if (mode === 'style') {
          newState.style.options[modelName].value = response.data.resurl
          //@ts-ignore
          newState.style.options[modelName].thumb = "mini_"+response.data.resurl
        }

        // SVG border around the segmentation
        if (response.data.svgurl) {
          newState.background.options.svgurl.value = response.data.svgurl
        }
        EDITOR_FUNCTION_SaveEditorProject(projectID, newState, db, isInspiration)
          .then((response: any) => {
            console.log("response: ", response)
            resolve(response)
          })
          .catch((error: any) => reject(error))
        resolve()
      })
      .catch((e: any) => {
        console.log("Could not process style: ", modelName, e)
        return reject('Something went wrong')
      })
  })
  return promise
}