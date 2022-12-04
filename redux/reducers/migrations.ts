import { LocalizationReducerType } from "@backend_types";
import { PersistedState } from "redux-persist";
import initialEditorState from "./editor_initial";
import { initialLocalizationType } from "./localization.slice";

export const localizationMigration = {
    0: (state: PersistedState) => (initialLocalizationType)
}

export const editorStateMigration = {
    0: (state: PersistedState) => (initialEditorState),
    1: (state:PersistedState) =>(initialEditorState),
    2: (state:PersistedState) =>(initialEditorState)
}