import { CanvasUnits } from '@hooks/useCanvasUniformSize'
import { FirebaseEditorStateType, ModalHooksType } from '@redux/types'
import React from 'react'

export type ButtonType =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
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
  imageDropped: boolean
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
  projectID: string
  chosenEditor: ChosenEditorType
  imageFile: File | undefined
  originalImageFile: File | undefined
  FIREBASE_STATE: FirebaseEditorStateType
  ORIGINAL_FIREBASE_STATE: FirebaseEditorStateType
  canvasState: CanvasStateType
  drawingState: DrawingStateType
  callbacks: {
    canvasCALLBACKS: ImageCallbacks
    imagePainterCALLBACKS: ImagePainterCallbacks
  }
  hooks: {
    modalHooks: ModalHooksType | undefined
  }
  thumbnail?: string
}

export type ImageCallbacks = {
  onCanvasRotate: () => void
  onImageSelected: (e: File) => void
  onImageDragActivated: (
    canvasRef: any,
    imageContainerRef: any,
    reset?: any
  ) => void
  onImageResize: (value: number | boolean) => void
  onResetPosition: (canvasRef: any, imageContainerRef: any) => void
}

export type ImagePainterCallbacks = {
  onStartDrawing: (e: any) => void
  onEndDrawing: () => void
  onDraw: (e: any) => void
  onActivateDrawing: () => void
}

export type MenuItem = {
  name: string
  icon?: string
  route: string
  submenu?: MenuItem[]
}

export type EditorProps = {
  editorSettings: any
  fromCookie: boolean | string
  mode: EditorMode
  messages: any
  inspirationCreator: boolean | undefined
  isInspiration?: boolean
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

export type EditorMode = 'bg' | 'text' | 'inspiration_creator'

export type FooterCallbacksType = {
  onSave: GenericFunctionType
  onSaveAndClose: GenericFunctionType
  onGetScreenshot: GenericFunctionType
}
