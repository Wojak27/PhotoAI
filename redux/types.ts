export const ACTION_CART = {
    ADD_ITEM: 'CART/ADD_ITEM',
    REMOVE_ITEM: 'CART/REMOVE_ITEM',
    CLEAR_CART: 'CART/CLEAR_CART',
    LOAD_CART: 'CART/LOAD_CART',
    CREATE_CART: 'CART/CREATE_CART',
};

export type Cart = {
    count: number;
    items: any[];
    cartID: string;
}