import {
  FIREBASE_STORAGE,
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
} from '../constants/routes_firestore'
import {
  cloneEditorSettings,
  createNewProject,
  saveAsFinalInspiration,
  updateFinalInspiration,
  updateFirebaseProject,
} from '../helper_functions/editor_api_helper'
const admin = require('firebase-admin')
const formidable = require('formidable-serverless')
const { v4: uuidv4 } = require('uuid')
import { Firestore } from '@google-cloud/firestore'
import { deleteProjectFromID } from '../helper_functions/projects'
import {
  renderScreenshotFromID,
  renderPDFFromID,
} from '../helper_functions/inspirationCreation'
import {
  copyDocumentToCollection,
  deleteDocumentFromCollection,
} from '../misc/firebase_db'
import StorageManagerHelper from '../misc/firebase_storage'
import { DB_ProjectStateType } from '../constants/types'

export const createUserProjectID = () => {
  const projectID = uuidv4()
  return projectID
}

export const API_Editor_CreateUserProjectID = async (req: any, res: any) => {
  const projectID = createUserProjectID()
  res.status(200).send({ id: projectID + '_bg' })
}

export const API_Editor_CreateProject_And_SaveImage_And_State = async (
  req: any,
  res: any
) => {
  console.log('Upload image')
  const form = new formidable.IncomingForm()
  const db = admin.firestore()
  form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      return res
        .status(500)
        .send('Something went wrong while parsing request' + err)
    }
    const file = files.image
    const editorState: DB_ProjectStateType = JSON.parse(fields.editorSettings)
    if (!file) {
      return res.status(500).send({ error: 'File not provided' })
    }

    const projectID = fields.projectID
    if (!projectID) {
      return res.status(500).send('ProjectID not provided')
    }

    let id = ''
    if (projectID.split('_')[1] === 'bg') {
      console.log('Creating user project')
      const res: any = await createNewProject(projectID, db)
      id = res.id
      console.log('Project created for id: ', id)
    } else {
      const res: any = await createNewProject(projectID, db, true)
      id = res.id
    }
    const output = file.path
    const filename = uuidv4() + '_none' // Rename the original image to format with the same uuid4 as the project
    const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
    const params = JSON.parse(fields.params)
    console.log('mode', params.mode)
    let destination =
      params.mode === 'bg'
        ? FIREBASE_STORAGE.USER_PROJECTS
        : FIREBASE_STORAGE.ADMIN_INSPIRATIONS
    destination += '/'

    const options = {
      destination: destination + projectID + '/' + filename,
      contentType: 'image/jpeg', //file.path
      public: true,
    }
    console.log('Uploading file to bucket')
    //upload image
    let up = await bucket
      .upload(output, options)
      .catch((error: any) => res.status(500).send(error))
    await bucket.file(destination + projectID + '/' + filename).setMetadata({
      temporaryHold: false,
    })
    editorState.style!.options.none.value = up[0].metadata.mediaLink
    const newEditorState = { ...editorState }
    const response = await updateFirebaseProject(projectID, newEditorState, db)
    // console.log(up[0].metadata.selfLinkup[0].metadata.mediaLink); //get link
    await res.status(200).send({ newEditorState: response })
  })
}

export const API_Editor_CreateUserProject_FromInspiration = async (
  req: any,
  res: any
) => {
  const inspirationID = req.params.inspirationID
  console.log('Params:', req.params)
  console.log('Delete project')
  const db: Firestore = admin.firestore()

  //clone the inspiration file and images to a new location

  try {
    const clonedProjectID: string = await cloneEditorSettings(
      FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATION_COLLECTION,
      FIRESTORE_COLLECTION.USER_PROJECTS,
      FIREBASE_STORAGE.ADMIN_INSPIRATIONS,
      FIREBASE_STORAGE.USER_PROJECTS,
      inspirationID,
      '_bg'
    )

    // update the settings in the cloned project
    const form = new formidable.IncomingForm()
    form.parse(req, async (err: any, fields: any, files: any) => {
      updateFirebaseProject(clonedProjectID, fields, db)
        .then((response: any) => {
          res.status(200).send(response)
        })
        .catch((error: any) => res.status(500).send(error))
    })
    res.status(200).send({ clonedProjectID: clonedProjectID })
  } catch (err: any) {
    res.status(500).send(err)
  }
}

export const API_Editor_DeleteProjectFromID = async (req: any, res: any) => {
  const projectID = req.params.projectID
  console.log('Params:', req.params)
  console.log('Delete project')
  const form = new formidable.IncomingForm()
  const db: Firestore = admin.firestore()
  form.parse(req, async (err: any, fields: any, files: any) => {
    console.log('ProjectId:', projectID)
    if (err || !projectID) {
      res.status(500).send(err)
      return
    }
    deleteProjectFromID(projectID, db)
      .then(() => {
        res.status(200).send('Project deleted')
      })
      .catch((error: any) => res.status(500).send(error))
  })
}

export const API_Editor_CloneProject_FromID = async (req: any, res: any) => {
  const projectID = req.params.projectID
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    const fromFinalInspiration = fields.fromFinalInspiration
    const finalToUserProject: boolean = fields.finalToUserProject || false
    const isInspiration = projectID.includes('_inspiration')
    const isValid = projectID.includes('_bg')
      ? true
      : isInspiration
        ? true
        : false
    if (!projectID || !isValid) {
      res
        .status(500)
        .send(
          'Project id is not valid or not provided valid: ' +
          isValid +
          ' projectID exists: ' +
          !!projectID
        )
    }
    try {
      const clonedProjectID: string = await cloneEditorSettings(
        fromFinalInspiration
          ? FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATION_COLLECTION
          : FIRESTORE_COLLECTION.USER_PROJECTS,
        isInspiration && !finalToUserProject
          ? FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION
          : FIRESTORE_COLLECTION.USER_PROJECTS,
        fromFinalInspiration
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS,
        isInspiration && !finalToUserProject
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS,
        projectID,
        isInspiration && !finalToUserProject ? '_inspiration' : '_bg'
      )
      res.status(200).send({ clonedProjectID: clonedProjectID })
    } catch (err: any) {
      res.status(500).send(err)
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
    const response = await updateFirebaseProject(projectID, newEditorState, db)
    return res.status(200).send(response)
  })
}

export const API_Editor_GetUserProjectThumbnail_FromID = async (
  req: any,
  res: any
) => {
  const editorSettingsID = req.params.uid
  console.log('Get inspiration thumbnail', editorSettingsID)
  const response = await renderScreenshotFromID(editorSettingsID)
  if (response) {
    // returns {resurl: "url"}
    res.status(200).send(response)
  }
  res.status(500).send('Error creating a thumbnail')
}

export const API_Editor_GetUserProjectPDF_FromID = async (
  req: any,
  res: any
) => {
  const editorSettingsID = req.params.uid
  console.log('Get inspiration PDF', editorSettingsID)
  const response = await renderPDFFromID(editorSettingsID, true)
  if (response) {
    // returns {resurl: "url"}
    res.status(200).send(response)
  }
  res.status(500).send('Error creating a thumbnail')
}

export const API_Editor_CreateTemporaryInspiration = async (
  req: any,
  res: any
) => {
  console.log('create inspiration')
  const projectID = uuidv4()
  res.status(200).send({ id: projectID + '_inspiration' })
}

export const API_Editor_CreateFinalInspiration_FromID = async (
  req: any,
  res: any
) => {
  const projectID = req.params.projectID
  const db = admin.firestore()
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    saveAsFinalInspiration(projectID, fields, db)
      .then((response: any) => {
        res.status(200).send(response)
      })
      .catch((error: any) => res.status(500).send(error))
  })
}

export const API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase =
  async (req: any, res: any) => {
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
  const aspectRatio = parseFloat(req.query.aspectRatio) || 1
  const isFinalInspiration = req.query.final === 'true' || false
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
  if (response) {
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
    const f = fields.isFinalInspiration ? true : false
    const isFinalInspiration = f ? true : false
    console.log('isFinalInspiration: ', isFinalInspiration)
    updateFirebaseProject(
      projectID,
      fields,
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

export const API_DeleteFinalInspiration_FromID = async (req: any, res: any) => {
  const projectID = req.params.projectID
  console.log('Params:', req.params)
  console.log('Delete project')
  const db: Firestore = admin.firestore()
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, fields: any, files: any) => {
    console.log('ProjectId:', projectID)
    if (err || !projectID) {
      res.status(500).send(err)
      return
    }
    deleteProjectFromID(projectID, db, true)
      .then(() => {
        res.status(200).send('Project deleted')
      })
      .catch((error: any) => res.status(500).send(error))
  })
}

export const API_CreateStyle_FromObject = async (req: any, res: any) => {
  const form = new formidable.IncomingForm()
  form.parse(req, async (err: any, f: any, files: any) => {
    const file = files.image
    const fields = { ...f }
    console.log('Fields style object: ', fields)
    console.log('Fields style object: ', JSON.parse(fields.styleObject))
    const styleObject = JSON.parse(fields.styleObject)
    const styleID = styleObject.styleID
    const styleName = styleObject.styleName
    const update = fields.update
    if (err || !styleID || !styleName) {
      res.status(500).send(err)
      return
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
        contentType: 'image/jpeg', //file.path
        public: true,
      }
      console.log('Uploading file to bucket:', destination)
      //upload image
      let up = await bucket
        .upload(output, options)
        .catch((error: any) => res.status(500).send(error))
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
      res.status(200).send({ resurl: up[0].metadata.mediaLink })
    }
    if (update) {
      await db
        .collection(FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION)
        .doc(styleID)
        .update(styleObject)
      res.status(200).send({ message: 'Project updated' })
    }
  })
}

export const API_UpdateStyleObject_In_Firebase = async (req: any, res: any) => {
  return res.status(200).send({
    message: 'update style',
  })
}
export const API_DeleteStyle_From_Firebase = async (req: any, res: any) => {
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
    FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATION_COLLECTION,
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

    const url = FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATION_COLLECTION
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
    await updateFinalInspiration(projectID, fields, db)
    res.status(200).send({ id: projectID })
  })
}
