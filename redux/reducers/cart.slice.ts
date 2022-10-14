import { ACTIONS_CART } from '../actions'
import store from '@redux/store'
import {
  PriceType,
  CartStateType,
  CartItemsObjectType,
} from '@backend_types'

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
