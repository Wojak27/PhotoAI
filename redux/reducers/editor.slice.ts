import {
  ACTIONS_EDITOR,
  ModalHooksType,
} from '@redux/types'
import {
  EditorMode,
  EditorStateRefsType,
  FirebaseStateType,
  GenericPropsFunctionType,
} from '@/types/componentTypes'
import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import axios from '@functions/axios'
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/admin'
import store from '@redux/store'
import initialState from './editor_initial'

export default function editorReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTIONS_EDITOR.INIT_EDITOR:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          inspirationID: action.payload.fromCookie
            ? action.payload.fromCookie
            : false,
          canvasState: {
            ...state.editorState.canvasState,
            imageDropped: action.payload.fromCookie && !action.payload.isInspiration ? true : false,
          },
          hooks: {
            ...state.editorState.hooks,
            modalHooks: action.payload.modalHooks,
          },
          projectID: action.payload.fromCookie
            ? action.payload.fromCookie
            : false,
          FIREBASE_STATE: action.payload.firebaseState,
          ORIGINAL_FIREBASE_STATE: action.payload.inpirationFirebaseState,
        },
      }
    case ACTIONS_EDITOR.CLEAR_EDITOR_STATE:
      return { ...initialState }
    case ACTIONS_EDITOR.SET_DRAWER_OPEN:
      console.log("SET_DRAWER_OPEN", state.editorState.FIREBASE_STATE)
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isDrawerOpen: action.payload,
        },
      }
    case ACTIONS_EDITOR.SET_WINDOW_RATIO:
      return {
        ...state,
        editorState: { ...state.editorState, windowRatio: action.payload },
      }
    case ACTIONS_EDITOR.SET_CHOSEN_FRAME:
      return {
        ...state,
        orderSettings: { ...state.orderSettings, chosenFrame: action.payload },
      }
    case ACTIONS_EDITOR.SET_IMAGE_DROPED:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            imageDropped: true,
          },
          originalImageFile: action.payload,
          imageFile: action.payload,
        },
      }
    case ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          displayColorPicker: action.payload,
        },
      }

    case ACTIONS_EDITOR.SET_CANVAS_PROPERTIES:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            canvasProperties: action.payload,
          },
        },
      }
    case ACTIONS_EDITOR.UPDATE_PROMISE_STATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          computationalPromises: {
            ...state.editorState.computationalPromises,
            [action.payload.key]: action.payload.value,
          },
        },
      }
    case ACTIONS_EDITOR.SET_IS_DESKTOP:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isDesktop: action.payload,
        },
      }
    case ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showAddToCartModal: action.payload,
        },
      }
    case ACTIONS_EDITOR.CHANGE_CHOSEN_EDITOR:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          chosenEditor: {
            ...state.editorState.chosenEditor,
            type: action.payload
          },
        },
      }
    case ACTIONS_EDITOR.SET_EDITOR_INDEX:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          chosenEditor: {
            ...state.editorState.chosenEditor,
            currentRow: {
              ...state.editorState.chosenEditor.currentRow,
              [action.payload.type]: action.payload.index,
            },
          },
        },
      }
    case ACTIONS_EDITOR.SET_IMAGE_REMOVED:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            imageDropped: false,
          },
        },
      }
    case ACTIONS_EDITOR.SET_PROJECT_ID:
      return {
        ...state,
        editorState: { ...state.editorState, projectID: action.payload },
      }
    case ACTIONS_EDITOR.SET_IMAGE_FILE:
      return {
        ...state,
        editorState: { ...state.editorState, imageFile: action.payload },
      }
    case ACTIONS_EDITOR.DELETE_IMAGE_FILE:
      return {
        ...state,
        ...initialState
      }
    case ACTIONS_EDITOR.SET_SESSION:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          session: action.payload,
        },
      }
    case ACTIONS_EDITOR.DELETE_ORIGINAL_IMAGE_FILE:
      return {
        ...state,
        editorState: { ...state.editorState, originalImageFile: '' },
      }
    case ACTIONS_EDITOR.SET_IS_LOADING:
      return {
        ...state,
        pageState: { ...state.pageState, isLoading: action.payload },
      }
    case ACTIONS_EDITOR.SET_PROJECT_SAVED:
      return {
        ...state,
        pageState: { ...state.pageState, saved: action.payload.saved },
      }
    case ACTIONS_EDITOR.SET_FIREBASE_STATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          FIREBASE_STATE: { ...action.payload, last_modified: Date.now() },
        },
      }
    case ACTIONS_EDITOR.MERGE_FIREBASE_STATES:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          FIREBASE_STATE: { ...action.payload.mergedProjectState, last_modified: Date.now() },
          ORIGINAL_FIREBASE_STATE: action.payload.originalInspirationState
        },
      }
    case ACTIONS_EDITOR.SET_IMAGE_MOVING:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMoving: action.payload,
          },
        },
      }
    case ACTIONS_EDITOR.SET_IMAGE_MOVING_ACTIVE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMovingActive: action.payload,
            isResizing: false,
          },
          drawingState: {
            ...state.editorState.drawingState,
            isDrawing: false,
            isDrawingActive: false,
          },
        },
      }
    case ACTIONS_EDITOR.SET_IMAGE_RESIZING:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isResizing: action.payload,
            isMoving: false,
            isMovingActive: false,
          },
          drawingState: {
            ...state.editorState.drawingState,
            isDrawing: false,
            isDrawingActive: false,
          },
        },
      }
    case ACTIONS_EDITOR.INACTIVATE_CANVAS_BUTTONS:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMoving: false,
            isMovingActive: false,
            isResizing: false,
          },
        },
      }
    case ACTIONS_EDITOR.SET_EDITOR_MODE:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          mode: action.payload,
        },
      }
    case ACTIONS_EDITOR.INACTIVATE_ALL_CANVAS_BUTTONS:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMoving: false,
            isMovingActive: false,
            isResizing: false,
          },
          drawingState: {
            ...state.editorState.drawingState,
            isDrawing: false,
            isDrawingActive: false,
          },
        },
      }
    case ACTIONS_EDITOR.SET_IMAGE_ROTATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            imageRotate: action.payload,
            isMoving: false,
            isMovingActive: false,
            isResizing: false,
          },
          drawingState: {
            ...state.editorState.drawingState,
            isDrawing: false,
            isDrawingActive: false,
          },
        },
      }
    case ACTIONS_EDITOR.SET_IS_DRAWING:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          drawingState: {
            ...state.editorState.drawingState,
            isDrawing: action.payload,
          },
        },
      }
    case ACTIONS_EDITOR.SET_DRAWING_ACTIVE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMoving: false,
            isMovingActive: false,
            isResizing: false,
          },
          drawingState: {
            ...state.editorState.drawingState,
            isDrawingActive: action.payload,
          },
        },
      }
    case ACTIONS_EDITOR.DELETE_THUMBNAIL:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          FIREBASE_STATE: {
            ...state.editorState.FIREBASE_STATE,
            thumbnail: '',
          },
        },
      }
    case ACTIONS_EDITOR.SHOW_EMAIL_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showEmailModal: action.payload,
        },
      }
    case ACTIONS_EDITOR.SHOW_SHARE_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showShareModal: action.payload,
        },
      }
    case ACTIONS_EDITOR.SHOW_INSPIRATION_PREVIEW_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showInspirationPreviewModal: action.payload,
        },
      }
    case ACTIONS_EDITOR.SET_IS_PRINT:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isPrint: action.payload,
        },
      }
    case ACTIONS_EDITOR.SET_EDITOR_PRINT_SETTINGS:
      return {
        ...state,
        editorPrintSettings: action.payload,
      }
    default:
      return state
  }
}

// Thunk function
export const initEditorSettings = (
  projectOrInspirationID: string | boolean,
  firebaseState: FirebaseStateType,
  inpirationFirebaseState: FirebaseStateType,
  modalHooks: ModalHooksType,
) => {
  console.log("Init editor settings")
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_EDITOR.INIT_EDITOR,
    payload: {
      fromCookie: projectOrInspirationID,
      isInspiration: projectOrInspirationID ? (projectOrInspirationID as string).includes("_inspiration") : false,
      inpirationFirebaseState: inpirationFirebaseState,
      firebaseState: firebaseState,
      modalHooks: modalHooks,
    },
  })
}

export const onCreateFinalInspiration: GenericPropsFunctionType = async (
  router: any
) => {
  const getState: Function = store.getState
  const editorState = getState().editor.editorState
  const formData = new FormData()
  formData.append('editorSettings', JSON.stringify(editorState.FIREBASE_STATE))
  const url =
    ADMIN_BACKEND_PATH.CREATE_FINAL_INSPIRATION + '/' + editorState.projectID
  axios
    .post(url, formData)
    .then((res: any) => {
      router.push(ADMIN_PATHS.ALL_INSPIRATIONS)
    })
    .catch((err: any) => {
    })
}
