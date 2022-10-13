import { ADMIN_PATHS } from '@constants/admin'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
  ADMIN_BACKEND_PATH,
  BACKEND_PATH,
  ROUTER_PATH,
} from '@constants/routes'
import {
  API_Cart_AddItemToCart,
  API_Cart_CreateCart,
  API_Cart_GetCartItemsFromID,
} from '@redux/reducers/cart.slice'
import _ from 'lodash'
import {
  ACTIONS_CART,
  ACTIONS_EDITOR,
  CartStateType,
  EditorPageStateType,
  SessionType,
} from '@redux/types'
import axios_retry from '@functions/axios'
import ax from 'axios'
import { toast } from 'react-toastify'
import { loadImage } from '@functions/functions'
import {
  EditorMode,
  EditorStateType,
  GenericPropsFunctionType,
  ImageCallbacks,
  ModalHooksType,
} from '@/types/componentTypes'
import {
  BackgroundRemovalStyleType,
  DB_CartItemType,
  DB_CartObjectType,
  CurrencyType,
  DB_ProjectStateType,
  FIREBASE_FOREGROUND_TYPE,
  FIREBASE_SIZE_MENU_TYPE,
  LocalizationReducerType,
  DB_StyleObjectType,
} from '_backend/functions/src/constants/types'
import { ModalProviderType } from '@providers/modal_provider'
import store from '@redux/store'
import { Auth } from 'firebase-admin/lib/auth/auth'
import { User } from 'firebase/auth'
import Router from 'next/router'

const onImageDragActivated = (
  canvasRef: any,
  imageContainerRef: any,
  reset?: any
) => {
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const isMovingActive =
    getState().editor.editorState.canvasState.isMovingActive
  if (!canvasRef) return
  if (!imageContainerRef) return
  if (isMovingActive && canvasRef.current) {
    if (reset) {
      updateImagePosition('0px', '0px')
      dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_MOVING, payload: false })
      onDragElement(canvasRef.current, imageContainerRef, true)
      return
    }
    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_MOVING_ACTIVE, payload: false })
    onDragElement(canvasRef.current, imageContainerRef, true)
  } else {
    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_MOVING_ACTIVE, payload: true })
    onDragElement(canvasRef.current, imageContainerRef)
  }
}

export const onDragElement = (
  elmnt: any,
  imageContainerRef: any,
  cancel?: boolean
) => {
  const getState: any = store.getState
  const dispatch = store.dispatch
  const editorState: EditorStateType = getState().editor.editorState
  const firebaseState: DB_ProjectStateType =
    getState().editor.editorState.FIREBASE_STATE
  if (!firebaseState) return
  const onTouchStartEvent = (e: any) => {
    e.preventDefault()
    e.stopImmediatePropagation()
    dragMouseDown(e)
  }
  if (!elmnt) return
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

    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_MOVING, payload: true })
  }

  function elementPinch(ev: any) {
    ev = ev || window.event
    ev.preventDefault()
    ev.stopImmediatePropagation()
    // get the mouse cursor position at startup:
    // Find this event in the cache and update its record with this event
    for (var i = 0; i < evCache.length; i++) {
      if (ev.pointerId == evCache[i].pointerId) {
        evCache[i] = ev
        break
      }
    }

    // If two pointers are down, check for pinch gestures
    if (evCache.length == 2) {
      if (!firebaseState.imagePos) return
      // Calculate the distance between the two pointers
      const aOld = evCache[0].touches[0].clientX - evCache[0].touches[1].clientX
      const bOld = evCache[0].touches[0].clientY - evCache[0].touches[1].clientY
      const cOld = Math.sqrt(aOld * aOld + bOld * bOld)
      const aNew = evCache[1].touches[0].clientX - evCache[1].touches[1].clientX
      const bNew = evCache[1].touches[0].clientY - evCache[1].touches[1].clientY
      const cNew = Math.sqrt(aNew * aNew + bNew * bNew)
      const curDiff = (cOld - cNew) / (cOld + cNew)

      let newScale =
        (curDiff / 2) * (firebaseState.imagePos?.options?.scale?.value || 1) +
        (firebaseState.imagePos?.options?.scale?.value || 1)
      if (
        firebaseState.imagePos.options.scale.min <= newScale &&
        newScale <= firebaseState.imagePos.options.scale.max
      ) {
        onImageResize(newScale)
      } else {
        newScale =
          firebaseState.imagePos.options.scale.min > newScale
            ? firebaseState.imagePos.options.scale.min
            : firebaseState.imagePos.options.scale.max
      }
    } else {
      elementDrag(ev)
    }
  }

  function elementDrag(e: any) {
    e = e || window.event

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
    if (imageContainerRef) {
      imageContainerRef.current.style.top =
        imageContainerRef.current.offsetTop - pos2 + 'px'
      imageContainerRef.current.style.left =
        imageContainerRef.current.offsetLeft - pos1 + 'px'
    }
  }

  function closeDragElement() {
    // stop moving when mouse button is released:
    // @ts-ignore
    document.onmouseup = null
    document.onmousemove = null
    document.ontouchend = null
    document.ontouchmove = null
    evCache = new Array()
    updateImagePosition(
      imageContainerRef.current.style.left,
      imageContainerRef.current.style.top
    )
    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_MOVING, payload: false })
  }
}

const updateImagePosition = (left: string, top: string) => {
  const getState: Function = store.getState
  const editorState = getState().editor.editorState
  const session = getState().editor.pageState.session
  onSet_Current_Local_EditorState('imagePos', {
    option1: 'position',
    data: top,
    value: 'top',
  })
  onSet_Current_Local_EditorState('imagePos', {
    option1: 'position',
    data: left,
    value: 'left',
  })
  // onSaveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE)
}

export const onSet_Current_Local_EditorState = (
  key1: string,
  props: {
    key2?: string
    key3?: string
    option1?: any
    option2?: any
    data?: any
    selected?: boolean
    value?: boolean | string
    checkbox?: boolean
    require?: boolean
  }
) => {
  recalculateProjectPrice()
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const editorState = getState().editor.editorState
  let temp = Object.assign({}, editorState.FIREBASE_STATE)
  if (typeof props.require === 'boolean') {
    temp[key1] = {
      ...temp[key1],
      required: props.require,
    }
  } else if (props.option1 && props.selected && props.option2 && props.data) {
    temp[key1] = {
      ...temp[key1],
      options: {
        ...temp[key1].options,
        [props.option1]: {
          ...temp[key1].options[props.option1],
          selected: props.data,
        },
      },
    }
  } else if (props.key2) {
    temp[key1] = {
      ...temp[key1],
      [props.key2]: props.data,
    }
  } else if (props.option1 && props.value) {
    if (typeof props.value === 'string') {
      if (typeof temp[key1].options[props.option1] === 'string') {
        temp[key1].options[props.option1] = {}
        temp[key1].options[props.option1][props.value] = props.data
      } else {
        temp[key1].options[props.option1][props.value] = props.data
      }
    } else {
      temp[key1].options[props.option1] = {
        ...temp[key1].options[props.option1],
        value: props.data,
      }
    }
  } else if (props.option1) {
    temp[key1].options[props.option1] = props.data
  } else if (props.selected) {
    temp[key1].selected = props.data
  } else if (props.checkbox) {
    temp[key1].checkbox.value = props.data
  } else {
    temp[key1] = props.data
  }
  dispatch({ type: ACTIONS_EDITOR.SET_FIREBASE_STATE, payload: temp })
}

export const API_Editor_SaveUserStateObject_To_Database = async (
  id: any,
  state: any,
  isFinal: boolean
) => {
  const promise = new Promise(async (resolve, reject) => {
    const getState: Function = store.getState
    const mode = getState().editor.pageState.mode

    const formData = new FormData()
    formData.append('editorSettings', JSON.stringify(state))
    if (isFinal === true) {
      console.log('Make final inspiration')
      formData.append('isFinalInspiration', 'true')
    }
    if (
      mode !== EDITOR_MODES.INSPIRATION_CREATOR &&
      id.includes('_inspiration')
    )
      return resolve(null)
    const url =
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? ADMIN_BACKEND_PATH.UPDATE_INSPIRATION + '/' + id
        : BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE + '/' + id
    let headers = { headers: { 'Content-Type': 'multipart/form-data' } }

    axios_retry
      .post(url, formData, headers)
      .then((res: any) => {
        console.log('saveUserStateToFirebase', res)
        return resolve(res)
      })
      .catch((err: any) => {
        return reject(err)
      })
  })
  return promise
}

export const onGetOriginalImageFromURL = async (url: string) => {
  const response = await fetch(url)
  // here image is url/location of image
  const blob = await response.blob()
  const file = new File([blob], 'image.jpg', { type: blob.type })
  return file
}

export const getOrigImageFromID = async (projectID: string) => {
  console.log('Get original image ACTIONS_EDITOR.SET_IMAGE_DROPED')
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const editorState = getState().editor.editorState
  console.log('before Got image file')
  const origImageFileResponse = await fetch(
    editorState.FIREBASE_STATE['style'].options['none']?.value
  )
  console.log(' right after Got image file')
  // here image is url/location of image
  if (!origImageFileResponse.blob) return
  console.log('Got image file')
  const blob = await origImageFileResponse.blob()
  const file = new File([blob], 'image.jpg', { type: blob.type })
  dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_DROPED, payload: file })
  setIsLoading(false)
}

const onImageResize = (value: number | boolean, save?: boolean) => {
  const getState: any = store.getState
  const dispatch = store.dispatch
  const editorState = getState().editor.editorState
  const session = getState().editor.pageState.session
  if (value === true) {
    dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_RESIZING, payload: true })
    return
  }
  onSet_Current_Local_EditorState('imagePos', {
    option1: 'scale',
    data: value,
    value: true,
  })
  if (save) {
    API_Editor_SaveUserStateObject_To_Database(
      editorState.projectID,
      editorState.FIREBASE_STATE,
      !Router.asPath.includes('inspiration_creator')
    )
  }
}

const onResetPosition = (canvasRef: any, imageContainerRef: any) => {
  onImageDragActivated(canvasRef, imageContainerRef, true)
  onImageResize(1, true)
}

const onCanvasRotate = () => {
  console.log('onCanvasRotate func')
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const editorState: EditorStateType = getState().editor.editorState
  onSet_Current_Local_EditorState('imagePos', {
    option1: 'rotate',
    data: !editorState.FIREBASE_STATE?.imagePos?.options.rotate,
  })
  dispatch({
    type: ACTIONS_EDITOR.SET_IMAGE_ROTATE,
    payload: !editorState.FIREBASE_STATE?.imagePos?.options.rotate,
  })
}

export type EditorInitAction =
  | 'bg_inspiration_change'
  | 'bg_load'
  | 'inspiration_init_new'
  | 'inspiration_load'
  | {
      error: string
    }

export const onReturnEditorEditorAction = ({
  mode,
  projectOrInspirationID,
  session,
}: {
  mode: EditorMode
  projectOrInspirationID?: string | boolean
  session?: User | null
}): EditorInitAction => {
  console.log('Get editor init action: ', mode, projectOrInspirationID, session)
  if (!projectOrInspirationID) {
    if (mode !== 'inspiration_creator')
      return {
        error: 'no projectID or inspiration_creator mode',
      } // no project id and is not inspiration creator (most likely 404 was already returned)
    if (!session)
      return {
        error:
          'Session nor projectID or inspirationID found for mode inspiration_creator ',
      } // no project id was given and there is no session abort
    return 'inspiration_init_new' // no project id, but is session, new inspiration creator editor
  }
  // projectOrInspiration id exists
  projectOrInspirationID = projectOrInspirationID as string
  if (
    !projectOrInspirationID.includes('_bg') &&
    !projectOrInspirationID.includes('_inspiration')
  )
    return {
      error: 'Wrong id format for ID: ' + projectOrInspirationID,
    } // wrong ID format, abort
  const hasPathInspiration: boolean =
    projectOrInspirationID.includes('inspiration')
  if (hasPathInspiration) {
    // path includes inspiration
    if (mode === 'inspiration_template') return 'bg_inspiration_change' // inspiration in path and mode inspiration_template, change inspiration
    if (mode === 'inspiration_creator') {
      if (!session)
        return {
          error:
            'Session not found for inspiration creator mode: ' +
            projectOrInspirationID,
        } // session not found, abort
      return 'inspiration_load' // inspiration in path and inspiration_creator mode, load inspiration
    }
    // path includes inspiration and mode is bg (or undefined), not possible, abort
    return {
      error: 'wrong mode for inspirationID: ' + projectOrInspirationID,
    }
  }
  // path includes bg
  if (mode === 'inspiration_creator')
    return {
      error: 'inspiration_creator mode with _bg path',
    } // not possible, return abort
  if (mode === 'bg') return 'bg_load'
  return {
    error: 'Could not find an option to load editor',
  }
}

export const onDropdownChange = (key: any, indexc: any, e?: any) => {
  console.log('ondrop change', key, indexc)

  if (e) {
    const file = e
    API_Editor_CreateProject_And_SaveImage_And_State(key, indexc, file)
    return
  }
  const dispatch = store.dispatch
  dispatch({ type: ACTIONS_EDITOR.SET_DRAWER_OPEN, payload: true })
}

export const initEditorSettings = (
  projectOrInspirationID: string | boolean,
  firebaseState: DB_ProjectStateType,
  inpirationFirebaseState: DB_ProjectStateType,
  modalHooks: ModalHooksType
) => {
  console.log('Init editor settings')
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_EDITOR.INIT_EDITOR,
    payload: {
      fromCookie: projectOrInspirationID,
      isInspiration: projectOrInspirationID
        ? (projectOrInspirationID as string).includes('_inspiration')
        : false,
      inpirationFirebaseState: inpirationFirebaseState,
      firebaseState: firebaseState,
      modalHooks: modalHooks,
    },
  })
}

export const API_Editor_CreateFinalInspiration: GenericPropsFunctionType = async (
  router: any
) => {
  const getState: Function = store.getState
  const editorState = getState().editor.editorState
  const formData = new FormData()
  formData.append('editorSettings', JSON.stringify(editorState.FIREBASE_STATE))
  const url =
    ADMIN_BACKEND_PATH.CREATE_FINAL_INSPIRATION + '/' + editorState.projectID
  axios_retry
    .post(url, formData)
    .then((res: any) => {
      router.push(ADMIN_PATHS.ALL_INSPIRATIONS)
    })
    .catch((err: any) => {})
}

export const API_EDITOR_DuplicateInspirationToUserProjectAndUpdate = async (
  inspirationID: string
): Promise<string> => {
  let formData: FormData | undefined = new FormData()
  const dispatch = store.dispatch
  formData.append('fromFinalInspiration', 'true')
  formData.append('finalToUserProject', 'true')
  const new_project: {
    data: {
      clonedProjectID: {
        clonedProjectID: string
      }
    }
  } = await axios_retry.post(
    BACKEND_PATH.CLONE_PROJECT_FROM_ID + '/' + inspirationID,
    formData
  )
  const clonedProjectID = new_project.data.clonedProjectID.clonedProjectID
  dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_ID, payload: clonedProjectID })
  // Router.push(
  //   {
  //     pathname: '/edit/projectID=' + clonedProjectID,
  //   },
  //   undefined,
  //   { shallow: true }
  // )
  return clonedProjectID
}

export const isModeInspirationTemplate = () => {
  const getState: Function = store.getState
  const mode = getState().editor.pageState.mode
  return mode === EDITOR_MODES.INSPIRATION_TEMPLATE
}

export const API_Editor_CreateProject_And_SaveImage_And_State = async (
  key: string,
  option: string,
  file: any
) => {
  console.log('saveImageToFirebaseStorage', key, option, file)
  const getState: Function = store.getState
  const mode = getState().editor.pageState.mode
  const currentEditorState: DB_ProjectStateType = getState().editor.editorState.FIREBASE_STATE
  const formData = new FormData()
  const id: string = await onCreateProjectId()
  formData.append('image', file, file.name)
  formData.append('projectID', id)
  formData.append('params', JSON.stringify({ mode: mode }))
  formData.append('editorSettings', JSON.stringify(currentEditorState))
  return axios_retry
    .post(BACKEND_PATH.UPLOAD_IMAGE, formData, {
      'Content-Type': 'multipart/form-data',
      Accept: '*/*',
    })
    .then((res: any) => {
      console.log('Image uploaded')
    })
    .catch((e: any) => {
      console.log('Error uploading image', e)
    })
}

export const setIsLoading = (isLoading: boolean) => {
  const dispatch = store.dispatch
  dispatch({ type: ACTIONS_EDITOR.SET_IS_LOADING, payload: isLoading })
}

export const onActivateDrawing = () => {}

// Function for starting the drawing
export const onStartDrawing = (e: any) => {}

// Function for ending the drawing
export const onEndDrawing = () => {}

export const onDraw = (e: any) => {}

export const onHandleImageDrop = (imageFile: File) => async (dispatch: any) => {
  const getState = store.getState
  const startTime = performance.now()
  setIsLoading(true)
  console.log('Handle image drop, ACTIONS_EDITOR.SET_IMAGE_DROPED')
  dispatch({ type: ACTIONS_EDITOR.SET_IMAGE_DROPED, payload: imageFile })
  // Needs to await because the projectID is created there
  await API_Editor_CreateProject_And_SaveImage_And_State('style', 'none', imageFile)
  console.log('Create promises')
  let promises = [Promise.resolve(0)] // The empty promise is to make the promise chain work
  // TODO: Run inference on all of the styles
  const availStyles: FIREBASE_FOREGROUND_TYPE | undefined =
    getState().editor.editorState.FIREBASE_STATE?.style
  if (!availStyles) return
  console.log('Run style')
  promises.push(onGetServerSideContent('style', availStyles.selected, true))
  promises.push(onGetServerSideContent('background', 'deeplab', true))
  await Promise.all(promises)
  setTimeout(() => {
    promises = [Promise.resolve(0)]
    Object.keys(availStyles.options).forEach((key: string) => {
      if (
        key !== 'none' &&
        key !== 'color' &&
        key !== availStyles.selected &&
        key !== 'bg'
      ) {
        promises.push(onGetServerSideContent('style', key, true))
        if (promises.length === 6) {
          Promise.all(promises).then(() => {
            promises = [Promise.resolve(0)]
          })
        }
      }
    })
    Promise.all(promises)
  }, 500)
}

export const onHandleInspirationChange =
  (prevState: DB_ProjectStateType, inspirationState: DB_ProjectStateType) =>
  async (dispatch: any) => {
    const getState = store.getState
    const oldFirebaseState = getState().editor.editorState.FIREBASE_STATE
    if (!oldFirebaseState) return
    // setIsLoading(true)
    const s = { ...prevState }
    console.log(
      'Before changed, next state',
      s,
      'inspirationState',
      inspirationState,
      'prevState',
      prevState,
      'FIREBASE:',
      getState().editor.editorState.FIREBASE_STATE
    )
    _.merge(s, inspirationState)
    if (!s.background || !oldFirebaseState.background) return
    s.background.options.deeplab.value =
      oldFirebaseState.background.options.deeplab.value
    s.background.options.svgurl.value =
      oldFirebaseState.background.options.svgurl.value
    s.background.options.deeplab.active = inspirationState.background!.options
      .deeplab.active
      ? true
      : false
    dispatch({
      type: ACTIONS_EDITOR.MERGE_FIREBASE_STATES,
      payload: {
        mergedProjectState: s,
        originalFirabaseState: inspirationState,
      },
    })
    dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_THUMBNAIL })
  }

export const onGetServerSideContent = async (
  key: string,
  modelName: string,
  recompute?: boolean
): Promise<any> => {
  const promise = new Promise((resolve: any, reject: any) => {
    const getState: Function = store.getState
    const dispatch = store.dispatch
    const editorState = getState().editor.editorState
    const pageState: EditorPageStateType = getState().editor.pageState
    const mode = getState().editor.pageState.mode
    if (!modelName) throw new Error('Model name is not defined')
    if (!key) throw new Error('Key is not defined')
    if (key === 'style' && modelName === 'none') {
      dispatch({
        type: ACTIONS_EDITOR.SET_IMAGE_FILE,
        payload: editorState.originalImageFile,
      })
      return resolve()
    }
    if (modelName === 'none') {
      return resolve()
    }
    if (
      editorState.FIREBASE_STATE[key]?.options[modelName]?.value &&
      editorState.FIREBASE_STATE[key]?.options[modelName]?.value !== '' &&
      !recompute
    ) {
      return resolve(editorState.FIREBASE_STATE[key]?.options[modelName])
    }

    // Send a request to process the image
    if (
      !editorState.originalImageFile &&
      pageState.mode !== EDITOR_MODES.INSPIRATION_TEMPLATE
    )
      throw new Error('Image is not defined')

    const formData = new FormData()
    formData.append(
      'image',
      editorState.originalImageFile!,
      editorState.originalImageFile!.name
    )
    formData.append('projectID', editorState.projectID)
    let params: any = {}
    if (key === 'background') {
      params = {
        segmentation: modelName,
      }
    } else if (key === 'style') {
      params = {
        style: modelName,
      }
    }
    params['mode'] = mode
    formData.append('params', JSON.stringify(params))
    let response: any = null
    const source: any = axios_retry.CancelToken.source()

    setTimeout(() => {
      if (response === null) {
        source.cancel()
      }
    }, 300 * 1000) // connection timeout here in ms (5 seconds)

    response = axios_retry
      .post(BACKEND_PATH.COMPUTATIONAL_BACKEND, formData, {
        cancelToken: source.token,
        timeout: 300 * 1000,
      })
      .then(async (response: any) => {
        await loadImage(response.data.resurl)
        onSet_Current_Local_EditorState(key, {
          option1: modelName,
          data: response.data.resurl as string,
          value: true,
        })
        if (response.data.svgurl) {
          onSet_Current_Local_EditorState('background', {
            option1: 'svgurl',
            data: response.data.svgurl as string,
            value: true,
          })
        }

        if (key === 'style') {
          dispatch({
            type: ACTIONS_EDITOR.SET_IMAGE_FILE,
            payload: response.data.resurl as string,
          })
        }
        dispatch({
          type: ACTIONS_EDITOR.UPDATE_PROMISE_STATE,
          payload: {
            key: modelName,
            value: true,
          },
        })
        resolve()
      })
      .catch((e: any) => {
        notifyProcessingError()
        setIsLoading(false)
        dispatch({
          type: ACTIONS_EDITOR.UPDATE_PROMISE_STATE,
          payload: {
            key: modelName,
            value: false,
          },
        })
        return reject('Something went wrong')
      })
  })
  return promise
}

export const escFunction = (event: any) => {
  const dispatch = store.dispatch
  if (event.key === 'Escape') {
    dispatch({
      type: ACTIONS_EDITOR.INACTIVATE_ALL_CANVAS_BUTTONS,
      payload: false,
    })
  }
}
export const notifyProcessingError = () =>
  toast('Something went wrong, try again', {
    position: 'top-right',
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: false,
    draggable: true,
    progress: undefined,
  })

export const recalculateProjectPrice = () => {
  const firebaseState: DB_ProjectStateType = store.getState().editor.editorState
    .FIREBASE_STATE as DB_ProjectStateType
  const dispatch = store.dispatch
  const localization: LocalizationReducerType = store.getState().localization
  const size: FIREBASE_SIZE_MENU_TYPE | undefined =
    store.getState().editor.editorState.FIREBASE_STATE?.dropdown
  let price = (size && size.options[size.selected]?.price) || 0
  // @ts-ignore
  const selectedStyle: DB_StyleObjectType =
    firebaseState.style?.options[firebaseState.style.selected]
  const bgrmStyle: BackgroundRemovalStyleType =
    firebaseState.background?.options.deeplab!
  console.log('price: ', price)
  if (selectedStyle?.currencies) {
    price += selectedStyle.currencies[localization.currency]
    console.log('price: ', price)
  }
  if (bgrmStyle.active && bgrmStyle.currencies) {
    price += bgrmStyle.currencies![localization.currency]
    console.log('price: ', price)
  }
  console.log('Updated price: ', price)
  if (price === 0) return
  dispatch({
    type: ACTIONS_EDITOR.UPDATE_PRICE,
    payload: { price: { [localization.currency]: price } },
  })
}

export const onSelectionBoxClicked = async (key: any, indexc: any) => {
  if (indexc === 'color') {
    onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
    return
  }
  const getState: Function = store.getState
  // make a request to the backend to get the model inference
  const editorState = getState().editor.editorState
  setIsLoading(true)
  onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
  if (
    (key === 'background' && indexc === 'deeplab') ||
    (key === 'style' && indexc !== 'color' && indexc !== 'none')
  ) {
    await onGetServerSideContent(key, indexc)
  }
  recalculateProjectPrice()
  setIsLoading(false)
}

export const onRequiredChanged = async (
  key: string,
  value: any,
  currentBool: boolean
) => {
  onSet_Current_Local_EditorState(key, {
    data: !currentBool,
    value: 'required',
    option1: value,
  })
  onSet_Current_Local_EditorState(key, { require: true })
}

export const onShowSVGChanged = async (
  key: string,
  value: any,
  currentBool: boolean
) => {
  onSet_Current_Local_EditorState(key, {
    data: !currentBool,
    value: 'required',
    option1: value,
  })
  onSet_Current_Local_EditorState(key, { require: true })
}

export const onChangeTextActive = (
  key: string,
  value: any,
  currentBool: boolean
) => {
  onSet_Current_Local_EditorState(key, {
    data: !currentBool,
    value: 'is_active',
    option1: value,
  })
}

export const onRequiredSectionChanged = async (
  section: string,
  value: boolean
) => {
  onSet_Current_Local_EditorState(section, { require: value })
}

export const API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase = async (canvasAspectRatio: number, data?: any) => {
  
  // TODO: Save the project before creating a thumbnail

  const getState: Function = store.getState
  const editorState: EditorStateType = getState().editor.editorState
  const dispatch = store.dispatch
  dispatch({ type: ACTIONS_EDITOR.DELETE_THUMBNAIL })
  const cart: CartStateType = getState().cart

  axios_retry
    .get(
      BACKEND_PATH.GET_PROJECT_THUMBNAIL +
      '/' +
      editorState.projectID +
      '?aspectRatio=' +
      canvasAspectRatio
    )
    .then((res: any) => {
      console.log('cart items:', cart)
      if (
        cart.items &&
        Object.values(cart.items)?.length === 1 &&
        cart.items[0]?.product_id === editorState.projectID
      ) {
        dispatch({
          type: ACTIONS_CART.SET_CART_ITEM_THUMBNAIL,
          payload: {
            itemID: editorState.projectID,
            image: res.data.resurl,
          },
        })
      }
      onSet_Current_Local_EditorState('thumbnail', { data: res.data.resurl })
      API_Editor_SaveUserStateObject_To_Database(
        editorState.projectID,
        editorState.FIREBASE_STATE,
        !Router.asPath.includes('inspiration_creator')
      )
    })
  if (data) {
    onAddProjectToCart(data.email)
  }
}

export const onDeleteCurrentProject = async (callback?: any) => {
  console.log('Delete project')
  const promise = new Promise(async (resolve: any, reject: any) => {
    const getState: Function = store.getState
    const dispatch = store.dispatch
    const editorState: EditorStateType = { ...getState().editor.editorState }
    const inspirationID: string = editorState.inspirationID as string
    const inspirationState = editorState.ORIGINAL_FIREBASE_STATE
    console.log('inspirationState: ', inspirationState)
    dispatch({ type: ACTIONS_EDITOR.CLEAR_EDITOR_STATE })

    const inspirationFirebaseState: DB_ProjectStateType =
      editorState.ORIGINAL_FIREBASE_STATE!
    const init = async () => {
      initEditorSettings(
        inspirationID?.includes('inspiration') ? inspirationID : false,
        inspirationState!,
        inspirationFirebaseState,
        editorState.hooks.modalHooks as ModalProviderType
      )
    }

    await init()
    if (!inspirationID.includes('_inspiration')) {
      Router.push(ROUTER_PATH.HOME)
    } else {
      Router.reload()
    }
    resolve(callback ? callback() : 'ok!')
  })
  return promise
}

export const onUnsplashedSearch = async (search: string): Promise<any> => {
  const textFormated = search.trim().replace(' ', '+')
  if (textFormated) {
    return await ax.get('/unsplash_images/' + textFormated)
  }
  return Promise.resolve()
}

export const onShowInspirationModal = async (
  canvasAspectRatio: number,
  isFinalInspiration: boolean
) => {
  const getState: Function = store.getState
  const dispatch = store.dispatch
  const editorState: EditorStateType = getState().editor.editorState
  await API_Editor_SaveUserStateObject_To_Database(
    editorState.projectID,
    editorState.FIREBASE_STATE,
    isFinalInspiration
  )
  dispatch({ type: ACTIONS_EDITOR.DELETE_THUMBNAIL })
  let url =
    ADMIN_BACKEND_PATH.GET_INSPIRATION_THUMBNAIL +
    '/' +
    editorState.projectID +
    '?aspectRatio=' +
    canvasAspectRatio
  if (isFinalInspiration) {
    url += '&final=true'
  }
  axios_retry.get(url).then((res: any) => {
    onSet_Current_Local_EditorState('thumbnail', { data: res.data.resurl })
    API_Editor_SaveUserStateObject_To_Database(
      editorState.projectID,
      editorState.FIREBASE_STATE,
      isFinalInspiration
    )
  })
}

export const onShowAddToCartModal = async (projectID: string) => {
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
    payload: { showModal: true, projectID: projectID },
  })
}

export const onShowEmailReminderModal = async () => {
  const dispatch = store.dispatch
  dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: true })
}

export const onCreateProjectId = async (): Promise<string> => {
  const promise: Promise<string> = new Promise((resolve: any, reject: any) => {
    const getState: Function = store.getState
    const dispatch = store.dispatch
    const mode: EditorMode = getState().editor.pageState.mode
    const isInspirationCreator = EDITOR_MODES.INSPIRATION_CREATOR === mode
    const url = isInspirationCreator
      ? ADMIN_BACKEND_PATH.CREATE_INSPIRATION_ID
      : BACKEND_PATH.CREATE_PROJECT_ID

    axios_retry.get(url).then((res: any) => {
      const id = res.data.id
      dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_ID, payload: id })
      if (isInspirationCreator) {
        Router.push(
          {
            pathname: '/superduperadmin1337/inspiration/inspiration_creator',
            query: { projectID: id },
          },
          undefined,
          { shallow: true }
        )
      }
      resolve(id)
    })
  })
  return promise
}

export const onDropdownSelectionChange = (key: string, indexc: string) => {
  if (key === 'texts') {
    onSet_Current_Local_EditorState(key, {
      data: indexc,
      selected: true,
      option1: 'fontfamily',
      option2: true,
    })
  } else {
    onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
  }
}

export const resetProjectID = async () => {
  const dispatch = store.dispatch
  dispatch({
    type: ACTIONS_EDITOR.SET_PROJECT_ID,
    payload: null,
  })
}

export const onAddProjectToCart = async (email?: string) => {
  const getState: Function = store.getState
  const editorState: EditorStateType = getState().editor.editorState
  const fromFinalInspiration = Router.asPath.includes('_inspiration')
  const dispatch = store.dispatch
  // if (!fromFinalInspiration) {
  //   await API_Editor_SaveUserStateObject_To_Database(
  //     editorState.projectID,
  //     editorState.FIREBASE_STATE,
  //     !Router.asPath.includes('inspiration_creator')
  //   )
  // }

  const projectID = editorState.projectID

  if (email) {
    let formData = new FormData()
    formData.append('email', email)
    await axios_retry.post(BACKEND_PATH.SET_REMINDER, formData)
  }
  // dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_SAVED, payload: { saved: true } })
  let cartID = getState().cart.cartID
  const { count: cartCount } = getState().cart.count
  const items: DB_CartObjectType = getState().cart.items
  const cartItemsLen = items ? Object.keys(items).length : 0
  console.log('cartID', cartID, !cartID || (cartID && cartCount === 0))
  if (cartID) {
    if (cartItemsLen === 1 && items[0].product_id === projectID) {
      return
    } else if (cartItemsLen === 1 && items[0].product_id !== projectID) {
      dispatch({ type: ACTIONS_CART.CLEAR_CART })
      API_Cart_AddItemToCart(cartID, projectID)
    } else {
      API_Cart_AddItemToCart(cartID, projectID)
    }
  } else {
    let obj: DB_CartObjectType = {}
    if (typeof projectID === 'string') {
      obj = {
        [projectID]: {
          product_id: projectID,
          type: 'project',
          amount: 1,
        },
      }
      cartID = await API_Cart_CreateCart(obj)
      API_Cart_AddItemToCart(cartID, projectID)
    }
    return
  }

  API_Cart_GetCartItemsFromID(cartID)
}

export const canvasCallbacks: ImageCallbacks = {
  onCanvasRotate,
  handleImageDrop: onHandleImageDrop,
  onImageDragActivated,
  onImageResize,
  onResetPosition,
}
