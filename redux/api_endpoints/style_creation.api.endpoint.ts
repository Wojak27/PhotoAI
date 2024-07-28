import { ADMIN_BACKEND_PATHS } from "@constants/routes"
import { DB_StyleImageObjectType } from "@db_types"
import { getFirebaseToken } from "@lib/firebase/firebaseConfig"
import axios from "axios"


export const API_StyleCreation_CreateImageStyle = async (styleImage: File): Promise<boolean> => {
    const formData = new FormData()
    formData.append("styleImage", styleImage)
    const headers = await getFirebaseToken()
    try {
        const response = await axios.post(ADMIN_BACKEND_PATHS.CREATE_IMAGE_STYLE, formData, headers)
        return response.data as boolean
    } catch (error: any) {
        console.error(error)
        return false
    }
}