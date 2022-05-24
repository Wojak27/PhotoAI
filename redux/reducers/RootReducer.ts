import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'

import cartReducer from './cart.slice'

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: cartReducer,
  inspirations: inspirationsReducer,
})

export default rootReducer
