import { useWindowSize } from './useWindowSize'
import useMediaQuery from '../hooks/mediaquery'
import styles from '../styles/Editor.module.scss'

export type CanvasUnits = {
  canvasWidth: number
  canvasHeight: number
  canvasUnit: number
  canvasAspectRatio: number
}

export default function useCanvasUniformSize(
  editorState?: any,
  firebaseSettings?: any
): CanvasUnits {
  const isDesktop = useMediaQuery('(min-width: 960px)')
  const { width, height } = useWindowSize()
  const editorContainerPadding = 0.05
  const headerHeight = parseInt(styles.headerHeight.replace('px', ''))
  let canvasAspectRatio =
    editorState?.FIREBASE_STATE?.dropdown?.options[
      editorState?.FIREBASE_STATE?.dropdown?.selected
    ].value ||
    firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected]
      .value ||
    1
  const isRotated =
    editorState?.FIREBASE_STATE?.imagePos?.options?.rotate ||
    firebaseSettings?.imagePos?.options?.rotate
  if (isRotated) {
    canvasAspectRatio = 1 / canvasAspectRatio
  }

  console.log('aspect ratio: ', canvasAspectRatio)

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
    } else if (editorState?.windowRatio > 1) {
      // height is greater than width
      if (!isDesktop) {
        cheight =
          (width || 1) * 0.9 -
          headerHeight -
          2 * editorContainerPadding * (width || 1)
      } else {
        cheight =
          (height || 1) * 0.9 -
          headerHeight -
          2 * editorContainerPadding * (height || 1)
      }
    } else {
      // default settings
      cheight =
        (height || 1) * 0.9 -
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
        if (screenAspectRatio < canvasAspectRatio) {
          isWidth2 = true
          cwidth = width || 0
        } else {
          cwidth = (height || 0) * canvasAspectRatio
        }
      }
    } else if (editorState?.windowRatio > 1) {
      // height is greater than width
      if (!isDesktop) {
        cwidth =
          ((width || 1) * 0.9 -
            headerHeight -
            2 * editorContainerPadding * (width || 1)) *
          canvasAspectRatio
      } else {
        cwidth =
          ((height || 1) * 0.9 -
            headerHeight -
            2 * editorContainerPadding * (height || 1)) *
          canvasAspectRatio
      }
    } else {
      // default settings
      cwidth =
        ((height || 1) * 0.9 -
          headerHeight -
          2 * editorContainerPadding * (height || 1)) *
        canvasAspectRatio
    }
    return { cwidth, isWidth2 }
  }

  let { cheight: canvasHeight, isWidth1 } = getCanvasHeight()

  let { cwidth: canvasWidth, isWidth2 } = getCanvasWidth()

  const getMinWidth = (): number => {
    // let canvasMinHeight = editorState?.windowRatio > 1 ? 300 * aspectRatio : 300;
    let width = 1
    if (editorState?.windowRatio > 1) {
      // width bigger than height
      if (isRotated) {
        width = 300 / canvasAspectRatio
      } else {
        width = 300 * canvasAspectRatio
      }
    } else {
      // height bigger than width
      if (isRotated) {
        width = 300
      } else {
        width = 300 * canvasAspectRatio
      }
    }
    return width
  }

  const getMinHeight = (): number => {
    let height = 1
    if (editorState?.windowRatio > 1) {
      // width bigger than height
      if (isRotated) {
        height = (300 * 1) / canvasAspectRatio
      } else {
        height = 300 * canvasAspectRatio
      }
    } else {
      // height bigger than width
      if (isRotated) {
        height = 300 / canvasAspectRatio
      } else {
        height = 300
      }
    }
    return height
  }
  const canvasMinWidth = getMinWidth()
  const canvasMinHeight = getMinHeight()

  console.log(canvasMinWidth, canvasMinHeight)
  console.log(canvasWidth, canvasHeight)

  if (canvasWidth < canvasMinWidth) {
    canvasWidth = canvasMinWidth
    canvasHeight = canvasMinHeight
  } else if (canvasHeight < canvasMinHeight) {
    canvasHeight = canvasMinHeight
    canvasWidth = canvasMinWidth
  }
  console.log('is width: ', isWidth1 && isWidth2)
  return {
    canvasWidth: canvasWidth,
    canvasHeight: canvasHeight,
    canvasUnit:
      isWidth1 && isWidth2
        ? (canvasWidth as number) / 100
        : (canvasHeight as number) / 100,
    canvasAspectRatio: canvasAspectRatio,
  }
}
