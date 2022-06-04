import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import axios from 'axios'
import { ACTIONS_INSPIRATIONS, InspirationsType } from '../../types'

const initialState: InspirationsType = { currentLandingColumn: 'firstCol' }

export default function inspirationsReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTIONS_INSPIRATIONS.CHANGE_COL:
      return {
        ...state,
        currentLandingColumn: action.payload.currentLandingColumn,
      }
    default:
      return state
  }
}

// Thunk function
export const updateCurrentCol =
  (currentColumn?: string) => async (dispatch: any, getState: any) => {
    console.log('New column: ', currentColumn)
    dispatch({
      type: ACTIONS_INSPIRATIONS.CHANGE_COL,
      payload: { currentLandingColumn: currentColumn },
    })
  }

export const deleteStyle = async (styleId: string) => {

  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.delete(ADMIN_BACKEND_PATH.DELETE_STYLE + '/' + styleId, headers).then(() => {
      console.log('Style deleted')
      resolve("Style deleted")
    })
      .catch((error) => {
        console.log('Error deleting style: ', error)
        reject(error)
      })
  })
  return promise
}

export const saveStyleName = async (styleId: string, styleName: string) => {
  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.put(ADMIN_BACKEND_PATH.UPDATE_STYLE_NAME + '/' + styleId, { styleName }, headers).then(() => {
      console.log('Style name updated')
      resolve("Style name updated")
    })
      .catch((error) => {
        console.log('Error updating style name: ', error)
        reject(error)
      })
  })
  return promise
}

export const deleteFinalInspiration = async (finalInspirationId: string) => {
  const promise = new Promise(async (resolve, reject) => {
    const headers = await getFirebaseToken()
    await axios.delete(ADMIN_BACKEND_PATH.DELETE_FINAL_INSPIRATION + '/' + finalInspirationId, headers).then(() => {
      console.log('Final inspiration deleted')
      resolve("Final inspiration deleted")
    })
      .catch((error) => {
        console.log('Error deleting final inspiration: ', error)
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
