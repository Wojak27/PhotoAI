import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'
import editorReducer from './editor.slice'

import cartReducer from './cart.slice'

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: cartReducer,
  inspirations: inspirationsReducer,
  editor: editorReducer,
})

export default rootReducer
