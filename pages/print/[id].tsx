import React from 'react'
import { NextPage } from 'next'
import { GetServerSidePropsContext } from 'next'
import { doc, getDoc } from 'firebase/firestore'
import { useRouter } from 'next/router'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import EditorComponent from '@components/editor_component'
import { EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'

const PrintPage: NextPage<{ editorSettings: any }> = ({ editorSettings }) => {
  const router = useRouter()
  return (
    <div
      style={{
        height: '100vh',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <EditorComponent
        editorPrintSettings={editorSettings}
        mode={(router.query.id as string).split('_')[1] as EditorMode}
        print={true}
      />
    </div>
  )
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { id } = context.query
  createFirebaseApp()

  let docRef: any = null

  if (id) {
    // project exists, get it from firestore
    docRef = doc(getDB(), 'userEditorSettings', id as string)
  } else {
    // id must exist

    return {
      notFound: true,
    }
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

  return {
    props: {
      editorSettings: docSnap.data(),
      mode: EDITOR_MODES.EDITOR,
    }, // will be passed to the page component as props
  }
}

export default PrintPage
