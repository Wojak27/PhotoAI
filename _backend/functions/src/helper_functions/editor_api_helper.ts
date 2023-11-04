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
import { Response } from 'express'
import { EventContext } from 'firebase-functions/v1'
import axios from 'axios'
import { Readable } from 'stream';
import { StorageRelationHandler } from '../misc/storageRelationHandler';
import { DatabaseHandler } from '../misc/firebase_db';
import { DocumentData, Query } from 'firebase-admin/firestore';
import { DB_FOREGROUND_TYPE, DB_ProjectStateType, DB_StyleObjectType, DB_ReminderEmailType, DB_BACKGROUND_TYPE } from '../constants/DB_TYPES';
import sharp from 'sharp'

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

/**
 * 
 userEditorProjectProcessing({
    dropdown: {
      type: 'dropdown',
      options: {
        small: {
          height: 40,
          value: 0.75,
          width: 30,
          text: '30/40cm',
          price: {
            SEK: 499
          }
        },
        medium: {
          height: 70,
          width: 50,
          value: 0.71428571428,
          text: '50/70cm',
          price: {
            SEK: 599
          }
        },
        large: {
          text: '70/100cm',
          width: 70,
          height: 100,
          value: 0.7,
          price: {
            SEK: 699
          }
        }
      },
      icon: 'MdPhotoSizeSelectLarge',
      selected: 'small',
      order: 0,
      required: true
    },
    params: {
      shouldCompute: true
    },
    position: {
      options: {
        rotate: {
          step: 1,
          min: -180,
          max: 180,
          value: 0
        },
        borderSize: {
          value: 2,
          buttons: {
            big: {
              text: 'Big',
              value: 4
            },
            heart: {
              value: 10,
              text: 'Fancy'
            },
            none: {
              text: 'None',
              value: 0
            },
            small: {
              value: 2,
              text: 'Small'
            },
            circle: {
              text: 'Circle',
              value: 5
            },
            star: {
              value: 12,
              text: 'Myst'
            },
            circleSmall: {
              value: 7,
              text: 'Circle Sm'
            },
            circleBig: {
              text: 'Circle Big',
              value: 9
            },
            cover: {
              value: -1,
              text: 'Cover'
            }
          },
          max: 4,
          min: 0,
          step: 0.5
        }
      },
      order: 20,
      icon: 'FaBorderAll',
      type: 'ranges'
    },
    price: {
      SEK: 699
    },
    thumbnail: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-demo.appspot.com/o/adminFiles%2Finspirations%2F5da10b6f-fab2-401c-a582-68327edea294_inspiration%2Fthumb_5da10b6f-fab2-401c-a582-68327edea294_inspiration.jpg?generation=1671765891822199&alt=media',
    inspirationName: 'Portimao Easy',
    inspirationThumbnail: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-demo.appspot.com/o/adminFiles%2Finspirations%2F5da10b6f-fab2-401c-a582-68327edea294_inspiration%2Fthumb_5da10b6f-fab2-401c-a582-68327edea294_inspiration.jpg?generation=1671765891822199&alt=media',
    isFinal: true,
    inspirationID: '5da10b6f-fab2-401c-a582-68327edea294_inspiration',
    last_modified: 1675471057626,
    adjustments: {
      options: {
        invert: {
          min: 0,
          max: 100,
          step: 1,
          value: 0
        },
        sepia: {
          step: 1,
          max: 100,
          min: 0,
          value: 0
        },
        blur: {
          max: 10,
          step: 1,
          value: 0,
          min: 0
        },
        hueRotate: {
          max: 180,
          step: 1,
          value: 0,
          min: -180
        },
        opacity: {
          step: 1,
          max: 100,
          value: 100,
          min: 0
        },
        saturate: {
          min: 0,
          max: 200,
          step: 1,
          value: 100
        },
        contrast: {
          step: 1,
          min: 0,
          value: 100,
          max: 200
        },
        brightness: {
          step: 1,
          max: 200,
          value: 100,
          min: 0
        },
        grayscale: {
          value: 0,
          min: 0,
          max: 100,
          step: 0.1
        }
      },
      order: '6',
      icon: 'FaAdjust',
      type: 'ranges'
    },
    texts: {
      font_type: 'dafault',
      options: {
        title: {
          maxLen: 0,
          text: 'Title',
          type: 'short'
        },
        description: {
          text: 'I love dogs',
          maxLen: 30,
          type: 'short'
        },
        overlay: {
          type: 'long',
          maxLen: 50,
          text: 'Change me soon',
          is_active: true
        },
        overlayTextDescription: {
          positionY: 'bottom',
          hasLines: true,
          required: true,
          color: '#000000',
          text: 'Portimao',
          positionX: 'flex-start'
        },
        fontfamily: {
          selected: 'PassionOne',
          type: 'dropdown',
          options: {
            PermanentMarker: {
              text: 'PermanentMarker',
              value: 'PermanentMarker'
            },
            SendFlowers: {
              text: 'SendFlowers',
              value: 'SendFlowers'
            },
            Redressed: {
              text: 'Redressed',
              value: 'Redressed'
            },
            standard: {
              text: 'Arial',
              value: 'arial'
            },
            fancy: {
              value: 'Satisfy',
              text: 'Satisfy'
            },
            blaka: {
              value: 'BlakaHollow',
              text: 'BlakaHollow'
            }
          }
        },
        overlayText: {
          alignItems: 'flex-start',
          color: '#000000',
          justifyContent: 'flex-start',
          breakLine: 'horizontal',
          fontSize: 8,
          text: 'Algarve coast',
          required: true
        }
      },
      type: 'texts',
      icon: 'MdTextFields',
      order: 4,
      required: true
    },
    style: {
      checkbox: {
        value: true,
        text: 'origcolors'
      },
      type: 'selection',
      selected: 'spiral',
      order: '1',
      options: {
        abstract1: {
          currencies: {
            SEK: 250
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fabstract1%2Fe1381342-3d52-45f5-81ca-405f166fbdbe?generation=1655205562729287&alt=media',
          styleName: 'OldSchool',
          styleImage: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fabstract1%2Fe1381342-3d52-45f5-81ca-405f166fbdbe?generation=1655205562729287&alt=media',
          styleID: 'abstract1'
        },
        ben_giles: {
          styleID: 'ben_giles',
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fben_giles%2F1ef76d34-5adc-4a67-b143-2893c827b558?generation=1655205579329761&alt=media',
          styleName: 'Schells',
          styleImage: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fben_giles%2F1ef76d34-5adc-4a67-b143-2893c827b558?generation=1655205579329761&alt=media',
          currencies: {
            SEK: 200
          }
        },
        blue1: {
          currencies: {
            SEK: 100
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fblue1%2F98ff5394-951a-4793-9a34-f95c1e320c07?generation=1655803044781192&alt=media',
          styleID: 'blue1',
          styleName: 'Bluett',
          styleImage: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fblue1%2F98ff5394-951a-4793-9a34-f95c1e320c07?generation=1655803044781192&alt=media'
        },
        color_spiral: {
          styleID: 'color_spiral',
          styleName: 'PaperTiles',
          currencies: {
            SEK: 300
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fcolor_spiral%2F408df1f0-3389-4723-9c79-6332895d91b5?generation=1655205352111169&alt=media'
        },
        feathers: {
          styleName: 'PaintMe',
          styleID: 'feathers',
          currencies: {
            SEK: 200
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Ffeathers%2F1fc482f6-9ce7-460c-a976-24dff134f7b6?generation=1655205546447649&alt=media',
          styleImage: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Ffeathers%2F1fc482f6-9ce7-460c-a976-24dff134f7b6?generation=1655205546447649&alt=media'
        },
        food1: {
          currencies: {
            SEK: 200
          },
          styleName: 'Flat',
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Ffood1%2F14451f36-91c1-4f66-a035-f0d35678360b?generation=1655205521376412&alt=media',
          styleID: 'food1'
        },
        kidensky: {
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fkidensky%2F3dadfc70-2be7-4a75-ae5c-3a37f0ced2fc?generation=1655205501891894&alt=media',
          currencies: {
            SEK: 150
          },
          styleID: 'kidensky',
          styleName: 'Abstract'
        },
        mosaic_100: {
          styleName: 'Mosaic',
          styleID: 'mosaic_100',
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fmosaic_100%2Fcc117236-318e-433d-bc37-eed2b62551ca?generation=1655205485207784&alt=media',
          currencies: {
            SEK: 300
          }
        },
        painting: {
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-demo.appspot.com/o/adminFiles%2Fstyles%2Fpainting%2F994bc5f1-5f99-445d-adee-af06f14f7283?generation=1671755891232500&alt=media',
          currencies: {
            SEK: 200
          },
          styleID: 'painting',
          styleName: 'Painting'
        },
        sketch3: {
          currencies: {
            SEK: 100
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fsketch3%2F13bc1a37-9873-4ebc-9e53-077ebbd4c45f?generation=1655205467699897&alt=media',
          styleID: 'sketch3',
          styleName: 'Fadeout'
        },
        spiral: {
          thumb: 'mini_/image/userFiles/userProjects/a854bda6-adec-43d0-acfb-8e3d82285d59_bg/thumb_210b3e9c-a424-11ed-8d6d-0242ac120002_styled_spiral.png',
          currencies: {
            SEK: 200
          },
          value: '/image/userFiles/userProjects/a854bda6-adec-43d0-acfb-8e3d82285d59_bg/thumb_210b3e9c-a424-11ed-8d6d-0242ac120002_styled_spiral.png',
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fspiral%2F0b76fe54-a321-455b-9d74-138db3e05b27?generation=1655205450878468&alt=media',
          styleID: 'spiral',
          styleName: 'Easy'
        },
        style11: {
          styleID: 'style11',
          currencies: {
            SEK: 250
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle11%2Fc3772ee3-4518-4c21-a8cd-487d41ad001a?generation=1655205597585645&alt=media',
          styleName: 'DrawMePretty'
        },
        style12_1: {
          currencies: {
            SEK: 150
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle12_1%2F541c722b-7795-41dc-b725-05c3ea2d9269?generation=1655205612152975&alt=media',
          styleName: 'Burnout',
          styleID: 'style12_1'
        },
        style12jpg: {
          styleName: 'Hotter',
          styleID: 'style12jpg',
          currencies: {
            SEK: 250
          },
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle12jpg%2Fdba75ce6-097c-4dbf-91c2-968deb26e346?generation=1655205652085227&alt=media'
        },
        style1_1: {
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle1_1%2F99385fa4-ae83-4c72-a80c-76f7379dc975?generation=1655205668943120&alt=media',
          styleName: 'Painting',
          styleID: 'style1_1',
          currencies: {
            SEK: 250
          }
        },
        style8_noborder: {
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle8_noborder%2Fb9739b66-14d2-49bb-9424-36963dccf21e?generation=1655205686687500&alt=media',
          styleName: 'Pencils',
          currencies: {
            SEK: 150
          },
          styleID: 'style8_noborder'
        },
        color: {
          '0': '#',
          '1': 'f',
          '2': '3',
          '3': 'f',
          value: '#ffffff'
        },
        none: {
          value: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/userFiles%2FuserProjects%2Fa854bda6-adec-43d0-acfb-8e3d82285d59_bg%2F59a14ee1-94bf-4934-8ea0-92f3347ad84e_none?generation=1675471055377859&alt=media',
          fb_id: 'userFiles/userProjects/a854bda6-adec-43d0-acfb-8e3d82285d59_bg/59a14ee1-94bf-4934-8ea0-92f3347ad84e_none'
        }
      },
      icon: 'FaMagic'
    },
    imagePos: {
      type: 'position',
      options: {
        position: {
          top: '-11px',
          left: '4px'
        },
        scale: {
          value: 1.039090909090909,
          max: 3,
          step: 0.1,
          min: 0.1
        },
        eraser: '',
        rotate: false
      }
    },
    projectID: 'a854bda6-adec-43d0-acfb-8e3d82285d59_bg',
    background: {
      type: 'drop',
      selected: 'none',
      options: {
        original: '',
        color: {
          value: '#ffffff'
        },
        deeplab: {
          currencies: {
            SEK: 250
          },
          styleID: 'deeplab',
          styleImage: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fdeeplab%2Fa2cb7ce2-e4d7-4eeb-812c-15d2a4da1032?generation=1655205413762243&alt=media',
          styleName: 'Background Removal',
          image: 'https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fdeeplab%2Fa2cb7ce2-e4d7-4eeb-812c-15d2a4da1032?generation=1655205413762243&alt=media',
          value: '/image/userFiles/userProjects/a854bda6-adec-43d0-acfb-8e3d82285d59_bg/21047756-a424-11ed-a6bf-0242ac120002_seg_deeplab.png'
        },
        background1: '',
        none: '',
        svgurl: {
          value: '/image/userFiles/userProjects/a854bda6-adec-43d0-acfb-8e3d82285d59_bg/caf92dbb-3a9c-4572-9b06-d020a2669649.svg'
        }
      },
      order: 3,
      icon: 'BsBack'
    },
    origStorageID: 'a854bda6-adec-43d0-acfb-8e3d82285d59_bg'
  },{"params":{"uid":"a854bda6-adec-43d0-acfb-8e3d82285d59_bg"}})
 */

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
  // const file = (await ref.get())[0]
  const filePath = "/tmp/" + origImagePath.split('/').pop()
  await ref.download({ destination: filePath })
  const resizedPath = "/tmp/" + origImagePath.split('/').pop() + "_resized"
  await sharp(filePath).resize(756).withMetadata().toFile(resizedPath)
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
    promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
      editorState, availStyles.selected, "style"
    ))
  }

  if (background.options.midas_small?.active && typeof background.options.background2?.value === "string") {
    promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration,
      editorState, background.options.background2.value, "style"
    ))
  }
  // promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration, editorState, 'deeplab', 'background'))
  promises.push(EDITOR_COMPUTE_style(stream, projectID, isInspiration, editorState, 'midas_small', 'depth'))
  try {
    await Promise.all(promises)
  } catch (e) {
    console.log(e)
  }
  console.log("Main style processing done")
  promises = []
  const keys = Object.keys(availStyles.options)
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]

    if (
      key !== 'none' &&
      key !== 'color' &&
      key !== availStyles.selected &&
      key !== 'bg' && 
      key !== 'deeplab' &&
      key !== 'midas_small' &&
      (background.options.midas_small?.active !== true || typeof background.options.background2?.value !== key)
    ) {
      console.log("Pushing: ", key)
      const s = fs.createReadStream(resizedPath)
      promises.push(EDITOR_COMPUTE_style(s, projectID, isInspiration,
        editorState, key, "style"
      ))
      console.log("Pushed: ", key)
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


export async function EDITOR_COMPUTE_style(imageFile: Readable, projectID: string, isInspiration: boolean, editorState: DB_ProjectStateType, modelName: string, mode: ProcessingModes): Promise<string | void> {
  // Form data in for loop: https:
  // https://stackoverflow.com/questions/64380515/multiple-iterations-of-async-await-not-working-as-intended-in-for-loop
  const promise = new Promise<string | void>(async (resolve, reject) => {
    const db: Firestore = admin.firestore()
    console.log("Processing: ", modelName, " mode: ", mode, " isInspiration: ", isInspiration, " projectID: ", projectID,)
    if (!modelName) throw new Error('Model name is not defined')
    if (!mode) throw new Error('Key is not defined')
    if (modelName === 'none' || modelName === 'color' || (mode === "style" && modelName === "midas_small")) {
      console.log("Skipping: ", modelName, "mode: ", mode)
      return reject(`Skipping: ${modelName} mode: ${mode}`)
    }

    const formData = new FormData()
    formData.append(
      'image',
      imageFile,
      'orig.jpg'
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
    } else if (mode === 'depth') {
      params = {
        depth: modelName,
      }
    }
    formData.append('mode', "s_bg")
    formData.append('params', JSON.stringify(params))
    // console.log("Form data: ", formData)
    try {
      console.log("Sending request to: ", process.env.COMPUTATIONAL_SERVER + "/predict" as string)
      // console.log("Form data: ", formData)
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
      })
      formData.destroy()
      console.log("Response: ")
      const newState = editorState

      if (mode === "background") {
        newState.background.options.deeplab.value = response.data.resurl
      }else if (mode === 'depth') {
        newState.background.options.midas_small.value = response.data.resurl
      }else if (mode === 'style') {
        newState.style.options[modelName].value = response.data.resurl
        //@ts-ignore
        newState.style.options[modelName].thumb = "mini_" + response.data.resurl
      }

      // SVG border around the segmentation
      if (response.data.svgurl) {
        newState.background.options.svgurl.value = response.data.svgurl
      }
      try {
        console.log("Saving computed project: ", modelName)
        await EDITOR_FUNCTION_SaveEditorProject(projectID, newState, db, isInspiration)
        console.log("Saved computed project: ", modelName)
        return resolve()
      } catch (e) {
        console.log("Could not save project: ", e)
        return reject("Could not process style: " + modelName)
      }
    } catch (e) {
      console.log("Could not process style: ", modelName)
      return reject("Could not process style: " + modelName)
    }
  })
  return promise
}

/**
 *
 *
// Try it out

import axios from 'axios';
*/

// type PromiseRetryType = {promise:Promise<any>, retries:number, timeout:number}

// async function executeQueue(promises:Promise<any>[]){
//     let activePromises = 0;
//     let activePromisesList: Promise<any>[] = [];
//     let retryPromises: PromiseRetryType[] = [];
//     let fulfilledPromises = 0;
//     const allPromisesLen = promises.length;
//     const initialTimeout = 1000;
//     const backoffFactor = 2;
//     while (fulfilledPromises < allPromisesLen) {
//         if (activePromises < 2) {
//             let promise = promises.shift() as Promise<any>;
//             activePromisesList.push(promise);
//             activePromises++;
//             if(activePromises <2 && promises.length !== 0) continue;
//             try {
//                 await Promise.all(activePromisesList);
//                 activePromises--;
//                 fulfilledPromises++;
//                 activePromisesList.shift();
//             } catch (error) {
//                 console.log('Error in promise retry queue: ')
//                 activePromises--;
//                 retryPromises.push({promise, retries:1, timeout:initialTimeout});
//             }
//         }
//         if (activePromises === 0 && retryPromises.length > 0) {
//             let {promise, retries, timeout} = retryPromises.shift() as PromiseRetryType;
//             activePromises++;
//             try {
//                 await promise;
//                 activePromises--;
//                 fulfilledPromises++;
//             } catch (error) {
//                 activePromises--;
//                 if (retries < 5) {
//                     console.log('Retrying promise');
//                     retryPromises.push({promise, retries:retries+1, timeout: timeout*backoffFactor});
//                     await new Promise(resolve => setTimeout(resolve, timeout));
//                 }
//             }
//         }
//     }
//     console.log('All promises fulfilled');
// }
/**
 * 
executeQueue();
 */
