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
  projectID: string | boolean
  inspirationID: string | boolean
  chosenEditor: ChosenEditorType
  imageFile: File | undefined
  displayColorPicker: boolean | string
  originalImageFile: File | undefined
  FIREBASE_STATE: FirebaseStateType | null
  ORIGINAL_FIREBASE_STATE: FirebaseStateType | null
  canvasState: CanvasStateType
  drawingState: DrawingStateType
  callbacks: {
    imagePainterCALLBACKS: ImagePainterCallbacks
  }
  computationalPromises: any
  hooks: {
    modalHooks: ModalHooksType | undefined
  }
  thumbnail?: string
  inspirationThumbnail: string | null
  last_modified?: number
}

export type ImageCallbacks = {
  onCanvasRotate: () => void
  handleImageDrop: (e: File) => void
  onImageDragActivated: (
    canvasRef: any,
    imageContainerRef: any,
    reset?: any
  ) => void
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
  name: string
  icon?: string
  route: string
  submenu?: MenuItem[]
}

// userProject ID ends with _bg
// inspiration ID ends with _inspiration

export type EditorProps = {
  firebaseInitialState: any
  projectOrInspirationID: boolean | string
  mode: EditorMode
  messages: any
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

export type FirebaseStateType = {
  last_modified?: number
  dropdown?: FIREBASE_SIZE_MENU_TYPE | undefined
  imagePos?: FIREBASE_IMAGE_POSITION_TYPE | undefined
  background?: FIREBASE_BACKGROUND_TYPE | undefined
  position?: FIREBASE_POSITION_TYPE | undefined
  style?: FIREBASE_FOREGROUND_TYPE | undefined
  texts?: FIREBASE_TEXT_TYPE | undefined
  adjustments?: FIREBASE_ADJUSTMENTS_TYPE | undefined
  thumbnail?: string
  inspirationThumbnail?: string
}

export type FIREBASE_SIZE_MENU_TYPE = {
  type: 'dropdown'
  icon: 'MdPhotoSizeSelectLarge'
  required: true
  selected: string
  order: 0
  options: {
    medium: {
      width: 50
      text: '50/70cm'
      value: 0.71428571428
      height: 70
    }
    small: {
      width: 30
      text: '30/40cm'
      value: 0.75
      height: 40
    }
    large: {
      height: 100
      text: '70/100cm'
      value: 0.7
      width: 70
    }
  }
}

export type FIREBASE_IMAGE_POSITION_TYPE = {
  options: {
    scale: {
      min: 0.1
      step: 0.1
      max: 3
      value: 1.3671875
    }
    eraser: ''
    position: {
      left: '0px'
      top: '0px'
    }
    rotate: true
  }
  type: 'position'
}

export type FIREBASE_STYLE_TYPE = {
  styleID: string
  image: string
  styleName: string
  value: string
  price?: number
  currency?: string
}
export type FIREBASE_FOREGROUND_COLOR_TYPE = {
  value: string
}

export type FIREBASE_FOREGROUND_TYPE = {
  icon: 'FaMagic'
  options: {
    [key: 'color' | 'none' | string]:
      | FIREBASE_STYLE_TYPE
      | FIREBASE_FOREGROUND_COLOR_TYPE
  }
  selected: string
  type: 'selection'
  order: 1
  checkbox: {
    text: 'origcolors'
    value: boolean
  }
}

export type FIREBASE_POSITION_TYPE = {
  order: 20
  icon: 'FaBorderAll'
  type: 'ranges'
  options: {
    rotate: {
      value: 0
      step: 1
      max: 180
      min: -180
    }
    borderSize: {
      value: 4
      buttons: {
        big: {
          text: 'Big'
          value: 4
        }
        none: {
          text: 'None'
          value: 0
        }
        cover: {
          text: 'Cover'
          value: -1
        }
        small: {
          value: 2
          text: 'Small'
        }
      }
      max: 4
      min: 0
      step: 0.5
    }
  }
}

export type FIREBASE_SVG_TYPE = {
  active: boolean
  value: string | null
}

export type FIREBASE_BACKGROUND_TYPE = {
  order: 3
  selected: string
  type: 'drop'
  options: {
    color: {
      value: string
    }
    original: string
    none: string
    deeplab: {
      image: string
      active: boolean
      styleID: 'deeplab'
      styleName: string
      value: string
    }
    background1: {
      value: string
    }
    svgurl: FIREBASE_SVG_TYPE
  }
  icon: 'BsBack'
}

export type FIREBASE_TEXT_TYPE = {
  order: 4
  options: {
    title: {
      type: 'short'
      text: string
      maxLen: 0
    }
    description: {
      type: 'short'
      text: string
      maxLen: 30
    }
    overlay: {
      maxLen: 50
      text: string
      is_active: true
      type: 'long'
    }
    fontfamily: {
      options: {
        [key: string]: {
          text: string
          value: string
        }
      }
      selected: string
      type: 'dropdown'
    }
  }
  icon: 'MdTextFields'
  font_type: string
  type: 'texts'
}

export type FIREBASE_ADJUSTMENTS_TYPE = {
  type: 'ranges'
  order: '6'
  options: {
    opacity: {
      min: 0
      max: 100
      value: 100
      step: 1
    }
    grayscale: {
      value: 0
      step: 0.1
      min: 0
      max: 100
    }
    brightness: {
      step: 1
      max: 200
      min: 0
      value: 100
    }
    blur: {
      max: 10
      min: 0
      value: 0
      step: 1
    }
    invert: {
      step: 1
      value: 0
      max: 100
      min: 0
    }
    saturate: {
      min: 0
      step: 1
      value: 100
      max: 200
    }
    hueRotate: {
      max: 180
      value: 1
      step: 1
      min: -180
    }
    contrast: {
      step: 1
      min: 0
      max: 200
      value: 100
    }
    sepia: {
      value: 0
      step: 1
      min: 0
      max: 100
    }
  }
  icon: 'FaAdjust'
}
