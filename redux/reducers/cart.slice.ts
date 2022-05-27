import { ACTIONS_CART, CartStateType } from '../types'
import axios from 'axios'
import { BACKEND_PATH } from '@constants/routes'

const initialState: CartStateType = { count: 0, items: {}, cartID: '' }

export default function cartReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTIONS_CART.ADD_ITEM:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload).length,
        thumbnailURL: action.thumbnailURL,
      }
    case ACTIONS_CART.REMOVE_ITEM:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload).length,
      }
    case ACTIONS_CART.CLEAR_CART:
      return {
        ...state,
        items: [],
        count: 0,
      }
    case ACTIONS_CART.LOAD_CART:
      return {
        ...state,
        items: action.payload.items,
        count: Object.keys(action.payload.items).length,
        cartID: action.payload.cartID,
      }
    case ACTIONS_CART.CREATE_CART:
      return {
        ...state,
        items: action.payload.items,
        count: Object.keys(action.payload.items).length,
        cartID: action.payload.cartID,
        email: action.payload.email,
      }
    default:
      return state
  }
}

// Thunk function
export const fetchCartItems =
  (cartID?: string) => async (dispatch: any, getState: any) => {
    // TODO: fetch cart items from server given items in the cookie.
    // If some items don't exist in the server, delete them from the cookie
    const response = await axios.get(BACKEND_PATH.GET_CART_ITEMS + cartID)
    if (response.data === false) {
      response.data = {
        items: {},
      }
    }
    dispatch({
      type: ACTIONS_CART.LOAD_CART,
      payload: { items: response.data.items, cartID: cartID },
    })
  }

export const addItemToCart =
  (cartID: string, item: any, thumbnailURL: any) =>
  async (dispatch: any, getState: any) => {
    // TODO: save the cart state in the cookie
    const formData = new FormData()
    formData.append('item', item)
    const response = await axios.post(
      BACKEND_PATH.ADD_TO_CART + cartID,
      formData
    )
    if (response.data?.exists) {
      dispatch({ type: '' })
    } else {
      const resItems = response.data.items
      dispatch({
        type: ACTIONS_CART.ADD_ITEM,
        payload: { ...resItems, thumbnailURL },
      })
    }
  }

export const removeItem =
  (itemId: any) => async (dispatch: any, getState: any) => {
    // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
    // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
    const formData = new FormData()
    formData.append('itemId', itemId)
    const response = await axios.delete(
      `/backend/delete_cart_item/${getState().cart.cartID}`,
      { data: formData }
    )
    dispatch({ type: ACTIONS_CART.REMOVE_ITEM, payload: response.data.items })
  }

export const clearCart = () => async (dispatch: any, getState: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  await axios.delete('/backend/delete_cart', {
    data: { items: getState().cart },
  })
  dispatch({ type: ACTIONS_CART.CLEAR_CART })
}

export const placeOrder = () => async (dispatch: any, getState: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  await axios.post(`/backend/checkout/${getState().cart.cartID}`, {
    data: { items: getState().cart },
  })
  // dispatch({ type: ACTION_CART.CLEAR_CART });
}

export const createCart =
  (items: any) => async (dispatch: any, getState: any) => {
    // TODO: create a cart if one does not exist
    // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
    const formData = new FormData()
    formData.append('items', JSON.stringify(items))
    const response = await axios.post(BACKEND_PATH.CREATE_CART, formData)
    const cartID = response.data.id
    const resItems = response.data.items
    const email = response.data.email ? response.data.email : ''
    dispatch({
      type: ACTIONS_CART.CREATE_CART,
      payload: { cartID: cartID, items: resItems, email: email },
    })
  }
