import { ADMIN_BACKEND_PATHS } from "@constants/routes"
import { DB_StyleImageObjectType } from "@db_types"
import { getFirebaseToken } from "@lib/firebase/firebaseConfig"
import axios from "axios"
import { v4 as uuidv4 } from "uuid"


export const API_StyleCreation_CreateImageStyle = async (styleImage: File, styleName: string): Promise<boolean> => {
    const formData = new FormData()
    formData.append("styleImage", styleImage)
    const styleObject: DB_StyleImageObjectType = {
        styleName: styleName,
        styleID: uuidv4(),
        isFavorite: false
    }
    formData.append("styleObject", JSON.stringify(styleObject))
    const headers = await getFirebaseToken()
    console.log("Creating style with name: " + styleName)
    try {
        await axios.post(ADMIN_BACKEND_PATHS.CREATE_IMAGE_STYLE, formData, headers)
        return true
    } catch (error: any) {
        console.error("Failed style upload with error: " + error)
        return false
    }
}

export const API_StyleCreation_DeleteImageStyle = async (styleID: string): Promise<boolean> => {
    const headers = await getFirebaseToken()
    try {
        await axios.delete(ADMIN_BACKEND_PATHS.DELETE_IMAGE_STYLE + "/" + styleID, headers)
        return true
    } catch (error: any) {
        console.error("Failed style deletion with error: " + error)
        return false
    }
}