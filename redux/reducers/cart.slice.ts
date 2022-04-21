import { ACTION_CART, Cart } from "../types";
import axios from "axios";
import { CookiesProvider } from "react-cookie";

const initialState: Cart = { count: 0, items: [], cartID: "" };

export default function cartReducer(state = initialState, action: any) {
  switch (action.type) {
    case ACTION_CART.ADD_ITEM:
      return {
        ...state,
        items: [...state.items, action.payload],
      }
    case ACTION_CART.REMOVE_ITEM:
      state.items.filter((item: any) => item.id !== action.payload);
      if(state.items.length<state.count) {
        state.count --;
      }
      return state;
    case ACTION_CART.CLEAR_CART:
      return {
        ...state,
        items: [],
        count: 0,
      };
    case ACTION_CART.LOAD_CART:
      return {
        ...state,
        items: action.payload,
        count: Object.keys(action.payload.items).length,
        cartID: action.payload.cartID,
      }
    case ACTION_CART.CREATE_CART:
      return {
        ...state,
        cartID: action.payload,
      }
    default:
      return state;
  }
}

// Thunk function
export const fetchCartItems = () => async (dispatch: any, getState: any) => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const response = await axios.get("/api/get_cart_items/"+getState().cart.cartID);
  if (response.data === false ) {
    response.data = {
      items: {},
    }
  }
  dispatch({ type: ACTION_CART.LOAD_CART, payload: {items: response.data.items, cartID: getState().cart.cartID} });
}

export const addItem = (item:any) => async (dispatch: any, getState: any) => {
  // TODO: save the cart state in the cookie
  const response = await axios.post("/api/cartitems", item);
  dispatch({ type: ACTION_CART.ADD_ITEM, payload: response.data.item });
}

export const removeItem = (itemId:any) => async(dispatch: any, getState: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
  await axios.delete(`/api/cartitems/${itemId}`);
  dispatch({ type: ACTION_CART.REMOVE_ITEM, payload: itemId });
}

export const clearCart = () => async(dispatch: any, getState: any) => {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  await axios.delete("/api/cartitems", { data: { items: getState().cart } });
  dispatch({ type: ACTION_CART.CLEAR_CART });
}

export const createCart = () => async(dispatch: any, getState: any) => {
  // TODO: create a cart if one does not exist
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  const response = await axios.post("/api/create_cart", { data: { items: getState().cart } });
  const cartID = response.data.id;
  dispatch({ type: ACTION_CART.CREATE_CART, payload: cartID });
}
