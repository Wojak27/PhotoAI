import {
  FIREBASE_STORAGE,
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
} from '../../constants/routes_firestore'
import {
  EDITOR_FUNCTION_SaveEditorProject,
  getProjectFromID,
  EDITOR_CreateProject_From_Image_And_State,
  PROCESS_InspirationProject,
} from '../../helper_functions/editor_api_helper'
import admin from 'firebase-admin'
//@ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import { Firestore } from '@google-cloud/firestore'
import { DELETE_FUNCTION_ProjectFromID } from '../../helper_functions/delete_project'
import { Response, Request } from 'express'
import { renderScreenshotFromID } from '../../helper_functions/inspirationCreation'
import { DatabaseHandler } from '../../misc/firebase_db'
import { ErrorType } from '../../constants/types'
import { createInspirationProjectID } from '../../util/editor_util'
import { DB_Background_Type, DB_ProjectStateType } from '../../constants/DB_TYPES'
import { doesInspirationExistWithID } from '../../helper_functions/cart_api_helper';
import { StorageRelationHandler } from '../../misc/storageRelationHandler'
// import sharp from 'sharp'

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

export const API_ADMIN_Editor_CreateProject_And_SaveImage_And_State = async (
  req: Request,
  res: Response
): Promise<Response<DB_ProjectStateType | ErrorType>> => {
  console.log('Upload image')
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res
        .status(500)
        .send('Something went wrong while parsing request' + err)
    }
    const file = files.image
    let editorState: DB_ProjectStateType = JSON.parse(fields.editorSettings)

    if (!file) {
      return res.status(500).send({ error: 'File not provided' })
    }

    const db_ProjectStateType = JSON.parse(fields.editorSettings)
    if (!db_ProjectStateType)
      res.status(500).send({ error: 'Project state not provided' })

    // Get a new projectID for the user
    const projectID = createInspirationProjectID()

    // add the relation to itself, this is where the files are originated
    editorState = {
      ...editorState,
      origStorageID: projectID,
    }

    const output = file.path
    const mode = 'inspiration'
    return await EDITOR_CreateProject_From_Image_And_State(
      projectID,
      editorState,
      output,
      mode,
      res
    )
  })
}
export const API_ADMIN_Upload_SVG_Background = async (
  req: Request,
  res: Response
): Promise<any> => {
  console.log('Upload image')
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res
        .status(500)
        .send('Something went wrong while parsing request' + err)
    }
    const file = files.svgFile

    if (!file) {
      return res.status(500).send({ error: 'File not provided' })
    }
    const db = admin.firestore()
    const filename = uuidv4() // Rename the original image to format with the same uuid4 as the project
    const full_filename = filename + '.svg'
    const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
    let destination = FIREBASE_STORAGE.ADMIN_BACKGROUNDS
    destination += '/'

    const options = {
      destination: destination + full_filename,
      public: true,
    }
    console.log('Uploading file to bucket')
    const outputPath = file.path
    //upload image
    try {
      let up = await bucket.upload(outputPath, options)
      await bucket.file(destination + full_filename).setMetadata({
        temporaryHold: false,
      })
      const svgObject: DB_Background_Type = {
        fileLink: up[0].metadata.mediaLink,
        filePath: up[0].metadata.name,
        isPublic: false,
        fileName: filename
      }
<<<<<<< HEAD:_backend/functions/src/api/editor_api/inspiration_editor_api.ts
      await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.BACKGROUND.BACKGROUNDS,filename,svgObject, db)
=======
      await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_BACKGROUND_COLLECTION, filename, svgObject, db)
>>>>>>> admin-panel-fix:_backend/functions/src/REST/editor_api/inspiration_editor_api.ts

    } catch (error: any) {
      return res.status(500).send(error)
    }


    return res.status(200).send("OK!")
  })
}

export const API_ADMIN_Upload_ImageFile = async (
  req: Request,
  res: Response
): Promise<any> => {
  console.log('Upload image')
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res
        .status(500)
        .send('Something went wrong while parsing request' + err)
    }
    let file = files.file

    if (!file) {
      return res.status(500).send({ error: 'File not provided' })
    }
    // sharp(file)
    //   .resize(900, 900, {
    //     fit: sharp.fit.inside,
    //     withoutEnlargement: true
    //   })
    //   .toFile(file.path)
    const db = admin.firestore()
<<<<<<< HEAD:_backend/functions/src/api/editor_api/inspiration_editor_api.ts
    try{
        const backgroundDB: DB_Background_Type = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.BACKGROUND.BACKGROUNDS, fileName, db) as any
        backgroundDB.isPublic = !backgroundDB.isPublic
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.BACKGROUND.BACKGROUNDS, fileName, backgroundDB,db)
    }catch (error: any) {
=======
    const filename = uuidv4() // Rename the original image to format with the same uuid4 as the project
    const full_filename = filename + '.png'
    const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
    let destination = FIREBASE_STORAGE.ADMIN_FILES
    destination += '/'

    const options = {
      destination: destination + full_filename,
      public: true,
    }
    console.log('Uploading file to bucket')
    const outputPath = file.path
    //upload image
    try {
      let up = await bucket.upload(outputPath, options)
      await bucket.file(destination + full_filename).setMetadata({
        temporaryHold: false,
      })
      const fileObject: DB_File_Type = {
        fileLink: up[0].metadata.mediaLink,
        filePath: up[0].metadata.name,
        fileName: filename
      }
      await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN.FILES, filename, fileObject, db)
      return res.status(200).send(fileObject.fileLink)

    } catch (error: any) {
>>>>>>> admin-panel-fix:_backend/functions/src/REST/editor_api/inspiration_editor_api.ts
      return res.status(500).send(error)
    }


  })
}

export const API_ADMIN_Toggle_Public_Background = async (
  req: Request,
  res: Response
): Promise<any> => {
  const fileName = req.params.fileName
  const db = admin.firestore()
  try {
    const backgroundDB: DB_Background_Type = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_BACKGROUND_COLLECTION, fileName, db) as any
    backgroundDB.isPublic = !backgroundDB.isPublic
    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_BACKGROUND_COLLECTION, fileName, backgroundDB, db)
  } catch (error: any) {
    return res.status(500).send(error)
  }

  return res.status(200).send("OK!")
}
export const API_Recalculate_InspirationProject_Styles_FromID = async (
  req: Request,
  res: Response
): Promise<any> => {
  const projectID = req.params.projectID
  return await PROCESS_InspirationProject(projectID)
}

export const API_Editor_GetInspirationProjectFromID = async (
  req: Request,
  res: Response
): Promise<Response<DB_ProjectStateType | ErrorType>> => {
  const projectID = req.params.projectID
  if (!projectID) return res.status(401).send({ error: 'File not provided' })
  const projectSettings = await getProjectFromID({
    projectID: projectID,
    isUserProject: false,
  })
  if (!projectSettings)
    return res.status(401).send({ error: 'Project does not exist' })
  return res.status(200).send(projectSettings)
}

/**
 * The final inspiration always will not have its own files
 * the relation will remain the same, only the parameter  isFinal will be set to true
 *
 * @param req
 * @param res
 * @returns
 */
export const API_Editor_CreateFinalInspiration_FromID = async (
  req: Request,
  res: Response
): Promise<Response<any | ErrorType>> => {
  const originalProjectID = req.params.projectID

  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    const inspirationName = fields.inspirationName

    // Get the inspiration state from the database
    let projectState = await getProjectFromID({
      projectID: originalProjectID,
      isUserProject: false,
    })
    if (!projectState)
      return res
        .status(500)
        .send({ error: `Project ${originalProjectID} does not exist` })

    projectState = {
      ...projectState,
      isFinal: true,
      inspirationName: inspirationName,
      inspirationID: originalProjectID,
      params: {
        shouldCompute: false,
      },
    }
    const db = admin.firestore()
    let success = await DatabaseHandler.updateDocumentInCollection(
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
      originalProjectID,
      projectState,
      db
    )
    if (success) {
      // Add the storage relation to the relation table and return the id
      const originalProjectStorageID = projectState.origStorageID
      const statusRelation = await StorageRelationHandler.addNewDependency(
        originalProjectStorageID,
        originalProjectID,
        true
      )
      if (statusRelation) {
        return res.status(200).send(originalProjectStorageID)
      }
      return res
        .status(500)
        .send({ error: 'Something went wrong creaing storage relation' })
    }
    return res
      .status(500)
      .send({ error: 'Something went wrong creaing final inspiration' })
  })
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
  const inspirationProject: DB_ProjectStateType | null = await getProjectFromID(
    { projectID: projectID, isUserProject: false }
  )
  if (!inspirationProject)
    return res.status(500).send({ error: 'Inspiration does not exist' })
  let aspectRatio =
    inspirationProject.dropdown.options[inspirationProject.dropdown.selected]
      .width /
    inspirationProject.dropdown.options[inspirationProject.dropdown.selected]
      .height
  aspectRatio = inspirationProject.imagePos.options.rotate
    ? 1 / aspectRatio
    : aspectRatio
  console.log('Get query params', req.query, aspectRatio)
  console.log('Get inspiration thumbnail', projectID)
  const isAdminInspiration = req.isUser ? false : true
  console.log('Query details, ', req.query)
  const response = await renderScreenshotFromID(
    projectID,
    isAdminInspiration,
    aspectRatio
  )
  console.log('Get inspiration thumbnail response', response)
  const inspirationSettings: DB_ProjectStateType | null =
    await getProjectFromID({ projectID: projectID, isUserProject: false })

  if (response && !!inspirationSettings) {
    inspirationSettings['inspirationThumbnail'] = response || undefined
    inspirationSettings['thumbnail'] = response || undefined
    const db = admin.firestore()
    await EDITOR_FUNCTION_SaveEditorProject(
      projectID,
      inspirationSettings,
      db,
      true
    )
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
    EDITOR_FUNCTION_SaveEditorProject(projectID, newInspirationState, db, true)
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
export const API_DeleteInspiration_FromID = async (
  req: Request,
  res: Response
): Promise<Response<any | ErrorType>> => {
  const projectID = req.params.projectID
  console.log('Params:', req.params)
  console.log('Delete project')
  const db: Firestore = admin.firestore()

  return DELETE_FUNCTION_ProjectFromID({ projectID: projectID, db: db })
    .then(() => {
      return res.status(200).send('Project deleted')
    })
    .catch((error: any) => res.status(500).send(error))
}

export const API_CreateStyle_FromObject = async (
  req: Request,
  res: Response
): Promise<Response<any | ErrorType>> => {
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, f: any, files: any) => {
    const imageFile = files.image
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
      const output = imageFile.path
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
          .collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL)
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
        .collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL)
        .doc(styleID)
        .update(styleObject)
      return res.status(200).send({ message: 'Project updated' })
    }
    return res.status(500).send({ error: 'Something went wrong' })
  })
}

export const API_Style_Update_In_Firebase = async (
  req: Request,
  res: Response
): Promise<Response<any | ErrorType>> => {
  return res.status(200).send({
    message: 'update style',
  })
}
export const API_Style_Delete_From_Database = async (
  req: Request,
  res: Response
): Promise<Response<any | ErrorType>> => {
  const styleID: string = req.params.id
  const db = admin.firestore()
  await DatabaseHandler.deleteDocumentFromCollection(
    FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL,
    styleID,
    db
  )
  return res.status(200).send({
    message: 'delete style',
  })
}

export const API_Editor_CloneFinalInspiration = async (
  req: Request,
  res: Response
): Promise<Response<string | ErrorType>> => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  // Copy inspiration from final inpsiration table to tmp table
  // Use the same id as the original
  // No data needed, just the projectID
  let projectState = await getProjectFromID({
    projectID: projectID,
    isUserProject: false,
  })

  if (!projectState) return res.status(500).send({ error: 'Project not found' })

  delete projectState?.isFinal

  // Create a new Id
  const newProjectID = createInspirationProjectID()
  projectState = {
    ...projectState,
    last_modified: Date.now(),
    inspirationID: newProjectID,
    params: {
      shouldCompute: false,
    },
  }
  delete projectState.inspirationHoverImage

  // save settings as a new inspiration

  const status = await DatabaseHandler.setDocumentInCollection(
    FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
    newProjectID,
    projectState,
    db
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
          'Could not clone inspiration, original storage location not exists',
      })
  }
  return res.status(500).send({ error: 'Could not clone inspiration' })
}
export const API_ADMIN_Upload_Inspiration_HoverImage = async (
  req: Request,
  res: Response
): Promise<any> => {
  const inspirationID = req.params.projectID
  console.log('Upload inspiration Hover image')
  const inspirationExists = doesInspirationExistWithID(inspirationID)
  if(!inspirationExists) {
    return res
        .status(404)
        .send('Inspiration does not exist')
  }
  const form = new formidable.IncomingForm()
  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res
        .status(500)
        .send('Something went wrong while parsing request' + err)
    }
    const file = files.image

    if (!file) {
      return res.status(500).send({ error: 'File not provided' })
    }
    const db = admin.firestore()
    const filename = inspirationID
    const full_filename = filename + '.png' 
    const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
    let destination = FIREBASE_STORAGE.ADMIN_INSPIRATIONS
    destination += '/'

    const options = {
      destination: destination + inspirationID+'/'+full_filename,
      public: true,
    }
    console.log('Uploading file to bucket')
    const outputPath = file.path
    //upload image
    try {
      let up = await bucket.upload(outputPath, options)
      await bucket.file(options.destination).setMetadata({
        temporaryHold: false,
      })
      // const svgObject:DB_Background_Type = {
      //     fileLink: up[0].metadata.mediaLink,
      //     filePath: up[0].metadata.name,
      //     isPublic: false,
      //     fileName: filename
      // }
      const inspirationObject:DB_ProjectStateType = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION, inspirationID, db) as any
      inspirationObject.inspirationHoverImage = up[0].metadata.mediaLink
      await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION, inspirationID, {...inspirationObject}, db)
      return res.status(200).send({message:"Hover image uploaded"})
    } catch (error: any) {
      return res.status(500).send(error)
    }
    

    return res.status(200).send("OK!")
  })
}