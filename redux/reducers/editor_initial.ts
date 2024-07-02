import { EditorReducerStateType } from "@redux/actions";

const initialEditorState: EditorReducerStateType = {
    editorState: {
        displayColorPickerPopup: false,
        chosenEditor: {
            type: 'pro',
            currentRow: {
                inspiration: 1,
                pro: 1,
            }
        },
        canvasState: {
            isLoading: false,
            windowRatio: 1,
            isMoving: true,
            isMovingActive: true,
            isResizing: true,
            canvasProperties: undefined,
        },
        ACTIVE_EDITOR_STATE: null,
        EDITOR_TEMPLATE: null,
        USER_PROJECTS: [],
        INSPIRATION_PROJECTS: [],
        AVAILABLE_TEMPLATES: [],
    },
    pageState: {
        mode: 'bg',
        saved: false,
        isDesktop: true,
        showEmailModal: false,
        showShareModal: false,
        showInspirationPreviewModal: false,
        isPrint: false,
        isElementLoading:{
            canvas:true, // isLoading should be replaced with this
            imageDrop:false,
            isAddToCartLoading:false,
        },
        session: undefined,
        isLoading: true,
        isDrawerOpen: false,
        showAddToCartModal: false,
    },
    editorPrintSettings: null,
}
export default initialEditorState;