import { FC, useEffect, useState } from 'react'
import "external-svg-loader";

// Local imports
import {
  CanvasStateType,
  CanvasUnits,
  EditorStateType,
} from '@/types/componentTypes'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'

// Styles
import cssText from '@styles/TheBird.module.scss'
import { useRefs } from '@providers/ref_provider'
import { onCanvasRotate, onImageResize } from '@redux/helper_functions/editor.helper';
import { useAppSelector } from '@redux/store';
import { AVAILABLE_FONTS } from '@constants/projectConstants';
import { FormattedMessage } from 'react-intl';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';
import { useRouter } from 'next/router';

const Canvas: FC<{ maxCanvasSize?: number, newEditorPrintSettings?: DB_ProjectStateType }> = ({ maxCanvasSize, newEditorPrintSettings }) => {
  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )
  const canvasState: CanvasStateType = useAppSelector(
    state => state.editor.editorState?.canvasState
  )

  const _printSettings = newEditorPrintSettings || useAppSelector(
    state => state.editor.editorPrintSettings
  )

  const { canvasRef, imageRef } = useRefs()
  const router = useRouter()

  const { canvasUnit, canvasAspectRatio, canvasHeight, canvasWidth } = useCanvasUniformSize(maxCanvasSize || null, editorState, _printSettings || undefined)
  const CURRENT_CANVAS_STATE = (_printSettings || editorState.ACTIVE_EDITOR_STATE)

  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (CURRENT_CANVAS_STATE?.texts
      ?.options?.textSize?.value || 10) / 10 || DEFAULT_FONT_SIZE
  const backgroundColor = CURRENT_CANVAS_STATE
    ?.background?.options?.color?.value
  const foregroundColor = CURRENT_CANVAS_STATE
    ?.style?.options?.color?.value
  const textColor = CURRENT_CANVAS_STATE?.texts?.options.textColor
  const sentenceText = CURRENT_CANVAS_STATE?.texts?.options?.overlay?.text
  const sentenceTextColor = CURRENT_CANVAS_STATE?.texts?.options?.overlay?.color
  const sentenceTextIsActive = CURRENT_CANVAS_STATE?.texts?.options?.overlay?.is_active
  const titleText = CURRENT_CANVAS_STATE?.texts?.options?.title
  const descriptionText = CURRENT_CANVAS_STATE?.texts?.options?.description
  const borderSize = CURRENT_CANVAS_STATE?.position?.options?.borderSize?.value
  const backgroundImage = CURRENT_CANVAS_STATE?.background?.options.background1?.value

  const isBackgroundOriginalImageSelected = CURRENT_CANVAS_STATE?.background?.selected === "original"
  const isBackgroundColorSelected = CURRENT_CANVAS_STATE?.background?.selected === "color"
  const selectedStyleURL = CURRENT_CANVAS_STATE?.style?.options[
    CURRENT_CANVAS_STATE?.style
      ?.selected || 0
  ]?.value
  const selectedStyle = CURRENT_CANVAS_STATE?.style?.selected

  const valueScale = CURRENT_CANVAS_STATE?.imagePos?.options?.scale?.value
  const rotate = CURRENT_CANVAS_STATE?.position?.options?.rotate?.value
  const svgOutline = CURRENT_CANVAS_STATE?.background?.options?.svgurl?.value
  const selectedBackgroundRemoval = CURRENT_CANVAS_STATE?.background?.options?.deeplab?.active
  const svgActive = CURRENT_CANVAS_STATE?.background?.options?.svgurl?.active
  const originalColors = CURRENT_CANVAS_STATE?.style?.checkbox?.value
  const fontFamily = AVAILABLE_FONTS[
    CURRENT_CANVAS_STATE?.texts?.options?.fontfamily?.selected || "standard"
  ] && AVAILABLE_FONTS[
    CURRENT_CANVAS_STATE?.texts?.options?.fontfamily?.selected || "standard"
  ].value || AVAILABLE_FONTS["standard"].value
  const defaultSentence = ` The bird is the word `
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000

  const getImageforID = (): string => {
    if (selectedStyle === "color") {
      return backgroundImage!
    }
    if (selectedStyle === 'none') return selectedStyleURL!
    if (selectedStyleURL && !originalColors) return selectedStyleURL
    if (selectedStyleURL && originalColors && !router.query?.pdfStyle) {
      return (
        selectedStyleURL.split('.')[0] +
        '_orig.' +
        selectedStyleURL.split('.')[1]
      )
    }
    return selectedStyleURL!
  }
  const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false)

  const onImgLoad = (onLoad?: boolean): void => {
    if (imageRef) {

      // get image aspect ratio
      // @ts-ignore
      const img = imageRef.current
      const imgWidth = img?.naturalWidth
      const imgHeight = img?.naturalHeight
      const imgAspectRatio = imgWidth / imgHeight
      console.log("OnImgLoad", imgAspectRatio, canvasAspectRatio) //OnImgLoad 0.75 1.3333333333333333
      if (!editorState.ACTIVE_EDITOR_STATE) return
      if (!editorState.ACTIVE_EDITOR_STATE.imagePos) return
      if (onLoad && !isImageLoaded) {
        if (imgAspectRatio > 1 && canvasAspectRatio < 1 && !editorState.ACTIVE_EDITOR_STATE.imagePos.options.rotate) {
          console.log("Rotate to horizontal")
          onCanvasRotate()
          setIsImageLoaded(true)
        } else if (imgAspectRatio < 1 && canvasAspectRatio > 1 && editorState.ACTIVE_EDITOR_STATE.imagePos.options.rotate) {
          console.log("Rotate to vertical")
          onCanvasRotate()
        }
      }
      const imgContainerWidth: number = parseFloat(window.getComputedStyle(img).getPropertyValue("width").split("px")[0])
      const imgContainerHeight: number = parseFloat(window.getComputedStyle(img).getPropertyValue("height"))
      const isImageAspectRatioGreaterThanCanvasAspectRatio = imgAspectRatio > imgContainerWidth / imgContainerHeight
      const containerAspectRatio = imgContainerWidth / imgContainerHeight
      const scale = isImageAspectRatioGreaterThanCanvasAspectRatio ? (imgAspectRatio / containerAspectRatio) : 1 + (1 - (imgAspectRatio / containerAspectRatio))
      if (typeof (scale) === "number" && onImageResize) {
        onImageResize(scale)
      }
    }
  }

  useEffect(() => {
    onImgLoad()
  }, [canvasAspectRatio,
    titleText?.required, descriptionText?.required
  ])


  useEffect(() => {
  }, [isBackgroundOriginalImageSelected, isBackgroundColorSelected])


  const noBorder = (borderSize: number) => {
    switch (borderSize) {
      case -1:
      case 12:
      case 13:
      case 14:
      case 10:
        return true
      default:
        return false
    }
  }

  return (
    <span
      style={{
        zIndex: "1",
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        height: `100%`,
        width: `100%`,
      }}
      ref={canvasRef}
    >
      <div
        className={cssText.container}
        style={{
        }}
      >
        <div className={cssText.container}
          style={{
            display: borderSize && noBorder(borderSize) ? 'block' : 'flex',
            justifyContent: "center",
            flex: "18"
          }}
        >

          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${canvasState.isMovingActive && cssText.isMoving
              } ${canvasState.isResizing && cssText.isResizing}`}
            style={{
              border: `${(borderSize && !noBorder(borderSize) && borderSize !== 5) ? borderSize === 7 ? Math.round(2 * canvasUnit) : borderSize === 9 ? Math.round(4 * canvasUnit) : Math.round(borderSize * canvasUnit) : 0}px solid ${'black'}`,
              overflow: 'hidden',
              borderRadius: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? canvasWidth : 0}px`,
              width: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.max(canvasHeight, canvasWidth) / 2 + "px" : "100%"}`,
              height: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.max(canvasHeight, canvasWidth) / 2 + "px" : "100%"}`,
              backgroundColor: isBackgroundColorSelected ? backgroundColor : "none",
              backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
              backgroundSize: 'cover',
              backgroundPosition: "center center"
            }}
          >
            {
              selectedBackgroundRemoval &&
              <div
                className={cssText.contentBg}
                style={{
                  fontSize: `${fontSize * canvasUnit}px`,
                  backgroundColor: isBackgroundColorSelected ? backgroundColor : "transparent",
                  backgroundImage: isBackgroundOriginalImageSelected ? `url(${CURRENT_CANVAS_STATE?.style?.options?.none.value})` : `none`,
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
                  left: CURRENT_CANVAS_STATE?.imagePos?.options.position.left,
                  top: CURRENT_CANVAS_STATE?.imagePos?.options.position.top,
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
            {
              CURRENT_CANVAS_STATE?.texts.options.overlayText?.required &&
              <div style={{
                padding: `${1 * canvasUnit}px`,
                zIndex: "11",
                display: "flex",
                height: "100%",
                width: "100%",
                justifyContent: CURRENT_CANVAS_STATE.texts.options.overlayText.justifyContent,
                alignItems: CURRENT_CANVAS_STATE.texts.options.overlayText.alignItems,
                fontSize: `${(CURRENT_CANVAS_STATE?.texts.options.overlayText?.fontSize || 10) * canvasUnit}px`,
                fontFamily: fontFamily,
                color: CURRENT_CANVAS_STATE?.texts.options.overlayText.color || "#000000"
              }}>
                <span style={{
                  maxWidth: CURRENT_CANVAS_STATE.texts.options.overlayText.breakLine === "vertical" ? "min-content" : "max-content",
                  lineHeight: `${10 * canvasUnit * 1.15}px`,
                  display: "flex",
                  flexDirection: CURRENT_CANVAS_STATE?.texts.options?.overlayTextDescription?.positionY === "top" ? "column-reverse" : "column",
                  textAlign:
                    CURRENT_CANVAS_STATE.texts.options.overlayText.justifyContent === "center" ? "center" :
                      CURRENT_CANVAS_STATE.texts.options.overlayText.justifyContent === "flex-end" ? "right" : "left"
                }}>
                  <span style={{ color: CURRENT_CANVAS_STATE?.texts.options.overlayText?.color || "black" }}>
                    {CURRENT_CANVAS_STATE?.texts.options.overlayText.text || <FormattedMessage defaultMessage="Your text here" description="Default text for the text on canvas" />}
                  </span>
                  {
                    CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.required ?
                      <div className='flex align-items-center' style={{
                        fontSize: `${(CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.fontSize || 3) * canvasUnit
                          }px`,
                        color: CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.color || "black",
                        display: "inline-flex",
                        justifyContent: CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.positionX || "center"
                      }}>
                        {
                          CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.hasLines &&
                            CURRENT_CANVAS_STATE.texts.options.overlayTextDescription.positionX !== "flex-start" ?
                            <hr style={{
                              color: CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.color || "#000000",
                              height: `${0.3 * canvasUnit}px`,
                              width: "100%",
                              padding: 0,
                              flexGrow: 0,
                              margin: ` 0  ${2 * canvasUnit}px 0 0`,
                              opacity: "1"
                            }} /> :
                            ""
                        }
                        <span style={{ lineHeight: "initial", minWidth: "fit-content" }}>
                          {CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.text || <FormattedMessage defaultMessage="Your description here" description="Default text for the description on canvas" />}
                        </span>
                        {
                          CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.hasLines &&
                            CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.positionX !== "flex-end" ?
                            <hr style={{
                              color: CURRENT_CANVAS_STATE?.texts.options.overlayTextDescription?.color || "#000000",
                              height: `${0.3 * canvasUnit}px`,
                              width: "100%",
                              flexGrow: 0,
                              margin: ` 0 ${2 * canvasUnit}px`,
                              opacity: "1"
                            }} /> :
                            ""
                        }
                      </div>
                      : ""
                  }
                </span>
              </div>}

            <CanvasLayer maxCanvasSize={maxCanvasSize} CURRENT_EDITOR_STATE={CURRENT_CANVAS_STATE}>
              <div style={{
                position: "relative", width: "100%", height: "100%",
                maskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : borderSize === 13 ? "url(/overlay_gradient.svg)" : borderSize === 14 ? "url(/gradient_left.svg)" : "none",
                WebkitMaskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : borderSize === 13 ? "url(/overlay_gradient.svg)" : borderSize === 14 ? "url(/gradient_left.svg)" : "none",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                WebkitMaskSize: "100%",
                WebkitMaskPosition: "center",
                maskPosition: "center"

              }}>

                <img
                  src={getImageforID()}
                  alt="image canvas"
                  className={cssText.img}
                  onLoadedData={() => onImgLoad(true)}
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
                  {sentenceTextIsActive && sentenceText?.repeat(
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
          (titleText?.required) &&
          <div
            className={cssText.buttomTextContainer}
            style={{

              display: borderSize && noBorder(borderSize) ? 'block' : 'flex',
              position: borderSize && noBorder(borderSize) ? 'absolute' : 'relative',
              bottom: borderSize && noBorder(borderSize) ? '50px' : '0',
              left: "0px",
              right: "0px",
              zIndex: 10,
              flex: "2",
              textAlign: 'center',
              background: borderSize && noBorder(borderSize) ? `radial-gradient(circle, rgba(2,0,36,0.5) 0%, rgba(0,0,0,0.4) 32%, rgba(0,0,0,0) 60%) !important` : "none"
            }}
          >
            {
              titleText?.required &&
              <div style={{ fontFamily: fontFamily, color: `${titleText?.color}`, fontSize: `${(CURRENT_CANVAS_STATE?.texts.options.title?.fontSize || 4) * canvasUnit}px` }}>{titleText?.text}</div>
            }
            {
              descriptionText?.required &&
              <span style={{ fontFamily: fontFamily, color: `${descriptionText?.color}`, fontSize: `${(CURRENT_CANVAS_STATE?.texts.options.description?.fontSize || 1.2) * canvasUnit}px`, }}>{descriptionText?.text}</span>
            }
          </div>}
      </div>
    </span >
  )
}

const CanvasLayer: FC<{ children: any, maxCanvasSize?: number, CURRENT_EDITOR_STATE: DB_ProjectStateType | null }> = ({ children, maxCanvasSize, CURRENT_EDITOR_STATE }): JSX.Element => {
  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )


  const { imageContainerRef } = useRefs()

  const { canvasUnit }: CanvasUnits = useCanvasUniformSize(maxCanvasSize || null, editorState)
  if (!CURRENT_EDITOR_STATE) return <></>
  const fontSize =
    CURRENT_EDITOR_STATE.texts?.options.textSize?.value / 10
  const color = CURRENT_EDITOR_STATE.background?.options.color.value
  const textColor = CURRENT_EDITOR_STATE.texts?.options.textColor
  const valueScale = CURRENT_EDITOR_STATE.imagePos?.options.scale.value
  const rotate = CURRENT_EDITOR_STATE.position?.options.rotate.value
  const contrast = CURRENT_EDITOR_STATE.adjustments?.options.contrast.value
  const blur = CURRENT_EDITOR_STATE.adjustments?.options.blur.value
  const grayscale = CURRENT_EDITOR_STATE.adjustments?.options.grayscale.value
  const hueRotate = CURRENT_EDITOR_STATE.adjustments?.options.hueRotate.value
  const invert = CURRENT_EDITOR_STATE.adjustments?.options.invert.value
  const sepia = CURRENT_EDITOR_STATE.adjustments?.options.sepia.value
  const opacity = CURRENT_EDITOR_STATE.adjustments?.options.opacity.value
  const brightness = CURRENT_EDITOR_STATE.adjustments?.options.brightness.value
  const saturate = CURRENT_EDITOR_STATE.adjustments?.options.saturate.value
  const segmenationMask = CURRENT_EDITOR_STATE.background?.options.deeplab.value
  const maskActive = CURRENT_EDITOR_STATE.background?.options.deeplab.active
  const selectedStyleURL = CURRENT_EDITOR_STATE.style?.options[CURRENT_EDITOR_STATE.style.selected]
  const selectedStyle = CURRENT_EDITOR_STATE.style?.selected
  const imagePosition = {
    left: CURRENT_EDITOR_STATE?.imagePos?.options?.position?.left,
    top: CURRENT_EDITOR_STATE?.imagePos?.options?.position?.top,
  }

  return (
    <div
      className={cssText.contentBg}
      ref={imageContainerRef}
      id="image-canvas"
      style={{
        fontSize: `${fontSize * canvasUnit}px`,
        backgroundColor: selectedStyle === "color" ? selectedStyleURL?.value : color,
        color: textColor,
        cursor: editorState.canvasState.isMovingActive
          ? editorState.canvasState.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: imagePosition.left,
        top: imagePosition.top,
        transform: `scale(${valueScale}) rotate(${rotate}deg)`,

        filter: `
        contrast(${contrast}%) 
        blur(${blur}px) 
        invert(${invert}%) 
        opacity(${opacity}%) 
        brightness(${brightness}%) 
        grayscale(${grayscale}%) 
        hue-rotate(${hueRotate}deg) 
        sepia(${sepia}%) 
        saturate(${saturate}%)`,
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
