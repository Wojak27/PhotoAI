import { type } from 'os'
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

export type EditorMode = 'full' | 'bg' | 'text'

export type EditorState = {
  imageFile: string
  originalImageFile: string
  imageDropped: boolean
  projectID: string | boolean
  isLoading: boolean
  windowRatio: number
  FIREBASE_STATE: any
  isMoving: boolean
  isMovingActive: boolean
  isResizing: boolean
  drawing: {
    isDrawingActive: boolean
    isDrawing: boolean
    lineWidth: number
    lineColor: string
    lineOpacity: number
  }
  refs: {
    imagePainterRef: React.Ref<HTMLCanvasElement>
    canvasButtonsRef: React.Ref<HTMLDivElement>
    printRef: React.Ref<HTMLDivElement>
    ctxRef: React.Ref<CanvasRenderingContext2D>
    imageContainerRef: React.Ref<HTMLDivElement>
    componentRef: React.Ref<HTMLDivElement>
  }
}

export type ImageCallbacks = {
  onImageRotate: () => void
  onImageSelected: (e: string) => void
  onImageDragActivated: (reset?: any) => void
  onImageResize: (value: number | boolean) => void
  onResetPosition: () => void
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
  messages: any
  session?: any
  compositionCreator: boolean
}
