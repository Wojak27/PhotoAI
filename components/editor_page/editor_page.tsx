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
  EditorStateType,
  GenericPropsFunctionType,
  ModalHooksType,
} from '@/types/componentTypes'
import useIsEditorDesktop from 'hooks/useIsEditorDesktop'
import { Button } from '@artsifai'
import { ROUTER_PATH } from '@constants/routes'
import { ADMIN_BASE_PATH } from '@constants/admin'

// Styles
import styles from '@styles/Editor.module.scss'
import {
  onDragElement,
  escFunction,
  getOrigImageFromID,
  API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase,
  onDeleteCurrentProject,
  onHandleInspirationChange,
  setIsLoading,
  EditorInitAction,
  onReturnEditorEditorAction,
  initEditorSettings,
} from '@redux/editor.thunk'
import { ACTIONS_EDITOR } from '@redux/types'
import { useSession } from '@providers/auth_provider'
import { EDITOR_MODES } from '@constants/projectConstants'
import { useModalHooks } from '@providers/modal_provider'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import RefProvider, { useRefs } from '@providers/ref_provider'
import showLeaveModal from '@components/modals/on_leave_modal'
import { useWarningOnExit } from '@hooks/useWarningOnExit'
import { FIREBASE_FOREGROUND_TYPE, FIREBASE_BACKGROUND_TYPE } from '@backend_types'

export default function EditorPage({
  firebaseInitialState,
  projectOrInspirationID,
  messages,
  mode,
}: EditorProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const firebaseLocalState = editorState.FIREBASE_STATE
  const firebaseForeground: FIREBASE_FOREGROUND_TYPE | undefined =
    firebaseLocalState?.style
  const firebaseBackground: FIREBASE_BACKGROUND_TYPE | undefined =
    firebaseLocalState?.background
  const dispatch = useDispatch()
  const isDesktop = useIsEditorDesktop(editorState)
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')
  const session = useSession()
  const canvasProperties = useCanvasUniformSize(editorState)
  const modalHooks: ModalHooksType = useModalHooks()
  const router = useRouter()

  // useEffect(() => {
  //   const init = async () => {
  //     const inspirationOrEmptyProjectState = firebaseInitialState
  //     initEditorSettings(
  //       projectOrInspirationID,
  //       firebaseInitialState,
  //       inspirationOrEmptyProjectState,
  //       modalHooks
  //     )
  //     if (
  //       (projectOrInspirationID && inspirationCreator && session) ||
  //       (projectOrInspirationID &&
  //         (editorState.projectID as string).includes('_bg'))
  //     ) {
  //       getOrigImageFromID()
  //       return
  //     }

  //     dispatch({
  //       type: ACTIONS_EDITOR.SET_EDITOR_MODE,
  //       payload: mode,
  //     })
  //     dispatch({
  //       type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
  //       payload: {
  //         saved: false,
  //       },
  //     })
  //   }

  //   if (
  //     !(
  //       editorState?.projectID &&
  //       (editorState.projectID as string).includes('_bg')
  //     )
  //   ) {
  //     init()
  //   } else {
  //     if (!firebaseState) return
  //     dispatch(onHandleInspirationChange(firebaseState, firebaseInitialState))
  //     // => { 'a': [{ 'b': 2, 'c': 3 }, { 'd': 4, 'e': 5 }] }
  //   }
  // }, [router])

  const initEditor = async ({ downloadOriginalImage }: { downloadOriginalImage: boolean }) => {
    const inspirationOrEmptyProjectState = firebaseInitialState
    initEditorSettings(
      projectOrInspirationID,
      firebaseInitialState,
      inspirationOrEmptyProjectState,
      modalHooks
    )
    if (downloadOriginalImage && !!projectOrInspirationID) {
      console.log("download original image from ID: ", projectOrInspirationID)
      await getOrigImageFromID(projectOrInspirationID as string)
      return
    }

    //   --TODO--  Don't use it
    // dispatch({
    //   type: ACTIONS_EDITOR.SET_PROJECT_SAVED,
    //   payload: {
    //     saved: false,
    //   },
    // })
  }

  useEffect(() => {
    const action: EditorInitAction = onReturnEditorEditorAction({
      mode: mode,
      projectOrInspirationID: projectOrInspirationID,
      session: session
    })
    console.log("Editor init action:", action)
    switch (action) {
      case "bg_inspiration_change":
        {
          console.log("bg_inspiration_change")
          const hasImageFile = !!editorState.imageFile
          if (hasImageFile || !firebaseLocalState || editorState.projectID && (editorState.projectID as string).includes("inspiration")) {
            console.log("No local firebase state")
            dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.INSPIRATION_TEMPLATE })
            initEditor({ downloadOriginalImage: false })
            return
          }
          console.log("dispatch(onHandleInspirationChange(firebaseLocalState, firebaseInitialState))")
          dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.EDITOR })
          dispatch(onHandleInspirationChange(firebaseLocalState, firebaseInitialState))
          return
        }
      case "bg_load":
        {
          console.log("bg_load")
          initEditor({ downloadOriginalImage: true })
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
    dispatch({ type: ACTIONS_EDITOR.SET_IS_DESKTOP, payload: isDesktop })
  }, [isDesktop])

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false)
    setIsLoading(true)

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
      setIsLoading(false)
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
            <form onSubmit={handleSubmit(() => API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase(canvasAspectRatio))}>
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
