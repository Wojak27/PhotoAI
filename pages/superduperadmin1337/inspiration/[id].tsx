import { GetServerSidePropsContext } from 'next'
import { collection, doc, getDoc, getDocs, query, QuerySnapshot, where } from 'firebase/firestore'
// import { useSession } from 'next-auth/react'

// Local imports
import Protected from 'components/admin/protected'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps } from '@/types/componentTypes'
import EditorPage from 'components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import { useSession } from '@providers/auth_provider'
import { useEffect } from 'react'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useAppDispatch } from '@redux/store'
import { BasePriceObjectType, DB_ProjectStateType, DB_StyleObjectType } from '@db_types'
import { PAPER_TYPES } from '_backend/functions/src/constants/constants_backend'
import { getProjectPriceFromState } from '_backend/functions/src/util/util'
import { CurrencyType, PriceType } from '@backend_types'

function InspirationCreator(props: EditorProps) {
  // const { data: session, status } = useSession()
  const session = useSession()
  const dispatch = useAppDispatch()
  useEffect(() => {
    if (session) {
      dispatch({ type: ACTIONS_EDITOR.SET_SESSION, payload: session })
    }
  }, [session])

  useEffect(() => {
    dispatch({
      type: ACTIONS_EDITOR.RESET_MODALS,
    })
    dispatch({
      type: ACTIONS_EDITOR.SET_EDITOR_MODE,
      payload: EDITOR_MODES.INSPIRATION_CREATOR
    })
  }, [])
  return (
    <Protected>
      <EditorPage {...props} />
    </Protected>
  )
}

export async function getServerSideProps(
  context: GetServerSidePropsContext
): Promise<{ props: EditorProps } | { notFound: boolean }> {
  const { id, projectID, locale } = context.query
  type ProjectIDType = string | boolean
  const projectId = projectID as ProjectIDType
  createFirebaseApp()

  let docRef: any = null
  if (projectId) {
    // TODO: Fix this for inspirations
    // project exists, get it from firestore
    docRef = doc(
      getDB(),
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
      projectId as string
    )
    if (!docRef) {
      return {
        notFound: true,
      }
    }
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      docRef = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
        projectId as string
      )
    }
  } else {
    if (!(id as string).includes(EDITOR_MODES.INSPIRATION_CREATOR)) {
      return {
        notFound: true,
      }
    }

    docRef = doc(
      getDB(),
      FIRESTORE_COLLECTION.TEMPLATES.DEFAULT_EDITOR_SETTINGS.SETTINGS,
      EDITOR_MODES.EDITOR
    )
  }
  if (!docRef) {
    return {
      notFound: true,
    }
  }

  const docSnap = await getDoc(docRef)

  if (!docSnap.exists()) {
    return {
      notFound: true,
    }
  }

  const inspirationSettings: DB_ProjectStateType = docSnap.data() as any
  let favoriteStyles: DB_StyleObjectType | any = {}
  let segmentation: any = {}

  // Fetch legacy styles (only midas_small)
  const legacyStyleRef = doc(
    getDB(),
    FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY,
    'midas_small'
  )
  const legacyStyleSnap = await getDoc(legacyStyleRef)

  if (legacyStyleSnap.exists()) {
    const data: DB_StyleObjectType = legacyStyleSnap.data() as DB_StyleObjectType
    segmentation['midas_small'] = {
      ...data,
      value: inspirationSettings?.background?.options.midas_small?.value || null,
      active: inspirationSettings?.background?.options.midas_small?.active || null,
    }
  }

  // Fetch new image styles with isFavorite = true
  const imageStyleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES)
  const favoriteStylesQuery = query(imageStyleRef, where("isFavorite", "==", true))
  const imageStyleSnap: QuerySnapshot<unknown> = await getDocs(favoriteStylesQuery)

  // Process favorite image styles
  imageStyleSnap.forEach((doc) => {
    const data: DB_StyleObjectType = doc.data() as DB_StyleObjectType
    favoriteStyles[data.styleID] = {
      ...data,
      value: inspirationSettings?.style?.options[data.styleID]?.value || null,
    }
  })
  console.log("Favorite styles", favoriteStyles)

  inspirationSettings.style!.options = {
    ...favoriteStyles,
  }

  let basePriceRef: any = null

  basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)

  if (!basePriceRef) {
    return {
      notFound: true,
    }
  }
  const basePriceSnap: QuerySnapshot<unknown> = await getDocs(basePriceRef)
  let basePriceObject: BasePriceObjectType = {}
  basePriceSnap.forEach((doc) => {
    const data = doc.data() as any
    basePriceObject[doc.id] = data
  })
  inspirationSettings.dropdown.selected = "small"
  inspirationSettings.dropdown.options = {
    small: {
      ...inspirationSettings.dropdown.options.small,
      price: basePriceObject[PAPER_TYPES.PREMIUM.SMALL] as PriceType
    },
    medium: {
      ...inspirationSettings.dropdown.options.medium,
      price: basePriceObject[PAPER_TYPES.PREMIUM.MEDIUM] as PriceType
    },
    large: {
      ...inspirationSettings.dropdown.options.large,
      price: basePriceObject[PAPER_TYPES.PREMIUM.LARGE] as PriceType
    }
  }
  const exchangeRates = collection(getDB(), FIRESTORE_COLLECTION.EXCHANGE_RATES._)
  const exchangeRatesSnap = await getDocs(exchangeRates)
  const exchangeRatesData = exchangeRatesSnap.docs.reduce((obj, item) => ({ ...obj, [item.id]: item.data() }), {})

  const availableCurrencies = collection(getDB(), FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._)
  const availableCurrenciesSnap = await getDocs(availableCurrencies)
  const availableCurrenciesData = [...availableCurrenciesSnap.docs.map((item) => item.id), "SEK"] as CurrencyType[]
  inspirationSettings.price = getProjectPriceFromState(inspirationSettings, favoriteStyles, basePriceObject, exchangeRatesData, availableCurrenciesData, { size: "small" }),

    inspirationSettings.background!.options = {
      ...inspirationSettings.background!.options,
      ...segmentation,
    }

  return {
    props: {
      backgroundEditorTemplate: inspirationSettings || null,
      projectOrInspirationID: projectId ? projectId : false,
      mode: EDITOR_MODES.INSPIRATION_CREATOR,
      // translations: loc,
    }, // will be passed to the page component as props
  }
}

InspirationCreator.auth = true

export default InspirationCreator

