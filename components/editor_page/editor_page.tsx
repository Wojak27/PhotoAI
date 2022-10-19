import { useEffect, useState, useRef, useReducer, useCallback } from 'react'
import Head from 'next/head'
import ImageNext from 'next/image'
import { Modal } from 'react-bootstrap'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { getFirestore, doc } from 'firebase/firestore';
import _ from 'lodash'

// Local imports
import PropertiesComponent from './editor_component/properties_component'
import EditorComponent from './editor_component/editor_component'
import {
  EditorProps,
  EditorStateType,
  ModalHooksType,
} from '@/types/componentTypes'
import useIsEditorDesktop from 'hooks/useIsEditorDesktop'
import { useDocument } from 'react-firebase-hooks/firestore';
import { Button } from '@artsifai'

// Styles
import styles from '@styles/Editor.module.scss'

import { useSession } from '@providers/auth_provider'
import { EDITOR_MODES } from '@constants/projectConstants'
import { useModalHooks } from '@providers/modal_provider'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import RefProvider, { useRefs } from '@providers/ref_provider'
import { FIREBASE_FOREGROUND_TYPE, FIREBASE_BACKGROUND_TYPE, DB_ProjectStateType } from '@backend_types'
import { ACTIONS_EDITOR, EditorPageStateType } from '@redux/actions'
import { API_Editor_SaveInspirationProject } from '@redux/api_endpoints/editor.api.endpoint'
import { initEditorSettings, EditorInitAction, onHandleInspirationChange as onHandle_Merge_EditorStates, escFunction, onDragElement, setIsCanvasLoading, onReturnEditorInitAction } from '@redux/helper_functions/editor.helper'
import { useAppSelector, useAppDispatch } from '@redux/store'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FIRESTORE_COLLECTION } from '@backend_constants'

export default function EditorPage({
  backgroundEditorTemplate,
  projectOrInspirationID,
  translations,
  mode,
}: EditorProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )
  const pageState: EditorPageStateType = useAppSelector(
    state => state.editor.pageState
  )
  const CURRENT_CANVAS_STATE = editorState.ACTIVE_EDITOR_STATE
  const firebaseForeground: FIREBASE_FOREGROUND_TYPE | undefined =
    CURRENT_CANVAS_STATE?.style
  const firebaseBackground: FIREBASE_BACKGROUND_TYPE | undefined =
    CURRENT_CANVAS_STATE?.background
  const dispatch = useAppDispatch()
  const isDesktop = useIsEditorDesktop(editorState)
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')
  const session = useSession()
  const canvasProperties = useCanvasUniformSize(null, editorState)
  const router = useRouter()

  const initEditor = async ({ downloadOriginalImage }: { downloadOriginalImage: boolean }) => {
    const inspirationOrEmptyProjectState = backgroundEditorTemplate
    initEditorSettings(
      projectOrInspirationID,
      backgroundEditorTemplate,
      inspirationOrEmptyProjectState,
    )
  }

  const [snapshot, loading, error] = CURRENT_CANVAS_STATE?.projectID
    ? useDocument(doc(getDB(), FIRESTORE_COLLECTION.USER_PROJECTS_COLLECTION + "/" + CURRENT_CANVAS_STATE.projectID))
    : useDocument(doc(getDB(), FIRESTORE_COLLECTION.ADMIN_FINAL_INSPIRATIONS_COLLECTION + "/" + CURRENT_CANVAS_STATE?.inspirationID))
  useEffect(() => {
    console.log("snap: ", snapshot?.data(), " loading: ", loading, " error: ", error)
    if (!snapshot) return
    if (snapshot && !(snapshot?.data())) return
    const data: DB_ProjectStateType = snapshot.data() as any
    if (!data.inspirationID) {
      return
    }
    console.log("Updating snapshot: ", data)
    dispatch({
      type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
      payload: data
    })
  }, [snapshot, loading, error])

  useEffect(() => {
    const action: EditorInitAction = onReturnEditorInitAction({
      mode: mode,
      projectOrInspirationID: projectOrInspirationID,
      session: session
    })
    console.log("Editor init action:", action)
    //TODO: Fix the actions for the new editor
    switch (action) {
      case "bg_inspiration_change":
        {
          console.log("bg_inspiration_change")
          // if (!activeEditorState || activeEditorState.projectID && (activeEditorState.projectID as string).includes("inspiration")) {
          //   console.log("No local firebase state")
          //   dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.INSPIRATION_TEMPLATE })
          //   initEditor({ downloadOriginalImage: false })
          //   return
          // }
          // console.log("dispatch(onHandleInspirationChange(firebaseLocalState, firebaseInitialState))")
          // dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.EDITOR })
          initEditor({ downloadOriginalImage: false })
          // onHandle_Merge_EditorStates(activeEditorState, backgroundEditorTemplate)
          return
        }
      case "bg_load":
        {
          console.log("bg_load")
          initEditor({ downloadOriginalImage: false })
          return
        }
      case "inspiration_init_new":
        {
          console.log("inspiration_init_new")
          if (router.asPath.includes("inspiration_creator?projectID")) return // redirect for the updated url with the projectID
          initEditor({ downloadOriginalImage: false })
          dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.INSPIRATION_CREATOR })
          return
        }
      case "inspiration_load":
        {
          console.log("inspiration_load")
          dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.INSPIRATION_CREATOR })
          initEditor({ downloadOriginalImage: true })
          return
        }
      default:
        console.log("Do nothing: ", action)
        return
    }

  }, [router])

  useEffect(() => {
    dispatch({
      type: ACTIONS_EDITOR.SET_CANVAS_PROPERTIES,
      payload: canvasProperties,
    })
  }, [canvasProperties.canvasAspectRatio])

  useEffect(() => {
    if (isDesktop === pageState.isDesktop) return
    dispatch({ type: ACTIONS_EDITOR.SET_IS_DESKTOP, payload: isDesktop })
  }, [isDesktop])

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false)
    setIsCanvasLoading(true)

    return () => {
      document.removeEventListener('keydown', escFunction, false)
    }
  }, [])
  const { imageContainerRef, canvasRef } = useRefs()
  useEffect(() => {
    // Remove on drag listener
    if (editorState?.canvasState?.isMovingActive === false) {
      onDragElement(canvasRef, imageContainerRef, true)
    }
  }, [editorState?.canvasState?.isMovingActive])

  useEffect(() => {
    console.log(
      'firebaseForeground: ',
      firebaseForeground,
      ' firebaseBackground: ',
      firebaseBackground
    )
    console.log(
      'SetLoadingFalse: ',
      (firebaseForeground?.selected === 'color' ||
        (firebaseForeground?.options[firebaseForeground?.selected]?.value &&
          firebaseForeground?.options[firebaseForeground?.selected]?.value?.length || 0 >
          0)) &&
      (!firebaseBackground?.options.deeplab.active ||
        firebaseBackground.options.deeplab.value)
    )

    if (
      (firebaseForeground?.selected === 'color' ||
        (firebaseForeground?.options[firebaseForeground?.selected]?.value &&
          firebaseForeground.options[firebaseForeground.selected].value?.length || 0 >
          0)) &&
      ((firebaseBackground?.options.deeplab.active !== false) ||
        firebaseBackground.options.deeplab.value)
    ) {
      setIsCanvasLoading(false)
    }
  }, [
    firebaseForeground?.selected,
    firebaseBackground?.options?.deeplab?.value,
  ])

  const { canvasAspectRatio, canvasWidth, canvasHeight } = canvasProperties

  return (
    <RefProvider>
      <div
        className={`${styles.container} ${!isDesktop ? styles.containerMobile : ''
          }`}
        style={{
          flexDirection: isDesktop ? 'row' : 'column',
        }}
      >
        <Head>
          <title>Creator Artsifai</title>
          <meta name="description" content="Your photos, your art" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <EditorComponent />
        <PropertiesComponent />
        <Modal
          size="lg"
          aria-labelledby="contained-modal-title-vcenter"
          centered
          show={showThumbnailModal}
        >
          <Modal.Header closeButton>
            <Modal.Title id="contained-modal-title-vcenter">Done!</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                height: '500px',
              }}
            >
              <ImageNext
                src={thumbnailURL}
                width={500}
                height={500}
                layout="fill"
                objectFit="contain"
                placeholder="blur"
                blurDataURL="https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.vecteezy.com%2F&psig=AOvVaw1jFroaPJ3tVjuWoHjI04Kq&ust=1651862824522000&source=images&cd=vfe&ved=0CAwQjRxqFwoTCPid49iCyfcCFQAAAAAdAAAAABAK"
                onError={() => console.log('Could not load thumbnail')}
              />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              type="secondary"
              onClick={() => {
                setShowThumbnailModal(false)
              }}
            >
              Close
            </Button>
          </Modal.Footer>
        </Modal>
        {
          //Email modal
        }
        <Modal
          size="sm"
          aria-labelledby="contained-modal-title-vcenter"
          centered
          show={showEmailModal}
        >
          <Modal.Header closeButton>
            <Modal.Title id="contained-modal-title-vcenter">
              What's your email?
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <form onSubmit={handleSubmit(() => API_Editor_SaveInspirationProject())}>
              <div style={{ display: 'flex' }}>
                <input
                  placeholder="Enter email"
                  style={{
                    borderRadius: '5px',
                    height: '40px',
                    padding: '10px',
                    boxSizing: 'border-box',
                    margin: 'auto',
                    border: '1px solid rgb(140,140,140)',
                  }}
                  id="email"
                  {...register('email', {
                    required: 'required',
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: 'Entered value does not match email format',
                    },
                  })}
                  type="email"
                />

                <Button
                  type="secondary"
                  onClick={() => setShowEmailModal(false)}
                >
                  Close
                </Button>
                <button type="submit">Spara</button>
              </div>
            </form>
          </Modal.Body>
        </Modal>
      </div>
    </RefProvider>
  )
}
