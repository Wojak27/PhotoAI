import { ReactNode } from "react"
import { DB_ProjectStateType, DB_Translation } from "_backend/functions/src/constants/DB_TYPES"
import { GalleryItemType, ReduxTranslationsType } from "@backend_types"

export type ModalSizeType = 'sm' | 'lg' | 'xl' | undefined
export type ModalHooksType = {
  onHideModal: GenericFunctionType
  onShowModal: GenericFunctionType
  onSetModalContent: (content: React.ReactNode) => void
  onSetModalFooter: (content: React.ReactNode) => void
  onSetModalTitle: (title: string) => void
  onSetModalSize: (modalSize: ModalSizeType) => void
  onSetBackdrop: (backdrop: BackdropType) => void
}
export type BackdropType = boolean | 'static'
export type CanvasUnits = {
  canvasWidth: number
  canvasHeight: number
  canvasUnit: number
  canvasAspectRatio: number
  canvasPhysicalWidth: number
  canvasPhysicalHeight: number
}

export type ButtonType =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'light-outline'
  | 'link'
  | 'danger-light'
  | 'secondary-small'

export type EditorStateRefsType = {
  canvasButtonsRef: React.Ref<HTMLDivElement>
  imageContainerRef: React.Ref<HTMLDivElement>
  canvasRef: React.Ref<HTMLDivElement>
  imageRef: React.Ref<HTMLImageElement>
}

export type CanvasStateType = {
  isLoading: boolean
  windowRatio: number
  isMoving: boolean
  isMovingActive: boolean
  isResizing: boolean
  canvasProperties: CanvasUnits | undefined
}

export type DrawingStateType = {
  isDrawingActive: boolean
  isDrawing: boolean
  lineWidth: number
  lineColor: string
  lineOpacity: number
}

export type ChosenEditorType = {
  type: 'inspiration' | 'pro'
  currentRow: {
    inspiration: number
    pro: number
  }
}

export type EditorStateType = {
  chosenEditor: ChosenEditorType
  displayColorPickerPopup: boolean | string
  ACTIVE_EDITOR_STATE: DB_ProjectStateType | null
  EDITOR_TEMPLATE: DB_ProjectStateType | null
  USER_PROJECTS: DB_ProjectStateType[]
  INSPIRATION_PROJECTS: DB_ProjectStateType[]
  AVAILABLE_TEMPLATES: DB_ProjectStateType[]
  canvasState: CanvasStateType
}

export type ImageCallbacks = {
  onCanvasRotate: () => void
  handleImageDrop: (e: File) => void
  onImageResize: (value: number | boolean, save?: boolean) => void
  onResetPosition: (canvasRef: any, imageContainerRef: any) => void
}

export type ImagePainterCallbacks = {
  onStartDrawing: (e: any) => void
  onEndDrawing: () => void
  onDraw: (e: any) => void
  onActivateDrawing: () => void
}

export type MenuItem = {
  name: string | ReactNode
  icon?: string
  route: string
  submenu?: MenuItem[]
}

// userProject ID ends with _bg
// inspiration ID ends with _inspiration

export type EditorProps = {
  backgroundEditorTemplate: DB_ProjectStateType
  projectOrInspirationID: boolean | string
  mode: EditorMode
  scrollGalleryInspirations?: DB_ProjectStateType[]
  translations: ReduxTranslationsType
  firstRow?: any
}

export type PropertiesCallbacksType = {
  saveForLater: GenericAsyncFunctionType | undefined
  addToCart: GenericFunctionType | undefined
  seeInspirationPreview: GenericAsyncFunctionType | undefined
  createInspiration: GenericAsyncFunctionType | undefined
}

export type GenericAsyncFunctionType = (...args: any[]) => Promise<any>

export type GenericPropsFunctionType = (props?: any) => any

export type GenericFunctionType = (...args: any[]) => any

export type EditorMode = 'bg' | 'inspiration_creator' | 'inspiration_template'

export type EDITOR_MODES_TYPE = {
  INSPIRATION_CREATOR: 'inspiration_creator'
  INSPIRATION_TEMPLATE: 'inspiration_template'
  EDITOR: 'bg'
}

export type FooterCallbacksType = {
  onSave: GenericFunctionType
  onSaveAndClose: GenericFunctionType
}
