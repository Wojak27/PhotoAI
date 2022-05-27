import { FC, RefObject } from 'react'

// Local imports
import { CanvasStateType, DrawingStateType, EditorStateRefsType, EditorStateType, ImagePainterCallbacks, type EditorMode } from '@/types/componentTypes'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import css from '@styles/Canvas.module.scss'
import cssText from '@styles/TheBird.module.scss'
import { useSelector } from 'react-redux'
import { EditorPageStateType } from '@redux/types'

interface CanvasProps {
  mode: EditorMode
  imageFile: any
  imgRef: any
  print?: any
  parentRef?: any
  editorState?: any
  editorPrintSettings?: any
  imageContainerRef?: any
  componentRef?: any
  imagePainterCallbacks?: ImagePainterCallbacks
}

const Canvas: FC<{}> = ({}) => {
  const editorState:EditorStateType = useSelector((state: any) => state.editor.editorState)
  const canvasState:CanvasStateType = useSelector((state: any) => state.editor.editorState.canvasState)
  const drawingState:DrawingStateType = useSelector((state: any) => state.editor.editorState.drawingState)
  const pageState: EditorPageStateType = useSelector((state: any) => state.editor.pageState)
  const imagePainterCallbacks: ImagePainterCallbacks = useSelector((state: any) => state.editor.editorState.imagePainterCallbacks)
  const editorPrintSettings = useSelector(
    (state: any) => state.editor.editorPrintSettings
  )
  const editorRefs:EditorStateRefsType = useSelector((state: any) => state.editor.editorState.refs)
    const isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  const { canvasWidth, canvasHeight, canvasUnit }: CanvasUnits =
    useCanvasUniformSize(editorState)

  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)?.ranges?.options
      ?.textSize?.value / 10 || DEFAULT_FONT_SIZE
  const color = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.colors?.options?.background?.color
  const textColor = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.colors?.options?.text?.color
  const borderColor = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).colors?.options?.border?.color
  const sentenceText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.text?.text
  const titleText = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.texts?.options?.title?.text
  const descriptionText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.description?.text
  const valueScale = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .imagePos?.options?.scale?.value
  const rotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const contrast = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.contrast?.value
  const blur = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.blur?.value
  const grayscale = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.grayscale?.value
  const hueRotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.hueRotate?.value
  const invert = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.invert?.value
  const sepia = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.sepia?.value
  const opacity = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.opacity?.value
  const brightness = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.brightness?.value
  const saturate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.saturate?.value
  const useDetection = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).detection?.options?.useDetection?.value
  const borderSize = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.borderSize?.value
  const segmenationMask = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).segmentation
      .selected
  ]
  const extraMask = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.imagePos?.options?.eraser
  const backgroundImage = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).background
      ?.selected
  ]
  const selectedStyleURL = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected
  ]
  const selectedStyle = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.selected
  const originalColors = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.checkbox?.value
  const defaultSentence = ` The bird is the word `
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000
  const imagePainterRef = editorState?.refs?.imagePainterRef
  const isDrawingActive = editorState?.drawingState?.isDrawingActive

  const getImageforID = (): any => {
    if (!selectedStyleURL) return editorState.imageFile
    if (selectedStyle === 'none') return selectedStyleURL
    if (selectedStyleURL && !originalColors) return selectedStyleURL
    if (selectedStyleURL && originalColors) {
      return (
        selectedStyleURL.split('.')[0] +
        '_orig.' +
        selectedStyleURL.split('.')[1]
      )
    }
  }

  return (
    <span
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
      }}
      ref={editorState.refs?.componentRef}
    >
      {pageState.mode === 'text' ? (
        <div className={cssText.container}>
          <div
            className={`${cssText.contentContainer} ${
              canvasState.isMovingActive && cssText.isMoving
            }`}
          >
            <div
              className={cssText.content}
              style={{
                fontSize: `${fontSize * canvasUnit}px`,
                width: `${canvasWidth}px`,
                height: `${(canvasHeight * 18) / 20}px`,
                backgroundColor: color,
                color: textColor,
              }}
            >
              {sentenceText.repeat(
                sentenceText.length !== 0
                  ? (((DEFAULT_FONT_SIZE / fontSize) * defaultLength) /
                      sentenceText.length) *
                      repeatTimes
                  : 1
              )}
            </div>
          </div>
          <div
            className={cssText.buttomTextContainer}
            style={{
              gap: `${2 * canvasUnit}px`,
              fontSize: `${1.2 * canvasUnit}px`,
              height: `${(canvasHeight * 2) / 20}px`,
            }}
          >
            <h1>{titleText}</h1>
            <span>{descriptionText}</span>
          </div>
        </div>
      ) : pageState.mode === EDITOR_MODES.EDITOR ||
        EDITOR_MODES.INSPIRATION_CREATOR ||
        EDITOR_MODES.INSPIRATION_CREATOR ? (
        <div className={cssText.container}>
          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${
              canvasState.isMovingActive && cssText.isMoving
            } ${canvasState.isResizing && cssText.isResizing} ${
              drawingState.isDrawingActive && cssText.isDrawing
            }`}
            style={{
              border: `${borderSize * canvasUnit}px solid ${'black'}`,
              overflow: 'hidden',
            }}
          >
            {imagePainterCallbacks && drawingState.isDrawingActive && (
              <canvas
                onMouseDown={imagePainterCallbacks.onStartDrawing}
                onMouseUp={imagePainterCallbacks.onEndDrawing}
                onMouseMove={imagePainterCallbacks.onDraw}
                ref={imagePainterRef}
                height={(editorRefs.imageContainerRef as RefObject<HTMLDivElement>)?.current?.clientHeight}
                width={(editorRefs.imageContainerRef as RefObject<HTMLDivElement>)?.current?.clientWidth}
                style={{
                  zIndex: '11',
                }}
              />
            )}
            <CanvasLayer >
              <img
                src={getImageforID()}
                alt=""
                className={cssText.img}
              />
            </CanvasLayer>

            {backgroundImage && (
              <img
                src={backgroundImage}
                alt=""
                className={css.canvasBackground}
              />
            )}
          </div>
          <div
            className={cssText.buttomTextContainer}
            style={{
              fontSize: `${1.2 * canvasUnit}px`,
            }}
          >
            <h1>{titleText}</h1>
            <span>{descriptionText}</span>
          </div>
        </div>
      ) : (
        <img
          src={!isPrint ? editorState.imageFile : editorPrintSettings.style.options.none}
          alt=""
          className={cssText.img}
        />
      )}
    </span>
  )
}

const CanvasLayer: FC<{children:any}> = ({children}): JSX.Element => {
  const editorState:EditorStateType = useSelector((state: any) => state.editor.editorState)
  const canvasState:CanvasStateType = useSelector((state: any) => state.editor.editorState.canvasState)
  const drawingState:DrawingStateType = useSelector((state: any) => state.editor.editorState.drawingState)
  const pageState: EditorPageStateType = useSelector((state: any) => state.editor.pageState)
  const imagePainterCallbacks: ImagePainterCallbacks = useSelector((state: any) => state.editor.editorState.imagePainterCallbacks)
  const editorPrintSettings = useSelector(
    (state: any) => state.editor.editorPrintSettings
  )
  const isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  const editorRefs:EditorStateRefsType = useSelector((state: any) => state.editor.editorState.refs)

  const { canvasWidth, canvasHeight, canvasUnit }: CanvasUnits =
    useCanvasUniformSize(editorState)

  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).ranges?.options
      ?.textSize?.value / 10
  const color = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .colors?.options?.background?.color
  const textColor = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .colors?.options?.text?.color
  const borderColor = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).colors?.options?.border?.color
  const sentenceText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.text?.text
  const titleText = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .texts?.options?.title?.text
  const descriptionText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.description?.text
  const valueScale = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .imagePos?.options?.scale?.value
  const rotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const contrast = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.contrast?.value
  const blur = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.blur?.value
  const grayscale = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.grayscale?.value
  const hueRotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.hueRotate?.value
  const invert = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.invert?.value
  const sepia = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.sepia?.value
  const opacity = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.opacity?.value
  const brightness = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.brightness?.value
  const saturate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.saturate?.value
  const useDetection = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).detection?.options?.useDetection?.value
  const borderSize = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.borderSize?.value
  const segmenationMask = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).segmentation
      .selected
  ]
  const extraMask = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.imagePos?.options?.eraser
  const backgroundImage = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).background
      ?.selected
  ]
  const selectedStyleURL = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected
  ]
  const selectedStyle = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.selected
  const originalColors = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.checkbox?.value
  return (
    <div
      className={cssText.contentBg}
      ref={editorRefs.imageContainerRef}
      style={{
        fontSize: `${fontSize * canvasUnit}px`,
        backgroundColor: color,
        color: textColor,
        cursor: editorState.canvasState.isMovingActive
          ? editorState.canvasState.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
          .imagePos.options.position.left,
        top: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
          .imagePos.options.position.top,
        transform: `scale(${valueScale}) rotate(${rotate}deg)`,
        filter: `contrast(${contrast}%) blur(${blur}px) invert(${invert}%) opacity(${opacity}%) brightness(${brightness}%) grayscale(${grayscale}%) hue-rotate(${hueRotate}deg) sepia(${sepia}%) saturate(${saturate}%)`,
        maskImage:
          (segmenationMask && segmenationMask !== 'none') ||
          (extraMask && extraMask !== '')
            ? ` 
              ${
                segmenationMask &&
                segmenationMask !== 'none' &&
                'url(' + segmenationMask + ')'
              }
              ${
                segmenationMask &&
                segmenationMask !== 'none' &&
                extraMask &&
                extraMask !== '' &&
                ','
              } 
              ${extraMask && extraMask !== '' && 'url(' + extraMask + ')'} 
                `
            : 'none',
        WebkitMaskImage:
          (segmenationMask && segmenationMask !== 'none') ||
          (extraMask && extraMask !== '')
            ? ` 
              ${
                segmenationMask &&
                segmenationMask !== 'none' &&
                'url(' + segmenationMask + ')'
              }
              ${
                segmenationMask &&
                segmenationMask !== 'none' &&
                extraMask &&
                extraMask !== '' &&
                ','
              } 
              ${extraMask && extraMask !== '' && 'url(' + extraMask + ')'} 
                `
            : 'none',
        maskSize:
          segmenationMask && segmenationMask !== 'none'
            ? 'contain, contain'
            : 'none',
        WebkitMaskSize:
          segmenationMask && segmenationMask !== 'none' ? 'contain' : 'none',
        maskClip:
          segmenationMask && segmenationMask !== 'none' ? 'margin-box' : 'none',
        WebkitMaskClip:
          segmenationMask && segmenationMask !== 'none' ? 'margin-box' : 'none',
        WebkitMaskPosition: 'center, center',
        maskPosition: 'center center',
        maskMode: 'alpha, luminance',
        WebkitBackfaceVisibility: 'hidden',
        backfaceVisibility: 'hidden',
      }}
    >
      {children}
    </div>
  )
}

export default Canvas
