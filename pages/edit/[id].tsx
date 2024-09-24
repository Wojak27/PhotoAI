import { NextPage } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot, DocumentData, CollectionReference, where, limit } from 'firebase/firestore'
import { useEffect } from "react"

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps } from '@/types/componentTypes'
import EditorPage from 'components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  AddToCartModal,
  EmailReminderModal,
  ShareModal,
} from 'components/modals/userEditorModals'

import { FIRESTORE_COLLECTION } from '@backend_constants'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { ACTIONS_EDITOR, ACTIONS_LOCALIZATION } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { DB_BACKGROUND_TYPE, DB_FOREGROUND_COLOR_TYPE, DB_Gallery_Subsection, DB_ProjectStateType, DB_StyleObjectType, DB_SVG_TYPE, DB_Translation } from '_backend/functions/src/constants/DB_TYPES'
import { Section } from '../../components/editor_page/editor_component/editor_menu_components/editor_menu_generator';
import { FormattedMessage } from 'react-intl'
import { CurrencyType, DB_EXCHANGE_RATES_TYPE, GalleryItemType, Gallery_SubsectionComponent } from '@backend_types'
import { BasePriceObjectType } from '../../_backend/functions/src/constants/DB_TYPES';
import { PAPER_TYPES } from '../../_backend/functions/src/constants/constants_backend';
import { getProjectPriceFromState } from '../../_backend/functions/src/util/util';
import { PriceType } from '../../_backend/functions/src/constants/types';
import TrustpilotWidget from '@components/page_layout/trustpilot_widget'
// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<EditorProps> = (props) => {
  const dispatch = useAppDispatch()
  useEffect(() => {
    dispatch({
      type: ACTIONS_EDITOR.RESET_MODALS,
    })
    dispatch({
      type: ACTIONS_EDITOR.SET_EDITOR_MODE,
      payload: EDITOR_MODES.INSPIRATION_TEMPLATE
    })
  }, [])

  useEffect(() => {
    console.log("Incomming translations", props.translations)
    if (!props.translations) return
    // save translations to redux
    dispatch({
      type: ACTIONS_LOCALIZATION.SET_TRANSLATIONS,
      payload: props.translations
    })
  }
    , [props.translations])


  const showAddToCartModal: boolean = useAppSelector(
    (state: RootReducerType) => state.editor.pageState.showAddToCartModal
  )
  const showEmailModal: boolean = useAppSelector(
    state => state.editor.pageState.showEmailModal
  )
  const thumbnailURL: string | undefined = useAppSelector((state: RootReducerType) => state.editor.pageState.thumbnailURL)
  const projectID: string | undefined = useAppSelector((state: RootReducerType) => state.editor.pageState.projectID)


  const showShareModal: boolean = useAppSelector(
    state => state.editor.pageState.showShareModal
  )
  console.log("props.scrollGalleryInspirations", props)

  return (
    <div>
      <EditorPage {...props} />
      <Section widthContainer={"700px"} styleContainer={{ marginTop: "5em", marginBottom: "5em" }} classNameContainer={'px-8 '}>
        <TrustpilotWidget />
      </Section>
      <Section widthContainer={"700px"} styleContainer={{ marginBottom: "5em", textAlign: "left", fontFamily: "Montserrat", fontSize: "0.9rem", paddingLeft: "1rem", paddingRight: "1rem" }}>
        <h3 className='px-8 text-center font-semibold text-lg'>
          <FormattedMessage
            defaultMessage="Our Promise to You"
            description="Mini gallery in editor title"
          />
        </h3>
        <p className='text-justify pt-4'>

          <FormattedMessage
            defaultMessage="We created Artsfai to make it easy to create beautiful, personal wall art from your photos."
            description="Mini gallery in editor text"
          />
          <br />
          <br />
          <FormattedMessage
            defaultMessage="Our filters have been designed to provide you with art styles that will fit perfectly in your home - while allowing you to instantly review and chose your favorite designs."
            description="Mini gallery in editor text"
          />
          <FormattedMessage
            defaultMessage="All of our posters are printed on premium 200gsm poster paper. We work with a number of professional printers across Europe, and always choose the one closest to you to minimize our transport footprint."
            description="Mini gallery in editor text"
          />


          <br />
          <br />
          <FormattedMessage
            defaultMessage="We offer free delivery on all orders and will make sure you’ll receive your posters within 3-5 business days."
            description="Mini gallery in editor text"
          />

        </p>
        {/* <HorizontalScrollGallery firstRow={props.scrollGalleryInspirations} /> */}
      </Section>

      <AddToCartModal
        showAddToCartModal={showAddToCartModal}
        thumbnailURL={thumbnailURL}
        projectID={projectID}
      />
      <EmailReminderModal showEmailReminderModal={showEmailModal} />
      <ShareModal showShareModal={showShareModal} />
    </div>
  )
}

export const getInspirationPaths = async () => {
  const q = query(collection(getDB(), FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION))
  let d = await getDocs(q)
  let data: [string, DB_Gallery_Subsection][] = []
  data = d.docs.map((doc) => {
    return [doc.id, doc.data()]
  }) as any
  let templateIDs: string[] = []
  for (let a = 0; a < data.length; a++) {
    const subGalleryData: DB_Gallery_Subsection = data[a][1]
    templateIDs = [...templateIDs, ...subGalleryData?.inspirations]
  }
  const inspirationPaths: any[] = []
  templateIDs.forEach((templateID: string) => {
    // doc.data() is never undefined for query doc snapshots
    // inspirationPaths.push({
    //   params: {
    //     id: templateID,
    //     locale: 'de',
    //   },
    // })
    // inspirationPaths.push({
    //   params: {
    //     id: templateID,
    //     locale: 'se',
    //   },
    // })
    inspirationPaths.push({
      params: {
        id: templateID,
        locale: 'en',
      },
    })
    // inspirationPaths.push({
    //   params: {
    //     id: templateID,
    //     locale: 'pl',
    //   },
    // })
    // inspirationPaths.push({
    //   params: {
    //     id: templateID
    //     ,
    //     locale: '',
    //   },
    // })
    // inspirationPaths.push({
    //   params: {
    //     id: 'bg',
    //   },
    // })
  })

  return inspirationPaths
}

const getUserProjectPaths = async () => {
  const q = query(
    collection(getDB(), FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS)
  )

  const userProjectPaths: any[] = []
  const querySnapshot = await getDocs(q)
  querySnapshot.forEach((doc: any) => {
    // doc.data() is never undefined for query doc snapshots
    userProjectPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'de',
      },
    })
    userProjectPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'se',
      },
    })
    userProjectPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'en',
      },
    })
    userProjectPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'pl',
      },
    })
    userProjectPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: '',
      },
    })
    userProjectPaths.push({
      params: {
        id: 'bg',
      },
    })
  })

  return userProjectPaths
}

export async function getStaticPaths({ locales }: any) {
  const pathsInspirations = await getInspirationPaths()
  const pathsUserProjects = await getUserProjectPaths()
  const paths = [...pathsInspirations, ...pathsUserProjects]
  return {
    paths: paths,
    fallback: true,
  }
}

export async function getStaticProps(
  context: any
): Promise<{ props: EditorProps; revalidate: 1 } | { notFound: boolean }> {
  const { locale } = context
  console.log("locale", locale)
  const id = context.params.id
  let projectID = ''
  if (id?.includes('projectID')) {
    projectID = (id as string).split('=')[1]
  }
  createFirebaseApp()

  // Fetch main-section document to get inspirations
  const inspirationRef = query(collection(getDB(), FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION), where("name", "==", "main-section"))
  const querySnapshot = await getDocs(inspirationRef);
  const document = querySnapshot.docs[0]
  const sectionInspirations: DB_Gallery_Subsection = document?.data() as DB_Gallery_Subsection

  // If no projectID is provided, use the first inspirationID from main-section
  if (!projectID && sectionInspirations?.inspirations?.length > 0) {
    projectID = sectionInspirations.inspirations[0]
  }

  let docRef: DocumentReference
  const isInspiration = projectID.includes('_inspiration')

  if (projectID) {
    // project exists, get it from firestore
    const path = isInspiration
      ? FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
      : FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
    docRef = doc(getDB(), path, projectID as string)
  } else {
    // project needs to be initiated
    if (id !== EDITOR_MODES.EDITOR) {
      return {
        notFound: true,
      }
    }
    docRef = doc(
      getDB(),
      FIRESTORE_COLLECTION.TEMPLATES.DEFAULT_EDITOR_SETTINGS.SETTINGS,
      id as string
    )
  }
  if (!docRef) {
    return {
      notFound: true,
    }
  }

  const docSnap = await getDoc(docRef)

  const origProjectEditorState = docSnap.data() as DB_ProjectStateType
  const exchangeRatesRef = collection(getDB(), FIRESTORE_COLLECTION.EXCHANGE_RATES._)
  const exchangeRatesSnap = await getDocs(exchangeRatesRef)
  let exchangeRates = exchangeRatesSnap.docs.reduce((obj, item) => ({ ...obj, [item.id]: item.data() }), {}) as DB_EXCHANGE_RATES_TYPE

  const availableCurrenciesRef = collection(getDB(), FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._)
  const availableCurrenciesSnap = await getDocs(availableCurrenciesRef)
  const availableCurrencies = [...availableCurrenciesSnap.docs.map((item) => item.id), "SEK"] as CurrencyType[]

  if (!docSnap.exists()) {
    return {
      notFound: true,
    }
  }

  let new_Redux_EditorState: DB_ProjectStateType = {
    ...(docSnap.data() as DB_ProjectStateType),
  }
  let favoriteStyles: { [key: string]: DB_StyleObjectType } = {}

  // Fetch all image styles that need to be computed
  const imageStyleToProcessRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES_TO_PROCESS)
  const imageStyleToProcessSnap = await getDocs(imageStyleToProcessRef)

  // Fetch all image styles
  const imageStyleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES)
  const allImageStylesSnap = await getDocs(imageStyleRef)

  const allImageStyles = allImageStylesSnap.docs.reduce((acc, doc) => {
    acc[doc.id] = doc.data() as DB_StyleObjectType
    return acc
  }, {} as { [key: string]: DB_StyleObjectType })

  // Process styles to be computed
  for (const doc of imageStyleToProcessSnap.docs) {
    const styleID = doc.id
    favoriteStyles[styleID] = {
      ...allImageStyles[styleID],
      value: new_Redux_EditorState?.style?.options[styleID]?.value || undefined,

    }
  }

  console.log("Favorite styles", favoriteStyles)

  new_Redux_EditorState.style = {
    ...new_Redux_EditorState.style,
    options: {
      ...favoriteStyles,
      color: new_Redux_EditorState?.style?.options?.color as DB_FOREGROUND_COLOR_TYPE || null,
    },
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

  const price = getProjectPriceFromState(origProjectEditorState, favoriteStyles, basePriceObject, exchangeRates, availableCurrencies, { size: "small" })

  if (isInspiration) {
    new_Redux_EditorState = {
      ...origProjectEditorState,
      inspirationID: projectID,
      dropdown: {
        ...origProjectEditorState.dropdown,
        selected: "small",
        options: {
          small: {
            ...origProjectEditorState.dropdown.options.small,
            price: basePriceObject[PAPER_TYPES.PREMIUM.SMALL] as PriceType
          },
          medium: {
            ...origProjectEditorState.dropdown.options.medium,
            price: basePriceObject[PAPER_TYPES.PREMIUM.MEDIUM] as PriceType
          },
          large: {
            ...origProjectEditorState.dropdown.options.large,
            price: basePriceObject[PAPER_TYPES.PREMIUM.LARGE] as PriceType
          }
        }
      },
      projectID: null,
      adjustments: origProjectEditorState.adjustments || null,
      inspirationName: origProjectEditorState.inspirationName || "",
      texts: origProjectEditorState.texts || null,
      price: price,
      style: {
        ...origProjectEditorState.style,
        options: {
          ...favoriteStyles,
          color: origProjectEditorState?.style?.options?.color as DB_FOREGROUND_COLOR_TYPE || null,
        },
      },
      background: {
        ...(docSnap.data().background as DB_BACKGROUND_TYPE),
        options: {
          ...docSnap.data().background?.options,
          midas_small: {
            ...docSnap.data().background?.options?.midas_small,
            currencies: null,
            value: new_Redux_EditorState.background?.options?.midas_small?.value || null,
          },
          svgurl: {
            ...(docSnap.data().background?.options?.svgurl as DB_SVG_TYPE),
            value: new_Redux_EditorState.background?.options?.svgurl?.value || null,
          },
        },
      },
      last_modified: Date.now()
    }
  }
  let scrollGalleryInspirations: DB_ProjectStateType[] = []
  if (isInspiration) {
    // Fetch inspirations from the same section
    if (sectionInspirations?.inspirations?.length > 0) {
      for (const inspirationID of sectionInspirations?.inspirations) {
        const inspirationRef = await getDoc(doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION, inspirationID))
        if (inspirationRef.exists()) {
          const inspirationData = inspirationRef.data() as DB_ProjectStateType
          scrollGalleryInspirations.push(inspirationData)
        }
      }
    }
  }

  if (!new_Redux_EditorState) {
    return {
      notFound: true
    }
  }
  const pageMode = isInspiration
    ? EDITOR_MODES.INSPIRATION_TEMPLATE
    : EDITOR_MODES.EDITOR
  if (pageMode === EDITOR_MODES.INSPIRATION_TEMPLATE && !new_Redux_EditorState.inspirationID) {
    // this fixes compatibility issues with older projects
    new_Redux_EditorState["inspirationID"] = projectID;
  }
  console.log("locale", locale)
  // load translations from the database for the current locale
  const translations: { [key: string]: DB_Translation } = {}
  try {
    const translationsRef = query(collection(getDB(), FIRESTORE_COLLECTION.TRANSLATIONS._), where("localityId", "==", locale))
    const translationsSnap = await getDocs(translationsRef)
    translationsSnap.forEach((doc) => {
      const data = doc.data() as DB_Translation
      data.date = null
      translations[data.objectID] = data
    })

    console.log("Translations", translations)
  } catch (e) {
    console.log("Error loading translations", e)
  }
  // const translations = {}

  const undefinedToNull = (obj: any): any => {
    if (obj === undefined) {
      return null;
    }

    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(undefinedToNull);
    }

    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, undefinedToNull(value)])
    );
  }

  return {
    props: {
      backgroundEditorTemplate: { ...undefinedToNull(new_Redux_EditorState) },
      projectOrInspirationID: projectID ? projectID : false,
      mode: pageMode,
      translations: { [locale]: translations || null },
      scrollGalleryInspirations: scrollGalleryInspirations
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
