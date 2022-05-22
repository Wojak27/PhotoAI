import { GetServerSidePropsContext } from 'next'
import { doc, getDoc } from 'firebase/firestore'
// import { useSession } from 'next-auth/react'

// Local imports
import Protected from '@admin-components/protected'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { FIREBASE_PATH } from '@constants/routes'
import { EditorProps } from '@/types/componentTypes'
import EditorPage from '@components/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import type { EditorMode } from '@/types/componentTypes'
import { useSession } from '@providers/auth_provider'

function all_compositions(props: EditorProps) {
  // const { data: session, status } = useSession()
  const session = useSession()
  return (
    <Protected>
      <EditorPage {...props} session={session} compositionCreator={true} />
    </Protected>
  )
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { id, projectID, locale } = context.query
  createFirebaseApp()

  let docRef: any = null

  if (projectID) {
    // TODO: Fix this for compositions
    // project exists, get it from firestore
    docRef = doc(
      getDB(),
      FIREBASE_PATH.USER_PROJECTS_COLLECTION,
      projectID as string
    )
  } else {
    if ((id as string) !== EDITOR_MODES.COMPOSITION_CREATOR) {
      return {
        notFound: true,
      }
    }

    docRef = doc(
      getDB(),
      FIREBASE_PATH.DEFAULT_EDITOR_TEMPLATE_COLLECTION,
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
  console.log('messages', messages.data())

  return {
    props: {
      editorSettings: docSnap.data(),
      fromCookie: projectID ? projectID : false,
      mode: EDITOR_MODES.COMPOSITION_CREATOR,
      loc,
    }, // will be passed to the page component as props
  }
}

all_compositions.auth = true

export default all_compositions
