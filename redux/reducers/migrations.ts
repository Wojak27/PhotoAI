import { LocalizationReducerType } from "@backend_types";
import { PersistedState } from "redux-persist";
import { initialLocalizationType } from "./localization.slice";

export const migrations = {
    0: (state: PersistedState) => (initialLocalizationType)
}