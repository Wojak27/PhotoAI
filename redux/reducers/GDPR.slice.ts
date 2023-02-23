import { ACTIONS_CART, ACTIONS_GDPR } from '../actions'
import store from '@redux/store'
import { AnyAction } from '@reduxjs/toolkit'

export type GDPRQuestionsObject = {
  [key: number]: GDPRQuestion
}

export type GDPRQuestion = { id: number, checked: boolean, text: string }


export type GDPRType = {
  accepted: boolean | null
  acceptedNeccessary: boolean
  questions: GDPRQuestionsObject
}

export const initialGDPRState: GDPRType = {
  accepted: false,
  acceptedNeccessary: false,
  questions: {
    0: {
      id: 0,
      checked: false,
      text: "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Facilis, debitis."
    },
    1: {
      id: 1,
      checked: false,
      text: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde nulla rem excepturi incidunt ratione qui?"
    },
    2: {
      id: 2,
      checked: false,
      text: "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Laborum, illum."
    },
    3: {
      id: 3,
      checked: false,
      text: "Lorem ipsum, dolor sit amet consectetur adipisicing elit. Repellendus dolores veniam eos."
    }
  }
}

export default function gdprReducer(
  state = initialGDPRState,
  action: AnyAction
) {
  switch (action.type) {
    case ACTIONS_GDPR.SET_ACCEPT:
      return {
        ...state,
        accepted: true
      }
    case ACTIONS_GDPR.SET_ACCEPT_NECESSARY:
      return {
        ...state,
        acceptedNeccessary: true
      }
    case ACTIONS_GDPR.SET_DENY:
      return {
        ...state,
        accepted: false

      }
    case ACTIONS_GDPR.QUESTION_CHANGED:
      return {
        ...state,
        questions: {
          ...state.questions,
          [action.payload.id]: {
            ...state.questions[action.payload.id],
            checked: action.payload.newValue,
          }
        }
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

export const setAcceptNecessaryGDPR = async () => {
  // TODO: fetch cart items from server given items in the cookie.
  // If some items don't exist in the server, delete them from the cookie
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_GDPR.SET_ACCEPT_NECESSARY,
  })
}

