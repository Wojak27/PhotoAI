import { ACTIONS_CART, CartStateType } from '../types'
import axios_retry, { axios } from '@functions/axios'
import { BACKEND_PATH } from '@constants/routes'
import store from '@redux/store'
import {
  CartItemContainerType,
  CurrenciesType,
  DB_CartItemType,
  DB_CartObjectType,
} from '@backend_types'
import { toast } from 'react-toastify'
import { useSelector } from 'react-redux'
import { RootReducerType } from './RootReducer'

export default function cartReducer(
  state: CartStateType = { count: 0, items: [], cartID: '', totPrice: 0 },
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
        count: action.payload.items ? Object.keys(action.payload.items).length : 0,
        cartID: action.payload.cartID,
        totPrice: action.payload.totalPrice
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

export const API_Cart_GetCartItems = async () => {
  // TODO: for the case if there is no cartID
  const cartID = store.getState().cart.cartID;
  if (!cartID) return;
  API_Cart_GetCartItemsFromID(cartID)
}

// Thunk function
export const API_Cart_GetCartItemsFromID = async (cartID: string) => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server clear redux state

  const dispatch = store.dispatch
  const response = await axios.get(BACKEND_PATH.GET_CART_ITEMS + '/' + cartID)
  if (response.data === false) {
    dispatch({
      type: ACTIONS_CART.LOAD_CART,
      payload: {
        items: null,
        cartID: cartID,
      },
    })
    return
  }

  const cartItems: CartItemContainerType[] = response.data.items
  const totalItems: string = response.data.totalItems
  const totalPrice = response.data.totalPrice

  dispatch({
    type: ACTIONS_CART.LOAD_CART,
    payload: {
      items: cartItems,
      cartID: cartID,
      count: totalItems,
      totalPrice: totalPrice,
    },
  })
}

export const API_Cart_AddItemToCart = async (cartID: string, item: any) => {
  const dispatch = store.dispatch
  const formData = new FormData()
  formData.append('item', item)
  const response = await axios_retry.post(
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

export const API_Cart_RemoveItemFromCart = async (itemId: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
  const dispatch = store.dispatch
  const formData = new FormData()
  formData.append('itemId', itemId)
  try {
    await axios.delete(`${BACKEND_PATH.DELETE_CART_ITEM}/${store.getState().cart.cartID}`, { data: formData });
    API_Cart_GetCartItems()
  } catch (e: any) {
    toast.error(`Error while removing item`, {
      position: "top-center",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    });
  }
}

export const API_Cart_GetCartItemPropsFromID = (
  projectID: string
): Promise<CartItemContainerType> => {
  const promise = new Promise<CartItemContainerType>(
    async (resolve: any, reject: any) => {
      try {
        const itemProps: DB_CartItemType = await axios_retry.get(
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

export const API_Cart_CreateCart = async (items: any): Promise<string> => {
  const promise = new Promise<string>(async (resolve: any, reject: any) => {
    // TODO: create a cart if one does not exist
    // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
    console.log('create cart')
    const dispatch = store.dispatch
    const formData = new FormData()
    formData.append('items', JSON.stringify(items))
    try {
      const response = await axios_retry.post(BACKEND_PATH.CREATE_CART, formData)
      console.log('response', response)
      const cartID: string = response.data.id
      const resItems = response.data.items
      const email = response.data.email ? response.data.email : ''
      dispatch({
        type: ACTIONS_CART.CREATE_CART,
        payload: { cartID: cartID, items: resItems, email: email },
      })
      resolve(cartID)
    } catch (e: any) {
      reject({ error: "Error while creating the cart" + e })
    }
  })
  return promise
}