import { NextPage } from 'next'
import { GetServerSidePropsContext } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot } from 'firebase/firestore'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps } from '@/types/componentTypes'
import { FIREBASE_PATH } from '@constants/routes'
import EditorPage from '@components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import type { EditorMode } from '@/types/componentTypes'

// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<EditorProps> = (props) => {
  return (
    <div style={{ paddingTop: '80px' }}>
      <EditorPage {...props} />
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
        id: "projectID=" + doc.id,
        locale: "de"
      }
    })
    inspirationPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: "se"
      }
    })
    inspirationPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: "en"
      }
    })
    inspirationPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: ""
      }
    })
    inspirationPaths.push({
      params: {
        id: "bg"
      }
    })

  })

  // console.log("inspiration Paths: ")
  // inspirationPaths.forEach((path: any) => {
  //   console.log(JSON.stringify(path))
  // }
  // )
  return inspirationPaths
}

const getUserProjectPaths = async () => {
  const q = query(
    collection(getDB(), FIREBASE_PATH.USER_PROJECTS_COLLECTION)
  )

  const userProjectPaths: any[] = []
  const querySnapshot = await getDocs(q)
  querySnapshot.forEach((doc: any) => {
    // doc.data() is never undefined for query doc snapshots
    userProjectPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: "de"
      }
    })
    userProjectPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: "se"
      }
    })
    userProjectPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: "en"
      }
    })
    userProjectPaths.push({
      params: {
        id: "projectID=" + doc.id,
        locale: ""
      }
    })
    userProjectPaths.push({
      params: {
        id: "bg"
      }
    })

  })

  // console.log("user project Paths: ")
  // userProjectPaths.forEach((path: any) => {
  //   console.log(JSON.stringify(path))
  // }
  // )
  return userProjectPaths
}

export async function getStaticPaths({ locales }: any) {
  const pathsInspirations = await getInspirationPaths();
  const pathsUserProjects = await getUserProjectPaths();
  const paths = [...pathsInspirations, ...pathsUserProjects];
  console.log("paths: " + paths)
  return {
    paths: paths,
    fallback: true,
  };
}

export async function getStaticProps(context: any) {
  const { locale } = context
  console.log("context:", context)
  const id = context.params.id
  console.log("ID:", id)
  let projectID = "";
  if (id?.includes("projectID")) {
    projectID = (id as string).split("=")[1]
  }
  console.log("projectID:", projectID)
  console.log("id:", id, "projectID", projectID)
  createFirebaseApp()

  let docRef: DocumentReference;

  if (projectID) {
    // project exists, get it from firestore
    const path = projectID.includes('inspiration') ? FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION :
      FIREBASE_PATH.USER_PROJECTS_COLLECTION
    console.log("path:", path)
    docRef = doc(
      getDB(),
      path,
      projectID as string
    )
    const docSnap: DocumentSnapshot = await getDoc(docRef)
    console.log("docRef:", docSnap.data())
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

  styleRef = collection(
    getDB(),
    FIREBASE_PATH.STYLES_ALL_COLLECTION
  )

  if (!styleRef) {
    return {
      notFound: true,
    }
  }
  let styles: any = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  let segmentation: any = {}
  for (const style of styleSnap.docs) {
    const data = style.data() as any
    if (data.styleID === "deeplab") {
      segmentation["deeplab"] = data
    } else {
      styles[data.styleID] = data
    }
  }

  const editorSettings: any = {
    ...docSnap.data(),
    style: {
      ...docSnap.data().style,
      options: {
        ...styles,
        color: docSnap.data().style.options.color,
        none: '',
      },

    },
    background: {
      ...docSnap.data().background,
      options: {
        ...docSnap.data().background.options,
        deeplab: {
          ...docSnap.data().segmentation?.options?.deeplab,
          value: "",
        },
        svgurl: {}

      }
    },
  }


  if (editorSettings.segmentation) {
    editorSettings.background = {
      ...editorSettings.background,
      options: {
        ...editorSettings.background.options,
        deeplab: {
          ...editorSettings.segmentation?.options?.deeplab,
          value: "",
        },
        svgurl: {}

      }

    }
    delete editorSettings.segmentation
    delete editorSettings.background.options.svgurl
  }

  return {
    props: {
      editorSettings: editorSettings,
      fromCookie: projectID ? projectID : false,
      isInspiration: projectID.includes("inspiration"),
      mode: 'bg',
      loc,
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
