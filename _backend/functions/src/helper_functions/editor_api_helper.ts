import admin from 'firebase-admin'
import {
  FIRESTORE_COLLECTION,
  USER_FILES_BUCKET_NAME,
} from '../constants/routes_firestore'
import { Firestore, QuerySnapshot } from '@google-cloud/firestore'
import { deleteProjectFromID } from './projects'
import { DocumentSnapshot } from 'firebase-functions/v1/firestore'
import StorageManagerHelper from '../misc/firebase_storage'
import { DB_ProjectStateType } from '../constants/types'
import _ from 'lodash'


export const handleProjectMerge = (stateFrom: DB_ProjectStateType, stateTo: DB_ProjectStateType) => {
  if (!stateTo || !stateFrom) return

  const s = { ...stateFrom }
  _.merge(s, stateFrom)
  if (!s.background || !stateTo.background) return
  s.background.options.deeplab.value =
    stateTo.background.options.deeplab.value
  s.background.options.svgurl.value =
    stateTo.background.options.svgurl.value
  s.background.options.deeplab.active = stateFrom.background!.options
    .deeplab.active
    ? true
    : false
}


const deleteUserEditorSettings = async (
  collectionEditorSettings: string,
  cutoff: number
): Promise<any> => {
  const db: Firestore = admin.firestore()
  const now: number = Date.now()
  cutoff = now - cutoff
  db.collection(collectionEditorSettings)
    .get()
    .then((querySnapshot: QuerySnapshot) => {
      querySnapshot.forEach((doc) => {
        console.log(`${doc.id}`)
        if (!doc.data().last_modified || doc.data().last_modified < cutoff) {
          deleteProjectFromID(doc.id, db)
        }
      })
    })
}

const cloneEditorSettings = async (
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
    if (!cloneEditorSettings) return null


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
              const url = file.publicUrl().replace("https://storage.googleapis.com/artsifai-dev.appspot.com/", '/image/')
              return url
            }
            continue
          }
          if (copy[0].publicUrl().includes(styleID)) {
            const url = file.publicUrl().replace("https://storage.googleapis.com/artsifai-dev.appspot.com/", '/image/')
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

const deleteFilesFromStorage = async (): Promise<any> => {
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

export const createUserProject = async (
  projectID: string,
  db: Firestore,
  isInspiration = false
): Promise<DB_ProjectStateType | null> => {
  console.log('createNewProject: ')
  return await db
    .doc(
      FIRESTORE_COLLECTION.DEFAULT_EDITOR_SETTINGS_COLLECTION +
      '/' +
      FIRESTORE_COLLECTION.DEFAULT_EDITOR_DOCUMENT
    )
    .get()
    .then(async (snapshot: DocumentSnapshot) => {
      const settings = snapshot.data()
      const newSettings = { ...settings, last_modified: Date.now() }
      console.log('isInspiration: ', isInspiration)
      const url = isInspiration
        ? FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION
        : FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION
      db.collection(url)
        .doc(projectID)
        .set(newSettings)
        .then(() => {
          return newSettings
        })
        .catch((error: any) => {
          console.log('createNewProject Error: ', error)
          return null
        })
      return null
    })
    .catch(async (error: any) => {
      return null
    })

}


const updateFirebaseProject = async (
  projectID: string,
  newEditorState: DB_ProjectStateType,
  db: Firestore,
  isInspiration = false,
  isFinal = false,
  params = {
    updateFinal: false,
  }
) => {
  const promise = new Promise((resolve, reject) => {
    const url = isInspiration
      ? isFinal
        ? FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
        : FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION
      : FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION
    console.log(
      'updateFirebaseProject: ',
      url,
      'isinspiration: ',
      isInspiration
    )
    console.log('updateFirebaseProject: ', url + '/' + projectID)
    db.doc(url + '/' + projectID)
      .get()
      .then(async (snapshot: DocumentSnapshot) => {
        // TODO: check if data is valid
        // Project exists, update the values
        if (isInspiration && isFinal) {
          const newSettings = { ...newEditorState, last_modified: Date.now() }
          const url = FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
          if (params.updateFinal) {
            db.doc(url + '/' + projectID)
              .update(newSettings)
              .then(() => {
                resolve({ id: projectID })
              })
              .catch((error: any) => {
                reject(error)
              })
            return
          }
          db.doc(url + '/' + projectID)
            .set(newSettings)
            .then(() => {
              resolve({ id: projectID })
            })
            .catch((error: any) => {
              reject(error)
            })
          db.doc(
            FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION +
            '/' +
            projectID
          ).delete()
          resolve({ message: 'Final inspiration saved' })
        }
        const newSettings = { ...newEditorState, last_modified: Date.now() }
        console.log('Updating project', projectID)
        await snapshot.ref.update(newSettings)
        resolve('Project updated')
      })
      .catch(async (error: any) => {
        // Project does not exist return error
        console.log('Error updating project', error)
        reject('Project does not exist' + error)
      })
  })
  return promise
}

const saveAsFinalInspiration = (
  projectID: string,
  fields: any,
  db: Firestore
) => {
  const promise = new Promise((resolve: any, reject: any) => {
    updateFirebaseProject(projectID, fields, db, true, true)
      .then((response: any) => {
        resolve(response)
      })
      .catch((error: any) => reject(error))
  })

  return promise
}

const updateFinalInspiration = (
  projectID: string,
  fields: any,
  db: Firestore
) => {
  const promise = new Promise((resolve: any, reject: any) => {
    updateFirebaseProject(projectID, fields, db, true, true, {
      updateFinal: true,
    })
      .then((response: any) => {
        resolve(response)
      })
      .catch((error: any) => reject(error))
  })

  return promise
}

async function deleteCollection(db: any, collectionPath: any, batchSize: any) {
  const collectionRef = db.collection(collectionPath)
  const query = collectionRef.orderBy('__name__').limit(batchSize)

  return new Promise((resolve, reject) => {
    deleteQueryBatch(db, query, resolve).catch(reject)
  })
}

async function deleteQueryBatch(db: any, query: any, resolve: any) {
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
  query.nextTick(() => {
    deleteQueryBatch(db, query, resolve)
  })
}

export const updateGallery = async (data: any, db: Firestore, path: string) => {
  const promise = new Promise(async (resolve: any, reject: any) => {
    const url = path
    console.log('updateGalleryTemplate: ', url)
    await deleteCollection(db, url, 100)
    Object.keys(data).forEach(async (key: string) => {
      await db.collection(url).doc(key).delete()
      await db.collection(url).doc(key).set(data[key])
    })
    resolve('Gallery template updated')
  })
  return promise
}

const updateLandingPageDraft = async (
  fields: any,
  db: Firestore,
  isPublic?: boolean
) => {
  const promise = new Promise((resolve, reject) => {
    if (
      !fields.firstCol ||
      !fields.secondCol ||
      !fields.thirdCol ||
      !fields.fourthCol
    ) {
      reject('Not enough columns')
    }
    const colArr = [
      JSON.parse(fields.firstCol),
      JSON.parse(fields.secondCol),
      JSON.parse(fields.thirdCol),
      JSON.parse(fields.fourthCol),
    ]

    const getName = (index: number) => {
      if (index === 0) {
        return 'firstCol'
      } else if (index === 1) {
        return 'secondCol'
      } else if (index === 2) {
        return 'thirdCol'
      } else {
        return 'fourthCol'
      }
    }
    const url = isPublic
      ? FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT
      : FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION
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

export const getProjectFromID = async (
  projectID: string,
  isUserProject: boolean,
  isFinalInspiration: boolean = true
): Promise<DB_ProjectStateType> => {
  const promise = new Promise<DB_ProjectStateType>(
    async (resolve: any, reject: any) => {
      const url = isUserProject
        ? FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION
        : // is not user project
        isFinalInspiration
          ? FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
          : FIRESTORE_COLLECTION.ADMIN_TEMPORARY_INSPIRATION_COLLECTION

      const db = admin.firestore()
      const snapshot: DocumentSnapshot = await db
        .doc(url + '/' + projectID)
        .get()
      if (!snapshot.exists) return resolve(null)
      const firebaseState: DB_ProjectStateType =
        snapshot.data() as DB_ProjectStateType
      return resolve(firebaseState)
    }
  )
  return promise
}


export {
  deleteFilesFromStorage,
  deleteUserEditorSettings,
  createUserProject as createNewProject,
  updateFirebaseProject,
  updateLandingPageDraft,
  saveAsFinalInspiration,
  updateFinalInspiration,
  cloneEditorSettings,
}
