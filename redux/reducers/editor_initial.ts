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
        INSPIRATION_PROJECTS: []
    },
    pageState: {
        mode: 'bg',
        saved: false,
        isDesktop: true,
        showEmailModal: false,
        showShareModal: false,
        showInspirationPreviewModal: false,
        isPrint: false,
        session: undefined,
        isLoading: false,
        isDrawerOpen: false,
        showAddToCartModal: false,
    },
    editorPrintSettings: null,
}
export default initialEditorState;