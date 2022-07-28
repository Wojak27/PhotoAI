import { useEffect, useState, useRef, useReducer, useCallback } from 'react'
import Head from 'next/head'
import ImageNext from 'next/image'
import { Modal } from 'react-bootstrap'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import _ from 'lodash'

// Local imports
import PropertiesComponent from './editor_component/properties_component'
import EditorComponent from './editor_component/editor_component'
import {
  EditorMode,
  EditorProps,
  GenericPropsFunctionType,
} from '@/types/componentTypes'
import useIsEditorDesktop from 'hooks/useIsEditorDesktop'
import { Button } from '@artsifai'
import { initEditorSettings } from '@redux/reducers/editor.slice'
import { ROUTER_PATH } from '@constants/routes'
import { ADMIN_BASE_PATH } from '@constants/admin'

// Styles
import styles from '@styles/Editor.module.scss'
import {
  createProjectId,
  showInspirationModal,
  dragElement,
  escFunction,
  getOrigImageFromID,
  onSubmit,
  deleteCurrentProject,
  handleInspirationChange,
} from '@redux/editor.thunk'
import { ACTIONS_EDITOR, ModalHooksType } from '@redux/types'
import { useSession } from '@providers/auth_provider'
import { EDITOR_MODES } from '@constants/projectConstants'
import { useModalHooks } from '@providers/modal_provider'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import RefProvider, { useRefs } from '@providers/ref_provider'
import showLeaveModal from '@components/modals/on_leave_modal'
import { useWarningOnExit } from '@hooks/useWarningOnExit'

export default function EditorPage({
  editorSettings: firebaseInitialState,
  fromCookie,
  messages,
  isInspiration,
  mode,
}: EditorProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const editorState = useSelector((state: any) => state.editor.editorState)
  const isImageDropped: boolean = useSelector((state: any) => state.editor.editorState.canvasState.imageDropped || true)
  const isProjectSaved: boolean = useSelector((state: any) => state.editor.pageState.saved)
  const dispatch = useDispatch()
  const isDesktop = useIsEditorDesktop(editorState)
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')
  const session = useSession()
  const canvasProperties = useCanvasUniformSize(editorState)
  const modalHooks: ModalHooksType = useModalHooks()
  const [imageDropped, setImageDropped] = useState<boolean>(false)
  // useWarningOnExit(imageDropped && !isProjectSaved, "Do you want to leave? Changes might be lost.", deleteCurrentProject)
  useEffect(() => {
    if (isImageDropped) {
      setImageDropped(true)
    }
  }, [isImageDropped])

  useEffect(() => {
    dispatch({ type: ACTIONS_EDITOR.SET_SESSION, payload: session })
  }, [session])

  useEffect(() => {
    dispatch({
      type: ACTIONS_EDITOR.SET_CANVAS_PROPERTIES,
      payload: canvasProperties,
    })
  }, [canvasProperties.canvasAspectRatio])

  useEffect(() => {
    dispatch({ type: ACTIONS_EDITOR.SET_IS_DESKTOP, payload: isDesktop })
  }, [isDesktop])

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false)

    return () => {
      document.removeEventListener('keydown', escFunction, false)
    }
  }, [])
  const { imageContainerRef, canvasRef } = useRefs()
  useEffect(() => {
    // Remove on drag listener
    if (editorState?.isMovingActive === false) {
      dragElement(canvasRef, imageContainerRef, true)
    }
  }, [editorState.isMovingActive])

  const showEmailSignupModal: GenericPropsFunctionType = () => {
    setShowEmailModal(true)
  }

  useEffect(() => {

    const init = async () => {
      console.log("Init editor settings: ", fromCookie, firebaseInitialState)
      initEditorSettings(fromCookie, firebaseInitialState, modalHooks)
      console.log("from cookie:" + fromCookie, "isInspiration:", isInspiration)
      if (fromCookie && (isInspiration && session)) {
        getOrigImageFromID()
        return
      }

      dispatch({
        type: ACTIONS_EDITOR.SET_EDITOR_MODE,
        payload: mode,
      })
      dispatch({
        type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
        payload: {
          saved: false
        },
      })
    }
    if (!editorState.projectID.includes("_bg")) {
      init()
    } else {

      dispatch(handleInspirationChange(editorState.FIREBASE_STATE, firebaseInitialState))
      // => { 'a': [{ 'b': 2, 'c': 3 }, { 'd': 4, 'e': 5 }] }
    }
  }, [])

  if (!editorState.FIREBASE_STATE) {
    return <div>Loading...</div>
  }

  return (
    <RefProvider>
      <div
        className={`${styles.container} ${!isDesktop ? styles.containerMobile : ""}`}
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
              onClick={() => setShowThumbnailModal(false)}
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
            <form onSubmit={handleSubmit(onSubmit)}>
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
