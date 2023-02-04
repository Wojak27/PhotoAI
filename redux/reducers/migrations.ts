import { LocalizationReducerType } from "@backend_types";
import { PersistedState } from "redux-persist";
import { initialCartState } from "./cart.slice";
import initialEditorState from "./editor_initial";
import { initialLocalizationType } from "./localization.slice";

export const localizationMigration = {
    0: (state: PersistedState) => (initialLocalizationType)
}

export const editorStateMigration = {
    0: (state: PersistedState) => (initialEditorState),
    1: (state:PersistedState) =>(initialEditorState),
    2: (state:PersistedState) =>(initialEditorState),
    3: (state:PersistedState) =>(initialEditorState)
}

export const cartMigration = {
    0: (state: PersistedState) => ({...initialCartState, ...state})
}

