import React from 'react'
import { NextPage } from 'next'
import { GetServerSidePropsContext } from 'next'
import { doc, getDoc, query } from 'firebase/firestore';
import { useRouter } from 'next/router'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import EditorComponent from 'components/editor_page/editor_component/editor_component'
import { EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { DB_ProjectStateType } from '../../_backend/functions/src/constants/DB_TYPES';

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
      <EditorComponent editorPrintSettings={editorSettings} print={true} />
    </div>
  )
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const { id } = context.query
  let params = context.query
  createFirebaseApp()

  let docRef: any = null

  if (id) {
    const i = (id as string).split('_')[1]
    if (i === EDITOR_MODES.EDITOR) {
      docRef = doc(
        getDB(),
        FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS,
        id as string
      )
    } else if (i.includes('inspirationfinal')) {
      docRef = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
        (id as string).split('final')[0]
      )
    } else if (i.includes('inspiration')) {
      docRef = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION,
        id as string
      )
    }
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
  const projectSettings =  docSnap.data() as DB_ProjectStateType;
  if(params?.pdfStyle){
    projectSettings.style.options[projectSettings.style.selected] = {
      ...projectSettings.style.options[projectSettings.style.selected],
      value: params.pdfStyle as string
    }
  }

  // Will only be the case if the depth is applied
  if(params?.pdfBackgroundStyle && projectSettings.background.options.background2?.value){
    projectSettings.style.options[projectSettings.background.options.background2.value] = {
      ...projectSettings.style.options[projectSettings.background.options.background2.value],
      value: params.pdfBackgroundStyle as string
    }
  }

  return {
    props: {
      editorSettings: projectSettings,
      mode: EDITOR_MODES.EDITOR,
    }, // will be passed to the page component as props
  }
}

export default PrintPage
