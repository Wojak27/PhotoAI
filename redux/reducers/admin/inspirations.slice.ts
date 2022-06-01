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

export const computeStyleThumbnail =
  async (image: File) => {
    const formData = new FormData()
    formData.append('image', image)
    const response = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/compute/predict`,
      {
        method: 'POST',
        body: formData,
      }
    )
    const data = await response.json()
    return data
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
