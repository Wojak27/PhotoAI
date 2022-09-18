import { EditorReducerStateType } from "@redux/types";

const initialState: EditorReducerStateType = {
    editorState: {
        imageFile: undefined,
        originalImageFile: undefined,
        inspirationThumbnail: "",
        thumbnail: "",
        projectID: '',
        inspirationID: '',
        displayColorPicker: false,
        chosenEditor: {
            type: 'pro',
            currentRow: {
                inspiration: 1,
                pro: 1,
            }
        },
        computationalPromises: {},
        canvasState: {
            isLoading: true,
            imageDropped: false,
            windowRatio: 1,
            isMoving: true,
            isMovingActive: true,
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
        showShareModal: false,
        showInspirationPreviewModal: false,
        isPrint: false,
        session: undefined,
        isDrawerOpen: false,
        showAddToCartModal: false,
    },
    orderSettings: {
        chosenFrame: null
    },
    editorPrintSettings: null,
}
export default initialState;