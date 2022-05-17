import React, {
  useEffect,
  useState,
  FC,
  useRef,
  useReducer,
  useCallback,
} from 'react'
import Head from 'next/head'
import { NextPage } from 'next'
import ImageNext from 'next/image'
import { Modal } from 'react-bootstrap'
import { Button } from '@/artsifai'
import styles from '../../styles/Editor.module.scss'
import PropertiesComponent from '../../components/properties_component'
import EditorComponent from '../../components/editor_component'
import { useRouter } from 'next/router'
import useIsEditorDesktop from 'hooks/useIsEditorDesktop'
import { useDispatch, useSelector } from 'react-redux'
import { createCart, addItemToCart } from '../../redux/reducers/cart.slice'
import { useCookies } from 'react-cookie'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import { editorReducer, ACTIONS } from 'reducers/reducers'
import { GetServerSidePropsContext } from 'next'
import { generateEditorProperties } from '../../components/helper_components'
import { loadImage } from 'helper_functions/functions'
import { ToastContainer, toast } from 'react-toastify'
import useCanvasUniformSize, { CanvasUnits } from 'hooks/useCanvasUniformSize'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { v1 as uuidv1 } from 'uuid'
import { EditorMode, EditorState } from 'types/componentTypes'
import { FIREBASE_PATH } from '@/constants/routes'

// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<{
  editorSettings: any
  fromCookie: boolean | string
  messages: any
}> = ({ editorSettings, fromCookie, messages }) => {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()
  const initReducerState: EditorState = {
    imageDropped: fromCookie ? true : false,
    windowRatio: 1,
    isLoading: false,
    isMoving: false,
    isMovingActive: false,
    isResizing: false,
    drawing: {
      isDrawingActive: false,
      isDrawing: false,
      lineWidth: 50,
      lineColor: '#ffffff',
      lineOpacity: 1,
    },
    imageFile: '',
    originalImageFile: '',
    projectID: fromCookie ? fromCookie : false,
    refs: {
      imagePainterRef: useRef<HTMLCanvasElement>(null),
      canvasButtonsRef: useRef<HTMLDivElement>(null),
      printRef: useRef<HTMLDivElement>(null),
      ctxRef: useRef<CanvasRenderingContext2D>(null),
      imageContainerRef: useRef<HTMLDivElement>(null),
      componentRef: useRef<HTMLDivElement>(null),
    },
    FIREBASE_STATE: editorSettings,
  }
  const cartID = useSelector((state: any) => state.cart.cartID)
  const cartCount = useSelector((state: any) => state.cart.count)
  const [cookies, setCookie] = useCookies(['cart'])
  const dispatchRedux = useDispatch()
  const [editorState, dispatch] = useReducer(editorReducer, initReducerState)
  const isDesktop = useIsEditorDesktop(editorState)
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false)
  const [showThumbnailModal, setShowThumbnailModal] = useState<boolean>(false)
  const [thumbnailURL, setThumbnailURL] = useState<string>('')
  const notify = () =>
    toast('Something went wrong, try again', {
      position: 'top-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    })

  const escFunction = useCallback((event) => {
    if (event.key === 'Escape') {
      dispatch({ type: ACTIONS.INACTIVATE_ALL_CANVAS_BUTTONS, payload: false })
    }
  }, [])

  useEffect(() => {
    document.addEventListener('keydown', escFunction, false)

    return () => {
      document.removeEventListener('keydown', escFunction, false)
    }
  }, [])

  const getServerSideContent = (
    key: string,
    modelName: string
  ): Promise<any> => {
    if (!modelName) throw new Error('Model name is not defined')
    if (!key) throw new Error('Key is not defined')
    if (!editorState.imageFile) throw new Error('Image is not defined')
    if (key === 'style' && modelName === 'none') {
      dispatch({
        type: ACTIONS.SET_IMAGE_FILE,
        payload: editorState.originalImageFile,
      })
      return Promise.resolve()
    }
    if (modelName === 'none') {
      return Promise.resolve()
    }
    setIsLoading(true)
    // TODO: implement the model inference before you set the state to the new selection
    if (
      editorState.FIREBASE_STATE[key]?.options[modelName] &&
      editorState.FIREBASE_STATE[key]?.options[modelName] !== ''
    ) {
      setIsLoading(false)
      return Promise.resolve(
        editorState.FIREBASE_STATE[key]?.options[modelName]
      )
    }

    const formData = new FormData()
    formData.append(
      'image',
      editorState.originalImageFile,
      editorState.originalImageFile.name
    )
    formData.append('projectID', editorState.projectID)
    let params = {}
    if (key === 'segmentation') {
      params = {
        segmentation: modelName,
      }
    } else if (key === 'style') {
      params = {
        style: modelName,
      }
    }
    formData.append('params', JSON.stringify(params))
    let response: any = null
    const source: any = axios.CancelToken.source()

    setTimeout(() => {
      if (response === null) {
        source.cancel()
      }
    }, 300 * 1000) // connection timeout here in ms (5 seconds)

    response = axios
      .post('/compute/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Connection: 'keep-alive',
        },
        cancelToken: source.token,
        timeout: 300 * 1000,
      })
      .then(async (response) => {
        await loadImage(response.data.resurl)
        setFirebaseState(key, {
          key2: modelName,
          data: response.data.resurl as string,
        })
        if (key === 'style') {
          dispatch({
            type: ACTIONS.SET_IMAGE_FILE,
            payload: response.data.resurl as string,
          })
        }
        setIsLoading(false)
      })
      .catch((e: any) => {
        notify()
        setIsLoading(false)
      })
    return response
  }

  const handleImageDrop = (e: string) => {
    dispatch({ type: ACTIONS.SET_ORIGINAL_IMAGE_FILE, payload: e })
    saveImageToFirebaseStorage('style', 'none', e)
  }

  const saveImageToFirebaseStorage = (
    key: string,
    option: string,
    file: any
  ) => {
    const formData = new FormData()
    formData.append('image', file, file.name)
    formData.append('projectID', editorState.projectID)
    for (var value of formData.values() as any) {
      console.log(value)
    }
    return axios
      .post('/api/upload_image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: '*/*',
          Connection: 'keep-alive',
        },
      })
      .then((res) => {
        console.log('res.data.url', option, res.data.resurl)
        setFirebaseState(key, { key2: option, data: res.data.resurl as string })
        saveUserStateToFirebase(
          editorState.projectID,
          editorState.FIREBASE_STATE
        )
      })
  }

  const setIsLoading = (isLoading: boolean) => {
    dispatch({ type: ACTIONS.SET_IS_LOADING, payload: isLoading })
  }

  const onActivateDrawing = () => {
    // dispatch({
    //   type: ACTIONS.SET_DRAWING_ACTIVE,
    //   payload: !editorState.drawing.isDrawingActive,
    // })
  }

  const initNewCanvasContext = () => {
    // const canvas = editorState.refs.imagePainterRef.current
    // const ctx = canvas.getContext('2d')
    // ctx.lineCap = 'round'
    // ctx.lineJoin = 'round'
    // ctx.globalAlpha = editorState.drawing.lineOpacity
    // ctx.strokeStyle = editorState.drawing.lineColor
    // ctx.lineWidth = editorState.drawing.lineWidth
    // ctx.translate(0.1, 0.1)
    // ctx.imageSmoothingEnabled = true
    // dispatch({ type: ACTIONS.SET_CTXREF, payload: ctx })
  }

  // useEffect(() => {
  //   if (!editorState.drawing.isDrawingActive) {
  //     dispatch({ type: ACTIONS.SET_CTXREF, payload: null })
  //     return
  //   }
  //   initNewCanvasContext()
  // }, [editorState.drawing.isDrawingActive])

  // Function for starting the drawing
  const onStartDrawing = (e: any) => {
    // editorState.refs.ctxRef.current.beginPath()
    // editorState.refs.ctxRef.current.translate(0.1, 0.1)
    // editorState.refs.ctxRef.current.moveTo(
    //   e.nativeEvent.offsetX,
    //   e.nativeEvent.offsetY
    // )
    // dispatch({ type: ACTIONS.SET_IS_DRAWING, payload: true })
  }

  // const extractCanvasImageAndUpload = () => {
  //   const canvas = editorState.refs.imagePainterRef.current
  //   // canvas.style.display ="none";
  //   const uploadToFirebase = (saveCanvas: any) => {
  //     saveCanvas.toBlob((blob: Blob) => {
  //       console.log('blob', blob)
  //       let file = new File([blob], `${editorState.projectID}_extramask.png`, {
  //         type: 'image/png',
  //       })
  //       saveImageToFirebaseStorage('imagePos', 'eraser', file)
  //       console.log('Extracting image...', file)
  //     }, 'image/png')
  //     saveCanvas.remove()
  //   }

  //   let image = new Image()
  //   image.crossOrigin = 'anonymous'
  //   image.src = canvas.toDataURL('image/png', 1.0)
  //   image.onload = () => {
  //     let np = require('numjs')
  //     let img = np.images.read(image)
  //     img = np.subtract(img, np.ones(img.shape).multiply(255)).multiply(-1)
  //     if (editorState?.FIREBASE_STATE?.imagePos?.options?.eraser) {
  //       const img2 = new Image()
  //       img2.crossOrigin = 'anonymous'
  //       img2.src = editorState.FIREBASE_STATE.imagePos.options.eraser
  //       img2.onload = () => {
  //         let image2 = np.images.read(img2)
  //         image2 = np
  //           .subtract(image2, np.ones(img.shape).multiply(255))
  //           .multiply(-1)
  //         image2 = np.subtract(image2, img).multiply(-1)
  //         image2 = np.clip(image2, 0, 255)
  //         let imgContainer = document.createElement('canvas')
  //         imgContainer.width = image2.shape[1]
  //         imgContainer.height = image2.shape[0]
  //         np.images.save(image2, imgContainer)
  //         console.log('on load')
  //         uploadToFirebase(imgContainer)
  //       }
  //     } else {
  //       let imgContainer = document.createElement('canvas')
  //       imgContainer.width = img.shape[1]
  //       imgContainer.height = img.shape[0]
  //       np.images.save(img, imgContainer)
  //       uploadToFirebase(imgContainer)
  //     }
  //   }
  // }

  // Function for ending the drawing
  const onEndDrawing = () => {
    // editorState.refs.ctxRef.current.closePath()
    // extractCanvasImageAndUpload()
    // dispatch({ type: ACTIONS.SET_IS_DRAWING, payload: false })
  }

  const onDraw = (e: any) => {
    // if (!editorState.drawing.isDrawing) {
    //   return
    // }
    // console.log(
    //   'Drawing: ',
    //   editorState.drawing.isDrawing,
    //   e.nativeEvent.offsetX,
    //   e.nativeEvent.offsetY
    // )
    // editorState.refs.ctxRef.current.lineTo(
    //   e.nativeEvent.offsetX,
    //   e.nativeEvent.offsetY
    // )
    // editorState.refs.ctxRef.current.stroke()
  }

  const setFirebaseState = (
    key1: any,
    props: {
      key2?: any
      data: any
      selected?: boolean
      value?: boolean | string
      checkbox?: boolean
      sync?: boolean
    }
  ) => {
    console.log('props, data', props.data)
    let temp = Object.assign({}, editorState.FIREBASE_STATE)
    if (props.key2 && props.value) {
      if (typeof props.value === 'string') {
        temp[key1].options[props.key2][props.value] = props.data
      } else {
        console.log('Correct')
        temp[key1].options[props.key2].value = props.data
      }
    } else if (props.key2) {
      temp[key1].options[props.key2] = props.data
    } else if (props.selected) {
      temp[key1].selected = props.data
    } else if (props.checkbox) {
      temp[key1].checkbox.value = props.data
    } else {
      temp[key1] = props.data
    }
    console.log('incorrect')
    dispatch({ type: ACTIONS.SET_FIREBASE_STATE, payload: temp })
    if (props.sync) {
      saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
    }
  }

  const updateImagePosition = (left: string, top: string) => {
    setFirebaseState('imagePos', { key2: 'position', data: top, value: 'top' })
    setFirebaseState('imagePos', {
      key2: 'position',
      data: left,
      value: 'left',
    })
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
  }

  const onImageRotate = () => {
    setFirebaseState('imagePos', {
      key2: 'rotate',
      data: !editorState.FIREBASE_STATE.imagePos.options.rotate,
    })
    dispatch({
      type: ACTIONS.SET_IMAGE_ROTATE,
      payload: !editorState.FIREBASE_STATE.imagePos.options.rotate,
    })
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
  }

  const onResetPosition = () => {
    onImageDragActivated(true)
    onImageResize(1, true)
  }

  const onImageResize = (value: number | boolean, save?: boolean) => {
    if (value === true) {
      dispatch({ type: ACTIONS.SET_IMAGE_RESIZING, payload: true })
      return
    }
    setFirebaseState('imagePos', { key2: 'scale', data: value, value: true })
    if (save) {
      saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
    }
  }

  useEffect(() => {
    // Remove on drag listener
    if (
      editorState.refs.componentRef.current &&
      editorState?.isMovingActive === false
    ) {
      dragElement(editorState.refs.componentRef.current, true)
    }
  }, [editorState.isMovingActive])

  const onImageDragActivated = (reset?: any) => {
    if (editorState.isMovingActive && editorState.refs.componentRef.current) {
      if (reset) {
        updateImagePosition('0px', '0px')
        dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: false })
        dragElement(editorState.refs.componentRef.current, true)
        return
      }
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING_ACTIVE, payload: false })
      dragElement(editorState.refs.componentRef.current, true)
    } else {
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING_ACTIVE, payload: true })
      dragElement(editorState.refs.componentRef.current)
    }
  }

  function dragElement(elmnt: any, cancel?: boolean) {
    const onTouchStartEvent = (e: any) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      dragMouseDown(e)
    }
    if (cancel) {
      elmnt.onmousedown = () => {}
      elmnt.removeEventListener('touchstart', onTouchStartEvent, false)
      return
    }

    var pos1 = 0,
      pos2 = 0,
      pos3 = 0,
      pos4 = 0
    elmnt.onmousedown = dragMouseDown
    let evCache = new Array()
    elmnt.addEventListener('touchstart', onTouchStartEvent, { passive: false })

    function dragMouseDown(e: any) {
      console.log('dragMouseDown')
      evCache.push(e)
      e = e || window.event
      e.preventDefault()
      e.stopImmediatePropagation()
      // get the mouse cursor position at startup:
      pos3 = e.clientX
      pos4 = e.clientY
      document.onmouseup = closeDragElement
      document.ontouchend = closeDragElement
      // call a function whenever the cursor moves:
      document.onmousemove = elementDrag
      document.ontouchmove = elementPinch

      dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: true })
    }

    function elementPinch(ev: any) {
      console.log('elementPinch')
      ev = ev || window.event
      ev.preventDefault()
      ev.stopImmediatePropagation()
      // get the mouse cursor position at startup:
      console.log('cache', evCache)
      // Find this event in the cache and update its record with this event
      for (var i = 0; i < evCache.length; i++) {
        if (ev.pointerId == evCache[i].pointerId) {
          evCache[i] = ev
          break
        }
      }

      // If two pointers are down, check for pinch gestures
      if (evCache.length == 2) {
        // Calculate the distance between the two pointers
        const aOld =
          evCache[0].touches[0].clientX - evCache[0].touches[1].clientX
        const bOld =
          evCache[0].touches[0].clientY - evCache[0].touches[1].clientY
        const cOld = Math.sqrt(aOld * aOld + bOld * bOld)
        const aNew =
          evCache[1].touches[0].clientX - evCache[1].touches[1].clientX
        const bNew =
          evCache[1].touches[0].clientY - evCache[1].touches[1].clientY
        const cNew = Math.sqrt(aNew * aNew + bNew * bNew)
        const curDiff = (cOld - cNew) / (cOld + cNew)
        console.log('curDiff', curDiff)

        let newScale =
          (curDiff / 2) *
            (editorSettings.imagePos?.options?.scale?.value || 1) +
          (editorSettings.imagePos?.options?.scale?.value || 1)
        console.log('newScale', newScale)
        if (
          editorState.FIREBASE_STATE.imagePos.options.scale.min <= newScale &&
          newScale <= editorState.FIREBASE_STATE.imagePos.options.scale.max
        ) {
          onImageResize(newScale)
        } else {
          newScale =
            editorState.FIREBASE_STATE.imagePos.options.scale.min > newScale
              ? editorState.FIREBASE_STATE.imagePos.options.scale.min
              : editorState.FIREBASE_STATE.imagePos.options.scale.max
        }
      } else {
        elementDrag(ev)
      }
    }

    function elementDrag(e: any) {
      e = e || window.event
      let imageElementRef = editorState.refs.imageContainerRef.current
      e.preventDefault()
      e.stopImmediatePropagation()
      // calculate the new cursor position:
      if (e.type === 'touchmove') {
        pos1 = pos3 - e.touches[0].clientX
        pos2 = pos4 - e.touches[0].clientY
        pos3 = e.touches[0].clientX
        pos4 = e.touches[0].clientY
      } else {
        pos1 = pos3 - e.clientX
        pos2 = pos4 - e.clientY
        pos3 = e.clientX
        pos4 = e.clientY
      }
      // set the element's new position:
      if (imageElementRef) {
        imageElementRef.style.top = imageElementRef.offsetTop - pos2 + 'px'
        imageElementRef.style.left = imageElementRef.offsetLeft - pos1 + 'px'
      }
    }

    function closeDragElement() {
      // stop moving when mouse button is released:
      let imageElementRef = editorState.refs.imageContainerRef.current
      document.onmouseup = null
      document.onmousemove = null
      document.ontouchend = null
      document.ontouchmove = null
      evCache = new Array()
      updateImagePosition(imageElementRef.style.left, imageElementRef.style.top)
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: false })
    }
  }

  const dropBackgroundOnChange = (key: any, indexc: any, e: any) => {
    if (e) {
      const file = e
      saveImageToFirebaseStorage(key, indexc, file)
    }
  }

  const onDropdownSelectionChange = (key: string, indexc: string) => {
    setFirebaseState(key, { data: indexc, selected: true })
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
  }

  const selectionOnClicked = async (key: any, indexc: any) => {
    // make a request to the backend to get the model inference
    setFirebaseState(key, { data: indexc, selected: true })
    if (key === 'segmentation' || key === 'style') {
      await getServerSideContent(key, indexc)
    }
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
  }

  const saveUserStateToFirebase = async (id: any, state: any) => {
    console.log('Saving')
    await setDoc(doc(getDB(true), FIREBASE_PATH.USER_PROJECTS, id), state)
  }

  const getOrigImageFromID = async () => {
    const response = await fetch(
      editorState.FIREBASE_STATE['style'].options['none']
    )
    // here image is url/location of image
    const blob = await response.blob()
    const file = new File([blob], 'image.jpg', { type: blob.type })
    dispatch({ type: ACTIONS.SET_ORIGINAL_IMAGE_FILE, payload: file })
  }

  const addToCart = async (email?: string) => {
    const id = editorState.projectID
    if (!cartID || (cartID && cartCount === 0)) {
      let obj: any = {}
      obj[id] = id
      dispatchRedux(createCart(obj))
    } else {
      dispatchRedux(addItemToCart(cartID, id, thumbnailURL))
    }
    if (email) {
      let formData = new FormData()
      formData.append('email', email)
      await axios.post('/api/set_reminder', formData)
    }
  }

  const showEmailSignupModal = () => {
    setShowEmailModal(true)
  }

  const onSubmit = async (data: any) => {
    setShowEmailModal(false)
    axios
      .get('/api/get_composition_thumbnail/' + editorState.projectID)
      .then((res: any) => {
        setThumbnailURL(res.data.resurl)
        setShowThumbnailModal(true)
        setFirebaseState('thumbnail', { data: res.data.resurl })
        saveUserStateToFirebase(
          editorState.projectID,
          editorState.FIREBASE_STATE
        )
        addToCart(data.email)
      })
  }

  useEffect(() => {
    if (fromCookie) {
      getOrigImageFromID()
      return
    }

    // create id for the new project
    const id = uuidv1() + '_' + router.query.id
    dispatch({ type: ACTIONS.SET_PROJECT_ID, payload: id })
    console.log('editorState', editorState)
    // save the project settings in the firestore
    saveUserStateToFirebase(id, editorSettings)
  }, [])

  return (
    <div
      className={styles.container}
      style={{
        paddingTop: '80px',
        flexDirection: isDesktop ? 'row' : 'column',
        height: isDesktop ? `100vh` : 'auto',
      }}
    >
      <Head>
        <title>Creator Artsifai</title>
        <meta name="description" content="Your photos, your art" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <EditorComponent
        editorState={editorState}
        mode={
          (router.query.projectID
            ? (router.query.projectID as string).split('_')[1]
            : router.query.id) as EditorMode
        }
        fromProject={fromCookie ? true : false}
        dispatch={dispatch}
        imageContainerRef={editorState.refs.imageContainerRef}
        componentRef={editorState.refs.componentRef}
        imageCallbacks={{
          onImageRotate: onImageRotate,
          onImageSelected: handleImageDrop,
          onImageDragActivated: onImageDragActivated,
          onImageResize: onImageResize,
          onResetPosition: onResetPosition,
        }}
        imagePainterCallbacks={{
          onStartDrawing: onStartDrawing,
          onEndDrawing: onEndDrawing,
          onDraw: onDraw,
          onActivateDrawing: onActivateDrawing,
        }}
      />
      <PropertiesComponent
        editorProperties={generateEditorProperties(
          editorState.FIREBASE_STATE,
          selectionOnClicked,
          dropBackgroundOnChange,
          setFirebaseState,
          saveUserStateToFirebase,
          editorState,
          onDropdownSelectionChange
        )}
        editorState={editorState}
        dispatch={dispatch}
        addToCart={() => addToCart()}
        saveForLaterCallback={showEmailSignupModal}
      />
      {
        //Thumbnail modal
      }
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
          <Button type="secondary" onClick={() => setShowThumbnailModal(false)}>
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

              <Button type="secondary" onClick={() => setShowEmailModal(false)}>
                Close
              </Button>
              <button type="submit">Spara</button>
            </div>
          </form>
        </Modal.Body>
      </Modal>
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
