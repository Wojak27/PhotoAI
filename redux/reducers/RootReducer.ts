import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'
import editorReducer from './editor.slice'
import storage from 'redux-persist/lib/storage';
import { createMigrate, persistReducer } from 'redux-persist';

import cartReducer from './cart.slice'
import gdprReducer, { GDPRType } from './GDPR.slice';
import localizationReducer from './localization.slice';
import { CartReduxStateType, LocalizationReducerType } from '@backend_types';
import { editorStateMigration, localizationMigration, cartMigration, gdprMigration } from './migrations';
import { EditorReducerStateType, InspirationsType } from '@redux/actions';

const MIGRAION_DEBUG = false;

const rootPersistConfig = {
  key: 'root',
  storage: storage,
}

const localizationPersistConfig = {
  key: "localization",
  storage: storage,
  version: 0,
  // @ts-ignore
  migrate: createMigrate(localizationMigration, { debug: MIGRAION_DEBUG })
}

const inspirationsPersistConfig = {
  key: 'inspirations',
  storage: storage,
  version:1,
  migrate: (state: any) => {
    console.log('Migration Running!')
    return Promise.resolve(state)
  }
}

const editorPersistConfig = {
  key: 'editor',
  storage: storage,
  version:3,
  // @ts-ignore
  migrate: createMigrate(editorStateMigration, { debug: MIGRAION_DEBUG })
}

const cartPersistConfig = {
  key: 'cart',
  storage: storage,
  version:1,
  // @ts-ignore
  migrate: createMigrate(cartMigration, { debug: MIGRAION_DEBUG })
}

const gdprPersistConfig = {
  key: 'gdpr',
  storage: storage,
  version:3,
  // @ts-ignore
  migrate: createMigrate(gdprMigration, { debug: MIGRAION_DEBUG })
}

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: persistReducer(cartPersistConfig, cartReducer),
  inspirations: persistReducer(inspirationsPersistConfig, inspirationsReducer),
  localization: persistReducer(localizationPersistConfig, localizationReducer),
  editor: persistReducer(editorPersistConfig, editorReducer),
  gdpr: persistReducer(gdprPersistConfig, gdprReducer)
})

export default persistReducer(rootPersistConfig, rootReducer)


export type RootReducerType = {
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: CartReduxStateType,
  inspirations: InspirationsType,
  editor: EditorReducerStateType,
  localization: LocalizationReducerType,
  gdpr: GDPRType
}