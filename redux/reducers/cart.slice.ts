import { ACTIONS_CART } from '../types'
import axios_retry, { axios, AxiosType } from '@functions/axios'
import { BACKEND_PATH } from '@constants/routes'
import store from '@redux/store'
import {
  CartItemContainerType,
  PriceType,
  DB_CartItemType,
  DB_CartObjectType,
  DB_ProjectStateType,
  CartStateType,
  CartItemsObjectType,
  RESPONSE_TYPE_PROJECT_ADDED,
  CALL_TYPE_PROJECT_ADDED,
} from '@backend_types'
import { toast } from 'react-toastify'
import { useSelector } from 'react-redux'
import { RootReducerType } from './RootReducer'
import { Axios, AxiosError } from 'axios'
import { toaster } from '@functions/functions'

export default function cartReducer(
  state: CartStateType = { count: 0, items: {}, cartID: '', totPrice: {} },
  action: any
) {
  switch (action.type) {
    case ACTIONS_CART.REMOVE_ITEM:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload).length,
      }
    case ACTIONS_CART.LOAD_CART:
      return {
        ...state,
        items: action.payload.items,
        count: action.payload.count,
        cartID: action.payload.cartID,
        totPrice: action.payload.totalPrice
      }
    default:
      return state
  }
}

export const API_Cart_GetCartItems = async () => {
  // TODO: for the case if there is no cartID
  const cartID = (store.getState() as RootReducerType).cart.cartID;
  if (!cartID) {
    return
  }
  API_Cart_GetCartItemsFromID(cartID)
}
// Thunk function
export const API_Cart_GetCartItemsFromID = async (cartID: string) => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server clear redux state
  try {
    const response = await axios.get(BACKEND_PATH.GET_CART_ITEMS + '/' + cartID)
    const newCartState: CartStateType = response.data
    setRedux_CartState(newCartState)
  } catch (e: any) {
    toaster.error("Couldn get cart")
  }
}

export const setRedux_CartState = (newCartState: CartStateType) => {
  const dispatch = store.dispatch

  const cartID: string | undefined = newCartState.cartID
  const cartItems: CartItemsObjectType | undefined = newCartState.items
  const totalItems: number | undefined = newCartState.count
  const totalPrice: PriceType | undefined = newCartState.totPrice

  // This will return null for all items if the cart has been deleted from the database
  // This is okay because we create a fresh cart when a user inserts an item
  // It's also important to replace the cartID when a new object has been loaded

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

export const API_Cart_RemoveItemFromCart = async (itemId: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
  const rootState = store.getState() as RootReducerType
  const cartID = rootState.cart.cartID
  const formData = new FormData()
  formData.append('itemId', itemId)
  try {
    await axios.delete(`${BACKEND_PATH.DELETE_CART_ITEM}/${cartID}`, { data: formData });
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

export const API_Cart_AddCurrentProjectToCart = async (
  { currentProjectID, currentProjectObject }:
    { currentProjectID: string, currentProjectObject: DB_ProjectStateType }):
  Promise<RESPONSE_TYPE_PROJECT_ADDED | undefined> => {

  const rootState: RootReducerType = store.getState()
  let cartID: string | undefined = rootState.cart.cartID
  const callObject: CALL_TYPE_PROJECT_ADDED = {
    currentProjectID: currentProjectID,
    cartID: cartID === "" ? undefined : cartID,
    currentProjectObject: JSON.stringify(currentProjectObject)
  }
  const formData = new FormData()
  if (cartID) {
    formData.append("cartID", cartID)
  }
  formData.append("currentProjectID", currentProjectID)
  formData.append("currentProjectObject", JSON.stringify(currentProjectObject))
  let newCartState: RESPONSE_TYPE_PROJECT_ADDED;
  try {
    const response = await axios.post(BACKEND_PATH.ADD_TO_CART_PROJECT, formData)
    newCartState = response.data as RESPONSE_TYPE_PROJECT_ADDED
  } catch (error: any) {
    console.log("Error:", error)
    toaster.error("Could not add project to cart")
    return
  }
  return newCartState

}

export const API_Cart_AddItemToCart = async ({ product_id }: { product_id: string }) => {

  const rootState: RootReducerType = store.getState() as RootReducerType
  const cartID = rootState.cart.cartID
  const formData = new FormData()
  formData.append("cartID", cartID)
  formData.append("product_id", product_id)
  try {
    const response = await axios.post(BACKEND_PATH.ADD_TO_CART_PRODUCT, formData)
    const newCartState = response.data as CartStateType
    if (!newCartState) {
      toaster.error("Couldn't add item")
    }
    setRedux_CartState(newCartState)

  } catch (e: any) {
    console.log("Error", e)
    toaster.error("Couldn't add item")
  }
}