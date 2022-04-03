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
};

function editorReducer(state: any, action: any) {
  switch (action.type) {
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
        originalImageFile: action.payload,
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
        FIREBASE_STATE: action.payload,
      };

    default:
      return state;
  }
}

export { editorReducer };
