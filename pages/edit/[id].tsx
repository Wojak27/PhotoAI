import { NextPage } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot, DocumentData, CollectionReference, where, limit } from 'firebase/firestore'
import { useSelector } from 'react-redux'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps, EditorStateType } from '@/types/componentTypes'
import { FIREBASE_PATH } from '@constants/routes'
import EditorPage from '@components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import { AddToCartModal, EmailReminderModal, ShareModal } from '@components/modals/userEditorModals'
import { FirebaseStateType, FIREBASE_BACKGROUND_TYPE, FIREBASE_FOREGROUND_COLOR_TYPE, FIREBASE_SVG_TYPE, StyleObjectType } from '_backend/functions/src/constants/types'
// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<EditorProps> = (props) => {
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )

  const showAddToCartModal: boolean = useSelector(
    (state: any) => state.editor.pageState.showAddToCartModal
  )
  const showEmailModal: boolean = useSelector(
    (state: any) => state.editor.pageState.showEmailModal
  )
  const showShareModal: boolean = useSelector(
    (state: any) => state.editor.pageState.showShareModal
  )

  return (
    <div>
      <EditorPage {...props} />
      <AddToCartModal
        showAddToCartModal={showAddToCartModal}
        editorState={editorState}
      />
      <EmailReminderModal showEmailReminderModal={showEmailModal} />
      <ShareModal showShareModal={showShareModal} />
    </div>
  )
}

const getInspirationPaths = async () => {
  const q = query(
    collection(getDB(), FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION)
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
  const q = query(collection(getDB(), FIREBASE_PATH.USER_PROJECTS_COLLECTION))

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
      ? FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION
      : FIREBASE_PATH.USER_PROJECTS_COLLECTION
    docRef = doc(getDB(), path, projectID as string)
    const docSnap: DocumentSnapshot = await getDoc(docRef)
  } else {
    // project needst to be initiated

    if (id !== EDITOR_MODES.EDITOR) {
      return {
        notFound: true,
      }
    }
    docRef = doc(
      getDB(),
      FIREBASE_PATH.DEFAULT_EDITOR_TEMPLATE_COLLECTION,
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

  styleRef = collection(getDB(), FIREBASE_PATH.STYLES_ALL_COLLECTION)

  if (!styleRef) {
    return {
      notFound: true,
    }
  }
  const styles: {
    [key: string]: StyleObjectType
  } = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  let segmentation: any = {}
  for (const style of styleSnap.docs) {
    const data = style.data() as any
    if (data.styleID === 'deeplab') {
      segmentation['deeplab'] = data
    } else {
      styles[data.styleID] = data
    }
  }

  let editorSettings: FirebaseStateType = { ...(docSnap.data() as FirebaseStateType) }
  if (isInspiration) {
    editorSettings = {
      ...(docSnap.data() as FirebaseStateType),
      style: {
        ...docSnap.data().style,
        options: {
          ...styles,
          color: docSnap.data().style.options
            .color as FIREBASE_FOREGROUND_COLOR_TYPE,
          none: '',
        },
      },
      background: {
        ...(docSnap.data().background as FIREBASE_BACKGROUND_TYPE),
        options: {
          ...docSnap.data().background.options,
          deeplab: {
            ...docSnap.data().background?.options?.deeplab,
            value: '',
          },
          svgurl: {
            ...(docSnap.data().background.options.svgurl as FIREBASE_SVG_TYPE),
            value: null,
          },
        },
      },
    }
    // @ts-ignore
    delete editorSettings.background!.options.deeplab.value
    delete editorSettings.style!.options.none
  }

  // compatibility for the previous version
  // @ts-ignore
  // if (editorSettings.segmentation) {
  //   editorSettings.background = {
  //     ...editorSettings.background,
  //     options: {
  //       ...editorSettings.background.options,
  //       deeplab: {
  //         ...editorSettings.segmentation?.options?.deeplab,
  //         value: "",
  //       },
  //       svgurl: {}

  //     }

  //   }
  //   delete editorSettings.segmentation
  //   delete editorSettings.background.options.svgurl
  // }



  return {
    props: {
      firebaseInitialState: editorSettings,
      projectOrInspirationID: projectID ? projectID : false,
      mode: projectID.includes('_inspiration')
        ? EDITOR_MODES.INSPIRATION_TEMPLATE
        : EDITOR_MODES.EDITOR,
      messages: loc,
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
