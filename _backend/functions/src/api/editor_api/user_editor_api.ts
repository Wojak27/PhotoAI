import {
  FIREBASE_STORAGE,
  FIRESTORE_COLLECTION,
} from '../../constants/routes_firestore'
import {
  EDITOR_FUNCTION_SaveEditorProject,
  getProjectFromID,
  EDITOR_CreateProject_From_Image_And_State,
} from '../../helper_functions/editor_api_helper'
import admin from 'firebase-admin'
//@ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import { Firestore } from '@google-cloud/firestore'
import { Response, Request } from 'express'
import StorageManagerHelper from '../../misc/firebase_storage'
import { ErrorType } from '../../constants/types'
import { createUserProjectID } from '../../util/editor_util'
import { DB_ProjectStateType } from '../../constants/DB_TYPES'
import { DatabaseHandler } from '../../misc/firebase_db'
import { StorageRelationHandler } from '../../misc/storageRelationHandler'
// import Ajv, {JTDSchemaType} from "ajv/dist/jtd"
// const ajv = new Ajv()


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

      // Add the relation to itself
      // This is where the files are originated
      editorState = {
        ...editorState,
        origStorageID: projectID
      }

      const output = file.path
      const mode = "bg"
      return await EDITOR_CreateProject_From_Image_And_State(projectID, editorState, output, mode, res)
    })
  }

export const API_Editor_GetUserProjectFromID = async (req: Request, res: Response): Promise<Response<DB_ProjectStateType | ErrorType>> => {
  const projectID = req.params.projectID;
  if (!projectID) return res.status(401).send({ error: 'File not provided' })
  const projectSettings = await getProjectFromID({ projectID: projectID, isUserProject: true })
  if (!projectSettings) return res.status(401).send({ error: 'Project does not exist' })
  return res.status(200).send(projectSettings)
}


export const API_Editor_CloneUserProject = async (
  req: Request,
  res: Response
): Promise<Response<string | ErrorType>> => {
  const projectID = req.params.projectID
  // Copy user project
  // Use the same id as the original
  // No data needed, just the projectID
  let projectState = await getProjectFromID({
    projectID: projectID,
    isUserProject: true,
  })

  if (!projectState) return res.status(500).send({ error: 'Project not found' })

  // Create a new Id
  const newProjectID = createUserProjectID()
  projectState = {
    ...projectState,
    last_modified: Date.now(),
    projectID: newProjectID,
    params: {
      shouldCompute: false,
    },
  }

  // save settings as a new inspiration

  const status = await DatabaseHandler.setDocumentInCollection(
    FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS,
    newProjectID,
    projectState
  )
  if (status) {
    const statusRelation = await StorageRelationHandler.addNewDependency(
      projectState.origStorageID,
      newProjectID
    )
    if (statusRelation) {
      return res.status(200).send(newProjectID)
    }
    return res
      .status(500)
      .send({
        error:
          'Could not clone userProject, original storage location not exists',
      })
  }
  return res.status(500).send({ error: 'Could not clone inspiration' })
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


export const API_Editor_SaveCurrentEditorState_To_Database = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res.status(500).send({
        error:
          'Something went wrong while saving editor state to database' + err,
      })
    }
    const newEditorState: DB_ProjectStateType = JSON.parse(
      fields.editorSettings
    )
    const response = await EDITOR_FUNCTION_SaveEditorProject(projectID, newEditorState, db, false)
    return res.status(200).send(response)
  })
}

export const API_Editor_ShareProject = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  let projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res.status(500).send({
        error:
          'Something went wrong while saving editor state to database' + err,
      })
    }
    const newEditorState: DB_ProjectStateType = JSON.parse(
      fields.editorSettings
    )
    if (!projectID) {
      projectID = createUserProjectID()
      newEditorState.projectID = projectID
    }
    const response = await EDITOR_FUNCTION_SaveEditorProject(projectID, newEditorState, db, false) as DB_ProjectStateType
    return res.status(200).send(response.projectID)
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

    const url = FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
    await db.doc(url + '/' + newProjectID).set(newProjectSettings)

    return res.status(200).send({ id: newProjectID })
  })
  // Use the parameters send with the request
}


export const API_Editor_CreateUserProjectID = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
  const projectID = createUserProjectID()
  return res.status(200).send({ id: projectID + '_bg' })
}

