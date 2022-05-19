import { GetServerSidePropsContext } from 'next'
import { doc, getDoc } from 'firebase/firestore'
import { useSession } from 'next-auth/react'

// Local imports
import Protected from '@admin-components/protected'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { FIREBASE_PATH } from '@constants/routes'
import { EditorProps } from '@/types/componentTypes'
import EditorPage from '@components/editor_page'

function all_compositions(props: EditorProps) {
  const { data: session, status } = useSession()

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
    // project exists, get it from firestore
    docRef = doc(getDB(), FIREBASE_PATH.USER_PROJECTS, projectID as string)
  } else {
    // project needst to be initiated
    const modes: Array<string> = ['composition_creator']
    if (!modes.includes(id as string)) {
      return {
        notFound: true,
      }
    }
    docRef = doc(
      getDB(),
      FIREBASE_PATH.DEFAULT_EDITOR_TEMPLATE_SETTINGS,
      id as string
    )

    docRef = doc(getDB(), FIREBASE_PATH.DEFAULT_EDITOR_TEMPLATE_SETTINGS, 'bg')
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
      loc,
    }, // will be passed to the page component as props
  }
}

all_compositions.auth = true

export default all_compositions
