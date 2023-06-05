import { ADMIN_PATHS } from '@constants/admin'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  ADMIN_BACKEND_PATHS,
  BACKEND_PATH,
} from '@constants/routes'

import _ from 'lodash'
import { toaster } from '@functions/functions'
import axios from "axios"
import {
  EditorStateType,
  GenericPropsFunctionType,
} from '@/types/componentTypes'

import store from '@redux/store'
import { addInspirationProject_ToLocalArray, addUserImageProject_ToLocalArray, setReduxState_CurrentProject } from '@redux/helper_functions/editor.helper';
import { ACTIONS_EDITOR, EditorPageStateType } from '@redux/actions';
import { RootReducerType } from '@redux/reducers/RootReducer';
import axios_ from '@functions/axios'
import { ErrorType } from '@backend_types'
import { DB_ProjectStateType } from '@db_types'

export const API_Editor_SaveCurrentEditorState_To_Database = async (
  id: string,
  state: DB_ProjectStateType,
  isFinal: boolean
) => {
  const getState: Function = store.getState
  const mode = getState().editor.pageState.mode

  const formData = new FormData()
  formData.append('editorSettings', JSON.stringify(state))
  if (isFinal === true) {
    formData.append('isFinalInspiration', 'true')
  }
  const url =
    mode === EDITOR_MODES.INSPIRATION_CREATOR
      ? ADMIN_BACKEND_PATHS.UPDATE_INSPIRATION + '/' + id
      : BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE + '/' + id
  let headers = { headers: { 'Content-Type': 'multipart/form-data' } }

  axios_
    .post(url, formData, headers)
    .then((res: any) => {
      return res
    })
    .catch((err: any) => {
      return err
    })
}

export const API_Editor_ShareProject = async (): Promise<string | null> => {
  const state = store.getState()
  const currentCanvasState = state.editor.editorState.ACTIVE_EDITOR_STATE
  let projectID = currentCanvasState?.projectID
  const formData = new FormData()
  if (projectID) {
    formData.append("projectID", projectID)
  }
  formData.append("editorSettings", JSON.stringify(currentCanvasState))
  const localization = state.localization
  const res = await axios.post(BACKEND_PATH.SHARE_PROJECT+"?loc="+localization.localization+"&curr="+localization.currency, formData)
  projectID = res.data
  if (!projectID) return null
  return projectID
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
  if (!isInspiration) {
    const getState: RootReducerType = store.getState()
    const templateState = getState.editor.editorState.EDITOR_TEMPLATE
    if (templateState) {
      currentEditorState = templateState
    }
  }
  console.log("currentEditorState", currentEditorState)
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
      throw Error("Error uploading image, no data")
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
  console.log("newProjectState", newProjectState)
  if (!isInspiration) {
    const getState: RootReducerType = store.getState()
    const templateState = getState.editor.editorState.EDITOR_TEMPLATE
    if (templateState) {
      newProjectState.background.options.deeplab.active = templateState.background.options.deeplab.active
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
  const localization = store.getState().localization
  try {
    const response = await axios.get<DB_ProjectStateType | ErrorType>(BACKEND_PATH.GET_USER_PROJECT + "/" + projectID+"?loc="+localization.localization+"&curr="+localization.currency)
    const projectSettings = response.data as DB_ProjectStateType
    return projectSettings
  } catch (e) {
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
    return null
  }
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
