import { FC, RefObject, useEffect, useState } from 'react'
import "external-svg-loader";

// Local imports
import {
  CanvasStateType,
  DrawingStateType,
  EditorStateRefsType,
  EditorStateType,
  ImageCallbacks,
  ImagePainterCallbacks,
} from '@/types/componentTypes'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import css from '@styles/Canvas.module.scss'
import cssText from '@styles/TheBird.module.scss'
import { useSelector } from 'react-redux'
import { EditorPageStateType } from '@redux/types'
import { useRefs } from '@providers/ref_provider'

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

  const { canvasUnit, canvasAspectRatio } = useCanvasUniformSize(editorState, editorPrintSettings)


  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)?.ranges
      ?.options?.textSize?.value / 10 || DEFAULT_FONT_SIZE
  const backgroundColor = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.background?.options?.color?.value
  const foregroundColor = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.style?.options?.color?.value
  const textColor = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  )?.colors?.options?.text?.color
  const sentenceText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.overlay?.text
  const sentenceTextIsActive = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.overlay?.is_active
  const titleText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  )?.texts?.options?.title
  const descriptionText = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.description
  const borderSize = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  )?.position?.options?.borderSize?.value
  const backgroundImage = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).background
      ?.selected
  ]

  const canvasCallbacks: ImageCallbacks = useSelector(
    (state: any) => state.editor.editorState.callbacks.canvasCALLBACKS
  )

  const isBackgroundOriginalImageSelected = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).background?.selected === "original"
  const isBackgroundColorSelected = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).background?.selected === "color"
  const selectedStyleURL = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).style
      ?.selected
  ]?.value
  const originalImageURL = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[
    "none"
  ]?.value
  const selectedStyle = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.selected

  const valueScale = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).imagePos?.options?.scale?.value
  const rotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const svgOutline = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options
    ?.svgurl?.value
  const selectedBackgroundRemoval = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.options[(
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.selected] !== "none"
  const svgActive = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options
    ?.svgurl?.active
  const originalColors = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.checkbox?.value
  const fontFamily = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options[
    "fontfamily"
  ]?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).texts?.options?.fontfamily?.selected
  ].value
  const defaultSentence = ` The bird is the word `
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000

  const getImageforID = (): any => {
    if (selectedStyle === "color") {
      return backgroundImage
    }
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
  const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false)

  const onImgLoad = (onLoad?: boolean): void => {
    console.log("onImgLoad")
    if (imageRef) {

      // get image aspect ratio
      // @ts-ignore
      const img = imageRef.current
      const imgWidth = img.naturalWidth
      const imgHeight = img.naturalHeight
      const imgAspectRatio = imgWidth / imgHeight
      console.log("imgAspectRatio", imgAspectRatio)
      if (imgAspectRatio > 1 && canvasAspectRatio < 1 && onLoad && !isImageLoaded && !editorState.FIREBASE_STATE.imagePos.options.rotate) {
        console.log("Image loaded")
        canvasCallbacks.onCanvasRotate()
        setIsImageLoaded(true)
      }
      console.log("imgAspectRatio", imgAspectRatio, "canvasAspectRatio", canvasAspectRatio)
      const imgContainerWidth: number = parseFloat(window.getComputedStyle(img).getPropertyValue("width").split("px")[0])
      const imgContainerHeight: number = parseFloat(window.getComputedStyle(img).getPropertyValue("height"))
      const isImageAspectRatioGreaterThanCanvasAspectRatio = imgAspectRatio > imgContainerWidth / imgContainerHeight
      const containerAspectRatio = imgContainerWidth / imgContainerHeight
      const scale = isImageAspectRatioGreaterThanCanvasAspectRatio ? (imgAspectRatio / containerAspectRatio) : 1 + (1 - (imgAspectRatio / containerAspectRatio))
      console.log("Scale", scale, img)
      if (typeof (scale) === "number") {
        console.log("Adjusted")
        canvasCallbacks.onImageResize(scale)
        // setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    onImgLoad()
  }, [canvasAspectRatio, titleText.required, descriptionText.required])


  useEffect(() => {
    console.log('isBackgroundOriginalImageSelected', isBackgroundOriginalImageSelected, 'isBackgroundColorSelected', isBackgroundColorSelected)
  }, [isBackgroundOriginalImageSelected, isBackgroundColorSelected])

  useEffect(() => {
    console.log("Value scale", valueScale)
  }
    , [valueScale])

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
        <div className={cssText.container}
          style={{
            display: borderSize === -1 ? 'block' : 'flex'
          }}
        >
          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${canvasState.isMovingActive && cssText.isMoving
              } ${canvasState.isResizing && cssText.isResizing} ${drawingState.isDrawingActive && cssText.isDrawing
              }`}
            style={{
              border: `${borderSize !== -1 ? borderSize * canvasUnit : 0}px solid ${'black'}`,
              overflow: 'hidden',
              backgroundColor: isBackgroundColorSelected ? backgroundColor : "white",
              backgroundImage: backgroundImage ? `url(${backgroundImage.value})` : "none",
              backgroundSize: 'cover',
              backgroundPosition: "center center",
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
                  left: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
                    .imagePos.options.position.left,
                  top: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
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
                    color: "white",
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
          {
            (titleText.required || descriptionText.required) &&
            <div
              className={cssText.buttomTextContainer}
              style={{
                fontSize: `${1.2 * canvasUnit}px`,
                display: borderSize === -1 ? 'block' : 'flex',
                position: borderSize === -1 ? 'absolute' : 'relative',
                bottom: borderSize === -1 ? '50px' : '0',
                left: "0px",
                right: "0px",
                zIndex: 10,
                textAlign: 'center',
                color: borderSize === -1 ? 'white' : 'black',
                background: borderSize === -1 ? `radial-gradient(circle, rgba(2,0,36,0.5) 0%, rgba(0,0,0,0.4) 32%, rgba(0,0,0,0) 60%) !important` : "none"
              }}
            >
              {
                titleText.required &&
                <h1 style={{ color: borderSize === -1 ? "white" : "black", fontFamily: fontFamily, }}>{titleText.text}</h1>
              }
              {
                descriptionText.required &&
                <span style={{ fontFamily: fontFamily }}>{descriptionText?.text}</span>
              }
            </div>}
        </div>
      ) : (
        <img
          src={
            !isPrint
              ? editorState.imageFile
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

  const fontSize =
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).ranges
      ?.options?.textSize?.value / 10
  const color = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .colors?.options?.background?.color
  const textColor = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).colors?.options?.text?.color
  const valueScale = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).imagePos?.options?.scale?.value
  const rotate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const contrast = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.contrast?.value
  const blur = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.blur?.value
  const grayscale = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).adjustments?.options?.grayscale?.value
  const hueRotate = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).adjustments?.options?.hueRotate?.value
  const invert = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.invert?.value
  const sepia = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.sepia?.value
  const opacity = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.opacity?.value
  const brightness = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).adjustments?.options?.brightness?.value
  const saturate = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.saturate?.value
  const segmenationMask = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.options[
    (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).segmentation
      .selected
  ]?.value
  const selectedStyleURL = (
    !isPrint ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[(!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected]
  const selectedStyle = (!isPrint ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected

  return (
    <div
      className={cssText.contentBg}
      ref={imageContainerRef}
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
        left: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
          .imagePos.options.position.left,
        top: (!isPrint ? editorState?.FIREBASE_STATE : editorPrintSettings)
          .imagePos.options.position.top,
        transform: `scale(${valueScale}) rotate(${rotate}deg)`,

        filter: `contrast(${contrast}%) blur(${blur}px) invert(${invert}%) opacity(${opacity}%) brightness(${brightness}%) grayscale(${grayscale}%) hue-rotate(${hueRotate}deg) sepia(${sepia}%) saturate(${saturate}%)`,
        maskImage:
          (segmenationMask && segmenationMask !== 'none')
            ? ` 
              ${segmenationMask &&
            segmenationMask !== 'none' &&
            'url(' + segmenationMask + ')'
            }`
            : 'none',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskImage:
          (segmenationMask && segmenationMask !== 'none')
            ? ` 
              ${segmenationMask &&
            segmenationMask !== 'none' &&
            'url(' + segmenationMask + ')'
            }`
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
