import { GalleryItemType, Gallery_SubsectionComponent } from "@backend_types"
import { DB_Gallery_Subsection, DB_ProjectStateType } from "@db_types"
import { createFirebaseApp, getDB } from "@lib/firebase/firebaseConfig"
import { collection, doc, getDoc, getDocs, query } from "firebase/firestore"
import { FIRESTORE_COLLECTION } from '../_backend/functions/src/constants/routes_firestore';

export const getGalleryPageData = async (collectionPath: string) => {
    createFirebaseApp()
    const q = query(collection(getDB(), collectionPath))
    let d = await getDocs(q)
    let data: [string, DB_Gallery_Subsection][] = []
    data = d.docs.map((doc) => {
        return [doc.id, doc.data()]
    }) as any
    let galleryComponentData: { [key: string]: Gallery_SubsectionComponent } = {}
    for (let a = 0; a < data.length; a++) {
        const subGalleryData: DB_Gallery_Subsection = data[a][1]
        let newSubgalleryObject: Gallery_SubsectionComponent = { ...subGalleryData, inspirations: [] }
        for (let i = 0; i < subGalleryData?.inspirations?.length; i++) {
            const inspirationID = subGalleryData.inspirations[i]
            if (typeof inspirationID !== "string") {
                newSubgalleryObject.inspirations.push(inspirationID)
                continue
            }
            const q = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION + "/" + inspirationID)
            const inspiration: DB_ProjectStateType = (await getDoc(q)).data() as any
            const inspirationGalleryItem: GalleryItemType = {
                src: inspiration.inspirationThumbnail || "",
                buttonText: "Make own",
                data: {
                    inspirationID: inspirationID,
                    projectID: "",
                    title: inspiration.inspirationName || "",
                    description: "",
                    id: inspiration.inspirationID || "",
                    name: inspiration.inspirationName || "",
                    inspirationName: inspiration.inspirationName || "",
                    price: inspiration.price || {
                        "SEK": 200
                    },
                    inspirationHoverImage: inspiration.inspirationHoverImage || null
                }
            }
            newSubgalleryObject.inspirations.push(inspirationGalleryItem)
        }
        galleryComponentData[data[a][0]] = newSubgalleryObject
    }
    return galleryComponentData
}