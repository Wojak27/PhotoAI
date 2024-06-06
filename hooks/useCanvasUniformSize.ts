import { useWindowSize } from './useWindowSize'
import useMediaQuery from '@hooks/mediaquery'
import styles from '@styles/Editor.module.scss'
import { CanvasUnits, EditorStateType } from '@/types/componentTypes'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'


export default function useCanvasUniformSize(
  thumbSize: number | null,
  editorState?: EditorStateType,
  firebaseSettings?: DB_ProjectStateType,
): CanvasUnits {
  const { width, height } = thumbSize ? { width: thumbSize, height: thumbSize } : useWindowSize()
  const CURRENT_CANVAS_SETTINGS = (firebaseSettings || editorState?.ACTIVE_EDITOR_STATE)
  let canvasAspectRatio =
    CURRENT_CANVAS_SETTINGS?.dropdown?.options[
      CURRENT_CANVAS_SETTINGS?.dropdown?.selected
    ].value as number
  let canvasWidth =
    CURRENT_CANVAS_SETTINGS?.dropdown?.options[
      CURRENT_CANVAS_SETTINGS?.dropdown?.selected
    ].width || 1
  let canvasHeight =
    CURRENT_CANVAS_SETTINGS?.dropdown?.options[
      CURRENT_CANVAS_SETTINGS?.dropdown?.selected
    ].height || 1
  const isRotated =
    CURRENT_CANVAS_SETTINGS?.imagePos?.options?.rotate ||
    CURRENT_CANVAS_SETTINGS?.imagePos?.options?.rotate
  if (isRotated && canvasAspectRatio) {
    canvasAspectRatio = 1 / canvasAspectRatio
  }

  const ratio = width / canvasWidth
  const diff = 1 - ratio

  if (!firebaseSettings && (canvasWidth >= width || diff > -0.2)) {
    canvasWidth = ratio * canvasWidth * 0.8
    canvasHeight = ratio * canvasHeight * 0.8
  }

  const canvasMinHeight =
    (editorState?.canvasState.windowRatio || 1) > 1 ? 100 / canvasAspectRatio : 100
  const canvasMinWidth =
    (editorState?.canvasState.windowRatio || 1) > 1 ? 100 : 100 * canvasAspectRatio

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
      canvasHeight > canvasWidth
        ? (canvasHeight as number) / 100
        : (canvasWidth as number) / 100,
    canvasAspectRatio: canvasAspectRatio,
    canvasPhysicalWidth: isRotated ? canvasHeight : canvasWidth,
    canvasPhysicalHeight: !isRotated ? canvasHeight : canvasWidth,
  }
}