import { GetServerSidePropsContext } from 'next'
import { collection, doc, getDoc, getDocs, query, QuerySnapshot } from 'firebase/firestore'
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
import { DB_ProjectStateType, DB_StyleObjectType } from '@db_types'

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
  console.log('Contextr query: ' + context.query)
  if (projectId) {
    // TODO: Fix this for inspirations
    // project exists, get it from firestore
    console.log('Project id: ' + projectId)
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
      console.log("Mode not found for id: ", id)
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

  const firebaseEditorSettings: DB_ProjectStateType = docSnap.data() as any
  let styleRef: any = null

  styleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL)

  if (!styleRef) {
    console.log("No styles ref found, return 404")
    return {
      notFound: true,
    }
  }
  let styles: DB_StyleObjectType | any = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  let segmentation: any = {}
  for (const style of styleSnap.docs) {
    const data: DB_StyleObjectType = style.data() as DB_StyleObjectType
    console.log('Current doc: ', data)
    if (data.styleID === 'deeplab') {
      segmentation['deeplab'] = {
        ...data,
        value: firebaseEditorSettings?.background?.options.deeplab?.value || null,
        active: firebaseEditorSettings?.background?.options.deeplab?.active || null,
      }
    } else {
      styles[data.styleID] = {
        ...data,
        value: firebaseEditorSettings?.style?.options[data.styleID]?.value || null,
      }
    }
  }
  firebaseEditorSettings.style!.options = {
    ...styles,
  }

  firebaseEditorSettings.background!.options = {
    ...firebaseEditorSettings.background!.options,
    ...segmentation,
  }

  // If everything is fine get the locales
  // const messages = await getDoc(
  //   doc(getDB(), 'locales', locale ? (locale as string) : 'en')
  // )
  // if (!messages.exists()) {
  //   return {
  //     notFound: true,
  //   }
  // }

  // const loc = messages.data()

  return {
    props: {
      backgroundEditorTemplate: firebaseEditorSettings || null,
      projectOrInspirationID: projectId ? projectId : false,
      mode: EDITOR_MODES.INSPIRATION_CREATOR,
      // translations: loc,
    }, // will be passed to the page component as props
  }
}

InspirationCreator.auth = true

export default InspirationCreator

