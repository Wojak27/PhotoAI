import { combineReducers } from 'redux'
import inspirationsReducer from './admin/inspirations.slice'
import editorReducer from './editor.slice'
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import { createMigrate, persistReducer } from 'redux-persist';

import cartReducer from './cart.slice'
import gdprReducer, { GDPRType } from './GDPR.slice';
import localizationReducer from './localization.slice';
import { CartReduxStateType, LocalizationReducerType } from '@backend_types';
import { editorStateMigration, localizationMigration, cartMigration, gdprMigration, templateStateMigration } from './migrations';
import { EditorReducerStateType, InspirationsType } from '@redux/actions';

const MIGRAION_DEBUG = false;

const createNoopStorage = () => {
  return {
    getItem(_key: any) {
      return Promise.resolve(null);
    },
    setItem(_key: any, value: any) {
      return Promise.resolve(value);
    },
    removeItem(_key: any) {
      return Promise.resolve();
    },
  };
};

const storage = typeof window !== "undefined" ? createWebStorage("local") : createNoopStorage();

const rootPersistConfig = {
  key: 'root',
  storage: storage,
}

const localizationPersistConfig = {
  key: "localization",
  storage: storage,
  version: 5,
  // @ts-ignore
  migrate: createMigrate(localizationMigration, { debug: MIGRAION_DEBUG })
}

const templatePersistConfig = {
  key: 'inspirations',
  storage: storage,
  version: 4,
  // @ts-ignore
  migrate: createMigrate(templateStateMigration, { debug: MIGRAION_DEBUG })
}

const editorPersistConfig = {
  key: 'editor',
  storage: storage,
  version: 6,
  // @ts-ignore
  migrate: createMigrate(editorStateMigration, { debug: MIGRAION_DEBUG })
}

const cartPersistConfig = {
  key: 'cart',
  storage: storage,
  version: 5,
  // @ts-ignore
  migrate: createMigrate(cartMigration, { debug: MIGRAION_DEBUG })
}

const gdprPersistConfig = {
  key: 'gdpr',
  storage: storage,
  version: 5,
  // @ts-ignore
  migrate: createMigrate(gdprMigration, { debug: MIGRAION_DEBUG })
}

const rootReducer = combineReducers({
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: persistReducer(cartPersistConfig, cartReducer),
  inspirations: persistReducer(templatePersistConfig, inspirationsReducer),
  localization: persistReducer(localizationPersistConfig, localizationReducer),
  editor: persistReducer(editorPersistConfig, editorReducer),
  gdpr: persistReducer(gdprPersistConfig, gdprReducer)
})

export default rootReducer


export type RootReducerType = {
  // Define a top-level state field named `todos`, handled by `todosReducer`
  cart: CartReduxStateType,
  inspirations: InspirationsType,
  editor: EditorReducerStateType,
  localization: LocalizationReducerType,
  gdpr: GDPRType
}