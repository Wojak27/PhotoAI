import {
  EditorMode,
  EditorStateType,
  GenericFunctionType,
} from '@/types/componentTypes'
import { BackdropType, ModalSizeType } from '@providers/modal_provider'
import { User } from 'firebase/auth'
import React from 'react'

export const ACTIONS_CART = {
  ADD_ITEM: 'CART/ADD_ITEM',
  REMOVE_ITEM: 'CART/REMOVE_ITEM',
  CLEAR_CART: 'CART/CLEAR_CART',
  LOAD_CART: 'CART/LOAD_CART',
  CREATE_CART: 'CART/CREATE_CART',
}

export const ACTIONS_INSPIRATIONS = {
  CHANGE_COL: 'INSPIRATIONS/CHANGE_COL',
  CHANGE_SECTION_NAME: 'INSPIRATIONS/CHANGE_SECTION_NAME',
  CHANGE_SECTION_ORDER: 'INSPIRATIONS/CHANGE_SECTION_ORDER',
}

export const ACTIONS_EDITOR = {
  INIT_EDITOR: 'EDITOR/INIT_EDITOR',
  SET_IMAGE_FILE: 'EDITOR/SET_IMAGE_FILE',
  DELETE_IMAGE_FILE: 'EDITOR/DELETE_IMAGE_FILE',
  DELETE_ORIGINAL_IMAGE_FILE: 'EDITOR/DELETE_ORIGINAL_IMAGE_FILE',
  SET_IMAGE_DROPED: 'EDITOR/SET_IMAGE_DROPED',
  SET_IMAGE_REMOVED: 'EDITOR/SET_IMAGE_REMOVED',
  SET_PROJECT_ID: 'EDITOR/SET_PROJECT_ID',
  SET_IS_LOADING: 'EDITOR/SET_IS_LOADING',
  SET_FIREBASE_STATE: 'EDITOR/SET_FIREBASE_STATE',
  SET_IMAGE_MOVING_ACTIVE: 'EDITOR/SET_IMAGE_MOVING_ACTIVE',
  SET_IMAGE_MOVING: 'EDITOR/SET_IMAGE_MOVING',
  SET_IMAGE_RESIZING: 'EDITOR/SET_IMAGE_RESIZING',
  SET_WINDOW_RATIO: 'EDITOR/SET_WINDOW_RATIO',
  INACTIVATE_CANVAS_BUTTONS: 'EDITOR/INACTIVATE_CANVAS_BUTTONS',
  SET_IMAGE_ROTATE: 'EDITOR/SET_IMAGE_ROTATE',
  SET_IS_DRAWING: 'EDITOR/SET_IS_DRAWING',
  SET_DRAWING_ACTIVE: 'EDITOR/SET_DRAWING_ACTIVE',
  SET_CTXREF: 'EDITOR/SET_CTXREF',
  INACTIVATE_ALL_CANVAS_BUTTONS: 'EDITOR/INACTIVATE_ALL_CANVAS_BUTTONS',
  SET_PROJECT_THUMBNAIL: 'EDITOR/SET_PROJECT_THUMBNAIL',
  DELETE_THUMBNAIL: 'EDITOR/DELETE_THUMBNAIL',
  SHOW_EMAIL_MODAL: 'EDITOR/SHOW_EMAIL_MODAL',
  SHOW_INSPIRATION_PREVIEW_MODAL: 'EDITOR/SHOW_INSPIRATION_PREVIEW_MODAL',
  SET_IS_DESKTOP: 'EDITOR/SET_IS_DESKTOP',
  SET_SESSION: 'EDITOR/SET_SESSION',
  SET_EDITOR_MODE: 'EDITOR/SET_EDITOR_MODE',
  SET_CANVAS_PROPERTIES: 'EDITOR/SET_CANVAS_PROPERTIES',
  SET_IS_PRINT: 'EDIT/SET_IS_PRINT',
  SET_EDITOR_PRINT_SETTINGS: 'EDITOR/SET_EDITOR_PRINT_SETTINGS',
  UPDATE_LAYER_SCALE: 'EDITOR/UPDATE_LAYER_SCALE',
  CHANGE_CHOSEN_EDITOR: 'EDITOR/CHANGE_CHOSEN_EDITOR',
  SET_EDITOR_INDEX: 'EDITOR/SET_EDITOR_INDEX',
}

export type CartStateType = {
  count: number
  items: any
  cartID: string
}

export type InspirationsType = {
  currentLandingColumn: 'firstCol',
  templateGallery: any,
  finalGallery: any,
}

export type FirebaseEditorStateType = any

export type EditorPageStateType = {
  mode: EditorMode
  saved: boolean
  isDesktop: boolean
  showEmailModal: boolean
  showInspirationPreviewModal: boolean
  isPrint: boolean
  session: SessionType
}

export type EditorReducerStateType = {
  editorState: EditorStateType
  pageState: EditorPageStateType
  editorPrintSettings: FirebaseEditorStateType
}

export type SessionType = User | null | undefined

export type ModalHooksType = {
  onHideModal: GenericFunctionType
  onShowModal: GenericFunctionType
  onSetModalContent: (content: React.ReactNode) => void
  onSetModalFooter: (content: React.ReactNode) => void
  onSetModalTitle: (title: string) => void
  onSetModalSize: (modalSize: ModalSizeType) => void
  onSetBackdrop: (backdrop: BackdropType) => void
}
