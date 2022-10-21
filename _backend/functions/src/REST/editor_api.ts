import {
  FIREBASE_STORAGE,
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
} from '../constants/routes_firestore'
import {
  EDITOR_FUNCTION_SaveAsFinalInspiration,
  EDITOR_FUNCTION_UpdateFinalInspiration,
  EDITOR_FUNCTION_SaveEditorProject,
  EDITOR_PROJECTS_CloneEditorProject,
  getProjectFromID,
  EDITOR_CreateProject_From_Image_And_State,
  PROCESS_UserProject,
  PROCESS_InspirationProject,
} from '../helper_functions/editor_api_helper'
import admin from 'firebase-admin'
//@ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import { Firestore } from '@google-cloud/firestore'
import { DELETE_FUNCTION_ProjectFromID } from '../helper_functions/delete_project'
import { Response, Request } from 'express'
import {
  renderScreenshotFromID,
  renderPDFFromID,
} from '../helper_functions/inspirationCreation'
import {
  copyDocumentToCollection,
  deleteDocumentFromCollection,
} from '../misc/firebase_db'
import StorageManagerHelper from '../misc/firebase_storage'
import { DB_ProjectStateType, ErrorType } from '../constants/types'
import { createInspirationProjectID, createUserProjectID } from '../util/editor_util'


export const API_Editor_CreateUserProjectID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = createUserProjectID()
  return res.status(200).send({ id: projectID + '_bg' })
}


/**
 * This function shall return a state of the project that has been
 * created and saved to DB
 * 
 * This function will contact the computational backend for fetching the styles
 * 
 * Since only a photo is sent we only need to send an image and the local activeProjectState 
 * 
 * 0. Validate if the inspiration exists
 * 1. Create ProjectD
 * 2. Save the newProject settings you got from the reques as a new project (it was created from an inspiration)
 * 3. Remove the personal photos from the inspirations state
 * 4. Run the same lopp as on the backend
 * 5. Periodiacally update the projectState directly towards DB (security)
 * 6. Set up a socket towards Firebase for changes to listen for changes
 * 
 * ********************************
 *        Why this approach?      *
 * ********************************
 * We definitelly don't want to handle the user state updates from the frontend
 * I is inefficient and creates security issues (like exposing the computational
 * backend to the user) 
 * 
 * The inference time should be the same as 
 *
 * 
 * @param req  { imageToProcess, newProjectState , params: {mode:string} } 
 * @param res : {newUserProjectID}
 * @returns  {Promise<Response<DB_ProjectStateType | ErrorType>>}
 * 
 * TODO:
 */
export const API_Editor_CreateProject_And_SaveImage_And_State =
  async (req: Request, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {


    console.log('Upload image')
    const form = new formidable.IncomingForm()
    return form.parse(req, async (err: any, fields: any, files: any) => {
      if (err) {
        return res
          .status(500)
          .send('Something went wrong while parsing request' + err)
      }
      // const currentProjectSettings: DB_ProjectStateType = JSON.parse(form.currentProjectObject)
      // if (!currentProjectSettings) return res.status(500).send({ error: "Coldn't get inspiration project state" })
      // const inspirationID = currentProjectSettings.inspirationID
      // const inspirationProjectExists = await doesInspirationExistWithID(inspirationID || "")
      // if (!inspirationProjectExists) return res.status(500).send({ error: "Inspiration does not exist in the Database" })
      const file = files.image
      let editorState: DB_ProjectStateType = JSON.parse(fields.editorSettings)
      if (!file) {
        return res.status(500).send({ error: 'File not provided' })
      }

      const db_ProjectStateType = JSON.parse(fields.editorSettings)
      if (!db_ProjectStateType) res.status(500).send({ error: 'Project state not provided' })

      // Get a new projectID for the user
      const projectID = createUserProjectID()

      const output = file.path
      const mode = "bg"
      return await EDITOR_CreateProject_From_Image_And_State(projectID, editorState, output, mode, res)
    })
  }

/**
 * Endpoint for creating a new project from Image and editor object
 * 
 * This is pretty much the same function as above, but adapted for the admin interface
 * 
 * @param req  { imageToProcess, newProjectState , mode:string } 
 * @param res : {newUserProjectID}
 * @returns  {Promise<Response<DB_ProjectStateType | ErrorType>>}
 */

export const API_ADMIN_Editor_CreateProject_And_SaveImage_And_State =
  async (req: Request, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {


    console.log('Upload image')
    const form = new formidable.IncomingForm()
    return form.parse(req, async (err: any, fields: any, files: any) => {
      if (err) {
        return res
          .status(500)
          .send('Something went wrong while parsing request' + err)
      }
      // const currentProjectSettings: DB_ProjectStateType = JSON.parse(form.currentProjectObject)
      // if (!currentProjectSettings) return res.status(500).send({ error: "Coldn't get inspiration project state" })
      // const inspirationID = currentProjectSettings.inspirationID
      // const inspirationProjectExists = await doesInspirationExistWithID(inspirationID || "")
      // if (!inspirationProjectExists) return res.status(500).send({ error: "Inspiration does not exist in the Database" })
      const file = files.image
      let editorState: DB_ProjectStateType = JSON.parse(fields.editorSettings)
      if (!file) {
        return res.status(500).send({ error: 'File not provided' })
      }

      const db_ProjectStateType = JSON.parse(fields.editorSettings)
      if (!db_ProjectStateType) res.status(500).send({ error: 'Project state not provided' })

      // Get a new projectID for the user
      const projectID = createInspirationProjectID()

      const output = file.path
      const mode = "inspiration"
      return await EDITOR_CreateProject_From_Image_And_State(projectID, editorState, output, mode, res)
    })
  }

export const API_Recalculate_Project_Styles_FromID = async (req: Request, res: Response): Promise<any> => {
  const projectID = req.params.projectID
  return await PROCESS_UserProject(projectID)
}

export const API_Recalculate_InspirationProject_Styles_FromID = async (req: Request, res: Response): Promise<any> => {
  const projectID = req.params.projectID
  return await PROCESS_InspirationProject(projectID)
}

export const API_Editor_GetUserProjectFromID = async (req: Request, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {
  const projectID = req.params.projectID;
  if (!projectID) return res.status(401).send({ error: 'File not provided' })
  const projectSettings = await getProjectFromID(projectID, true)
  if (!projectSettings) return res.status(401).send({ error: 'Project does not exist' })
  return res.status(200).send(projectSettings)
}

export const API_Editor_GetInspirationProjectFromID = async (req: Request, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {
  const projectID = req.params.projectID;
  if (!projectID) return res.status(401).send({ error: 'File not provided' })
  const projectSettings = await getProjectFromID(projectID, false)
  if (!projectSettings) return res.status(401).send({ error: 'Project does not exist' })
  return res.status(200).send(projectSettings)
}

export const Editor_CreateUserProject_FromInspiration = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  // const db: Firestore = admin.firestore()

  // //clone the inspiration file and images to a new location
  // const form = new formidable.IncomingForm()
  // return form.parse(req, async (err: any, fields: any, files: any) => {
  //   try {
  //     const currentProjectID = form.currentProjectObject.inspirationID as DB_ProjectStateType
  //     const clonedProject: DB_ProjectStateType | null = await cloneEditorSettings(
  //       FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION,
  //       FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION,
  //       FIREBASE_STORAGE.ADMIN_INSPIRATIONS,
  //       FIREBASE_STORAGE.USER_PROJECTS,
  //       currentProjectID,
  //       '_bg',
  //       true
  //     )
  //     const clonedProjectID = clonedProject?.projectID;

  //     // update the settings in the cloned project
  //     const form = new formidable.IncomingForm()
  //     return form.parse(req, async (err: any, fields: any, files: any) => {
  //       await updateFirebaseProject(clonedProjectID as string, inpiration, db)
  //       res.status(200).send({ clonedProjectID: clonedProject })
  //     })
  //   } catch (err: any) {
  //   }
  // })
  return res.status(500)
}


export const API_Editor_CloneProject_FromID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = req.params.projectID
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    const fromFinalInspiration = fields.fromFinalInspiration
    const finalToUserProject: boolean = fields.finalToUserProject || false
    const isInspiration = projectID.includes('_inspiration')
    const isValid = projectID.includes('_bg')
      ? true
      : isInspiration
        ? true
        : false
    if (!projectID || !isValid) {
      return res
        .status(500)
        .send(
          'Project id is not valid or not provided valid: ' +
          isValid +
          ' projectID exists: ' +
          !!projectID
        )
    }
    try {
      const clonedProjectID: DB_ProjectStateType | null = await EDITOR_PROJECTS_CloneEditorProject(
        fromFinalInspiration
          ? FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
          : FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION,
        isInspiration && !finalToUserProject
          ? FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION
          : FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION,
        fromFinalInspiration
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS,
        isInspiration && !finalToUserProject
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS,
        projectID,
        isInspiration && !finalToUserProject ? '_inspiration' : '_bg',
        false // files should not be copied if a user clones the original inspiration
      )

      return res.status(200).send({ clonedProjectID: clonedProjectID })
    } catch (err: any) {
      return res.status(500).send(err)
    }
  })
}

export const API_Editor_SaveUserStateObject_To_Database = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res.status(500).send({
        error:
          'Something went wrong while saving editor state to database' + err,
      })
    }
    const newEditorState: DB_ProjectStateType = JSON.parse(
      fields.editorSettings
    )
    const response = await EDITOR_FUNCTION_SaveEditorProject(projectID, newEditorState, db)
    return res.status(200).send(response)
  })
}

export const Editor_GetUserProjectThumbnail_FromID = async (
  editorSettingsID: string,

): Promise<string | null> => {
  const screenshotURL: string | null = await renderScreenshotFromID(editorSettingsID)
  if (screenshotURL) {
    return screenshotURL
  }
  return null
}

export const API_Editor_GetUserProjectPDF_FromID = async (
  req: Request,
  res: Response
) => {
  const editorSettingsID = req.query.projectID
  if (!editorSettingsID) return res.status(400).send({ error: "No projectID provided" })
  console.log('Get inspiration PDF', editorSettingsID)
  const response = await renderPDFFromID(editorSettingsID as string, true)
  if (response) {
    return res.status(200).send(response)
  }
  return res.status(500).send('Error creating a thumbnail')
}

export const API_Editor_CreateTemporaryInspiration = async (
  req: any,
  res: any
) => {
  console.log('create inspiration')
  const projectID = uuidv4()
  res.status(200).send({ id: projectID + '_inspiration' })
}

export const API_Editor_CreateFinalInspiration_FromID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    const editorSettings = JSON.parse(fields.editorSettings)
    if (!editorSettings) return res.status(500).send({ error: "No editor state provided" })
    try {
      const response: DB_ProjectStateType | null = await EDITOR_FUNCTION_SaveAsFinalInspiration(projectID, editorSettings, db) as any
      return res.status(200).send(response?.inspirationID)
    } catch (e: any) {
      return res.status(500).send({ error: "Error while saving inspiration", e })
    }

  })
}

export const API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase =
  async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    // req.isUser = true;
    // TODO: Update the state and render thumbnail
    return API_Editor_GetInspirationThumbnail_FromID(req, res)
  }

export const API_Editor_GetInspirationThumbnail_FromID = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  if (!projectID) {
    return res
      .status(500)
      .send({ error: 'Project or Inspiration ID not provided' })
  }
  // const aspectRatio = parseFloat(req.query.aspectRatio) || 1
  const isFinalInspiration = req.query.final === 'true' || false
  const inspirationProject: DB_ProjectStateType | null = await getProjectFromID(projectID, false, isFinalInspiration)
  if (!inspirationProject) return res.status(500).send({ error: 'Inspiration does not exist' })
  let aspectRatio = inspirationProject.dropdown.options[inspirationProject.dropdown.selected].width / inspirationProject.dropdown.options[inspirationProject.dropdown.selected].height
  aspectRatio = inspirationProject.imagePos.options.rotate ? 1 / aspectRatio : aspectRatio
  console.log('Get query params', req.query, aspectRatio)
  console.log('Get inspiration thumbnail', projectID)
  const isAdminInspiration = req.isUser ? false : true
  console.log('Query details, ', req.query)
  const response = await renderScreenshotFromID(
    projectID,
    isAdminInspiration,
    aspectRatio,
    isFinalInspiration
  )
  console.log('Get inspiration thumbnail response', response)
  const inspirationSettings: DB_ProjectStateType | null = await getProjectFromID(projectID, false, isFinalInspiration)

  if (response && !!inspirationSettings) {
    inspirationSettings["inspirationThumbnail"] = response || undefined
    inspirationSettings["thumbnail"] = response || undefined
    const db = admin.firestore()
    await EDITOR_FUNCTION_SaveEditorProject(projectID, inspirationSettings, db, true, false)
    // returns {resurl: "url"}
    return res.status(200).send(response)
  }

  return res.status(500).send('Error creating a thumbnail')
}

export const API_UpdateInspirationObject_In_Firebase = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    // fix this
    const f = false
    const newInspirationState = JSON.parse(fields.editorSettings)
    const isFinalInspiration = f ? true : false
    console.log('isFinalInspiration: ', isFinalInspiration)
    EDITOR_FUNCTION_SaveEditorProject(
      projectID,
      newInspirationState,
      db,
      true,
      isFinalInspiration,
      isFinalInspiration ? { updateFinal: true } : undefined
    )
      .then((response: any) => {
        res.status(200).send(response)
      })
      .catch((error: any) => res.status(500).send(error))
  })
}
/**
 * 
 * @param req THIS IS A DANGEROUS FUNCTION, SHOULD ONLY BE USED WHEN NECESAIRY
 * @param res 
 * @returns 
 */
export const API_DeleteFinalInspiration_FromID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = req.params.projectID
  console.log('Params:', req.params)
  console.log('Delete project')
  const db: Firestore = admin.firestore()
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    console.log('ProjectId:', projectID)
    if (err || !projectID) {
      return res.status(500).send(err)
    }
    return DELETE_FUNCTION_ProjectFromID({ projectID: projectID, db: db, isFinal: true, deleteFiles: true })
      .then(() => {
        return res.status(200).send('Project deleted')
      })
      .catch((error: any) => res.status(500).send(error))
  })
}

export const API_CreateStyle_FromObject = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, f: any, files: any) => {
    const file = files.image
    const fields = { ...f }
    console.log('Fields style object: ', fields)
    console.log('Fields style object: ', JSON.parse(fields.styleObject))
    const styleObject = JSON.parse(fields.styleObject)
    const styleID = styleObject.styleID
    const styleName = styleObject.styleName
    const update = fields.update
    if (err || !styleID || !styleName) {
      return res.status(500).send(err)
    }
    const db = admin.firestore()
    if (!update) {
      const output = file.path
      const filename = uuidv4()
      const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
      let destination = FIREBASE_STORAGE.ADMIN_STYLES
      destination += '/'

      const options = {
        destination: destination + styleID + '/' + filename,
        public: true,
      }
      console.log('Uploading file to bucket:', destination)
      //upload image
      try {
        let up = await bucket.upload(output, options)
        await bucket.file(destination + styleID + '/' + filename).setMetadata({
          temporaryHold: false,
        })
        await db
          .collection(FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION)
          .doc(styleID)
          .set({
            styleID: styleID,
            styleName: styleName,
            image: up[0].metadata.mediaLink,
          })
        return res.status(200).send({ resurl: up[0].metadata.mediaLink })

      } catch (e: any) {
        return res.status(500).send(e)
      }


    }
    if (update) {
      await db
        .collection(FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION)
        .doc(styleID)
        .update(styleObject)
      return res.status(200).send({ message: 'Project updated' })
    }
    return res.status(500).send({ error: "Something went wrong" })
  })
}

export const API_UpdateStyleObject_In_Firebase = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  return res.status(200).send({
    message: 'update style',
  })
}
export const API_DeleteStyle_From_Firebase = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const styleID: string = req.params.id
  const db = admin.firestore()
  await deleteDocumentFromCollection(
    FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION,
    styleID,
    db
  )
  return res.status(200).send({
    message: 'delete style',
  })
}

export const API_Editor_CopyFinalInspiration_To_TemporaryTable = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  // Copy inspiration from final inpsiration table to tmp table
  // Use the same id as the original
  // No data needed, just the projectID
  await copyDocumentToCollection(
    FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION,
    FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION,
    projectID,
    db
  )
  return res.status(200).send({
    message: 'Copy collection',
  })
}

export const API_Editor_DuplicateProject_From_ExistingInspiration = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  // Create a new projectID and copy the files from existing inspiration to the new folder
  // Create a name for the new final inspiration
  const newProjectID = uuidv4()
  // Save the current parameters as a new inspiration without influencing the one you started with. Use formiddable
  const db: Firestore = admin.firestore()
  const storageManager = new StorageManagerHelper()
  storageManager.copyFilesInFolder(
    FIREBASE_STORAGE.ADMIN_INSPIRATIONS + `/${projectID}`,
    FIREBASE_STORAGE.ADMIN_INSPIRATIONS + `/${newProjectID}`
  )
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    // Replace the projectID with the new one in the project settings
    // Since editor settings is a string before parsing to JSON this should work
    const newProjectSettings = JSON.parse(
      fields.editorSettings.replace(projectID, newProjectID)
    )

    const url = FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
    await db.doc(url + '/' + newProjectID).set(newProjectSettings)

    return res.status(200).send({ id: newProjectID })
  })
  // Use the parameters send with the request
}

export const API_Editor_SaveEditedFinalInspirationObject_To_Firebase = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  const db: Firestore = admin.firestore()
  // Save the edited final inspiration to the same table as the original one
  // Delete the data from the original table
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    await EDITOR_FUNCTION_UpdateFinalInspiration(projectID, fields, db)
    res.status(200).send({ id: projectID })
  })
}
