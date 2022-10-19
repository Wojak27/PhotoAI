import { User } from 'firebase/auth'
import Router from 'next/router'
import { RootReducerType } from '../reducers/RootReducer';
import { setRedux_CartState } from '@redux/reducers/cart.slice';

import {
    BackgroundRemovalStyleType,
    DB_ProjectStateType,
    FIREBASE_FOREGROUND_TYPE,
    FIREBASE_SIZE_MENU_TYPE,
    LocalizationReducerType,
    DB_StyleObjectType,
    RESPONSE_TYPE_PROJECT_ADDED,
    CartReduxStateType,
} from '_backend/functions/src/constants/types'
import { EDITOR_MODES } from '@constants/projectConstants'
import {
    ADMIN_BACKEND_PATH,
    BACKEND_PATH,
    ROUTER_PATH,
} from '@constants/routes'

import _ from 'lodash'

import axios_retry from '@functions/axios'
import ax from 'axios'
import { toast } from 'react-toastify'
import { toaster } from '@functions/functions'
import {
    EditorMode,
    EditorStateType,
    ImageCallbacks,
} from '@/types/componentTypes'
import store, { useAppSelector } from '@redux/store';
import { API_Editor_CreateProject_And_SaveImage_And_State, API_Editor_CurrentEditorState_To_Database } from '@redux/api_endpoints/editor.api.endpoint';
import { API_Cart_AddCurrentProjectToCart } from '@redux/api_endpoints/cart.api.endpoint';
import { ACTIONS_EDITOR } from '@redux/actions';
import { AnyAction } from '@reduxjs/toolkit';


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
        elmnt.onmousedown = () => { }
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
    const getState: RootReducerType = store.getState()
    const dispatch = store.dispatch
    const editorState = getState.editor.editorState.ACTIVE_EDITOR_STATE
    let temp: any = Object.assign({}, editorState)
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
            if (temp[key1]) {
                temp[key1].options[props.option1] = {
                    ...temp[key1].options[props.option1],
                    value: props.data,
                }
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
    if (Object.keys(temp).length > 0) {
        dispatch({ type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE, payload: temp })
    }
}


const onImageResize = (value: number | boolean, save?: boolean) => {

    return onSet_Current_Local_EditorState('imagePos', {
        option1: 'scale',
        data: value,
        value: true,
    })
}

const onResetPosition = (canvasRef: any, imageContainerRef: any) => {
    onImageDragActivated(canvasRef, imageContainerRef, true)
    onImageResize(1, true)
}

const onCanvasRotate = () => {
    const getState: Function = store.getState
    const dispatch = store.dispatch
    const editorState: EditorStateType = getState().editor.editorState
    onSet_Current_Local_EditorState('imagePos', {
        option1: 'rotate',
        data: !editorState.ACTIVE_EDITOR_STATE?.imagePos?.options.rotate,
    })
    dispatch({
        type: ACTIONS_EDITOR.SET_IMAGE_ROTATE,
        payload: !editorState.ACTIVE_EDITOR_STATE?.imagePos?.options.rotate,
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

export const onReturnEditorInitAction = ({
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

export const onGetOriginalImageFromURL = async (url: string) => {
    const response = await fetch(url)
    // here image is url/location of image
    const blob = await response.blob()
    const file = new File([blob], 'image.jpg', { type: blob.type })
    return file
}

export const onImageDropped = (key: any, indexc: any, e?: any) => {
    console.log('ondrop change', key, indexc)
    const editorState = store.getState().editor.editorState.ACTIVE_EDITOR_STATE
    if (e && editorState) {
        const file = e
        API_Editor_CreateProject_And_SaveImage_And_State(file, editorState)
        return
    }
}

export const initEditorSettings = (
    projectOrInspirationID: string | boolean,
    firebaseState: DB_ProjectStateType,
    inpirationFirebaseState: DB_ProjectStateType,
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
            backgroundEditorState: inpirationFirebaseState,
            activeEditorState: firebaseState,
        },
    })
}


export const isModeInspirationTemplate = () => {
    const rootState: RootReducerType = store.getState()
    const currentProjectState = rootState.editor.editorState.ACTIVE_EDITOR_STATE
    return currentProjectState?.projectID ? true : false
}


export const setReduxState_CurrentProject = (newProjectState: DB_ProjectStateType) => {
    const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
        payload: newProjectState
    })
}

export const addUserImageProject_ToLocalArray = (newProjectState: DB_ProjectStateType) => {
    const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_EDITOR.ADD_TO_LOCAL_ARRAY,
        payload: newProjectState
    })
}

export const addInspirationProject_ToLocalArray = (newProjectState: DB_ProjectStateType) => {
    const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_EDITOR.ADD_TO_LOCAL_INSPIRATION_ARRAY,
        payload: newProjectState
    })
}

const isCanvasLoading = store.getState().editor.editorState.canvasState.isLoading
export const setIsCanvasLoading = (isLoading: boolean) => {
    const dispatch = store.dispatch
    if (isLoading === isCanvasLoading) return;
    dispatch({ type: ACTIONS_EDITOR.SET_IS_LOADING, payload: isLoading })
}


/**
 * This is the very begining of the user project jurney
 * 
 * We need to upload the user image and the active editor state for processing to the 
 * backend
 * 
 * This will trigger a background process that will process the images and update the
 * database state
 * @param imageFile 
 * @returns 
 */

export const onHandleImageDrop = async (imageFile: File) => {

    // Just get the image and the editor stat
    const getState = store.getState
    setIsCanvasLoading(true)
    console.log('Handle image drop, ACTIONS_EDITOR.SET_IMAGE_DROPED')
    const currentCanvasState = store.getState().editor.editorState.ACTIVE_EDITOR_STATE
    if (currentCanvasState) {
        // Needs to await because the projectID is created there
        await API_Editor_CreateProject_And_SaveImage_And_State(imageFile, currentCanvasState)
    }

    // This will go to the backend

    // console.log('Create promises')
    // let promises = [Promise.resolve(0)] // The empty promise is to make the promise chain work
    // // TODO: Run inference on all of the styles
    // const availStyles: FIREBASE_FOREGROUND_TYPE | undefined =
    //     getState().editor.editorState.ACTIVE_EDITOR_STATE?.style
    // if (!availStyles) return
    // console.log('Run style')
    // promises.push(API_COMPUTATE_CreateStyleFromImage('style', availStyles.selected, true))
    // promises.push(API_COMPUTATE_CreateStyleFromImage('background', 'deeplab', true))
    // await Promise.all(promises)
    // setTimeout(() => {
    //     promises = [Promise.resolve(0)]
    //     Object.keys(availStyles.options).forEach((key: string) => {
    //         if (
    //             key !== 'none' &&
    //             key !== 'color' &&
    //             key !== availStyles.selected &&
    //             key !== 'bg'
    //         ) {
    //             promises.push(API_COMPUTATE_CreateStyleFromImage('style', key, true))
    //             if (promises.length === 6) {
    //                 Promise.all(promises).then(() => {
    //                     promises = [Promise.resolve(0)]
    //                 })
    //             }
    //         }
    //     })
    //     Promise.all(promises)
    // }, 500)
}


export const onHandleInspirationChange =
    (prevState: DB_ProjectStateType, inspirationState: DB_ProjectStateType) => {
        const dispatch = store.dispatch
        const getState = store.getState
        const currentUserImageEditorState = getState().editor.editorState.ACTIVE_EDITOR_STATE
        if (!currentUserImageEditorState) return
        const s = { ...prevState }
        _.merge(s, inspirationState)
        if (!s.background || !currentUserImageEditorState.background) return
        s.background.options.deeplab.value =
            currentUserImageEditorState.background.options.deeplab.value
        s.background.options.svgurl.value =
            currentUserImageEditorState.background.options.svgurl.value
        s.background.options.deeplab.active = inspirationState.background!.options
            .deeplab.active
            ? true
            : false
        dispatch({
            type: ACTIONS_EDITOR.MERGE_EDITOR_PROPERTIES,
            payload: {
                mergedProjectState: s,
                originalFirabaseState: inspirationState,
            },
        })
        dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_THUMBNAIL })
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
        .ACTIVE_EDITOR_STATE as DB_ProjectStateType
    const dispatch = store.dispatch
    const localization: LocalizationReducerType = store.getState().localization
    const size: FIREBASE_SIZE_MENU_TYPE | undefined =
        store.getState().editor.editorState.ACTIVE_EDITOR_STATE?.dropdown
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
    setIsCanvasLoading(true)
    onSet_Current_Local_EditorState(key, { data: indexc, selected: true })
    recalculateProjectPrice()
    setIsCanvasLoading(false)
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

export const onStartNewInspirationProject = async () => {
    Router.push(ROUTER_PATH.CREATE_INSPIRATION)
}
export const onUnsplashedSearch = async (search: string): Promise<any> => {
    const textFormated = search.trim().replace(' ', '+')
    if (textFormated) {
        return await ax.get('/unsplash_images/' + textFormated)
    }
    return Promise.resolve()
}


export const onShowAddToCartModal = async () => {
    const dispatch = store.dispatch
    dispatch({
        type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL,
        payload: { showModal: true },
    })
}

export const onShowEmailReminderModal = async () => {
    const dispatch = store.dispatch
    dispatch({ type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL, payload: true })
}

// export const onCreateProjectId = async (): Promise<string> => {
//     const promise: Promise<string> = new Promise((resolve: any, reject: any) => {
//         const getState: Function = store.getState
//         const dispatch = store.dispatch
//         const mode: EditorMode = getState().editor.pageState.mode
//         const isInspirationCreator = EDITOR_MODES.INSPIRATION_CREATOR === mode
//         const url = isInspirationCreator
//             ? ADMIN_BACKEND_PATH.CREATE_INSPIRATION_ID
//             : BACKEND_PATH.CREATE_PROJECT_ID

//         axios_retry.get(url).then((res: any) => {
//             const id = res.data.id
//             dispatch({ type: ACTIONS_EDITOR.SET_PROJECT_ID, payload: id })
//             if (isInspirationCreator) {
//                 Router.push(
//                     {
//                         pathname: '/superduperadmin1337/inspiration/inspiration_creator',
//                         query: { projectID: id },
//                     },
//                     undefined,
//                     { shallow: true }
//                 )
//             }
//             resolve(id)
//         })
//     })
//     return promise
// }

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

export const onAdd_CurrentProject_ToCart = async () => {
    const rootState: RootReducerType = store.getState()
    const currentProjectState: DB_ProjectStateType | null = rootState.editor.editorState.ACTIVE_EDITOR_STATE
    if (!currentProjectState) {
        return
    }

    const currentProjectID = currentProjectState.projectID || currentProjectState.inspirationID
    if (!currentProjectID) {
        return
    }

    const newCartState: CartReduxStateType | undefined = await API_Cart_AddCurrentProjectToCart({
        currentProjectID: currentProjectID,
        currentProjectObject: currentProjectState
    })
    if (!newCartState) {
        toaster.error("Something went wrong")
    }

    if (!newCartState) return
    // Update redux state with the updated stare and cartID from server
    return setRedux_CartState(newCartState)
}

export const canvasCallbacks: ImageCallbacks = {
    onCanvasRotate,
    handleImageDrop: onHandleImageDrop,
    onImageDragActivated,
    onImageResize,
    onResetPosition,
}