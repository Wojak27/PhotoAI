import { LocalizationReducerType } from "@backend_types";
import { PersistedState } from "redux-persist";
import { initialCartState } from "./cart.slice";
import initialEditorState from "./editor_initial";
import { initialLocalizationType } from "./localization.slice";
import { initialGDPRState } from './GDPR.slice';
import { initialTemplateState } from "./admin/inspirations.slice";

export const localizationMigration = {
    0: (state: PersistedState) => (initialLocalizationType),
    1: (state: PersistedState) => (initialLocalizationType),
    2: (state: PersistedState) => (initialLocalizationType),
    3: (state: PersistedState) => (initialLocalizationType),
    4: (state: PersistedState) => (initialLocalizationType),
}

export const editorStateMigration = {
    0: (state: PersistedState) => (initialEditorState),
    1: (state: PersistedState) => (initialEditorState),
    2: (state: PersistedState) => ({ ...initialEditorState, ...state }),
    3: (state: PersistedState) => ({ ...initialEditorState, ...state }),
    4: (state: PersistedState) => ({ ...initialEditorState }),
    5: (state: PersistedState) => ({ ...initialEditorState })
}

export const templateStateMigration = {
    0: (state: PersistedState) => (initialTemplateState),
    1: (state: PersistedState) => (initialTemplateState),
    2: (state: PersistedState) => ({ ...initialTemplateState }),
    3: (state: PersistedState) => ({ ...initialTemplateState }),
}

export const cartMigration = {
    0: (state: PersistedState) => ({ ...initialCartState, ...state }),
    1: (state: PersistedState) => ({ ...initialCartState, ...state }),
    2: (state: PersistedState) => ({ ...initialCartState, ...state }),
    3: (state: PersistedState) => ({ ...initialCartState }),
    4: (state: PersistedState) => ({ ...initialCartState }),
}

export const gdprMigration = {
    0: (state: PersistedState) => ({ ...initialGDPRState }),
    1: (state: PersistedState) => ({ ...initialGDPRState }),
    2: (state: PersistedState) => ({ ...initialGDPRState, ...state }),
    3: (state: PersistedState) => ({ ...initialGDPRState, ...state }),
    4: (state: PersistedState) => ({ ...initialGDPRState }),

}

