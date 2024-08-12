import { ADMIN_BACKEND_PATHS } from '@constants/routes'
import store from '@redux/store'
import axios_ from '@functions/axios'
import { ACTIONS_INSPIRATIONS, InspirationsType } from '../../actions'
import { AnyAction } from '@reduxjs/toolkit'
import { toaster } from '@functions/functions'
import axios from 'axios'

export const initialTemplateState: InspirationsType = {
  currentLandingColumn: 'firstCol',
  templateGallery: {},
  finalGallery: {},
}

export default function inspirationsReducer(state = initialTemplateState, action: AnyAction): InspirationsType {
  switch (action.type) {
    case ACTIONS_INSPIRATIONS.CHANGE_COL:
      return {
        ...state,
        currentLandingColumn: action.payload.currentLandingColumn,
      }
    case ACTIONS_INSPIRATIONS.CREATE_SUB_GALLERY:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionName]: {
            id: action.payload.id,
            name: action.payload.name,
            order: action.payload.order,
            inspirations: [],
          }
        }
      }
    case ACTIONS_INSPIRATIONS.REMOVE_SUB_GALLERY:
      let tmp = { ...state.templateGallery }
      delete tmp[action.payload.sectionId]
      tmp = Object.entries(tmp).map(([key, value]: any) => {
        if (value.order > state.templateGallery[action.payload.sectionId].order) {
          value.order--
        }
        return [key, value]
      })
      tmp = Object.fromEntries(tmp)
      return {
        ...state,
        templateGallery: {
          ...tmp
        }
      }
    case ACTIONS_INSPIRATIONS.ADD_INSPIRATION_TO_GALLERY:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionName]: {
            ...state.templateGallery[action.payload.sectionName],
            inspirations: [
              ...state.templateGallery[action.payload.sectionName]?.inspirations,
              action.payload.inspiration,
            ],
          },
        },
      }
    case ACTIONS_INSPIRATIONS.REORDER_GALLERY_SECTION:
      console.log(action.payload)
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionID]: {
            ...state.templateGallery[action.payload.sectionID],
            inspirations: [
              ...action.payload.inspirations
            ],
          },
        },
      }
    case ACTIONS_INSPIRATIONS.SET_GALLERY_HOVER_IMAGE_1:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionName]: {
            ...state.templateGallery[action.payload.sectionName],
            hoverImages: {
              ...state.templateGallery[action.payload.sectionName].hoverImages,
              src: action.payload.imageName

            }
          },
        },
      }
    case ACTIONS_INSPIRATIONS.SET_GALLERY_HOVER_IMAGE_2:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionName]: {
            ...state.templateGallery[action.payload.sectionName],
            hoverImages: {
              ...state.templateGallery[action.payload.sectionName].hoverImages,
              hoverSrc: action.payload.imageName

            }
          },
        },
      }
    case ACTIONS_INSPIRATIONS.CHANGE_SECTION_NAME:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionId]: {
            ...state.templateGallery[action.payload.sectionId],
            name: action.payload.name,
          },
        },
      }
    case ACTIONS_INSPIRATIONS.CHANGE_SECTION_ORDER:
      if (action.payload.order >= Object.keys(state.templateGallery).length) {
        return state
      }
      let tmp1 = Object.entries(state.templateGallery).map(([key, value]: any) => {
        if (value.order >= action.payload.order && value.order < state.templateGallery[action.payload.sectionId].order) {
          value.order++
        }
        return [key, value]
      }
      )
      tmp1 = Object.fromEntries(tmp1)

      return {
        ...state,
        templateGallery: {
          ...tmp1,
          [action.payload.sectionId]: {
            ...state.templateGallery[action.payload.sectionId],
            order: action.payload.order,
          },
        },
      }
    case ACTIONS_INSPIRATIONS.REMOVE_INSPIRATION_FROM_GALLERY:
      return {
        ...state,
        templateGallery: {
          ...state.templateGallery,
          [action.payload.sectionId]: {
            ...state.templateGallery[action.payload.sectionId],
            inspirations: state.templateGallery[action.payload.sectionId]?.inspirations.filter(
              (inspiration: any) => inspiration.data.id !== action.payload.inspirationId && inspiration.data.inspirationID !== action.payload.inspirationId
            ),
          },
        },
      }
    case ACTIONS_INSPIRATIONS.SET_DRAFT_GALLERY:
      return {
        ...state,
        templateGallery: action.payload.gallery,
      }
    case ACTIONS_INSPIRATIONS.SET_GALLERY:
      return {
        ...state,
        finalGallery: action.payload.gallery,
      }
    default:
      return state
  }
}

// Thunk function
export const updateCurrentCol =
  async (currentColumn?: string) => {
    const dispatch = store.dispatch
    dispatch({
      type: ACTIONS_INSPIRATIONS.CHANGE_COL,
      payload: { currentLandingColumn: currentColumn },
    })
  }



export const saveGalleryDraft =
  async () => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const state = store.getState()
      const formData = new FormData()

      formData.append('data', JSON.stringify(state.inspirations.templateGallery))
      try {
        await axios_.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_TEMPLATE, formData)
        toaster.success("Updated gallery draft")
      } catch (e) {
        toaster.error("Could not update gallery draft")
      }
      resolve()
    })
    return promise

  }

export const makeGalleryPublic =
  async () => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const dispatch = store.dispatch
      const state = store.getState()
      const formData = new FormData()
      formData.append('data', JSON.stringify(state.inspirations.templateGallery))
      try {
        await axios_.post(ADMIN_BACKEND_PATHS.MAKE_GALLERY_PUBLIC, formData)
        toaster.success("Updated public gallery")
        dispatch({
          type: ACTIONS_INSPIRATIONS.SET_GALLERY,
          payload: { gallery: state.inspirations.templateGallery },
        })
      } catch (e) {
        toaster.error("Could not update public gallery")
      }
      resolve()
    }
    )
    return promise
  }

export const deleteStyle = async (styleId: string) => {

  const promise = new Promise(async (resolve, reject) => {
    await axios_.delete(ADMIN_BACKEND_PATHS.DELETE_STYLE + '/' + styleId).then(() => {
      resolve("Style deleted")
    })
      .catch((error: any) => {
        reject(error)
      })
  })
  return promise
}

export const saveStyleName = async (styleId: string, styleName: string) => {
  const promise = new Promise(async (resolve, reject) => {
    await axios_.post(ADMIN_BACKEND_PATHS.UPDATE_STYLE_NAME + '/' + styleId, { styleName }).then(() => {
      resolve("Style name updated")
    })
      .catch((error: any) => {
        reject(error)
      })
  })
  return promise
}

export const API_DeleteFinalInspiration_FromID = async (finalInspirationId: string) => {
  const promise = new Promise(async (resolve, reject) => {
    return axios_.delete(ADMIN_BACKEND_PATHS.DELETE_FINAL_INSPIRATION + '/' + finalInspirationId).then(() => {
      resolve("Final inspiration deleted")
    })
      .catch((error: any) => {
        reject(error)
      })
  })
  return promise
}



// Thunk function
// export const fetchCartItems =
//   (cartID?: string) => async (dispatch: any, getState: any) => {
//     // TODO: fetch cart items from server given items in the cookie.
//     // If some items don't exist in the server, delete them from the cookie
//     const response = await axios.get(BACKEND_PATH.GET_CART_ITEMS + cartID)
//     if (response.data === false) {
//       response.data = {
//         items: {},
//       }
//     }
//     dispatch({
//       type: ACTION_CART.LOAD_CART,
//       payload: { items: response.data.items, cartID: cartID },
//     })
//   }
