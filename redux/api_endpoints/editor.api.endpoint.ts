import { ADMIN_PATHS } from '@constants/admin'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  ADMIN_BACKEND_PATHS,
  BACKEND_PATH,
} from '@constants/routes'

import _ from 'lodash'
import { loadImage, toaster } from '@functions/functions'
import axios from "axios"
import {
  EditorStateType,
  GenericPropsFunctionType,
} from '@/types/componentTypes'

import {
  DB_ProjectStateType, ErrorType,
} from '_backend/functions/src/constants/types'

import store from '@redux/store'
import { addInspirationProject_ToLocalArray, addUserImageProject_ToLocalArray, notifyProcessingError, onSet_Current_Local_EditorState, setIsCanvasLoading, setReduxState_CurrentProject } from '@redux/helper_functions/editor.helper';
import { ACTIONS_EDITOR, EditorPageStateType } from '@redux/actions';
import { RootReducerType } from '@redux/reducers/RootReducer';
import axios_ from '@functions/axios'

export const API_Editor_CurrentEditorState_To_Database = async (
  id: any,
  state: any,
  isFinal: boolean
) => {
  const promise = new Promise<any>(async (resolve, reject) => {
    const getState: Function = store.getState
    const mode = getState().editor.pageState.mode

    const formData = new FormData()
    formData.append('editorSettings', JSON.stringify(state))
    if (isFinal === true) {
      console.log('Make final inspiration')
      formData.append('isFinalInspiration', 'true')
    }
    if (
      mode !== EDITOR_MODES.INSPIRATION_CREATOR &&
      id.includes('_inspiration')
    )
      return resolve(null)
    const url =
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? ADMIN_BACKEND_PATHS.UPDATE_INSPIRATION + '/' + id
        : BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE + '/' + id
    let headers = { headers: { 'Content-Type': 'multipart/form-data' } }

    axios_
      .post(url, formData, headers)
      .then((res: any) => {
        console.log('saveUserStateToFirebase', res)
        return resolve(res)
      })
      .catch((err: any) => {
        return reject(err)
      })
  })
  return promise
}

export const API_Editor_CreateFinalInspiration_FromID = async (inspirationName: string): Promise<string | null> => {
  const getState: RootReducerType = store.getState()
  const editorState = getState.editor.editorState.ACTIVE_EDITOR_STATE
  if (!editorState) {
    toaster.error("Nothing in editor State")
    return null
  }
  const formData = new FormData()
  formData.append('editorSettings', JSON.stringify(editorState))
  formData.append('inspirationName', inspirationName)
  const url = ADMIN_BACKEND_PATHS.CREATE_FINAL_INSPIRATION + '/' + editorState.inspirationID
  try {
    let response = await axios_.post(url, formData)
    const inspirationURL = response.data
    return inspirationURL
  } catch (err: any) {
    toaster.error("Error while saving: " + err)
    return null
  }
}
export const API_Editor_CreateProject_And_SaveImage_And_State = async (
  file: any,
  currentEditorState: DB_ProjectStateType,
  isInspiration?: boolean
): Promise<DB_ProjectStateType | void> => {
  console.log('saveImageToFirebaseStorage', file)
  const formData = new FormData()
  formData.append('image', file, file.name)
  formData.append('mode', isInspiration ? 'inspiration' : 'bg')
  formData.append('editorSettings', JSON.stringify(currentEditorState))

  const url = isInspiration ? ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT : BACKEND_PATH.UPLOAD_IMAGE_AND_CREATE_PROJECT

  let newProjectState: DB_ProjectStateType;
  try {
    // Upload image and create project
    // Returns the newly created editorState and redirects
    const response = await axios_
      .post(url, formData, {
        headers: {
          ContentType: 'multipart/form-data',
          Accept: '*/*',
        }
      })
    if (response.data) {
      newProjectState = response.data
      if (Object.keys(newProjectState).length < 1) {
        return toaster.error("Error uploading image, no project in data")
      }
    } else {
      return toaster.error("Error uploading image, no response data")
    }
  }
  catch (e: any) {
    return toaster.error("Error uploading image")
  }
  if (!isInspiration) {
    addUserImageProject_ToLocalArray(newProjectState)
  } else if (isInspiration) {
    addInspirationProject_ToLocalArray(newProjectState)
  }
  if (process.env.NEXT_PUBLIC_DEV && !isInspiration) {
    if (newProjectState.projectID) {
      API_Recalculate_Project_Styles_FromID(newProjectState.projectID)
    }
  }
  else if (process.env.NEXT_PUBLIC_DEV && isInspiration) {
    if (newProjectState.inspirationID) {
      API_Recalculate_InspirationProject_Styles_FromID(newProjectState.inspirationID)
    }
  }
  return setReduxState_CurrentProject(newProjectState)
}

export const API_Recalculate_Project_Styles_FromID = async (projectID: string): Promise<any> => {
  await axios_.get(BACKEND_PATH.RECALCULATE_STYLES + "/" + projectID)
}

export const API_Recalculate_InspirationProject_Styles_FromID = async (projectID: string): Promise<any> => {
  await axios_.get(ADMIN_BACKEND_PATHS.RECALCULATE_INSPIRATION_STYLES + "/" + projectID)
}

export const API_Editor_CloneFinalInspiration = async (projectID: string): Promise<string | null> => {
  const data = await axios_.get(ADMIN_BACKEND_PATHS.CLONE_FINAL_INSPIRATION + "/" + projectID)
  if (data && data.data) {
    return data.data
  }
  toaster.error("Could not clone the inspiration")
  return null
}

export const API_Editor_GetUserProjectFromID = async (projectID: string): Promise<DB_ProjectStateType | null> => {
  try {
    const response = await axios.get<DB_ProjectStateType | ErrorType>(BACKEND_PATH.GET_USER_PROJECT + "/" + projectID)
    const projectSettings = response.data as DB_ProjectStateType
    return projectSettings
  } catch (e) {
    console.log("Could not get project from id:", e)
    return null
  }
}

export const API_Editor_GetInspirationProjectFromID = async (projectID: string): Promise<DB_ProjectStateType | null> => {
  try {
    const response = await axios_.get(ADMIN_BACKEND_PATHS.GET_INSPIRATION_PROJECT + "/" + projectID)
    const projectSettings = response.data as DB_ProjectStateType
    if (!projectSettings.isFinal) {
      return projectSettings
    }
    return null
  } catch (e) {
    console.log("Could not get project from id:", e)
    return null
  }
}

/**
 * DEPRECATED
 * @param key 
 * @param modelName 
 * @param recompute 
 * @returns 
 */
export const API_COMPUTATE_CreateStyleFromImage = async (
  key: string,
  modelName: string,
  recompute?: boolean
): Promise<any> => {
  const promise = new Promise((resolve: any, reject: any) => {
    const getState: Function = store.getState
    const dispatch = store.dispatch
    const editorState = getState().editor.editorState
    const pageState: EditorPageStateType = getState().editor.pageState
    const mode = getState().editor.pageState.mode
    if (!modelName) throw new Error('Model name is not defined')
    if (!key) throw new Error('Key is not defined')
    if (key === 'style' && modelName === 'none') {
      dispatch({
        type: ACTIONS_EDITOR.SET_IMAGE_FILE,
        payload: editorState.originalImageFile,
      })
      return resolve()
    }
    if (modelName === 'none') {
      return resolve()
    }
    if (
      editorState.FIREBASE_STATE[key]?.options[modelName]?.value &&
      editorState.FIREBASE_STATE[key]?.options[modelName]?.value !== '' &&
      !recompute
    ) {
      return resolve(editorState.FIREBASE_STATE[key]?.options[modelName])
    }

    // Send a request to process the image
    if (
      !editorState.originalImageFile &&
      pageState.mode !== EDITOR_MODES.INSPIRATION_TEMPLATE
    )
      throw new Error('Image is not defined')

    const formData = new FormData()
    formData.append(
      'image',
      editorState.originalImageFile!,
      editorState.originalImageFile!.name
    )
    formData.append('projectID', editorState.projectID)
    let params: any = {}
    if (key === 'background') {
      params = {
        segmentation: modelName,
      }
    } else if (key === 'style') {
      params = {
        style: modelName,
      }
    }
    params['mode'] = mode
    formData.append('params', JSON.stringify(params))
    let response: any = null
    const source: any = axios_.CancelToken.source()

    setTimeout(() => {
      if (response === null) {
        source.cancel()
      }
    }, 300 * 1000) // connection timeout here in ms (5 seconds)

    response = axios_
      .post(BACKEND_PATH.COMPUTATIONAL_BACKEND, formData, {
        cancelToken: source.token,
        timeout: 300 * 1000,
      })
      .then(async (response: any) => {
        await loadImage(response.data.resurl)
        onSet_Current_Local_EditorState(key, {
          option1: modelName,
          data: response.data.resurl as string,
          value: true,
        })
        if (response.data.svgurl) {
          onSet_Current_Local_EditorState('background', {
            option1: 'svgurl',
            data: response.data.svgurl as string,
            value: true,
          })
        }

        if (key === 'style') {
          dispatch({
            type: ACTIONS_EDITOR.SET_IMAGE_FILE,
            payload: response.data.resurl as string,
          })
        }
        dispatch({
          type: ACTIONS_EDITOR.UPDATE_PROMISE_STATE,
          payload: {
            key: modelName,
            value: true,
          },
        })
        resolve()
      })
      .catch((e: any) => {
        notifyProcessingError()
        setIsCanvasLoading(false)
        dispatch({
          type: ACTIONS_EDITOR.UPDATE_PROMISE_STATE,
          payload: {
            key: modelName,
            value: false,
          },
        })
        return reject('Something went wrong')
      })
  })
  return promise
}

export const API_Editor_GetInspirationThumbnail_FromID = async (
  isFinalInspiration: boolean
) => {
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const editorState: EditorStateType = getState().editor.editorState

  dispatch({ type: ACTIONS_EDITOR.DELETE_THUMBNAIL })
  let url =
    ADMIN_BACKEND_PATHS.GET_INSPIRATION_THUMBNAIL +
    '/' +
    editorState.ACTIVE_EDITOR_STATE?.inspirationID
  await axios_.get(url)
}

/**
 * TODO: Need to implement this endpoint on the backend
 * Send the currentProjectID and the local CURRENT_EDITOR_STATE
 * Will return the updated state along with the updated thumbnail 
 * to display in the modal
 * 
 */

export const API_Editor_SaveInspirationProject = async () => {

}
