import { ACTIONS_CART, ACTIONS_GDPR, CartStateType } from '../types'
import axios from '@functions/axios'
import { BACKEND_PATH } from '@constants/routes'
import store from '@redux/store'

export type GDPRType = {
    accepted: boolean | undefined
}

const initialState: GDPRType = { accepted:undefined }

export default function gdprReducer(
  state = initialState,
  action: any
) {
  switch (action.type) {
    case ACTIONS_GDPR.SET_ACCEPT:
      return {
        ...state,
        accept:true
      }
    case ACTIONS_GDPR.SET_DENY:
      return {
        ...state,
        accept:false
        
      }
    default:
      return state
  }
}

// Thunk function
export const setAcceptGDPR = async () => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_GDPR.SET_ACCEPT,
    })
}

export const setDenyGDPR = async () => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_GDPR.SET_DENY,
    })
}

