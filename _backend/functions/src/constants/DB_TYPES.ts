import { Timestamp } from 'firebase-admin/firestore';
import { BackgroundRemovalStyleType, CanvasSizeText, CanvasSizeType, CartProductType, CurrencyType, FulfillmentStatusType, KLARNA_ORDER_OBJECT_TYPE, DefaultLogEntry, PriceType, ProjectsFulfillmentStatusType, GELATO_ORDER_REQUEST_TYPE } from './types';

type FontSizesBigType = 8 | 9 | 10 | 11 | 12 | 13 | 14
type FontSizesSmallType = 4 | 5 | 6 | 7 | 8 | 9 | 10

export type DB_StorageRelationType_v1 = {
  [key: string]: number | "final"
}


export type DB_SIZE_MENU_TYPE = {
  type: 'dropdown'
  icon: 'MdPhotoSizeSelectLarge'
  required: true
  selected: CanvasSizeType
  order: 0
  options: {
    medium: {
      width: 50
      text: CanvasSizeText
      value: 0.71428571428
      height: 70
      price?: PriceType
    }
    small: {
      width: 30
      text: CanvasSizeText
      value: 0.75
      height: 40
      price?: PriceType
    }
    large: {
      height: 100
      text: CanvasSizeText
      value: 0.7
      width: 70
      price?: PriceType
    }
  }
}

export type DB_IMAGE_POSITION_TYPE = {
  options: {
    scale: {
      min: 0.1
      step: 0.1
      max: 3
      value: number
    }
    eraser: string
    position: {
      left: string
      top: string
    }
    rotate: boolean
  }
  type: 'position'
}

export type DB_FOREGROUND_COLOR_TYPE = {
  value: string
}

export type DB_FOREGROUND_TYPE = {
  icon: 'FaMagic'
  options: {
    [key: 'color' | 'none' | string]:
    | DB_StyleObjectType
    | DB_FOREGROUND_COLOR_TYPE
    | DB_StyleImageObjectType
  }
  selected: string
  type: 'selection'
  order: 1
  checkbox: {
    text: 'origcolors'
    value: boolean
  }
}

export type DB_POSITION_TYPE = {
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
      value: 4 | 5 | 7 | 9 | 0 | 12 | 10 | -1 | 13 | 14 | 15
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

export type DB_SVG_TYPE = {
  active: boolean
  value: string | null
}

export type DB_BACKGROUND_TYPE = {
  order: 3
  selected: string
  type: 'drop'
  checkbox?: {
    value: boolean
  }
  options: {
    color: {
      value: string
    }
    original: string
    none: string
    background1: {
      value: string
    }
    background2?: {
      value: string
    }
    midas_small: BackgroundRemovalStyleType
    svgurl: DB_SVG_TYPE
  }
  icon: 'BsBack'
}


export type DB_TEXT_TYPE = {
  order: 4
  options: {
    textSize: {
      value: number
    }
    textColor: "#000000"
    title: {
      type: 'short'
      text: string
      maxLen: 20
      required?: boolean
      color: string
      fontSize: FontSizesBigType
    }
    description: {
      type: 'short'
      text: string
      maxLen: 30
      required?: boolean
      color: string
      fontSize: FontSizesSmallType
    }
    overlay: {
      maxLen: 50
      text: string
      is_active: true
      type: 'long',
      color: string,
    }
    overlayText: {
      maxLen: 30
      text: string
      required?: boolean
      color: string
      justifyContent: "center" | "flex-start" | "flex-end"
      alignItems: "center" | "flex-start" | "flex-end"
      breakLine: "horizontal" | "vertical"
      fontSize: FontSizesBigType
    }
    overlayTextDescription: {
      maxLen: 30
      text: string
      required?: boolean
      color: string
      positionY: "top" | "bottom"
      positionX: "flex-start" | "flex-end" | "center"
      hasLines: boolean
      fontSize: FontSizesSmallType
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
    background: {
      color: string
    }
  }
  icon: 'MdTextFields'
  font_type: string
  type: 'texts'
}

export type DB_Discount = {
  code: string;
  text: string;
  type: "percent" | "currency";
  value: number;
  startDate: Date | Timestamp;
  endDate: Date | Timestamp;
  main?: boolean;
  maxUses: number;
  uses: number;
} & ({ "type": "percent" } | { "type": "currency", currency: string });


export type DB_ProjectStateType = {
  inspirationID: string | null
  projectID: string | null
  inspirationName: string
  inspirationThumbnail?: string
  dropdown: DB_SIZE_MENU_TYPE
  imagePos: DB_IMAGE_POSITION_TYPE
  background: DB_BACKGROUND_TYPE
  position: DB_POSITION_TYPE
  style: DB_FOREGROUND_TYPE
  texts: DB_TEXT_TYPE
  adjustments: DB_ADJUSTMENTS_TYPE
  last_modified: number
  inspirationHoverImage?: string
  isPurchased?: boolean
  params?: {
    shouldCompute?: boolean
  }
  origStorageID: string
  isFinal?: boolean
  thumbnail?: string
  price?: PriceType
  email?: string
}

export type DB_Background_Type = {
  filePath: string,
  fileLink: string,
  isPublic: boolean,
  fileName: string
}

export type DB_CartItemType = {
  product_id: string
  type: CartProductType
  amount: number
}

export type DB_CartState = {
  cartID: string
  items: DB_CartItemsObjectType
  last_modified: number
}

export type DB_CartItemsObjectType = {
  [key: string]: DB_CartItemType
}

export type DB_StyleObjectType = {
  styleID: string
  styleName: string
  styleImage?: string
  fb_id?: string
  value?: string
  active?: boolean
  currencies?: PriceType
  selectedCurrency?: CurrencyType
}
export interface DB_StyleImageObjectType extends DB_StyleObjectType {
  isFavorite: boolean
  imagePath?: string
}

export type DB_ImageType = {
  name: string
  imageSrc: string
  storagePath: string
}

export interface DB_StyleImageExamplesType {
  styleID: string
  processingImages: string[]
  exampleImages: {
    styleColor: {
      [key: string]: DB_ImageType // key is original style name with underscore _orig
    }
    origColor: {
      [key: string]: DB_ImageType // key is original style name with underscore _orig
    }
  }
  exampleImagesThumbnail: {
    styleColor: {
      [key: string]: DB_ImageType  // key is original style name with underscore _orig
    }
    origColor: {
      [key: string]: DB_ImageType  // key is original style name with underscore _orig
    }
  }
}

export type DB_BasePriceType = {
  [key in CurrencyType]: number
}

export type BasePriceObjectType = {
  [key: string]: DB_BasePriceType | number
}


export type DB_ADJUSTMENTS_TYPE = {
  type: 'ranges'
  order: '6'
  options: {
    [key: string]: any // To fix some issues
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

export type OrderStatusType = 'PENDING' | 'FULFILLED' | 'CANCELLED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'PARTIALLY_FULFILLED' | 'PARTIALLY_CANCELLED' | 'PARTIALLY_FAILED' | 'PARTIALLY_REFUNDED'


export type GelatoStatusType = 'created' | 'uploading' | 'passed' | 'failed' | 'canceled' | 'printed' | 'shipped'
// We keep the original order from 
export type DB_Order_Type = KLARNA_ORDER_OBJECT_TYPE & {
  gelattoOrderResponse: string | null,
  gelattoFullfillmentStatus?: GelatoStatusType
  timestamp: number,
}

export type DB_Gallery_Subsection = {
  id: string
  converImage: string | null
  hoverImage: string | null
  name: string
  nameID?: string // Identifier for translations
  order: number
  inspirations: string[]
}

export type DB_File_Type = {
  fileLink: string
  fileName: string
  filePath: string
  timestamp: number
}


export type DB_DefaultLogEntry = DefaultLogEntry & {
  timestamp: string | number,
}

export type DB_GelatoLogEntry = {
  order_id: string,
  status: GelatoStatusType,
  request_body: GELATO_ORDER_REQUEST_TYPE,
  error?: any,
  timestamp: string | number,
}

export type DB_OrderFulfillmentType = {
  orderID: string,
  fulfillmentStatus: FulfillmentStatusType,
  creationDate: number,
  fulfillmentDate?: number | null,
  projectIDs: ProjectsFulfillmentStatusType,
}

export type DB_StorageRelationType = {
  origProjectID: string,
  linkedProjectID: string,
  timestamp: number | "final",
}


export type DB_ReminderEmailType = {
  link: string,
  authorEmail: string,
  project_thumbnail: string,
}

export type DB_Language = {
  id: string;
  name: string;
};

export type DB_Translation = {
  id: string;
  objectID: string;
  date: Date | null;
  localityId: string;
  message: string;
};