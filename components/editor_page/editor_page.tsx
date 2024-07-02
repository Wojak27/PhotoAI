import { useEffect, useState, useRef, FC, ReactNode } from 'react'
import Head from 'next/head'
import { RxDot, RxDotFilled } from 'react-icons/rx'
import ImageNext from 'next/legacy/image'
import { Modal } from 'react-bootstrap'
import { useRouter } from 'next/router'
import { useForm } from 'react-hook-form'
import { doc } from 'firebase/firestore'
import _ from 'lodash'

import { useSwipeable } from 'react-swipeable'

// Local imports
import PropertiesComponent from './editor_component/properties_component'
import EditorComponent, {
  CanvasRenderComponent,
} from './editor_component/editor_component'
import {
  CanvasUnits,
  EditorProps,
  EditorStateType,
} from '@/types/componentTypes'
import { useDocument } from 'react-firebase-hooks/firestore'
import { Button } from 'components/artsifai_design'

// Styles
import styles from '@styles/Editor.module.scss'

import { useSession } from '@providers/auth_provider'
import { EDITOR_MODES } from '@constants/projectConstants'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import RefProvider, { useRefs } from '@providers/ref_provider'
import { ACTIONS_EDITOR, EditorPageStateType } from '@redux/actions'
import { API_Editor_SaveInspirationProject } from '@redux/api_endpoints/editor.api.endpoint'
import {
  initEditorSettings,
  EditorInitAction,
  onDragElement,
  setIsCanvasLoading,
  onReturnEditorInitAction,
} from '@redux/helper_functions/editor.helper'
import { useAppSelector, useAppDispatch } from '@redux/store'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import {
  DB_BACKGROUND_TYPE,
  DB_FOREGROUND_TYPE,
  DB_ProjectStateType,
} from '_backend/functions/src/constants/DB_TYPES'
import { TfiAngleLeft, TfiAngleRight } from 'react-icons/tfi'
import useMediaQuery from '@hooks/mediaquery'
import { is } from 'cypress/types/bluebird'
import Skeleton from 'react-loading-skeleton'





















export default function EditorPage({
  backgroundEditorTemplate,
  projectOrInspirationID,
  mode,
  scrollGalleryInspirations:firstRow,
}: EditorProps) {

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const editorState: EditorStateType = useAppSelector(
    (state) => state.editor.editorState
  )
  const pageState: EditorPageStateType = useAppSelector(
    (state) => state.editor.pageState
  )
  const CURRENT_CANVAS_STATE = editorState.ACTIVE_EDITOR_STATE
  const CURRENT_TEMPLATE_STATE = editorState.EDITOR_TEMPLATE
  const firebaseForeground: DB_FOREGROUND_TYPE | undefined =
    CURRENT_CANVAS_STATE?.style
  const firebaseBackground: DB_BACKGROUND_TYPE | undefined =
    CURRENT_CANVAS_STATE?.background
  const dispatch = useAppDispatch()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')
  const session = useSession()
  const canvasProperties = useCanvasUniformSize(null, editorState)
  const router = useRouter()

  useEffect(() => {
    dispatch({
      type: ACTIONS_EDITOR.SET_AVAILABLE_TEMPLATES,
      payload: firstRow,
    })
    console.log('firstRow', firstRow)
  }, [firstRow])

  const initEditor = async ({
    downloadOriginalImage,
  }: {
    downloadOriginalImage: boolean
  }) => {
    const inspirationOrEmptyProjectState = backgroundEditorTemplate
    initEditorSettings(
      projectOrInspirationID,
      backgroundEditorTemplate,
      inspirationOrEmptyProjectState
    )
  }

  const [snapshot, loading, error] = useDocument(CURRENT_CANVAS_STATE?.projectID
    ?
    doc(
      getDB(),
      FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS +
      '/' +
      CURRENT_CANVAS_STATE.projectID
    ) : doc(
      getDB(),
      FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION +
      '/' +
      CURRENT_CANVAS_STATE?.inspirationID
    )
  )
  const isLoading = useAppSelector((state) => state.editor.pageState.isLoading)
  useEffect(() => {
    if (!snapshot) return
    if (snapshot && !snapshot.data()) return
    const data: DB_ProjectStateType = snapshot.data() as any
    if (!data.inspirationID) {
      return
    }
    dispatch({
      type: ACTIONS_EDITOR.UPDATE_COMPUTED_RESOURCES,
      payload: data,
    })
  }, [snapshot, loading, error])

  useEffect(() => {
    const action: EditorInitAction = onReturnEditorInitAction({
      mode: mode,
      projectOrInspirationID: projectOrInspirationID,
      session: session,
    })
    switch (action) {
      case 'bg_inspiration_change': {
        // if (!activeEditorState || activeEditorState.projectID && (activeEditorState.projectID as string).includes("inspiration")) {
        //   dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.INSPIRATION_TEMPLATE })
        //   initEditor({ downloadOriginalImage: false })
        //   return
        // }
        // dispatch({ type: ACTIONS_EDITOR.SET_EDITOR_MODE, payload: EDITOR_MODES.EDITOR })
        initEditor({ downloadOriginalImage: false })
        // onHandle_Merge_EditorStates(activeEditorState, backgroundEditorTemplate)
        return
      }
      case 'bg_load': {
        initEditor({ downloadOriginalImage: false })
        return
      }
      case 'inspiration_init_new': {
        if (router.asPath.includes('inspiration_creator?projectID')) return // redirect for the updated url with the projectID
        initEditor({ downloadOriginalImage: false })
        dispatch({
          type: ACTIONS_EDITOR.SET_EDITOR_MODE,
          payload: EDITOR_MODES.INSPIRATION_CREATOR,
        })
        return
      }
      case 'inspiration_load': {
        dispatch({
          type: ACTIONS_EDITOR.SET_EDITOR_MODE,
          payload: EDITOR_MODES.INSPIRATION_CREATOR,
        })
        initEditor({ downloadOriginalImage: true })
        return
      }
      default:
        return
    }
  }, [router])

  const [isAdmin, setIsAdmin] = useState<boolean>(false)

  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
  }, [mode])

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

  const { imageContainerRef, canvasRef } = useRefs()
  useEffect(() => {
    // Remove on drag listener
    if (editorState?.canvasState?.isMovingActive === false) {
      onDragElement(canvasRef, imageContainerRef, true)
    }
  }, [editorState?.canvasState?.isMovingActive])

  const [showLoadingScreen, setShowLoadingScreen] = useState<boolean>(true)
  useEffect(() => {
    if (
      (firebaseForeground?.selected === 'color' ||
        (firebaseForeground?.options[firebaseForeground?.selected]?.value &&
          (firebaseForeground.options[firebaseForeground.selected].value
            ?.length || 0) > 0)) &&
      (
        firebaseForeground && firebaseBackground &&
        ((firebaseBackground.options.midas_small?.active !== true) ||
          (firebaseBackground.options.midas_small?.value &&
            (firebaseBackground.options.background2?.value &&
              firebaseForeground.options[firebaseBackground.options.background2.value]?.value))))
    ) {
      if (isLoading) {
        setIsCanvasLoading(false)
      }
    } else {
      if (!isAdmin) {
        setIsCanvasLoading(true)
      }
    }
  }, [firebaseForeground])

  useEffect(() => {
    if ((isLoading === false) || isAdmin) {
      setShowLoadingScreen(false)
    }
  }
    , [isLoading, isAdmin])



  const loadingSkeleton = <div className={`absolute 
            top-0 left-0 w-full 
            h-full flex flex-col md:flex-row md:items-start items-center align-top bg-white z-20
            md:gap-11 gap-5
            pointer-events-none 
            transition-all ease-linear 
            ${showLoadingScreen ? 'opacity-100' : 'opacity-0'}`}
    style={{
      transitionDelay: '0.5s',
      transitionDuration: '0.5s',
      justifyContent: isDesktop ? 'center' : "flex-start",
      paddingTop: isDesktop ? "80px" : "20px",
    }}
  >
    <Skeleton count={1} style={{
      height: "37.5em",
      aspectRatio: "5/6",
      borderRadius: '10px',
    }} />
    <span className='flex flex-col items-center'>
      <Skeleton count={1} style={{
        marginLeft: "0px",
        marginBottom: '10px',
        height: '5em',
        gap: '15px',
        width: isDesktop ? '22em' : '30em',
        borderRadius: '10px',
      }} />
      <Skeleton count={1} style={{
        marginLeft: "0px",
        marginBottom: '10px',
        height: '22em',
        gap: '15px',
        width: isDesktop ? '22em' : '30em',
        borderRadius: '10px',
      }} />
      <Skeleton count={1} style={{
        marginLeft: "0px",
        marginBottom: '10px',
        height: '5em',
        gap: '15px',
        width: isDesktop ? '22em' : '30em',
        borderRadius: '10px',
      }} />
    </span>


  </div>
  return (
    <RefProvider>
      <div className={`w-full flex justify-center ${styles.containerWrapper} relative`}>
        {/* {
          loadingSkeleton
        } */}
        <div
          className={`${styles.container} ${!isDesktop ? styles.containerMobile : ''
            } relative`}
          style={{
            flexDirection: isDesktop ? 'row' : 'column-reverse',
            transition: 'all 0.5s ease',
            height: 'calc(100vh-80px)',
            gap: '20px',
            paddingTop: isDesktop ? "80px" : "20px",
            alignItems: isDesktop ? "flex-start" : "center",
            paddingBottom: "80px",
          }}
        >
          <Head>
            <title>Creator Artsifai</title>
            <meta name="description" content="Your photos, your art" />
            <link rel="icon" href="/favicon.ico" />
          </Head>


          <span className='relative md:w-0 w-full' style={{flex:"1 1 0"}}>
            <div className={`absolute 
            top-0 left-0 right-0 bottom-0 w-full 
            h-full flex flex-col md:flex-row md:items-start items-center align-top  z-20
            md:gap-11 gap-5
            pointer-events-none
            overflow-hidden 
            transition-all ease-linear 
            ${showLoadingScreen ? 'opacity-100' : 'opacity-0'}`}
              style={{
                transitionDelay: '0.5s',
                transitionDuration: '0.5s',
              }}
            >
              <Skeleton count={1} style={{
                height: "100vh",
                width: "100vw",
                maxHeight: "100%",
                top: "-1rem",
                aspectRatio: "5/6",
                borderRadius: '10px',
              }} />
            </div>
            <PropertiesComponent firstRow={firstRow}/>
          </span>
          <span style={{ flex: isDesktop ? "1 1" : "1 1 100vw", position:"relative", width:"100%" }}>
            <div className={`absolute 
            top-0 left-0 right-0 bottom-0 w-full 
            h-full flex flex-col md:flex-row md:items-start items-center align-top  z-20
            md:gap-11 gap-5
            pointer-events-none
            overflow-hidden 
            transition-all ease-linear 
            ${showLoadingScreen ? 'opacity-100' : 'opacity-0'}`}
              style={{
                transitionDelay: '0.5s',
                transitionDuration: '0.5s',
              }}
            >
              <Skeleton count={1} style={{
                height: "100vh",
                width: "100vw",
                top: "-1rem",
                maxHeight: "100%",
                aspectRatio: "5/6",
                borderRadius: '10px',
              }} />
            </div>
            <EditorComponent />
          </span>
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
                  alt='thumbnail'
                  style={{ objectFit: 'contain' }}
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
              <form
                onSubmit={handleSubmit(() => API_Editor_SaveInspirationProject())}
              >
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
      </div>
    </RefProvider>
  )
}

export const ImageSlider: FC<{ children: ReactNode }> = ({ children }) => {
  const [current, setCurrent] = useState(0)

  const handlers = useSwipeable({
    onSwipedLeft: () => setCurrent((p) => (p === 0 ? length - 1 : p - 1)),
    onSwipedRight: () => setCurrent((p) => (p === length - 1 ? 0 : p + 1)),
    swipeDuration: 500,
    preventScrollOnSwipe: true,
    trackMouse: true
  });

  const editorState = useAppSelector((state) => state.editor.editorState)

  function isCurrentActive(index: number) {
    return current === index
  }
  const ref = useRef<HTMLDivElement>(null)
  const isDesktop = useMediaQuery('(min-width: 768px)')

  const [images, setImages] = useState<HoverImageType[]>([
    {
      src: '/shutterstock_1669666540.jpg',
      top: 0.10,
      left: 0.195,
      height: 0.46,
    },
    {
      src: '/shutterstock_679124908.jpg',
      top: 0.1,
      left: 0.485,
      height: 0.58,
    },
  ])

  const { canvasWidth, canvasHeight }: CanvasUnits = useCanvasUniformSize(
    null,
    editorState
  )

  const getCurrentImage = (currentImage: number, ref: any) => {
    let curr = currentImage
    if (curr === 0) curr = 1
    const image = images[curr - 1]
    if (!image) return null
    if (!editorState.ACTIVE_EDITOR_STATE) return
    return (
      <HoverComponent
        containerRef={ref}
        canvasHeight={canvasHeight}
        canvasWidth={canvasWidth}
        image={image}
        EDITOR_STATE={editorState.ACTIVE_EDITOR_STATE}
      />
    )
  }

  const length = images.length + 1
  return (
    <>
      <span
        className="relative w-full lg:w-auto max-w-full pb-8 lg:pb-0"
        style={{
          height: isDesktop
            ? Math.max(canvasHeight, canvasWidth) + 80
            : Math.max(canvasHeight, canvasWidth) + 130 || 400,
          width: isCurrentActive(0)
            ? isDesktop
              ? 'auto'
              : '100%'
            : Math.max(canvasHeight, canvasWidth) + 80 || 400,
        }}
        {...handlers}
      >
        <div
          className="absolute top-0 left-0 w-full h-full rounded-xl overflow-hidden  z-20 pointer-events-none transition-all ease-linear"
          style={{
            opacity: !isCurrentActive(0) ? 1 : 0,
          }}
        >
          {getCurrentImage(current, ref)}
        </div>

        <div className="absolute top-50 left-8 lg:left-10 z-30">
          <TfiAngleLeft
            size={30}
            className="cursor-pointer"
            onClick={() => setCurrent((p) => (p === 0 ? length - 1 : p - 1))}
          />
        </div>
        <div className="absolute top-50  right-8 lg:right-10 z-30">
          <TfiAngleRight
            size={30}
            className="cursor-pointer"
            onClick={() => setCurrent((p) => (p === length - 1 ? 0 : p + 1))}
          />
        </div>
        <div className="absolute bottom-6 left-[48%] flex flex-row z-30">
          {Array.from({ length }, (_, index) => {
            return (
              <span key={index}>
                {isCurrentActive(index) ? (
                  <RxDotFilled size={15} />
                ) : (
                  <RxDot size={15} />
                )}
              </span>
            )
          })}
        </div>
        <div
          className="transition-all max-w-full flex justify-center"
          style={{
            height: isDesktop
              ? Math.max(canvasHeight, canvasWidth) + 80
              : Math.max(canvasHeight, canvasWidth) + 130 || 400,
            width: isCurrentActive(0) ? Math.max(canvasHeight, canvasWidth) + 80 : "auto",
            opacity: isCurrentActive(0) ? 1 : 0,
          }}
        >
          {isCurrentActive(0) ? <>{children}</> : ''}
        </div>
      </span>
    </>
  )
}

type HoverImageType = {
  src: string
  top: number
  left: number
  height: number
  transform?: {
    perspective: string,
    rotateX: string,
    rotateY: string,
    rotateZ: string,
    translate3d: string

  }
}

function HoverComponent(props: {
  containerRef: any
  canvasHeight: number
  canvasWidth: number
  image: HoverImageType
  EDITOR_STATE: DB_ProjectStateType
}) {

  const [transform, setTransform] = useState(props.image.transform || {})
  return (
    <div
      className="w-full h-full flex justify-center items-center bg-center bg-no-repeat relative"
      style={{}}
    >
      <div
        ref={props.containerRef}
        className=" absolute top-50 left-50 z-0 aspect-square"
        style={{
          height:
            props.canvasHeight && props.canvasWidth
              ? Math.max(props.canvasHeight, props.canvasWidth) + 60
              : 400,
          transform: 'translate(0%, -50%)',
        }}
      >
        <div className="relative w-full h-full">
          <span
            className="absolute"
            style={{
              top:
                props.containerRef && props.containerRef.current
                  ? Math.min(
                    props.containerRef.current.clientWidth,
                    props.containerRef.current.clientHeight
                  ) * props.image.top
                  : 0,
              left:
                props.containerRef && props.containerRef.current
                  ? Math.min(
                    props.containerRef.current.clientWidth,
                    props.containerRef.current.clientHeight
                  ) *
                  props.image.left +
                  'px'
                  : 0,
              height:
                props.containerRef && props.containerRef.current
                  ? Math.min(
                    props.containerRef.current.clientWidth,
                    props.containerRef.current.clientHeight
                  ) * props.image.height + "px"
                  : 0,
              width:
                props.containerRef && props.containerRef.current
                  ? Math.min(
                    props.containerRef.current.clientWidth,
                    props.containerRef.current.clientHeight
                  ) *
                  props.image.height *
                  0.75 + "px"
                  : 0,
              transform: `perspective(${props.image.transform?.perspective || "0cm"}) rotateX(${props.image.transform?.rotateX || "0deg"}) rotateZ(${props.image.transform?.rotateZ || "0deg"}) rotateY(${props.image.transform?.rotateX || "0deg"})`
            }}
          >
            <CanvasRenderComponent
              maxCanvasSize={
                props.containerRef && props.containerRef.current
                  ? Math.min(
                    props.containerRef.current.clientWidth,
                    props.containerRef.current.clientHeight
                  ) * props.image.height
                  : 100
              }
              editorPrintSettings={props.EDITOR_STATE}
            />
          </span>
          <img
            src={props.image.src}
            style={{ objectFit: 'contain', width: '100%' }}
          />
        </div>
      </div>
    </div>
  )
}