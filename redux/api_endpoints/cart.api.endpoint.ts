import { CartReduxStateType } from "@backend_types"
import { BACKEND_PATH } from "@constants/routes"
import { toaster } from "@functions/functions"
import { ACTIONS_CART } from "@redux/actions"
import { setRedux_CartState } from "@redux/reducers/cart.slice"
import { RootReducerType } from "@redux/reducers/RootReducer"
import store from "@redux/store"
import axios, { AxiosResponse } from "axios"
import { DB_ProjectStateType } from "_backend/functions/src/constants/DB_TYPES"

/**
 * Frontend connector for API_Cart_RemoveItemFromCart
 * @Implemented
 * @param itemId 
 */

export const API_Cart_RemoveItemFromCart = async (itemId: any): Promise<boolean> => {
    // TODO: warn the user about that the changes won't be saved and ask if he wants to continue
    // If the user confirms, remove the item from the cart and cookie, send a DELETE request to the server
    const rootState = store.getState() as RootReducerType
    const cartID = rootState.cart.cartID
    const formData = new FormData()
    formData.append('itemId', itemId)
    const localization = rootState.localization
    try {
        const response = await axios.delete(`${BACKEND_PATH.DELETE_CART_ITEM}/${cartID}` + "?loc=" + localization.localization + "&curr=" + localization.currency, { data: formData });
        const cartState = response.data
        setRedux_CartState(cartState)
        return true
    } catch (e: any) {
        toaster.error(`Error while removing item`);
        throw Error("Could not delete item")
    }
}

export const API_Cart_GetCartItemsFromID = async (cartID: string) => {
    // TODO: fetch cart items from server given items in the cookie.
    // If some items don't exist in the server clear redux state
    const localization = (store.getState() as RootReducerType).localization
    try {
        const response = await axios.get<CartReduxStateType>(BACKEND_PATH.GET_CART_ITEMS + '/' + cartID + "?loc=" + localization.localization + "&curr=" + localization.currency)
        const newCartState: CartReduxStateType = response.data
        setRedux_CartState(newCartState)
    } catch (e: any) {
        toaster.error("Couldn't get cart")
    }
}
/**
 * Gets the cart items and saves them in the redux storage
 * @Implemented
 * 
 * @returns void
 */
export const API_Cart_GetCartItems = async () => {
    const cartID = (store.getState() as RootReducerType).cart.cartID;
    if (cartID) {
        return await API_Cart_GetCartItemsFromID(cartID)
    }
}

export const API_Cart_AddCurrentProjectToCart = async (
    { currentProjectID, currentProjectObject, duplicate }:
        { currentProjectID: string | null, currentProjectObject: DB_ProjectStateType, duplicate?: boolean }):
    Promise<CartReduxStateType | undefined> => {

    const rootState: RootReducerType = store.getState()
    let cartID: string = rootState.cart.cartID || ""
    /**
     * currentProjectID: currentProjectID,
     * cartID: cartID === "" ? undefined : cartID,
     * currentProjectObject: JSON.stringify(currentProjectObject)
     */
    const formData = new FormData()
    if (cartID) {
        formData.append("cartID", cartID)
    }
    if (currentProjectID) {
        formData.append("currentProjectID", currentProjectID)
    }
    if (duplicate) {
        formData.append("duplicate", "true")
    }
    formData.append("currentProjectObject", JSON.stringify(currentProjectObject))
    let requestData: CartReduxStateType;
    const localization = (store.getState() as RootReducerType).localization
    try {
        const response = await axios.post<CartReduxStateType>(BACKEND_PATH.ADD_TO_CART_PROJECT + "?loc=" + localization.localization + "&curr=" + localization.currency, formData, { timeout: 0 })
        requestData = response.data as CartReduxStateType
    } catch (error: any) {
        toaster.error("Could not add project to cart")
        return
    }
    return requestData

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
    const localization = (store.getState() as RootReducerType).localization
    try {
        const response = await axios.post(BACKEND_PATH.ADD_TO_CART_PRODUCT + "?loc=" + localization.localization + "&curr=" + localization.currency, formData)
        const newCartState = response.data as CartReduxStateType
        if (!newCartState) {
            toaster.error("Couldn't add item")
        }
        setRedux_CartState(newCartState)

    } catch (e: any) {
        toaster.error("Couldn't add item")
    }
}