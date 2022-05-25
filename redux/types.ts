export const ACTIONS_CART = {
  ADD_ITEM: 'CART/ADD_ITEM',
  REMOVE_ITEM: 'CART/REMOVE_ITEM',
  CLEAR_CART: 'CART/CLEAR_CART',
  LOAD_CART: 'CART/LOAD_CART',
  CREATE_CART: 'CART/CREATE_CART',
}

export const ACTIONS_INSPIRATIONS = {
  CHANGE_COL: 'INSPIRATIONS/CHANGE_COL',
}


export const ACTIONS_EDITOR = {
  CHANGE_COL: 'INSPIRATIONS/CHANGE_COL',
}


export type CartType = {
  count: number
  items: any
  cartID: string
}

export type InspirationsType = {
  currentLandingColumn: 'firstCol'
}

export type EditorStateType = {
}
