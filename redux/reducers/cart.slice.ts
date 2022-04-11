import { ACTION_CART } from "../types";
import axios from "axios";
import { CookiesProvider } from "react-cookie";

const initialState: any = { count: 0, items: [] };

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
        count: action.payload.length,
      }
    default:
      return state;
  }
}

// Thunk function
export async function fetchCartItems(dispatch: any, getState: any) {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const response = await axios.get("/api/cartitems");
  dispatch({ type: ACTION_CART.LOAD_CART, payload: response.data.items });
}

export async function addItem(dispatch: any, getState: any, item: any) {
  // TODO: save the cart state in the cookie
  const response = await axios.post("/api/cartitems", item);
  dispatch({ type: ACTION_CART.ADD_ITEM, payload: response.data.item });
}

export async function removeItem(dispatch: any, getState: any, itemId: any) {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
  await axios.delete(`/api/cartitems/${itemId}`);
  dispatch({ type: ACTION_CART.REMOVE_ITEM, payload: itemId });
}

export async function clearCart(dispatch: any, getState: any) {
  // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
  // If the user confirms, clear the cart and cookie, send a DELETE request to the server for the entire cart
  await axios.delete("/api/cartitems", { data: { items: getState().cart } });
  dispatch({ type: ACTION_CART.CLEAR_CART });
}
