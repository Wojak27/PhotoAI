import { NextPage } from 'next'
import { GetServerSidePropsContext } from 'next'
import { doc, getDoc } from 'firebase/firestore'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps } from '@/types/componentTypes'
import { FIREBASE_PATH } from '@constants/routes'
import EditorPage from '@components/editor_page'

// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<EditorProps> = (props) => {
  return (
    <div style={{ paddingTop: '80px' }}>
      <EditorPage {...props} />
    </div>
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

    const modes: Array<string> = ['bg', 'text']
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

export default Editor
