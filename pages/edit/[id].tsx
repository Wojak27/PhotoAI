import { NextPage } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot, DocumentData, CollectionReference, where, limit } from 'firebase/firestore'
import { useEffect } from "react"

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps, EditorStateType } from '@/types/componentTypes'
import EditorPage from '@components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  AddToCartModal,
  EmailReminderModal,
  ShareModal,
} from '@components/modals/userEditorModals'
import {
  DB_ProjectStateType,
  FIREBASE_BACKGROUND_TYPE,
  FIREBASE_FOREGROUND_COLOR_TYPE,
  FIREBASE_SVG_TYPE,
  DB_StyleObjectType,
} from '_backend/functions/src/constants/types'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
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

const getInspirationPaths = async () => {
  const q = query(
    collection(
      getDB(),
      FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
    )
  )

  const inspirationPaths: any[] = []
  const querySnapshot = await getDocs(q)
  querySnapshot.forEach((doc: any) => {
    // doc.data() is never undefined for query doc snapshots
    inspirationPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'de',
      },
    })
    inspirationPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'se',
      },
    })
    inspirationPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: 'en',
      },
    })
    inspirationPaths.push({
      params: {
        id: 'projectID=' + doc.id,
        locale: '',
      },
    })
    inspirationPaths.push({
      params: {
        id: 'bg',
      },
    })
  })

  return inspirationPaths
}

const getUserProjectPaths = async () => {
  const q = query(
    collection(getDB(), FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION)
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
      ? FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION
      : FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION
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
      FIRESTORE_COLLECTION.DEFAULT_EDITOR_TEMPLATE_COLLECTION,
      id as string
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

  // If everything is fine get the locales
  const messages = await getDoc(
    doc(getDB(), 'locales', locale ? (locale as string) : 'en')
  )
  if (!messages.exists()) {
    return {
      notFound: true,
    }
  }

  const loc = messages.data()

  let styleRef: any = null

  styleRef = collection(getDB(), FIRESTORE_COLLECTION.STYLES_ALL_COLLECTION)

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
  let segmentation: any = {}
  for (const style of styleSnap.docs) {
    const data = style.data() as any
    if (data.styleID === 'deeplab') {
      segmentation['deeplab'] = data
    } else {
      styles[data.styleID] = {
        ...new_Redux_EditorState.style?.options[data.styleID],
        ...data,
      }
    }
  }

  const projectEditorState = docSnap.data() as DB_ProjectStateType

  if (isInspiration) {
    new_Redux_EditorState = {
      ...projectEditorState,
      inspirationID: isInspiration ? projectID : null,
      projectID: !isInspiration ? projectID : null,
      adjustments: projectEditorState.adjustments || null,
      inspirationName: projectEditorState.inspirationName || "",
      texts: projectEditorState.texts || null,
      style: {
        ...projectEditorState.style,
        options: {
          ...styles,
          color: projectEditorState?.style?.options?.color as FIREBASE_FOREGROUND_COLOR_TYPE || null,
        },
      },
      background: {
        ...(docSnap.data().background as FIREBASE_BACKGROUND_TYPE),
        options: {
          ...docSnap.data().background?.options,
          deeplab: {
            ...segmentation.deeplab,
            ...docSnap.data().background?.options?.deeplab,
            currencies: segmentation.deeplab?.currencies || null,
            value: new_Redux_EditorState.background?.options?.deeplab?.value || null,
          },
          svgurl: {
            ...(docSnap.data().background?.options?.svgurl as FIREBASE_SVG_TYPE),
            value: new_Redux_EditorState.background?.options?.svgurl?.value || null,
          },
        },
      },
      last_modified: Date.now()
    }
  }

  if (!new_Redux_EditorState) {
    return {
      notFound: true
    }
  }
  const pageMode = projectID.includes('_inspiration')
    ? EDITOR_MODES.INSPIRATION_TEMPLATE
    : EDITOR_MODES.EDITOR
  let editorSettings = new_Redux_EditorState
  if (pageMode === EDITOR_MODES.INSPIRATION_TEMPLATE && !new_Redux_EditorState.inspirationID) {
    // this fixes compatibility issues with older projects
    new_Redux_EditorState["inspirationID"] = projectID;
  }

  return {
    props: {
      backgroundEditorTemplate: new_Redux_EditorState,
      projectOrInspirationID: projectID ? projectID : false,
      mode: pageMode,
      translations: loc,
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
