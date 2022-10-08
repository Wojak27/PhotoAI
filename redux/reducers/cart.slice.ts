import { ACTIONS_CART, CartStateType } from '../types'
import axios from '@functions/axios'
import { BACKEND_PATH } from '@constants/routes'
import store from '@redux/store'
import {
  CartItemContainerType,
  CartItemType,
  CartObjectType,
} from '@backend_types'

export default function cartReducer(
  state: CartStateType = { count: 0, items: [], cartID: '' },
  action: any
) {
  switch (action.type) {
    case ACTIONS_CART.ADD_ITEM:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload).length,
      }
    case ACTIONS_CART.SET_CART_ITEM_THUMBNAIL:
      return {
        ...state,
        items: {
          ...state.items,
          [action.payload.itemID]: {
            ...state.items[action.payload.itemID],
            image: action.payload.image,
          },
        },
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
        items: {},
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
export const fetchCartItems = async (cartID?: string) => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const dispatch = store.dispatch
  const response = await axios.get(BACKEND_PATH.GET_CART_ITEMS + '/' + cartID)
  if (response.data === false) {
    return
  }

  let cartItems: CartObjectType = {}
  for (const key in response.data.items) {
    try {
      const response = await axios.get(
        BACKEND_PATH.GET_CART_ITEM_PROPS + '/' + key
      )
      const itemProps: CartItemContainerType = response.data
      const newCartItem: CartItemType = {
        projectID: key,
        title: 'Your art',
        thumbnailURL: itemProps.thumbnailURL,
        amount: 1,
      }
      cartItems = { ...cartItems, [key]: newCartItem }
    } catch (e) {
      console.log(e)
    }
  }

  dispatch({
    type: ACTIONS_CART.LOAD_CART,
    payload: {
      items: Object.values(cartItems),
      cartID: cartID,
      count: cartItems.length,
    },
  })
}

export const addItemToCart = async (cartID: string, item: any) => {
  // TODO: save the cart state in the cookie
  const dispatch = store.dispatch
  const formData = new FormData()
  formData.append('item', item)
  const response = await axios.post(
    BACKEND_PATH.ADD_TO_CART + '/' + cartID,
    formData
  )
  if (response.data?.exists) {
    dispatch({ type: '' })
  } else {
    const resItems = response.data.items
    dispatch({
      type: ACTIONS_CART.ADD_ITEM,
      payload: { ...resItems },
    })
  }
}

export const removeItemFromCart = async (itemId: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const formData = new FormData()
  formData.append('itemId', itemId)
  dispatch({ type: ACTIONS_CART.CLEAR_CART })
}

export const clearCart = async () => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  const getState: Function = store.getState
  const dispatch = store.dispatch
  dispatch({ type: ACTIONS_CART.CLEAR_CART })
}

export const placeOrder = async () => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  const getState: Function = store.getState
  await axios.post(`/backend/checkout/${getState().cart.cartID}`, {
    data: { items: getState().cart },
  })
  // dispatch({ type: ACTION_CART.CLEAR_CART });
}

export const getCartItemPropsFromID = (
  projectID: string
): Promise<CartItemContainerType> => {
  const promise = new Promise<CartItemContainerType>(
    async (resolve: any, reject: any) => {
      try {
        const itemProps: CartItemContainerType = await axios.get(
          BACKEND_PATH.GET_CART_ITEM_PROPS + `/${projectID}`
        )
        resolve(itemProps)
      } catch (e: any) {
        reject('Error occured while getting cart item props')
      }
    }
  )
  return promise
}

export const createCart = async (items: any): Promise<string> => {
  const promise = new Promise<string>(async (resolve: any, reject: any) => {
    // TODO: create a cart if one does not exist
    // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
    console.log('create cart')
    const dispatch = store.dispatch
    const formData = new FormData()
    formData.append('items', JSON.stringify(items))
    const response = await axios.post(BACKEND_PATH.CREATE_CART, formData)
    console.log('response', response)
    const cartID: string = response.data.id
    const resItems = response.data.items
    const email = response.data.email ? response.data.email : ''
    dispatch({
      type: ACTIONS_CART.CREATE_CART,
      payload: { cartID: cartID, items: resItems, email: email },
    })
    resolve(cartID)
  })
  return promise
}