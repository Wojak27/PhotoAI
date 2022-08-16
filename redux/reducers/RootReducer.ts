import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'
import editorReducer from './editor.slice'
import storage from 'redux-persist/lib/storage';
import { persistReducer } from 'redux-persist';

import cartReducer from './cart.slice'

const rootPersistConfig = {
  key: 'root',
  storage: storage,
}

const cartPersistConfig = {
  key: 'cart',
  storage: storage,
}

const inspirationsPersistConfig = {
  key: 'inspirations',
  storage: storage,
}

const editorPersistConfig = {
  key: 'editor',
  storage: storage,
}

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: persistReducer(cartPersistConfig, cartReducer),
  inspirations: persistReducer(inspirationsPersistConfig, inspirationsReducer),
  editor: persistReducer(editorPersistConfig, editorReducer),
})

export default persistReducer(rootPersistConfig, rootReducer)
