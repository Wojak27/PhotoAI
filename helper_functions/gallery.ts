import { CurrencyType, GalleryItemType, GalleryPageType, Gallery_SubsectionComponent } from "@backend_types"
import { BasePriceObjectType, DB_Gallery_Subsection, DB_ProjectStateType, DB_StyleObjectType } from "@db_types"
import { createFirebaseApp, getDB } from "@lib/firebase/firebaseConfig"
import { QuerySnapshot, collection, doc, getDoc, getDocs, query } from "firebase/firestore"
import { FIRESTORE_COLLECTION } from '../_backend/functions/src/constants/routes_firestore';
import { getProjectPriceFromState } from "_backend/functions/src/util/util";

export const getGalleryPageData = async (collectionPath: string): Promise<GalleryPageType | { notFound: true } | false> => {
    createFirebaseApp()
    const q = query(collection(getDB(), collectionPath))
    let d = await getDocs(q)
    let data: [string, DB_Gallery_Subsection][] = []
    data = d.docs.map((doc) => {
        return [doc.id, doc.data()]
    }) as any
    let galleryComponentData: { [key: string]: Gallery_SubsectionComponent } = {}

    let basePriceRef: any = null

    basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)

    if (!basePriceRef) {
        return false
    }
    const basePriceSnap: QuerySnapshot<unknown> = await getDocs(basePriceRef)
    let basePriceObject: BasePriceObjectType = {}
    basePriceSnap.forEach((doc) => {
        const data = doc.data() as any
        basePriceObject[doc.id] = data
    })

    let styleRef: any = null

    styleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY)

    if (!styleRef) {
        return {
            notFound: true,
        }
    }
    const stylesObject: {
        [key: string]: DB_StyleObjectType
    } = {}
    const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
    styleSnap.forEach((doc) => {
        const data = doc.data() as any
        stylesObject[doc.id] = data
    })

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
            const availableCurrRef = collection(getDB(), FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._)
            const availableCurrencies = [...(await getDocs(availableCurrRef)).docs.map((doc) => doc.id), "SEK"] as CurrencyType[]
            const exchangeRatesRef = collection(getDB(), FIRESTORE_COLLECTION.EXCHANGE_RATES._)
            const exchangeRates = (await getDocs(exchangeRatesRef)).docs.reduce((obj, item) => ({ ...obj, [item.id]: item.data() }), {});
            console.log("exchangeRates", exchangeRates)
            inspiration.price = getProjectPriceFromState(inspiration, stylesObject, basePriceObject, exchangeRates, availableCurrencies, { size: "small" })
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
                    inspirationHoverImage: inspiration.inspirationHoverImage || null,
                    origStorageID: inspiration.origStorageID || "",
                }
            }
            newSubgalleryObject.inspirations.push(inspirationGalleryItem)
        }
        galleryComponentData[data[a][0]] = newSubgalleryObject
    }
    return galleryComponentData
}