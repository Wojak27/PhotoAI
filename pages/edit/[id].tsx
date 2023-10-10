import { NextPage } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot, DocumentData, CollectionReference, where, limit } from 'firebase/firestore'
import { useEffect } from "react"
import { GiPapers } from 'react-icons/gi'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps, EditorStateType } from '@/types/componentTypes'
import EditorPage from 'components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  AddToCartModal,
  EmailReminderModal,
  ShareModal,
} from 'components/modals/userEditorModals'

import { FIRESTORE_COLLECTION } from '@backend_constants'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { DB_BACKGROUND_TYPE, DB_FOREGROUND_COLOR_TYPE, DB_Gallery_Subsection, DB_ProjectStateType, DB_StyleObjectType, DB_SVG_TYPE } from '_backend/functions/src/constants/DB_TYPES'
import { HorizontalScrollGallery } from 'pages'
import { MaxWidth1500px } from '../../components/editor_page/editor_component/editor_menu_components/editor_menu_generator';
import { FormattedMessage } from 'react-intl'
import { CurrencyType, DB_EXCHANGE_RATES_TYPE, GalleryItemType, Gallery_SubsectionComponent } from '@backend_types'
import { BasePriceObjectType } from '../../_backend/functions/src/constants/DB_TYPES';
import { PAPER_TYPES } from '../../_backend/functions/src/constants/constants_backend';
import { getProjectPriceFromState } from '../../_backend/functions/src/util/util';
import { PriceType } from '../../_backend/functions/src/constants/types';
import Image from 'next/image'
import { FaPencilRuler, FaRegNewspaper, FaUser } from 'react-icons/fa'
import { MdLocalShipping } from 'react-icons/md'
import { IoLeafSharp } from 'react-icons/io5'
import { AiFillSetting } from 'react-icons/ai'
import { RiUserStarFill } from 'react-icons/ri'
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

  return (
    <div>
      <EditorPage {...props} />
      <MaxWidth1500px styleContainer={{ width: "1000px", marginTop: "5em", marginBottom: "5em" }} classNameContainer={'px-8 '}>
        <div className='flex md:text-left md:justify-between flex-nowrap text-center justify-center w-full md:flex-row flex-col'>
          <div className='px-4 min-w-[300px] w-full md:w-auto text-center md:text-left'>
            <h2>
              <FormattedMessage
                defaultMessage="A purchase you'll love"
                description="Mini gallery in editor title"
              />
            </h2>
            <span className='flex flex-col justify-center h-full'>
              <ul className='list-none p-0 flex flex-col justify-between items-center md:items-start'>
                <li className='text-black mt-4 flex items-center'>
                  <GiPapers className='mr-2' />
                  <FormattedMessage
                    defaultMessage="High-quality 200g/m², durable paper."
                    description="Mini gallery in editor title"
                  />
                </li>
                <li className='text-black mt-4 flex items-center'>
                  <MdLocalShipping className='mr-2' />
                  <FormattedMessage
                    defaultMessage="Fast and free delivery"
                    description="Mini gallery in editor title"
                  />
                </li>
                <li className='text-black mt-4 flex items-center'>
                  <IoLeafSharp className='mr-2' />
                  <FormattedMessage
                    defaultMessage="Eco-friendly and safe packaging."
                    description="Mini gallery in editor title"
                  />
                </li>
                <li className='text-black mt-4 flex items-center'>
                  <RiUserStarFill className='mr-2' />
                  <FormattedMessage
                    defaultMessage="Personalised posters that make your home unique."
                    description="Mini gallery in editor title"
                  />
                </li>
                <li className='text-black mt-4 flex items-center'>
                  <FaPencilRuler className='mr-2' />
                  <FormattedMessage
                    defaultMessage="Designed with love in Norrköping, Sweden."
                    description="Mini gallery in editor title"
                  />
                </li>
              </ul>

            </span>
          </div>
          <div className='flex md:justify-end w-full md:w-auto justify-center mt-4 md:mt-0'>
            <Image src="/angele-kamp-TXZLx4y8kEY-unsplash.jpg" width={400} height={400} loading='lazy' objectFit='cover' alt='paper sheets on a surface' />
          </div>
        </div>
      </MaxWidth1500px>
      {
        props.scrollGalleryInspirations && props.scrollGalleryInspirations.length > 0 &&
        <MaxWidth1500px styleContainer={{ width: "1000px", marginTop: "5em", marginBottom: "5em", textAlign: "left" }}>
          <h3 className='px-8'>
            <FormattedMessage
              defaultMessage="More from that collection"
              description="Mini gallery in editor title"
            />
          </h3>
          <HorizontalScrollGallery firstRow={props.scrollGalleryInspirations} />
        </MaxWidth1500px>
      }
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
  const id = context.params.id
  let projectID = ''
  if (id?.includes('projectID')) {
    projectID = (id as string).split('=')[1]
  }
  createFirebaseApp()

  let docRef: DocumentReference
  const isInspiration = projectID.includes('_inspiration')

  if (projectID) {
    // project exists, get it from firestore
    const path = isInspiration
      ? FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
      : FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS
    docRef = doc(getDB(), path, projectID as string)
  } else {
    // project needst to be initiated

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

  let styleRef: any = null

  styleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL)

  if (!styleRef) {
    return {
      notFound: true,
    }
  }
  let new_Redux_EditorState: DB_ProjectStateType = {
    ...(docSnap.data() as DB_ProjectStateType),
  }
  const styles: {
    [key: string]: DB_StyleObjectType
  } = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  let segmentation: {[key:string]:DB_StyleObjectType} = {}
  for (const style of styleSnap.docs) {
    const data = style.data() as DB_StyleObjectType
    const newPrice = { ...data.currencies }
    for (const currency of availableCurrencies) {
      try{
        if(currency !== "SEK") newPrice[currency] = newPrice["SEK"] * exchangeRates[`SEK_${currency}`].rate
      }catch(e){
        console.log("error", e)
      }
    }
    if (data.styleID === 'deeplab') {
      // change the price here
      segmentation['deeplab'] = {
        ...data,
        currencies: newPrice
      }
    } else if (data.styleID === 'midas_small') {
      // change the price here
      segmentation['midas_small'] = {
        ...data,
        currencies: newPrice
      }
    } else {
      // change the price here
      styles[data.styleID] = {
        ...new_Redux_EditorState.style?.options[data.styleID],
        ...data,
        currencies: newPrice,
      }
    }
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


  const price = getProjectPriceFromState(origProjectEditorState, styles, basePriceObject, exchangeRates, availableCurrencies, { size: "small" })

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
          ...styles,
          color: origProjectEditorState?.style?.options?.color as DB_FOREGROUND_COLOR_TYPE || null,
        },
      },
      background: {
        ...(docSnap.data().background as DB_BACKGROUND_TYPE),
        options: {
          ...docSnap.data().background?.options,
          deeplab: {
            ...segmentation.deeplab,
            ...docSnap.data().background?.options?.deeplab,
            currencies: segmentation.deeplab?.currencies || null,
            value: new_Redux_EditorState.background?.options?.deeplab?.value || null,
          },
          midas_small: {
            ...segmentation.deeplab,
            ...docSnap.data().background?.options?.midas_small,
            currencies: segmentation.midas_small?.currencies || null,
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
  let scrollGalleryInspirations: GalleryItemType[] = []
  if (isInspiration) {
    // Fetch inspirations from the same section
    const inspirationRef = query(collection(getDB(), FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION), where("inspirations", "array-contains", projectID))
    const querySnapshot = await getDocs(inspirationRef);
    // doc.data() is never undefined for query doc snapshots
    const document = querySnapshot.docs[0]
    const sectionInspirations: DB_Gallery_Subsection = document?.data() as DB_Gallery_Subsection
    // get inspiration data
    if (sectionInspirations?.inspirations?.length > 0) {
      for (const inspirationID of sectionInspirations?.inspirations) {
        if (inspirationID === projectID) continue
        const inspirationRef = await getDoc(doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION, inspirationID))
        if (inspirationRef.exists()) {
          const inspirationData = inspirationRef.data() as DB_ProjectStateType
          const price = getProjectPriceFromState(inspirationData, styles, basePriceObject, exchangeRates, availableCurrencies, { size: "small" })
          scrollGalleryInspirations.push({
            src: inspirationData.inspirationThumbnail as string,
            buttonText: "Make own",
            data: {
              inspirationID: inspirationData.inspirationID as string,
              title: inspirationData.inspirationName as string,
              id: inspirationData.inspirationID as string,
              name: inspirationData.inspirationName as string,
              inspirationName: inspirationData.inspirationName as string,
              price: price,
              inspirationHoverImage: inspirationData.inspirationHoverImage as string || null,
            }
          })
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

  return {
    props: {
      backgroundEditorTemplate: { ...new_Redux_EditorState },
      projectOrInspirationID: projectID ? projectID : false,
      mode: pageMode,
      translations: "",
      scrollGalleryInspirations: scrollGalleryInspirations
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
