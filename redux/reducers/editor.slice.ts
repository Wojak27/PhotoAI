import { ACTIONS_EDITOR } from '@redux/actions'
import { AnyAction } from 'redux'
import initialEditorState from './editor_initial'

export default function editorReducer(state = initialEditorState, action: AnyAction) {
  switch (action.type) {
    case ACTIONS_EDITOR.INIT_EDITOR:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            imageDropped: true,
          },
          ACTIVE_EDITOR_STATE: action.payload.activeEditorState,
          EDITOR_TEMPLATE: action.payload.backgroundEditorState,
        },
      }
    case ACTIONS_EDITOR.SET_CURRENT_EDITOR_TEMPLATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          EDITOR_TEMPLATE: action.payload,
        },
      }
    case ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isElementLoading: {
            ...state.pageState.isElementLoading,
            imageDrop: action.payload

          }
        }
      }
    case ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isElementLoading: {
            ...state.pageState.isElementLoading,
            isAddToCartLoading: action.payload

          }
        }
      }
    case ACTIONS_EDITOR.ADD_TO_LOCAL_ARRAY:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          USER_PROJECTS: [...state.editorState.USER_PROJECTS, action.payload]
        }
      }
    case ACTIONS_EDITOR.ADD_TO_LOCAL_INSPIRATION_ARRAY:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          INSPIRATION_PROJECTS: [...state.editorState.INSPIRATION_PROJECTS, action.payload]
        }
      }
    case ACTIONS_EDITOR.CLEAR_EDITOR_STATE:
      return { ...initialEditorState }

    case ACTIONS_EDITOR.SET_DRAWER_OPEN:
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
    case ACTIONS_EDITOR.SET_EDITOR_PROJECT_ID:
      return {
        ...state,
        editorState: { ...state.editorState, projectID: action.payload.new_projectID },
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
    case ACTIONS_EDITOR.SET_IS_DESKTOP:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          isDesktop: action.payload,
        },
      }
    case ACTIONS_EDITOR.RESET_MODALS:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showEmailModal: false,
          showShareModal: false,
          showAddToCartModal: false
        }
      }
    case ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showAddToCartModal: action.payload.showModal,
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
    case ACTIONS_EDITOR.SET_AVAILABLE_TEMPLATES:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          AVAILABLE_TEMPLATES: action.payload,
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
        ...initialEditorState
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
    case ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: { ...action.payload },
        },
      }
    case ACTIONS_EDITOR.UPDATE_ACTIVE_EDITOR_STATE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: { ...action.payload },
        },
      }
    case ACTIONS_EDITOR.UPDATE_LAYER_SCALE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: {
            ...state.editorState.ACTIVE_EDITOR_STATE,
            imagePos: {
              ...state.editorState.ACTIVE_EDITOR_STATE?.imagePos,
              options: {
                ...state.editorState.ACTIVE_EDITOR_STATE?.imagePos.options,
                scale: {
                  ...state.editorState.ACTIVE_EDITOR_STATE?.imagePos.options.scale,
                  value: action.payload
                }
              }
            }

          },
        },
      }
    case ACTIONS_EDITOR.UPDATE_COMPUTED_RESOURCES:
      if (action.payload?.style?.options && state.editorState.EDITOR_TEMPLATE && state.editorState.EDITOR_TEMPLATE.inspirationID) {
        // if template has inspirationID it means we are in the user project editor
        // for admin projects we will have correct style options
        let styleOptions: any = {}
        for (let key in state.editorState.EDITOR_TEMPLATE.style.options) {
          styleOptions[key] = action.payload.style.options[key]
        }
        if (!styleOptions.color) {
          styleOptions["color"] = action.payload.style.options.color
        }
        action.payload.style.options = styleOptions
      }
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: {
            ...state.editorState.ACTIVE_EDITOR_STATE,
            style: {
              ...state.editorState.ACTIVE_EDITOR_STATE?.style,
              options: {
                ...state.editorState.ACTIVE_EDITOR_STATE?.style.options,
                ...action.payload.style.options,
                color: action.payload.style.options.color
              }
            },
            background: {
              ...state.editorState.ACTIVE_EDITOR_STATE?.background,
              options: {
                ...state.editorState.ACTIVE_EDITOR_STATE?.background.options,
                midas_small: {
                  ...state.editorState.ACTIVE_EDITOR_STATE?.background.options.midas_small,
                  value: action.payload.background.options.midas_small?.value
                },
                svgurl: {
                  ...state.editorState.ACTIVE_EDITOR_STATE?.background.options.svgurl,
                  value: action.payload.background.options.svgurl?.value
                }
              }

            }
          },
        },
      }
    case ACTIONS_EDITOR.UPDATE_INSPIRATION_NAME:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: {
            ...state.editorState.ACTIVE_EDITOR_STATE,
            inspirationName: action.payload,
          },
        }
      }
    case ACTIONS_EDITOR.UPDATE_PRICE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: { ...state.editorState.ACTIVE_EDITOR_STATE, ...action.payload, last_modified: Date.now() },
        },
      }
    case ACTIONS_EDITOR.MERGE_EDITOR_PROPERTIES:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: { ...action.payload.mergedProjectState, last_modified: Date.now() },
        },
      }
    case ACTIONS_EDITOR.UPDATE_STATE_VALUE:
      const newState = state
      newState.editorState.ACTIVE_EDITOR_STATE?.style
      return {
        ...newState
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
            isResizing: false,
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
          },
        },
      }
    case ACTIONS_EDITOR.SET_TEMPLATE_AS_ACTIVE:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: { ...state.editorState.EDITOR_TEMPLATE, last_modified: Date.now() },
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
    case ACTIONS_EDITOR.SET_LOCAL_USER_PROJECTS_ARRAY:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          USER_PROJECTS: [...action.payload]
        },
      }
    case ACTIONS_EDITOR.SET_LOCAL_INSPIRATION_PROJECTS_ARRAY:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          INSPIRATION_PROJECTS: [...action.payload]
        }
      }
    case ACTIONS_EDITOR.INACTIVATE_ALL_CANVAS_BUTTONS:
      return {
        ...state,
        editorState: {
          ...state.editorState,
          canvasState: {
            ...state.editorState.canvasState,
            isMoving: false,
            isResizing: false,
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
            isResizing: false,
          },
        },
      }
    case ACTIONS_EDITOR.SHOW_EMAIL_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showEmailModal: action.payload
        },
      }
    case ACTIONS_EDITOR.SET_USER_EMAIL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showEmailModal: false
        },
        editorState: {
          ...state.editorState,
          ACTIVE_EDITOR_STATE: {
            ...state.editorState.ACTIVE_EDITOR_STATE,
            email: action.payload
          }
        }
      }
    case ACTIONS_EDITOR.SHOW_SHARE_MODAL:
      return {
        ...state,
        pageState: {
          ...state.pageState,
          showShareModal: action.payload.show,
          projectID: action.payload.projectID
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
