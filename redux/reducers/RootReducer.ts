import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'
import editorReducer from './editor.slice'
import storage from 'redux-persist/lib/storage';
import { persistReducer } from 'redux-persist';

import cartReducer from './cart.slice'
import gdprReducer, { GDPRType } from './GDPR.slice';
import { CartStateType, EditorPageStateType, EditorReducerStateType, InspirationsType } from '@redux/types';
import { EditorStateType } from '@/types/componentTypes';

const rootPersistConfig = {
  key: 'root',
  storage: storage,
  blacklist: ['cart']
}

const inspirationsPersistConfig = {
  key: 'inspirations',
  storage: storage,
}

const editorPersistConfig = {
  key: 'editor',
  storage: storage,
}

const gdprPersistConfig = {
  key: 'gdpr',
  storage: storage,
}

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: cartReducer,
  inspirations: persistReducer(inspirationsPersistConfig, inspirationsReducer),
  editor: persistReducer(editorPersistConfig, editorReducer),
  gdpr: persistReducer(gdprPersistConfig, gdprReducer)
})

export default persistReducer(rootPersistConfig, rootReducer)


export type RootReducerType = {
    // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: CartStateType,
  inspirations: InspirationsType,
  editor: EditorReducerStateType,
  gdpr: GDPRType
}