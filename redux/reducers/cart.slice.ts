import { ACTIONS_CART } from '../actions'
import store from '@redux/store'
import {
  PriceType,
  CartReduxStateType,
  CartItemsObjectType,
} from '@backend_types'
import { AnyAction } from '@reduxjs/toolkit'

export const initialCartState: CartReduxStateType = { count: 0, items: {}, cartID: '', totPrice: {}, isCartDrawerOpen: false, last_modified: 0 }

export default function cartReducer(
  state: CartReduxStateType = initialCartState,
  action: AnyAction
) {
  switch (action.type) {
    case ACTIONS_CART.REMOVE_ITEM:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload).length,
        // KlarnaOrderID: null
      }
    case ACTIONS_CART.SET_CART_DRAWER_OPEN:
      return {
        ...state,
        isCartDrawerOpen: action.payload
      }
    case ACTIONS_CART.LOAD_CART:
      return {
        ...state,
        items: action.payload.items,
        count: action.payload.count,
        cartID: action.payload.cartID,
        totPrice: action.payload.totalPrice,
      }
    // case ACTIONS_CART.ADD_ORDER_ID:
    //   return {
    //     ...state,
    //     KlarnaOrderID: action.payload.order_id
    //   }
    default:
      return state
  }
}

export const setRedux_CartState = (newCartState: CartReduxStateType) => {
  const dispatch = store.dispatch

  const cartID: string | undefined = newCartState.cartID
  const cartItems: CartItemsObjectType | undefined = newCartState.items
  const totalItems: number | null = newCartState.count
  const totalPrice: PriceType | null = newCartState.totPrice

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
      KlarnaOrderID: null
    },
  })
}


export function onSetCartDrawerState(state: boolean) {
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_CART.SET_CART_DRAWER_OPEN,
    payload: state,
  })
}