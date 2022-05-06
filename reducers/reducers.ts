export const ACTIONS = {
  SET_IMAGE_FILE: "SET_IMAGE_FILE",
  DELETE_IMAGE_FILE: "DELETE_IMAGE_FILE",
  SET_ORIGINAL_IMAGE_FILE: "SET_ORIGINAL_IMAGE_FILE",
  DELETE_ORIGINAL_IMAGE_FILE: "DELETE_ORIGINAL_IMAGE_FILE",
  SET_IMAGE_DROPED: "SET_IMAGE_DROPED",
  SET_IMAGE_REMOVED: "SET_IMAGE_REMOVED",
  SET_PROJECT_ID: "SET_PROJECT_ID",
  SET_IS_LOADING: "SET_IS_LOADING",
  SET_FIREBASE_STATE: "SET_FIREBASE_STATE",
  SET_IMAGE_MOVING_ACTIVE: "SET_IMAGE_MOVING_ACTIVE",
  SET_IMAGE_MOVING: "SET_IMAGE_MOVING",
  SET_IMAGE_RESIZING: "SET_IMAGE_RESIZING",
  SET_WINDOW_RATIO: "SET_WINDOW_RATIO",
  INACTIVATE_CANVAS_BUTTONS: "INACTIVATE_CANVAS_BUTTONS",
  SET_IMAGE_ROTATE: "SET_IMAGE_ROTATE",
  SET_IS_DRAWING: "SET_IS_DRAWING",
  SET_DRAWING_ACTIVE: "SET_DRAWING_ACTIVE",
  SET_CTXREF: "SET_CTXREF",
  INACTIVATE_ALL_CANVAS_BUTTONS: "INACTIVATE_ALL_CANVAS_BUTTONS",
  SET_PROJECT_THUMBNAIL: "SET_PROJECT_THUMBNAIL",
};

function editorReducer(state: any, action: any) {
  switch (action.type) {
    case ACTIONS.SET_WINDOW_RATIO:
      return {
        ...state,
        windowRatio: action.payload,
      };
    case ACTIONS.SET_IMAGE_DROPED:
      return {
        ...state,
        imageDropped: true,
      };
    case ACTIONS.SET_IMAGE_REMOVED:
      return {
        ...state,
        imageDropped: false,
      };
    case ACTIONS.SET_PROJECT_ID:
      return {
        ...state,
        projectID: action.payload,
      };
    case ACTIONS.SET_IMAGE_FILE:
      return {
        ...state,
        imageFile: action.payload,
      };
    case ACTIONS.DELETE_IMAGE_FILE:
      return {
        ...state,
        imageFile: "",
        originalImageFile: "",
      };
    case ACTIONS.SET_ORIGINAL_IMAGE_FILE:
      return {
        ...state,
        imageFile: action.payload,
        originalImageFile: action.payload,
      };
    case ACTIONS.DELETE_ORIGINAL_IMAGE_FILE:
      return {
        ...state,
        originalImageFile: "",
      };
    case ACTIONS.SET_IS_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };
    case ACTIONS.SET_FIREBASE_STATE:
      return {
        ...state,
        FIREBASE_STATE: {...action.payload, "last_modified": Date.now()},
      };
    case ACTIONS.SET_IMAGE_MOVING:
      return {
        ...state,
        isMoving: action.payload,
      };
    case ACTIONS.SET_IMAGE_MOVING_ACTIVE:
      return {
        ...state,
        isMovingActive: action.payload,
        isResizing: false,
        drawing: {
          ...state.drawing,
          isDrawing: false,
          isDrawingActive: false,
        },
      };
    case ACTIONS.SET_IMAGE_RESIZING:
      return {
        ...state,
        isResizing: action.payload,
        isMoving: false,
        isMovingActive: false,
        drawing: {
          ...state.drawing,
          isDrawing: false,
          isDrawingActive: false,
        },
      };
    case ACTIONS.INACTIVATE_CANVAS_BUTTONS:
      return {
        ...state,
        isMoving: false,
        isMovingActive: false,
        isResizing: false,
      };
    case ACTIONS.INACTIVATE_ALL_CANVAS_BUTTONS:
      return {
        ...state,
        isMoving: false,
        isMovingActive: false,
        isResizing: false,
        drawing: {
          ...state.drawing,
          isDrawing: false,
          isDrawingActive: false,
        },
      };
    case ACTIONS.SET_IMAGE_ROTATE:
      return {
        ...state,
        imageRotate: action.payload,
        isMoving: false,
        isMovingActive: false,
        isResizing: false,
        drawing: {
          ...state.drawing,
          isDrawing: false,
          isDrawingActive: false,
        },
      };
    case ACTIONS.SET_IS_DRAWING:
      return {
        ...state,
        drawing: {
          ...state.drawing,
          isDrawing: action.payload,
        },
      };
    case ACTIONS.SET_DRAWING_ACTIVE:
      return {
        ...state,
        isMoving: false,
        isMovingActive: false,
        isResizing: false,
        drawing: {
          ...state.drawing,
          isDrawingActive: action.payload,
        },
      };
    case ACTIONS.SET_CTXREF:
      return {
        ...state,
        refs:{
          ...state.refs,
          ctxRef: {
            ...state.refs.ctxRef,
            current: action.payload,
          },
        },
      };
    default:
      return state;
  }
}

export { editorReducer };
