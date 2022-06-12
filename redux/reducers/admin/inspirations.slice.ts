import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import store from '@redux/store'
import axios from 'axios'
import { ACTIONS_INSPIRATIONS, InspirationsType } from '../../types'

const initialState: InspirationsType = {
  currentLandingColumn: 'firstCol',
  templateGallery: {},
  finalGallery: {},
}

export default function inspirationsReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTIONS_INSPIRATIONS.CHANGE_COL:
      return {
        ...state,
        currentLandingColumn: action.payload.currentLandingColumn,
      }
    case ACTIONS_INSPIRATIONS.ADD_SUB_GALLERY:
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
      console.log("CHANGE_SECTION_ORDER", action.payload.order, Object.keys(state.templateGallery).length)
      if (action.payload.order >= Object.keys(state.templateGallery).length) {
        console.log("Intex too large, return")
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
      console.log("tmp1", tmp1)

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
              (inspiration: any) => inspiration.id !== action.payload.inspirationId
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
  (currentColumn?: string) => async (dispatch: any, getState: any) => {
    dispatch({
      type: ACTIONS_INSPIRATIONS.CHANGE_COL,
      payload: { currentLandingColumn: currentColumn },
    })
  }



export const saveGalleryDraft =
  async () => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const state = store.getState()
      const headers = await getFirebaseToken()
      const formData = new FormData()
      formData.append('data', JSON.stringify(state.inspirations.templateGallery))
      await axios.post(ADMIN_BACKEND_PATH.SAVE_GALLERY_TEMPLATE, formData, headers)
      resolve()
    })
    return promise

  }

export const makeGalleryPublic =
  async () => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const dispatch = store.dispatch
      const getState = store.getState
      const state = store.getState()
      const headers = await getFirebaseToken()
      const formData = new FormData()
      formData.append('data', JSON.stringify(state.inspirations.templateGallery))
      await axios.post(ADMIN_BACKEND_PATH.MAKE_GALLERY_PUBLIC, formData, headers)
      dispatch({
        type: ACTIONS_INSPIRATIONS.SET_GALLERY,
        payload: { gallery: state.inspirations.templateGallery },
      })
      resolve()
    }
    )
    return promise
  }

export const deleteStyle = async (styleId: string) => {

  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.delete(ADMIN_BACKEND_PATH.DELETE_STYLE + '/' + styleId, headers).then(() => {
      resolve("Style deleted")
    })
      .catch((error) => {
        reject(error)
      })
  })
  return promise
}

export const saveStyleName = async (styleId: string, styleName: string) => {
  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.put(ADMIN_BACKEND_PATH.UPDATE_STYLE_NAME + '/' + styleId, { styleName }, headers).then(() => {
      resolve("Style name updated")
    })
      .catch((error) => {
        reject(error)
      })
  })
  return promise
}

export const deleteFinalInspiration = async (finalInspirationId: string) => {
  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.delete(ADMIN_BACKEND_PATH.DELETE_FINAL_INSPIRATION + '/' + finalInspirationId, headers).then(() => {
      resolve("Final inspiration deleted")
    })
      .catch((error) => {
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
