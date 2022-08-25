import { GetStaticPropsContext, NextPage } from 'next'
import { GetServerSidePropsContext } from 'next'
import { doc, getDoc, query, collection, getDocs, DocumentReference, DocumentSnapshot, QuerySnapshot, DocumentData } from 'firebase/firestore'

// Local imports
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { EditorProps, EditorStateType } from '@/types/componentTypes'
import { FIREBASE_PATH } from '@constants/routes'
import EditorPage from '@components/editor_page/editor_page'
import { EDITOR_MODES } from '@constants/projectConstants'
import type { EditorMode } from '@/types/componentTypes'
import { useDispatch, useSelector } from 'react-redux'
import { Modal, Spin } from 'antd'
import { ACTIONS_EDITOR, EditorPageStateType } from '@redux/types'
import style from '@styles/Editor.module.scss'
import { useEffect, useState } from 'react'
import { addToCart, onSubmit } from '@redux/editor.thunk'
import { Spinner } from 'react-bootstrap'
import { Button } from '@components/artsifai_design'
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import Div from '@components/layout'
import { AddToCartIcon } from '@components/editor_page/editor_component/properties_component'

// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<EditorProps> = (props) => {
  const editorState: EditorStateType = useSelector((state: any) => state.editor.editorState)
  const showAddToCartModal: boolean = useSelector((state: any) => state.editor.pageState.showAddToCartModal)
  const originalImage: string = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE?.style?.options?.none?.value)
  const thumbnail: string = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE?.thumbnail)

  const { canvasWidth, canvasHeight, canvasPhysicalHeight, canvasPhysicalWidth, canvasAspectRatio }: CanvasUnits = useCanvasUniformSize(editorState)
  const dispatch = useDispatch()
  console.log('editorState', editorState.FIREBASE_STATE, "firebase initial state", props.editorSettings)
  const [showOriginal, setShowOriginal] = useState(false)

  useEffect(() => {
    if (showAddToCartModal === true) {
      onSubmit(canvasAspectRatio)
    }
  }, [showAddToCartModal])
  return (
    <div style={{ paddingTop: '80px' }}>
      <EditorPage {...props} />
      <Modal visible={showAddToCartModal} closable={false} onOk={
        () => {
          dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
        }
      }
        onCancel={
          () => {
            dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
          }
        }

        footer={
          <div className={style.addToCartModalFooter}>
            <Button type="secondary" onClick={
              () => {
                dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
              }}>
              Cancel
            </Button>
            <Button type="primary" onClick={
              () => {
                addToCart()
                dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
              }}>
              Add to cart
              &nbsp;
              <AddToCartIcon />
            </Button>
          </div>
        }
      >
        <div className={style.addToCartModal}>
          <div className={style.modalHeader}>
            <h4>Add to cart 🛒</h4>
          </div>
          <div className={style.modalBody}>
            <div className={style.modalTabs}>
              <div className={`${style.Tab} ${!showOriginal ? style.active : ""}`}
                onClick={() => {
                  setShowOriginal(true)
                }}
              >
                Your picture
                <div className={`${style.indicator} ${!showOriginal ? style.active : ""}`}></div>
              </div>
              <div className={`${style.Tab} ${showOriginal ? style.active : ""}`}
                onClick={() => {
                  setShowOriginal(false)
                }} >
                Your art
                <div className={`${style.indicator} ${showOriginal ? style.active : ""}`}></div>
              </div>
            </div>
            <div className={style.modalBodyImage}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                }}
              >

                <FaAngleLeft size={40} color={"black"} />
              </div>
              <div
                className={`${style.modalBodyImageContainer} ${!showOriginal ? style.inactive : ""}`}
                style={{
                  height: "400px",
                  width: "300px",
                }}>
                <img src={originalImage} alt="original thumbnail"
                  height={400} width={400} style={{ objectFit: "contain" }} />
              </div>
              <Div show={!showOriginal} className={`${style.modalBodyImageContainer} ${showOriginal ? style.inactive : ""}`} style={{
                height: "400px",
                width: "400px",
                display: "grid",
                placeItems: "center",
                // border: "12px solid linear-gradient(180deg, rgba(2,0,36,1) 0%, rgba(70,0,0,1) 67%, rgba(0,0,0,1) 67%, rgba(128,0,0,1) 100%);",
              }}>
                {
                  thumbnail &&
                  <img src={thumbnail} alt="project thumbnail"
                    height={canvasAspectRatio < 1 ? 400 : 300} width={canvasAspectRatio < 1 ? 300 : 400} style={{ objectFit: "contain", verticalAlign: "middle", textAlign: "center" }} />
                }
                {
                  !thumbnail &&
                  <div style={{ position: "relative", width: "400px", height: "400px" }}>
                    <img src={originalImage} alt="project thumbnail"
                      height={400} width={400} style={{ objectFit: "contain" }} />
                    <div className={style.overlay}>
                      <Spinner animation="border" variant="primary" />
                    </div>
                  </div>
                }

              </Div>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                }}
              >

                <FaAngleRight size={40} color={"black"} />
              </div>
            </div>
            <div className={style.modalBodyText}>
              <p>
                Add this project to your cart to purchase it.
              </p>
            </div>
          </div>
        </div>
      </Modal >
    </div >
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

  return userProjectPaths
}

export async function getStaticPaths({ locales }: any) {
  const pathsInspirations = await getInspirationPaths();
  const pathsUserProjects = await getUserProjectPaths();
  const paths = [...pathsInspirations, ...pathsUserProjects];
  return {
    paths: paths,
    fallback: true,
  };
}

export async function getStaticProps(context: any) {
  const { locale } = context
  const id = context.params.id
  let projectID = "";
  if (id?.includes("projectID")) {
    projectID = (id as string).split("=")[1]
  }
  createFirebaseApp()

  let docRef: DocumentReference;

  if (projectID) {
    // project exists, get it from firestore
    const path = projectID.includes('inspiration') ? FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION :
      FIREBASE_PATH.USER_PROJECTS_COLLECTION
    docRef = doc(
      getDB(),
      path,
      projectID as string
    )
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
          ...docSnap.data().background?.options?.deeplab,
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

  delete editorSettings.background.options.deeplab.value;
  delete editorSettings.style.options.none;

  // Prepare the inspirations for show in the editor
  createFirebaseApp()
  const firstRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIREBASE_PATH.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/firstCol'
  )
  const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
  const rows = [firstRowSnap]
  const firstRowData: any = []
  rows.forEach((row: DocumentSnapshot, index: any) => {
    if (row.exists()) {
      row.data().inspirations.forEach((inspiration: any) => {
        const data = inspiration
        if (data) {
          if (index === 0) {
            firstRowData.push({
              src: data.thumbnail,
              price: '59',
              buttonText: 'My button',
              id: data.id,
              data: data,
            })
          }
        }
      })
    }
  }
  )

  return {
    props: {
      editorSettings: editorSettings,
      fromCookie: projectID ? projectID : false,
      isInspiration: projectID.includes("inspiration"),
      inspirationsRow: firstRowData,
      mode: 'bg',
      loc,
    }, // will be passed to the page component as props
    revalidate: 1,
  }
}

export default Editor
