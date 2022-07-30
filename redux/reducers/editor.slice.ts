import {
  ACTIONS_EDITOR,
  EditorReducerStateType,
  FirebaseEditorStateType,
  ModalHooksType,
} from '@redux/types'
import {
  EditorMode,
  EditorStateRefsType,
  GenericPropsFunctionType,
} from '@/types/componentTypes'
import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import axios from '@functions/axios'
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/admin'
import {
  handleImageDrop,
  onImageDragActivated,
  onImageResize,
  onCanvasRotate,
  onResetPosition,
} from '@redux/editor.thunk'
import store from '@redux/store'

const initialState: EditorReducerStateType = {
  editorState: {
    imageFile: undefined,
    originalImageFile: undefined,
    chosenEditor: {
      type: 'inspiration',
      currentRow: {
        inspiration: 1,
        pro: 1,
      }
    },

    projectID: '',
    canvasState: {
      isLoading: true,
      imageDropped: false,
      windowRatio: 1,
      isMoving: false,
      isMovingActive: false,
      isResizing: false,
      canvasProperties: undefined,
    },
    drawingState: {
      isDrawingActive: false,
      isDrawing: false,
      lineWidth: 50,
      lineColor: '#ffffff',
      lineOpacity: 1,
    },
    hooks: {
      modalHooks: undefined,
    },
    FIREBASE_STATE: null,
    ORIGINAL_FIREBASE_STATE: null,
    callbacks: {
      canvasCALLBACKS: {
        onCanvasRotate: onCanvasRotate,
        onImageSelected: handleImageDrop,
        onImageDragActivated: onImageDragActivated,
        onImageResize: onImageResize,
        onResetPosition: onResetPosition,
      },
      imagePainterCALLBACKS: {
        onActivateDrawing: () => { },
        onDraw: () => { },
        onEndDrawing: () => { },
        onStartDrawing: () => { },
      },
    },
  },
  pageState: {
    mode: 'bg',
    saved: false,
    isDesktop: true,
    showEmailModal: false,
    showInspirationPreviewModal: false,
    isPrint: false,
    session: undefined,
    isDrawerOpen: false,
  },
  editorPrintSettings: null,
}

export default function editorReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTIONS_EDITOR.INIT_EDITOR:
      return {
        ...state,
        editorState: {
          ...state.editorState,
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
          ORIGINAL_FIREBASE_STATE: action.payload.firebaseState,
        },
      }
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
    case ACTIONS_EDITOR.SET_IS_DESKTOP:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isDesktop: action.payload,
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
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            imageDropped: false,
          },
          imageFile: '',
          originalImageFile: '',
        },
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
          FIREBASE_STATE: { ...action.payload, last_modified: Date.now() },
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
  fromCookie: string | boolean,
  firebaseState: FirebaseEditorStateType,
  modalHooks: ModalHooksType
) => {
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_EDITOR.INIT_EDITOR,
    payload: {
      fromCookie: fromCookie,
      isInspiration: fromCookie ? (fromCookie as string).includes("inspiration") : false,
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
