import { useWindowSize } from './useWindowSize'
import useMediaQuery from '@hooks/mediaquery'
import styles from '@styles/Editor.module.scss'
import { CanvasUnits, EditorStateType } from '@/types/componentTypes'
import { DB_ProjectStateType } from '@backend_types'


export default function useCanvasUniformSize(
  thumbSize: number | null,
  editorState?: EditorStateType,
  firebaseSettings?: DB_ProjectStateType,
): CanvasUnits {
  const isDesktop = !!thumbSize ? false : useMediaQuery('(min-width: 768px)')
  const { width, height } = thumbSize ? { width: thumbSize, height: thumbSize } : useWindowSize()
  const editorContainerPadding = 0.05
  const headerHeight = parseInt(styles.headerHeight.replace('px', ''))
  let canvasAspectRatio =
    editorState?.ACTIVE_EDITOR_STATE?.dropdown?.options[
      editorState?.ACTIVE_EDITOR_STATE?.dropdown?.selected
    ].value ||
    firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected]
      .value ||
    1
  let origWidth =
    editorState?.ACTIVE_EDITOR_STATE?.dropdown?.options[
      editorState?.ACTIVE_EDITOR_STATE?.dropdown?.selected
    ].width ||
    firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected]
      .width ||
    1
  let origHeight =
    editorState?.ACTIVE_EDITOR_STATE?.dropdown?.options[
      editorState?.ACTIVE_EDITOR_STATE?.dropdown?.selected
    ].height ||
    firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected]
      .height ||
    1
  const isRotated =
    editorState?.ACTIVE_EDITOR_STATE?.imagePos?.options?.rotate ||
    firebaseSettings?.imagePos?.options?.rotate
  if (isRotated) {
    canvasAspectRatio = 1 / canvasAspectRatio
  }

  const getCanvasHeight = (): { cheight: number; isWidth1: boolean } => {
    let isWidth1: boolean = true
    let cheight: number = 1

    if (firebaseSettings) {
      // If in printing mode
      const screenAspectRatio = (width || 1) / (height || 1)
      if (screenAspectRatio > 1) {
        // width of the window bigger than height
        if (screenAspectRatio > canvasAspectRatio) {
          // width of the window and width of the canvas are bigger than
          // their height, but canvas is wider, adapt width to the width of the window
          isWidth1 = false
          cheight = height || 1
        } else {
          // width of the window is bigger than its height, but width of the
          // canvas is smaller than it's height
          // The HEIGHT of the canvas will stretch accross the height of the screen
          // The width need to be adapted with aspect ratio
          cheight = (width || 1) / canvasAspectRatio
        }
      } else {
        //height of the screen bigger than the width
        if (screenAspectRatio > canvasAspectRatio) {
          isWidth1 = false
          cheight = height || 1
        } else {
          cheight = (width || 1) / canvasAspectRatio
        }
      }
    } else {
      cheight =
        (editorState?.canvasState?.windowRatio || 1) > 1 && !isDesktop
          ? (width || 1) * 0.9 -
          headerHeight -
          2 * editorContainerPadding * (width || 1)
          : (height || 1) * 0.9 -
          headerHeight -
          2 * editorContainerPadding * (height || 1)
    }
    return { cheight, isWidth1 }
  }

  const getCanvasWidth = (): { cwidth: number; isWidth2: boolean } => {
    let isWidth2: boolean = false

    let cwidth: number = 1

    if (firebaseSettings) {
      const screenAspectRatio = (width || 1) / (height || 1)
      if (screenAspectRatio > 1) {
        // width of the window bigger than height
        if (screenAspectRatio > canvasAspectRatio) {
          // width of the window and width of the canvas are bigger than
          // their height, but canvas is wider, adapt width to the width of the window
          cwidth = (height || 0) * canvasAspectRatio
        } else {
          // width of the window is bigger than its height, but width of the
          // canvas is smaller than it's height
          // The HEIGHT of the canvas will stretch accross the height of the screen
          // The width need to be adapted with aspect ratio
          isWidth2 = true
          cwidth = width || 0
        }
      } else {
        if (screenAspectRatio <= canvasAspectRatio) {
          isWidth2 = true
          cwidth = width || 0
        } else {
          cwidth = (height || 0) * canvasAspectRatio
        }
      }
    } else {
      cwidth =
        (editorState?.canvasState.windowRatio || 1) > 1 && !isDesktop
          ? ((width || 1) * 0.9 -
            headerHeight -
            2 * editorContainerPadding * (width || 1)) *
          canvasAspectRatio
          : ((height || 1) * 0.9 -
            headerHeight -
            2 * editorContainerPadding * (height || 1)) *
          canvasAspectRatio
    }
    return { cwidth, isWidth2 }
  }

  let { cheight: canvasHeight, isWidth1 } = getCanvasHeight()

  let { cwidth: canvasWidth, isWidth2 } = getCanvasWidth()

  const canvasMinHeight =
    (editorState?.canvasState.windowRatio || 1) > 1 ? 300 / canvasAspectRatio : 300
  const canvasMinWidth =
    (editorState?.canvasState.windowRatio || 1) > 1 ? 300 : 300 * canvasAspectRatio

  if (canvasWidth < canvasMinWidth) {
    canvasWidth = canvasMinWidth
    canvasHeight = canvasMinHeight
  } else if (canvasHeight < canvasMinHeight) {
    canvasHeight = canvasMinHeight
    canvasWidth = canvasMinWidth
  }
  return {
    canvasWidth: canvasWidth,
    canvasHeight: canvasHeight,
    canvasUnit:
      isWidth1 && isWidth2
        ? (canvasWidth as number) / 100
        : (canvasHeight as number) / 100,
    canvasAspectRatio: canvasAspectRatio,
    canvasPhysicalWidth: isRotated ? origHeight : origWidth,
    canvasPhysicalHeight: !isRotated ? origHeight : origWidth,
  }
}
