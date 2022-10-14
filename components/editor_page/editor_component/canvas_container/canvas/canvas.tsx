import { FC, RefObject, useEffect, useState } from 'react'
import "external-svg-loader";

// Local imports
import {
  CanvasStateType,
  CanvasUnits,
  DrawingStateType,
  EditorStateType,
} from '@/types/componentTypes'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import css from '@styles/Canvas.module.scss'
import cssText from '@styles/TheBird.module.scss'
import { useSelector } from 'react-redux'
import { useRefs } from '@providers/ref_provider'
import { RootReducerType } from '@redux/reducers/RootReducer';
import { EditorPageStateType } from '@redux/actions';
import { canvasCallbacks } from '@redux/helper_functions/editor.helper';

const Canvas: FC<{}> = ({ }) => {
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )
  const canvasState: CanvasStateType = useSelector(
    (state: any) => state.editor.editorState.canvasState
  )
  const drawingState: DrawingStateType = useSelector(
    (state: any) => state.editor.editorState.drawingState
  )
  const pageState: EditorPageStateType = useSelector(
    (state: any) => state.editor.pageState
  )
  const editorPrintSettings = useSelector(
    (state: any) => state.editor.editorPrintSettings
  )
  const { canvasRef, imageRef, imageContainerRef } = useRefs()
  const isPrint = useSelector((state: any) => state.editor.pageState.isPrint)

  const { canvasUnit, canvasAspectRatio, canvasHeight, canvasWidth } = useCanvasUniformSize(editorState, editorPrintSettings)
  const firebaseSettings = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings)
  if (!firebaseSettings) {
    return <></>
  }
  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    firebaseSettings?.ranges
      ?.options?.textSize?.value / 10 || DEFAULT_FONT_SIZE
  const backgroundColor = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings)
    ?.background?.options?.color?.value
  const foregroundColor = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings)
    ?.style?.options?.color?.value
  const textColor = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.colors?.options?.text?.color
  const sentenceText = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.texts?.options?.overlay?.text
  const sentenceTextColor = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.texts?.options?.overlay?.color
  const sentenceTextIsActive = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.texts?.options?.overlay?.is_active
  const titleText = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.texts?.options?.title
  const descriptionText = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.texts?.options?.description
  const borderSize = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.position?.options?.borderSize?.value
  const backgroundImage = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  )?.background?.options[
    (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings).background
      ?.selected
  ]

  const isBackgroundOriginalImageSelected = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings).background?.selected === "original"
  const isBackgroundColorSelected = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings).background?.selected === "color"
  const selectedStyleURL = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).style?.options[
    (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings).style
      ?.selected
  ]?.value
  const originalImageURL = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).style?.options[
    "none"
  ]?.value
  const selectedStyle = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).style?.selected

  const valueScale = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).imagePos?.options?.scale?.value
  const rotate = (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const svgOutline = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).background?.options
    ?.svgurl?.value
  const selectedBackgroundRemoval = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).segmentation?.options[(
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).segmentation?.selected] !== "none"
  const svgActive = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).background?.options
    ?.svgurl?.active
  const originalColors = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).style?.checkbox?.value
  const fontFamily = (
    !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  ).texts?.options[
    "fontfamily"
  ]?.options[
    (!isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings).texts?.options?.fontfamily?.selected
  ].value
  const defaultSentence = ` The bird is the word `
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000

  const getImageforID = (): any => {
    if (selectedStyle === "color") {
      return backgroundImage
    }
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
  const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false)

  const onImgLoad = (onLoad?: boolean): void => {
    if (imageRef) {

      // get image aspect ratio
      // @ts-ignore
      const img = imageRef.current
      const imgWidth = img.naturalWidth
      const imgHeight = img.naturalHeight
      const imgAspectRatio = imgWidth / imgHeight
      console.log("OnImgLoad", imgAspectRatio, canvasAspectRatio) //OnImgLoad 0.75 1.3333333333333333
      if (!editorState.ACTIVE_EDITOR_STATE) return
      if (!editorState.ACTIVE_EDITOR_STATE.imagePos) return
      if (onLoad && !isImageLoaded) {
        if (imgAspectRatio > 1 && canvasAspectRatio < 1 && !editorState.ACTIVE_EDITOR_STATE.imagePos.options.rotate) {
          console.log("Rotate to horizontal")
          canvasCallbacks.onCanvasRotate()
          setIsImageLoaded(true)
        } else if (imgAspectRatio < 1 && canvasAspectRatio > 1 && editorState.ACTIVE_EDITOR_STATE.imagePos.options.rotate) {
          console.log("Rotate to vertical")
          canvasCallbacks.onCanvasRotate()
        }
      }
      const imgContainerWidth: number = parseFloat(window.getComputedStyle(img).getPropertyValue("width").split("px")[0])
      const imgContainerHeight: number = parseFloat(window.getComputedStyle(img).getPropertyValue("height"))
      const isImageAspectRatioGreaterThanCanvasAspectRatio = imgAspectRatio > imgContainerWidth / imgContainerHeight
      const containerAspectRatio = imgContainerWidth / imgContainerHeight
      const scale = isImageAspectRatioGreaterThanCanvasAspectRatio ? (imgAspectRatio / containerAspectRatio) : 1 + (1 - (imgAspectRatio / containerAspectRatio))
      if (typeof (scale) === "number" && canvasCallbacks?.onImageResize) {
        canvasCallbacks.onImageResize(scale)
        // setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    onImgLoad()
  }, [canvasAspectRatio, titleText.required, descriptionText.required])


  useEffect(() => {
  }, [isBackgroundOriginalImageSelected, isBackgroundColorSelected])

  const isInspirationTemplate = useSelector((state: RootReducerType) => state.editor.pageState.mode) === EDITOR_MODES.INSPIRATION_TEMPLATE

  const noBorder = (borderSize: number) => {
    switch (borderSize) {
      case -1:
      case 12:
      case 10:
        return true
      default:
        return false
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
      ref={canvasRef}
    >
      {pageState.mode === EDITOR_MODES.EDITOR ||
        EDITOR_MODES.INSPIRATION_CREATOR ||
        EDITOR_MODES.INSPIRATION_CREATOR ? (
        <div
          className={cssText.container}
          style={{
          }}
        >
          <div className={cssText.container}
            style={{
              display: noBorder(borderSize) ? 'block' : 'flex',
              justifyContent: "center",
              flex: "18"
            }}
          >
            <div
              className={`${cssText.contentContainer} ${cssText.overlay} ${canvasState.isMovingActive && cssText.isMoving
                } ${canvasState.isResizing && cssText.isResizing} ${drawingState.isDrawingActive && cssText.isDrawing
                }`}
              style={{
                border: `${(!noBorder(borderSize) && borderSize !== 5) ? borderSize === 7 ? 2 * canvasUnit : borderSize === 9 ? 4 * canvasUnit : borderSize * canvasUnit : 0}px solid ${'black'}`,
                overflow: 'hidden',
                borderRadius: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? canvasWidth : 0}px`,
                width: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.max(canvasHeight, canvasWidth) / 2 + "px" : "100%"}`,
                height: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.max(canvasHeight, canvasWidth) / 2 + "px" : "100%"}`,
                backgroundColor: isBackgroundColorSelected ? backgroundColor : "white",
                backgroundImage: backgroundImage ? `url(${backgroundImage.value})` : "none",
                backgroundSize: 'cover',
                backgroundPosition: "center center",
                maskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : "none",
                WebkitMaskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : "none",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskSize: "100%",
                WebkitMaskPosition: "center",
                maskPosition: "center"
              }}
            >
              {
                selectedBackgroundRemoval &&
                <div
                  className={cssText.contentBg}
                  style={{
                    fontSize: `${fontSize * canvasUnit}px`,
                    backgroundColor: isBackgroundColorSelected ? backgroundColor : "transparent",
                    backgroundImage: isBackgroundOriginalImageSelected ? `url(${originalImageURL})` : `none`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: 'contain',
                    backgroundPosition: "center center",
                    color: textColor,
                    cursor: editorState.canvasState.isMovingActive
                      ? editorState.canvasState.isMoving
                        ? 'grabbing'
                        : 'grab'
                      : 'default',
                    touchAction: 'none',
                    left: (!isPrint ? editorState?.ACTIVE_EDITOR_STATE : editorPrintSettings)
                      .imagePos.options.position.left,
                    top: (!isPrint ? editorState?.ACTIVE_EDITOR_STATE : editorPrintSettings)
                      .imagePos.options.position.top,
                    transform: `scale(${valueScale}) rotate(${rotate}deg)`,
                  }}>
                  {svgOutline && svgActive &&
                    <svg
                      data-src={svgOutline}
                      width="100%"
                      height="100%"
                    >
                    </svg>}
                </div>
              }
              <CanvasLayer>
                <div style={{
                  position: "relative", width: "100%", height: "100%",

                }}>
                  <img
                    src={getImageforID()}
                    alt="image canvas"
                    className={cssText.img}
                    onLoad={() => onImgLoad(true)}
                    ref={imageRef}
                    style={{
                      display: selectedStyle === "color" ? "none" : "block",
                    }}
                  />
                  <div
                    className={cssText.content}
                    style={{
                      fontSize: `${fontSize * canvasUnit}px`,
                      width: "100%",
                      height: "100%",
                      backgroundColor: foregroundColor,
                      color: sentenceTextColor,
                      fontFamily: fontFamily,
                      zIndex: 11,
                      display: selectedStyle === "color" ? "block" : "none",
                      position: "absolute",
                      top: 0,
                      left: 0,
                    }}
                  >
                    {sentenceTextIsActive && sentenceText.repeat(
                      sentenceText.length !== 0
                        ? (((DEFAULT_FONT_SIZE / fontSize) * defaultLength) /
                          sentenceText.length) *
                        repeatTimes
                        : 1
                    )}
                  </div>
                </div>
              </CanvasLayer>

            </div>
          </div>
          {
            (titleText.required || descriptionText.required) &&
            <div
              className={cssText.buttomTextContainer}
              style={{
                fontSize: `${1.2 * canvasUnit}px`,
                display: noBorder(borderSize) ? 'block' : 'flex',
                position: noBorder(borderSize) ? 'absolute' : 'relative',
                bottom: noBorder(borderSize) ? '50px' : '0',
                left: "0px",
                right: "0px",
                zIndex: 10,
                flex: "2",
                textAlign: 'center',
                background: noBorder(borderSize) ? `radial-gradient(circle, rgba(2,0,36,0.5) 0%, rgba(0,0,0,0.4) 32%, rgba(0,0,0,0) 60%) !important` : "none"
              }}
            >
              {
                titleText.required &&
                <h1 style={{ fontFamily: fontFamily, color: `${titleText.color}` }}>{titleText.text}</h1>
              }
              {
                descriptionText.required &&
                <span style={{ fontFamily: fontFamily, color: `${descriptionText.color}` }}>{descriptionText?.text}</span>
              }
            </div>}
        </div>
      ) : (
        <img
          src={
            !isPrint || isInspirationTemplate
              ? editorState.ACTIVE_EDITOR_STATE?.style?.options["none"].value
              : editorPrintSettings.style.options.none
          }
          alt=""
          className={cssText.img}
        />
      )
      }
    </span >
  )
}

const CanvasLayer: FC<{ children: any }> = ({ children }): JSX.Element => {
  const editorState: EditorStateType = useSelector(
    (state: any) => state.editor.editorState
  )

  const editorPrintSettings = useSelector(
    (state: any) => state.editor.editorPrintSettings
  )
  const isPrint = useSelector((state: any) => state.editor.pageState.isPrint)
  const { imageContainerRef } = useRefs()

  const { canvasUnit }: CanvasUnits = useCanvasUniformSize(editorState)
  const s = !isPrint ? editorState.ACTIVE_EDITOR_STATE : editorPrintSettings
  const fontSize =
    s.ranges?.options.textSize.value / 10
  const color = s.colors?.options.background.color
  const textColor = s.colors?.options.text.color
  const valueScale = s.imagePos?.options.scale.value
  const rotate = s.position?.options.rotate.value
  const contrast = s.adjustments?.options.contrast.value
  const blur = s.adjustments?.options.blur.value
  const grayscale = s.adjustments?.options.grayscale.value
  const hueRotate = s.adjustments?.options.hueRotate.value
  const invert = s.adjustments?.options.invert.value
  const sepia = s.adjustments?.options.sepia.value
  const opacity = s.adjustments?.options.opacity.value
  const brightness = s.adjustments?.options.brightness.value
  const saturate = s.adjustments?.options.saturate.value
  const segmenationMask = s.background?.options.deeplab.value
  const maskActive = s.background?.options.deeplab.active
  const selectedStyleURL = s.style?.options[s.style.selected]
  const selectedStyle = s.style?.selected

  return (
    <div
      className={cssText.contentBg}
      ref={imageContainerRef}
      id="image-canvas"
      style={{
        fontSize: `${fontSize * canvasUnit}px`,
        backgroundColor: selectedStyle === "color" ? selectedStyleURL : color,
        color: textColor,
        cursor: editorState.canvasState.isMovingActive
          ? editorState.canvasState.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: (!isPrint ? editorState?.ACTIVE_EDITOR_STATE : editorPrintSettings)
          .imagePos.options.position.left,
        top: (!isPrint ? editorState?.ACTIVE_EDITOR_STATE : editorPrintSettings)
          .imagePos.options.position.top,
        transform: `scale(${valueScale}) rotate(${rotate}deg)`,

        filter: `contrast(${contrast}%) blur(${blur}px) invert(${invert}%) opacity(${opacity}%) brightness(${brightness}%) grayscale(${grayscale}%) hue-rotate(${hueRotate}deg) sepia(${sepia}%) saturate(${saturate}%)`,
        maskImage:
          (segmenationMask && maskActive)
            ? ` 
              ${segmenationMask &&
            segmenationMask !== 'none' &&
            'url(' + segmenationMask + ')'
            }`
            : 'none',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskImage:
          (segmenationMask && maskActive)
            ? ` 
              ${segmenationMask &&
            segmenationMask !== 'none' &&
            'url(' + segmenationMask + ')'
            }`
            : 'none',
        maskSize:
          segmenationMask
            ? 'contain, contain'
            : 'none',
        WebkitMaskSize:
          segmenationMask ? 'contain' : 'none',
        maskClip:
          segmenationMask ? 'margin-box' : 'none',
        WebkitMaskClip:
          segmenationMask ? 'margin-box' : 'none',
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
