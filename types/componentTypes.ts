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
  projectID: string | boolean
  inspirationID: string | boolean
  chosenEditor: ChosenEditorType
  inspirationsRow: any[]
  imageFile: File | undefined
  displayColorPicker: boolean | string
  originalImageFile: File | undefined
  FIREBASE_STATE: FirebaseEditorStateType
  ORIGINAL_FIREBASE_STATE: FirebaseEditorStateType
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

export type EditorProps = {
  editorSettings: any
  fromCookie: boolean | string
  mode: EditorMode
  messages: any
  inspirationCreator: boolean | undefined
  inspirationsRow: any[]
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

export type EditorMode = 'bg' | 'inspiration_creator'

export type FooterCallbacksType = {
  onSave: GenericFunctionType
  onSaveAndClose: GenericFunctionType
}


// export type FirebaseStateType = {
//   last_modified: 1659114192410,
//   dropdown: {
//     type: dropdown,
//     icon: "MdPhotoSizeSelectLarge",
//     required: true,
//     selected: "medium",
//     order: 0,
//     options: {
//       medium: {
//         width: 50,
//         text: "50/70cm",
//         value: 0.71428571428,
//         height: 70
//       },
//       small: {
//         width: 30,
//         text: "30/40cm",
//         value: 0.75,
//         height: 40
//       },
//       large: {
//         height: 100,
//         text: "70/100cm",
//         value: 0.7,
//         width: 70
//       }
//     }
//   },
//   imagePos: {
//     options: {
//       scale: {
//         min: 0.1,
//         step: 0.1,
//         max: 3,
//         value: 1.3671875
//       },
//       eraser: "",
//       position: {
//         left: "0px",
//         top: "0px"
//       },
//       rotate: true
//     },
//     type: "position"
//   },
//   background: {
//     order: 3,
//     selected: "background1",
//     type: "drop",
//     options: {
//       color: {
//         value: "#ffffff"
//       },
//       original: "",
//       none: "",
//       deeplab: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fdeeplab%2Fa2cb7ce2-e4d7-4eeb-812c-15d2a4da1032?generation=1655205413762243&alt=media",
//         active: true,
//         styleID: "deeplab",
//         styleName: "Background Removal"
//       },
//       background1: {
//         value: "https://images.unsplash.com/photo-1615012553971-f7251c225e01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=MnwzNDQ0MzV8MHwxfHNlYXJjaHwyfHxyZWQlMjBhYnN0cmFjdHxlbnwwfHx8fDE2NTkxMTQxNzI&ixlib=rb-1.2.1&q=80&w=1080"
//       },
//       svgurl: {}
//     },
//     icon: "BsBack"
//   },
//   position: {
//     order: 20,
//     icon: "FaBorderAll",
//     type: "ranges",
//     options: {
//       rotate: {
//         value: 0,
//         step: 1,
//         max: 180,
//         min: -180
//       },
//       borderSize: {
//         value: 4,
//         buttons: {
//           big: {
//             text: "Big",
//             value: 4
//           },
//           none: {
//             text: "None",
//             value: 0
//           },
//           cover: {
//             text: "Cover",
//             value: -1
//           },
//           small: {
//             value: 2,
//             text: "Small"
//           }
//         },
//         max: 4,
//         min: 0,
//         step: 0.5
//       }
//     }
//   },
//   style: {
//     icon: "FaMagic",
//     options: {
//       abstract1: {
//         styleID: "abstract1",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fabstract1%2Fe1381342-3d52-45f5-81ca-405f166fbdbe?generation=1655205562729287&alt=media",
//         styleName: "OldSchool"
//       },
//       ben_giles: {
//         styleID: "ben_giles",
//         styleName: "Schells",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fben_giles%2F1ef76d34-5adc-4a67-b143-2893c827b558?generation=1655205579329761&alt=media"
//       },
//       blue1: {
//         styleName: "Bluett",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fblue1%2F98ff5394-951a-4793-9a34-f95c1e320c07?generation=1655803044781192&alt=media",
//         styleID: "blue1"
//       },
//       candy: {
//         styleName: "Candy",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fcandy%2Fd0b2660f-88bb-49b9-b9a2-c077dea793a9?generation=1655205331636064&alt=media",
//         styleID: "candy"
//       },
//       color_spiral: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fcolor_spiral%2F408df1f0-3389-4723-9c79-6332895d91b5?generation=1655205352111169&alt=media",
//         styleName: "PaperTiles",
//         styleID: "color_spiral"
//       },
//       color_splash: {
//         styleName: "LSD",
//         styleID: "color_splash",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fcolor_splash%2Fb891c659-4dfe-4c93-b6e5-bb5380dfa6e7?generation=1655205370323330&alt=media"
//       },
//       feathers: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Ffeathers%2F1fc482f6-9ce7-460c-a976-24dff134f7b6?generation=1655205546447649&alt=media",
//         styleID: "feathers",
//         styleName: "PaintMe"
//       },
//       food1: {
//         styleID: "food1",
//         styleName: "Flat",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Ffood1%2F14451f36-91c1-4f66-a035-f0d35678360b?generation=1655205521376412&alt=media"
//       },
//       kidensky: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fkidensky%2F3dadfc70-2be7-4a75-ae5c-3a37f0ced2fc?generation=1655205501891894&alt=media",
//         styleID: "kidensky",
//         styleName: "Abstract"
//       },
//       mosaic_100: {
//         styleID: "mosaic_100",
//         styleName: "Mosaic",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fmosaic_100%2Fcc117236-318e-433d-bc37-eed2b62551ca?generation=1655205485207784&alt=media"
//       },
//       sketch3: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fsketch3%2F13bc1a37-9873-4ebc-9e53-077ebbd4c45f?generation=1655205467699897&alt=media",
//         styleName: "Fadeout",
//         styleID: "sketch3"
//       },
//       spiral: {
//         styleID: "spiral",
//         styleName: "Easy",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fspiral%2F0b76fe54-a321-455b-9d74-138db3e05b27?generation=1655205450878468&alt=media"
//       },
//       style1: {
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle1%2Fed625ebb-c84d-4228-99dd-40a89113f30f?generation=1655205432324008&alt=media",
//         styleID: "style1",
//         styleName: "Simple"
//       },
//       style11: {
//         styleID: "style11",
//         image: "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle11%2Fc3772ee3-4518-4c21-a8cd-487d41ad001a?generation=1655205597585645&alt=media",
//         styleName: "DrawMePretty"
//       },
//       "style12_1": {
//         "image": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle12_1%2F541c722b-7795-41dc-b725-05c3ea2d9269?generation=1655205612152975&alt=media",
//         "styleName": "Burnout",
//         "styleID": "style12_1"
//       },
//       "style12_jpg": {
//         "styleName": "Hotter",
//         "styleID": "style12_jpg",
//         "image": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle12_jpg%2F58d637a1-ea46-4328-bd30-8f45dcbab58b?generation=1655205636953841&alt=media"
//       },
//       "style12jpg": {
//         "image": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle12jpg%2Fdba75ce6-097c-4dbf-91c2-968deb26e346?generation=1655205652085227&alt=media",
//         "styleID": "style12jpg",
//         "styleName": "Hotter"
//       },
//       "style1_1": {
//         "styleID": "style1_1",
//         "styleName": "Painting",
//         "image": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle1_1%2F99385fa4-ae83-4c72-a80c-76f7379dc975?generation=1655205668943120&alt=media"
//       },
//       "style8_noborder": {
//         "styleID": "style8_noborder",
//         "styleName": "Pencils",
//         "image": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Fstyles%2Fstyle8_noborder%2Fb9739b66-14d2-49bb-9424-36963dccf21e?generation=1655205686687500&alt=media"
//       },
//       "color": {
//         "value": "#ffffff"
//       }
//     },
//     "selected": "style12jpg",
//     "type": "selection",
//     "order": "1",
//     "checkbox": {
//       "text": "origcolors",
//       "value": true
//     }
//   },
//   "thumbnail": "https://storage.googleapis.com/download/storage/v1/b/artsifai-dev.appspot.com/o/adminFiles%2Finspirations%2Ffd5e49bc-5cee-467e-bea7-ecdd448ceabb_inspiration%2Fthumb_fd5e49bc-5cee-467e-bea7-ecdd448ceabb_inspiration.jpg?generation=1659114190358642&alt=media",
//   "texts": {
//     "order": 4,
//     "options": {
//       "title": {
//         "type": "short",
//         "text": "Title",
//         "maxLen": 0
//       },
//       "description": {
//         "type": "short",
//         "text": "I love dogs",
//         "maxLen": 30
//       },
//       "overlay": {
//         "maxLen": 50,
//         "text": "Change me soon",
//         "is_active": true,
//         "type": "long"
//       },
//       "fontfamily": {
//         "options": {
//           "SendFlowers": {
//             "text": "SendFlowers",
//             "value": "SendFlowers"
//           },
//           "Redressed": {
//             "text": "Redressed",
//             "value": "Redressed"
//           },
//           "fancy": {
//             "text": "Satisfy",
//             "value": "Satisfy"
//           },
//           "PermanentMarker": {
//             "text": "PermanentMarker",
//             "value": "PermanentMarker"
//           },
//           "standard": {
//             "text": "Arial",
//             "value": "arial"
//           },
//           "blaka": {
//             "value": "BlakaHollow",
//             "text": "BlakaHollow"
//           }
//         },
//         "selected": "standard",
//         "type": "dropdown"
//       }
//     },
//     "icon": "MdTextFields",
//     "font_type": "dafault",
//     "type": "texts"
//   },
//   "adjustments": {
//     "type": "ranges",
//     "order": "6",
//     "options": {
//       "opacity": {
//         "min": 0,
//         "max": 100,
//         "value": 100,
//         "step": 1
//       },
//       "grayscale": {
//         "value": 0,
//         "step": 0.1,
//         "min": 0,
//         "max": 100
//       },
//       "brightness": {
//         "step": 1,
//         "max": 200,
//         "min": 0,
//         "value": 100
//       },
//       "blur": {
//         "max": 10,
//         "min": 0,
//         "value": 0,
//         "step": 1
//       },
//       "invert": {
//         "step": 1,
//         "value": 0,
//         "max": 100,
//         "min": 0
//       },
//       "saturate": {
//         "min": 0,
//         "step": 1,
//         "value": 100,
//         "max": 200
//       },
//       "hueRotate": {
//         "max": 180,
//         "value": 1,
//         "step": 1,
//         "min": -180
//       },
//       "contrast": {
//         "step": 1,
//         "min": 0,
//         "max": 200,
//         "value": 100
//       },
//       "sepia": {
//         "value": 0,
//         "step": 1,
//         "min": 0,
//         "max": 100
//       }
//     },
//     "icon": "FaAdjust"
//   }
// }