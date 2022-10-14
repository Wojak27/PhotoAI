import { CALL_TYPE_PROJECT_ADDED, CartStateType, DB_ProjectStateType, RESPONSE_TYPE_PROJECT_ADDED } from "@backend_types"
import { BACKEND_PATH } from "@constants/routes"
import { toaster } from "@functions/functions"
import { setRedux_CartState } from "@redux/reducers/cart.slice"
import { RootReducerType } from "@redux/reducers/RootReducer"
import store from "@redux/store"
import axios from "axios"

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
        toaster.error(`Error while removing item`);
    }
}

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

export const API_Cart_GetCartItems = async () => {
    // TODO: for the case if there is no cartID
    const cartID = (store.getState() as RootReducerType).cart.cartID;
    if (!cartID) {
        return
    }
    API_Cart_GetCartItemsFromID(cartID)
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
    const activeProjectID = rootState.editor.editorState.ACTIVE_EDITOR_STATE?.projectID;
    const cartID = rootState.cart.cartID
    const formData = new FormData()
    if (cartID) {
        formData.append("cartID", cartID)
    }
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