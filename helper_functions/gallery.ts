import { Gallery_SubsectionComponent } from "@backend_types"
import { DB_Gallery_Subsection, DB_ProjectStateType } from "@db_types"
import { createFirebaseApp, getDB } from "@lib/firebase/firebaseConfig"
import { collection, doc, getDoc, getDocs, query } from "firebase/firestore"
import { FIRESTORE_COLLECTION } from '../_backend/functions/src/constants/routes_firestore';

export const getGalleryPageData = async (collectionPath: string) => {
    createFirebaseApp()
    const q = query(collection(getDB(), collectionPath))
    let d = await getDocs(q)
    let data:  [string, DB_Gallery_Subsection][] = []
    data = d.docs.map((doc) => {
        return [doc.id, doc.data()]
    }) as any
    let galleryComponentData: { [key: string]: Gallery_SubsectionComponent } = {}
    console.log("Gallery data:", data)
    for (let a = 0; a < data.length; a++) {
        const subGalleryData: DB_Gallery_Subsection = data[a][1]
        let newSubgalleryObject: Gallery_SubsectionComponent = { ...subGalleryData, inspirations: [] }
        for (let i = 0; i < subGalleryData?.inspirations?.length; i++) {
            const inspirationID = subGalleryData.inspirations[i]
            if (typeof inspirationID !== "string") {
                newSubgalleryObject.inspirations.push(inspirationID)
                continue
            }
            console.log("Get inspiration: ", inspirationID)
            const q = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION + "/" + inspirationID)
            const inspiration: DB_ProjectStateType = (await getDoc(q)).data() as any
            console.log("Inspiration data:", inspiration)
            newSubgalleryObject.inspirations.push(inspiration)
        }
        galleryComponentData[data[a][0]] = newSubgalleryObject
    }
    return galleryComponentData
}