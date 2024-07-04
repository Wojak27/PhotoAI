import { FC, useEffect, useRef, useState } from 'react'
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
import { useAppSelector } from '@redux/store';
import { AVAILABLE_FONTS } from '@constants/projectConstants';
import { FormattedMessage } from 'react-intl';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';
import { useRouter } from 'next/router';
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper';
import { toaster } from '../../../../../helper_functions/functions';
import useMediaQuery from '@hooks/mediaquery';


const Canvas: FC<{ maxCanvasSize?: number, newEditorPrintSettings?: DB_ProjectStateType }> = ({ maxCanvasSize, newEditorPrintSettings }) => {
  const [fontScale, setFontScale] = useState(16);
  const containerRef = useRef(null);


  const editorState: EditorStateType = useAppSelector(
    state => state.editor.editorState
  )
  const canvasState: CanvasStateType = useAppSelector(
    state => state.editor.editorState?.canvasState
  )

  const editorPrintSettings = useAppSelector(state => state.editor.editorPrintSettings);
  const _printSettings = newEditorPrintSettings || editorPrintSettings;


  const { canvasButtonsRef, imageContainerRef, canvasRef, imageRef } = useRefs()

  // useEffect(() => {
  //   console.log("Canvas mounted")
  //   const updateFontSize = () => {
  //     // @ts-ignore
  //     if (canvasRef?.current) {
  //       // @ts-ignore
  //       const containerWidth = canvasRef.current.offsetWidth;
  //       // Adjust the scaling factor for better results
  //       const newFontScale = containerWidth * 2 / 100;
  //       if (newFontScale !== fontScale) setFontScale(newFontScale); // This gives a more reasonable scaling factor
  //       setFontScale(newFontScale); // This gives a more reasonable scaling factor
  //       console.log("Font scale updated: ", newFontScale, "container width: ", containerWidth)
  //     }
  //   };

  //   // Initial update
  //   updateFontSize();

  //   // Add resize listener
  //   window.addEventListener('resize', updateFontSize);

  //   // Cleanup
  //   return () => window.removeEventListener('resize', updateFontSize);
  // }, []);
  const router = useRouter()

  const { canvasHeight, canvasWidth } = useCanvasUniformSize(maxCanvasSize || null, editorState, _printSettings || undefined)
  const CURRENT_EDITOR_STATE = (_printSettings || editorState.ACTIVE_EDITOR_STATE)

  const isDrawerOpen = useAppSelector(
    state => state.editor.pageState.isDrawerOpen
  )

  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (CURRENT_EDITOR_STATE?.texts
      ?.options?.textSize?.value || 10) * 1000 || DEFAULT_FONT_SIZE
  const backgroundColor = CURRENT_EDITOR_STATE
    ?.background?.options?.color?.value
  const foregroundColor = CURRENT_EDITOR_STATE
    ?.style?.options?.color?.value
  const textColor = CURRENT_EDITOR_STATE?.texts?.options.textColor
  const sentenceText = CURRENT_EDITOR_STATE?.texts?.options?.overlay?.text
  const sentenceTextColor = CURRENT_EDITOR_STATE?.texts?.options?.overlay?.color
  const sentenceTextIsActive = CURRENT_EDITOR_STATE?.texts?.options?.overlay?.is_active
  const titleText = CURRENT_EDITOR_STATE?.texts?.options?.title
  const descriptionText = CURRENT_EDITOR_STATE?.texts?.options?.description
  const borderSize = CURRENT_EDITOR_STATE?.position?.options?.borderSize?.value
  const selectedBackground = CURRENT_EDITOR_STATE?.background?.selected
  const [backgroundSVG, setBackgroundSVG] = useState<string | undefined>(undefined)
  const [backgroundImage, setBackgroundImage] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (selectedBackground === "background1") {
      const bg = CURRENT_EDITOR_STATE?.background?.options[selectedBackground]?.value
      setBackgroundSVG(bg)
      setBackgroundImage(undefined)
    }
    if (selectedBackground === "background2") {
      const bg = CURRENT_EDITOR_STATE?.background?.options[selectedBackground]?.value
      setBackgroundSVG(undefined)
      setBackgroundImage(bg)
    }
    if (selectedBackground === "color") {
      setBackgroundSVG(undefined)
      setBackgroundImage(undefined)
    }
  }, [selectedBackground, isDrawerOpen])

  const isBackgroundOriginalImageSelected = CURRENT_EDITOR_STATE?.background?.selected === "original"
  const isBackgroundColorSelected = CURRENT_EDITOR_STATE?.background?.selected === "color"
  const selectedForegroundStyleURL = CURRENT_EDITOR_STATE?.style?.options[
    CURRENT_EDITOR_STATE?.style
      ?.selected || 0
  ]?.value
  const selectedForegroundStyle = CURRENT_EDITOR_STATE?.style?.selected

  const selectedBackgroundStyleURL = CURRENT_EDITOR_STATE?.style?.options[
    CURRENT_EDITOR_STATE?.background?.options?.background2?.value || 0
  ]?.value
  const selectedBackgroundStyle = CURRENT_EDITOR_STATE?.style?.selected

  const valueScale = CURRENT_EDITOR_STATE?.imagePos?.options?.scale?.value
  const rotate = CURRENT_EDITOR_STATE?.position?.options?.rotate?.value
  const svgOutline = CURRENT_EDITOR_STATE?.background?.options?.svgurl?.value
  const selectedBackgroundRemoval = CURRENT_EDITOR_STATE?.background?.options?.midas_small?.active
  const svgActive = CURRENT_EDITOR_STATE?.background?.options?.svgurl?.active
  const originalColorsForeground = CURRENT_EDITOR_STATE?.style?.checkbox?.value
  const originalColorsBackground = CURRENT_EDITOR_STATE?.background?.checkbox?.value
  const fontFamily = AVAILABLE_FONTS[
    CURRENT_EDITOR_STATE?.texts?.options?.fontfamily?.selected || "standard"
  ] && AVAILABLE_FONTS[
    CURRENT_EDITOR_STATE?.texts?.options?.fontfamily?.selected || "standard"
  ]?.value || AVAILABLE_FONTS["standard"]?.value
  const defaultSentence = ` The bird is the word `
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000

  const getImageforID = (selectedStyle: string, selectedStyleURL: string, originalColors: boolean): string => {
    if (selectedStyle === "color") {
      return backgroundSVG!
    }
    if (selectedStyle === 'none') return selectedStyleURL!
    if (selectedStyleURL && !originalColors) return selectedStyleURL
    if (selectedStyleURL && !!originalColors && !router.query?.pdfStyle) {
      return (
        selectedStyleURL.split('.')[0] +
        '_orig.' +
        selectedStyleURL.split('.')[1]
      )
    }
    return selectedStyleURL!
  }

  useEffect(() => {
  }, [isBackgroundOriginalImageSelected, isBackgroundColorSelected])

  const canvasMargin = 4
  const contrast = CURRENT_EDITOR_STATE?.adjustments?.options.contrast.value
  const blur = CURRENT_EDITOR_STATE?.adjustments?.options.blur.value
  const grayscale = CURRENT_EDITOR_STATE?.adjustments?.options.grayscale.value
  const hueRotate = CURRENT_EDITOR_STATE?.adjustments?.options.hueRotate.value
  const invert = CURRENT_EDITOR_STATE?.adjustments?.options.invert.value
  const sepia = CURRENT_EDITOR_STATE?.adjustments?.options.sepia.value
  const opacity = CURRENT_EDITOR_STATE?.adjustments?.options.opacity.value
  const brightness = CURRENT_EDITOR_STATE?.adjustments?.options.brightness.value
  const saturate = CURRENT_EDITOR_STATE?.adjustments?.options.saturate.value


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
            position: 'relative',
            flex: "18"
          }}
        >

          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${canvasState.isMovingActive && cssText.isMoving
              } ${canvasState.isResizing && cssText.isResizing}`}
            style={{
              border: `${(borderSize && !noBorder(borderSize) && borderSize !== 5) ? borderSize === 7 ? Math.round(1) : borderSize === 9 ? Math.round(2) : Math.round(borderSize / 2) : 0}% solid ${'black'}`,
              overflow: 'hidden',
              borderRadius: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? canvasWidth : 0}px`,
              width: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.round(Math.max(canvasHeight, canvasWidth) / 2) + "px" : "100%"}`,
              height: `${borderSize === 5 || borderSize === 7 || borderSize === 9 ? Math.round(Math.max(canvasHeight, canvasWidth) / 2) + "px" : "100%"}`,
              backgroundColor: selectedBackgroundRemoval && isBackgroundColorSelected ? backgroundColor : "transparent",
              backgroundImage: selectedBackgroundRemoval && backgroundSVG ? `url(${backgroundSVG})` : "none",
              backgroundSize: 'cover',
              backgroundPosition: "center center",
              maskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : borderSize === 13 ? "url(/overlay_gradient.svg)" : borderSize === 14 ? "url(/gradient_left.svg)" : borderSize === 15 ? "url(/Fading_myst_medium.png)" : "none",
              WebkitMaskImage: borderSize === 10 ? `url(/icnk1.svg)` : borderSize === 12 ? `url(/ink2.svg)` : borderSize === 13 ? "url(/overlay_gradient.svg)" : borderSize === 14 ? "url(/gradient_left.svg)" : borderSize === 15 ? "url(/Fading_myst_medium.png)" : "none",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              WebkitMaskSize: "cover",
              maskSize: "cover",
              WebkitMaskPosition: "center center",
              maskPosition: "center center",

            }}
          >
            {
              selectedBackgroundRemoval &&

              <div
                className={cssText.contentBg}
                style={{
                  fontSize: `${Math.round(fontSize)}%`,
                  backgroundColor: "transparent",
                  backgroundImage: isBackgroundOriginalImageSelected ? `url(${CURRENT_EDITOR_STATE?.style?.options?.none?.value})` : `none`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: 'contain',
                  backgroundPosition: "center center",
                  color: textColor,
                  transition: "all 0.2s linear",
                  touchAction: 'none',
                  left: CURRENT_EDITOR_STATE?.imagePos?.options.position.left,
                  top: CURRENT_EDITOR_STATE?.imagePos?.options.position.top,
                  transform: `scale(${valueScale}) rotate(${rotate}deg)`,
                  filter: `contrast(${contrast}%) 
                        blur(${blur}px) 
                        invert(${invert}%) 
                        opacity(${opacity}%) 
                        brightness(${brightness}%) 
                        grayscale(${grayscale}%) 
                        hue-rotate(${hueRotate}deg) 
                        sepia(${sepia}%) 
                        saturate(${saturate}%)`
                }}>
                {svgOutline && svgActive ?
                  <svg
                    data-src={svgOutline}
                    width="100%"
                    height="100%"
                  >
                  </svg>
                  : <img width="300px" height="400px" src={selectedBackgroundRemoval && backgroundImage ? `url(${getImageforID(selectedBackgroundStyle!, selectedBackgroundStyleURL!, originalColorsBackground!)})` : "none"} alt="image canvas" className={cssText.img} />
                }
              </div>

            }
            {
              selectedBackgroundRemoval &&

              <div
                className={cssText.contentBg}
                style={{
                  fontSize: `${Math.round(fontSize)}%`,
                  backgroundColor: "transparent",
                  // backgroundImage: isBackgroundOriginalImageSelected ? `url(${CURRENT_CANVAS_STATE?.style?.options?.none?.value})` : `none`,
                  backgroundImage: selectedBackgroundRemoval && backgroundImage ? `url(${getImageforID(selectedBackgroundStyle!, selectedBackgroundStyleURL!, originalColorsBackground!)})` : "none",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: 'contain',
                  backgroundPosition: "center center",
                  color: textColor,
                  transition: "all 0.2s linear",
                  touchAction: 'none',
                  left: CURRENT_EDITOR_STATE?.imagePos?.options.position.left,
                  top: CURRENT_EDITOR_STATE?.imagePos?.options.position.top,
                  transform: `scale(${valueScale}) rotate(${rotate}deg)`,
                  filter: `contrast(${contrast}%) 
                        blur(${blur}px) 
                        invert(${invert}%) 
                        opacity(${opacity}%) 
                        brightness(${brightness}%) 
                        grayscale(${grayscale}%) 
                        hue-rotate(${hueRotate}deg) 
                        sepia(${sepia}%) 
                        saturate(${saturate}%)`
                }}>
                {svgOutline && svgActive &&
                  <svg
                    data-src={svgOutline}
                    width="100%"
                    height="100%"
                  >
                  </svg>}
                {
                  selectedBackgroundRemoval && backgroundImage && (
                    <img width="300px" height="400px" src={getImageforID(selectedBackgroundStyle!, selectedBackgroundStyleURL!, originalColorsBackground!)} alt="image canvas" className={cssText.img} />
                  )
                }
              </div>
            }


            <CanvasLayer maxCanvasSize={maxCanvasSize} CURRENT_EDITOR_STATE={CURRENT_EDITOR_STATE}>
              <div style={{
                position: "relative", width: "100%", height: "100%",


              }}>

                <img
                  src={getImageforID(selectedForegroundStyle!, selectedForegroundStyleURL!, originalColorsForeground!)}
                  alt="image canvas"
                  className={cssText.img}
                  // onLoadedData={() => onImgLoad(true)}
                  ref={imageRef}
                  style={{
                    display: selectedForegroundStyle === "color" ? "none" : "block",
                    cursor: editorState.canvasState.isMoving
                      ? 'grabbing'
                      : 'grab',
                  }}
                />
                <div
                  className={cssText.content}
                  style={{
                    fontSize: `${Math.round(fontSize)}%`,
                    width: "100%",
                    height: "100%",
                    backgroundColor: foregroundColor,
                    color: sentenceTextColor,
                    fontFamily: fontFamily,
                    zIndex: 11,
                    display: selectedForegroundStyle === "color" ? "block" : "none",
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
          {
            CURRENT_EDITOR_STATE?.texts.options.overlayText?.required &&
            <div style={{
              padding: noMargin(borderSize) ?
                Math.round(canvasMargin) : `${1}%`,
              zIndex: "11",
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              display: "flex",
              height: "100%",
              width: "100%",
              border: `${(borderSize && !noBorder(borderSize) && borderSize !== 5) ? borderSize === 7 ? Math.round(2) : borderSize === 9 ? Math.round(4) : Math.round(borderSize / 2) : 0}% solid ${'transparent'}`,
              justifyContent: CURRENT_EDITOR_STATE.texts.options.overlayText.justifyContent,
              alignItems: CURRENT_EDITOR_STATE.texts.options.overlayText.alignItems,
              fontSize: `${(CURRENT_EDITOR_STATE?.texts.options.overlayText?.fontSize || 8) * fontScale}%`,
              fontFamily: fontFamily,
              color: CURRENT_EDITOR_STATE?.texts.options.overlayText.color || "#000000"
            }}>
              <span style={{
                maxWidth: CURRENT_EDITOR_STATE.texts.options.overlayText.breakLine === "vertical" ? "min-content" : "max-content",
                lineHeight: `${10 * 1.15}%`,
                display: "flex",
                flexDirection: CURRENT_EDITOR_STATE?.texts.options?.overlayTextDescription?.positionY === "top" ? "column-reverse" : "column",
                textAlign:
                  CURRENT_EDITOR_STATE.texts.options.overlayText.justifyContent === "center" ? "center" :
                    CURRENT_EDITOR_STATE.texts.options.overlayText.justifyContent === "flex-end" ? "right" : "left"
              }}>
                <span style={{ color: CURRENT_EDITOR_STATE?.texts.options.overlayText?.color || "black" }}>
                  {CURRENT_EDITOR_STATE?.texts.options.overlayText?.text || <FormattedMessage defaultMessage="Your text here" description="Default text for the text on canvas" />}
                </span>
                {
                  CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.required ?
                    <div className='flex align-items-center' style={{
                      fontSize: `${(CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.fontSize || 3) * fontScale
                        }%`,
                      color: CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.color || "black",
                      display: "inline-flex",
                      lineHeight: "normal",
                      justifyContent: CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.positionX || "center"
                    }}>
                      {
                        CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.hasLines &&
                          CURRENT_EDITOR_STATE.texts.options.overlayTextDescription.positionX !== "flex-start" ?
                          <hr style={{
                            color: CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.color || "#000000",
                            height: `${Math.round(0.3)}%`,
                            width: "100%",
                            flexGrow: 0,
                            margin: ` 0  ${Math.round(2)}%`,
                            opacity: "1"
                          }} /> :
                          ""
                      }
                      <span style={{ lineHeight: "normal", minWidth: "fit-content" }}>
                        {CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.text || <FormattedMessage defaultMessage="Your description here" description="Default text for the description on canvas" />}
                      </span>
                      {
                        CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.hasLines &&
                          CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.positionX !== "flex-end" ?
                          <hr style={{
                            color: CURRENT_EDITOR_STATE?.texts.options.overlayTextDescription?.color || "#000000",
                            height: `${Math.round(0.3)}%`,
                            width: "100%",
                            flexGrow: 0,
                            margin: ` 0 ${Math.round(2)}%`,
                            opacity: "1"
                          }} /> :
                          ""
                      }
                    </div>
                    : ""
                }
              </span>
            </div>}
        </div>
        {
          (titleText?.required) &&
          <div
            className={cssText.buttomTextContainer}
            style={{

              display: 'flex',
              position: borderSize && noBorder(borderSize) ? 'absolute' : 'relative',
              bottom: borderSize && noBottomMargin(borderSize) ? "4%" : '0',
              left: "0px",
              right: "0px",
              zIndex: 10,
              flex: "2",
              textAlign: 'center',
              justifyContent: "flex-end",
              alignItems: "center",
              fontSize: `${Math.round((CURRENT_EDITOR_STATE?.texts.options.title?.fontSize || 4) * fontScale)}${"px"}`,
            }}
          >
            {
              titleText?.required &&
              <span style={{ fontFamily: fontFamily, width: "100%", color: `${titleText?.color}`, lineHeight: "normal", paddingTop: "1%" }}>{titleText?.text}</span>
            }
            {
              descriptionText?.required &&
              <span style={{ fontFamily: fontFamily, color: `${descriptionText?.color}`, lineHeight: "normal", fontSize: `${Math.round((CURRENT_EDITOR_STATE?.texts.options.description?.fontSize || 2) * fontScale)}${"px"}`, }}>{descriptionText?.text}</span>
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

  if (!CURRENT_EDITOR_STATE) return <></>
  const fontSize =
    CURRENT_EDITOR_STATE.texts?.options.textSize?.value * 100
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
  const depthMask = CURRENT_EDITOR_STATE.background?.options.midas_small?.value !== "NO_SEGMENTATION" ? CURRENT_EDITOR_STATE.background?.options.midas_small?.value : false
  const depthActive = CURRENT_EDITOR_STATE.background?.options.midas_small?.active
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
        fontSize: `${Math.round(fontSize)}%`,
        // backgroundColor: selectedStyle === "color" ? selectedStyleURL?.value : color,
        color: textColor,
        cursor: editorState.canvasState.isMovingActive
          ? editorState.canvasState.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: imagePosition.left,
        top: imagePosition.top,
        transition: 'all 0.2s linear',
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
          (depthMask && depthActive)
            ? ` 
              ${depthMask &&
            depthMask !== 'none' &&
            'url(' + depthMask + ')'
            }`
            : 'none',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskImage:
          (depthMask && depthActive)
            ? ` 
              ${depthMask &&
            depthMask !== 'none' &&
            'url(' + depthMask + ')'
            }`
            : 'none',
        maskSize:
          depthMask
            ? 'contain, contain'
            : 'none',
        WebkitMaskSize:
          depthMask ? 'contain' : 'none',
        maskClip:
          depthMask ? 'margin-box' : 'none',
        WebkitMaskClip:
          depthMask ? 'margin-box' : 'none',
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

export function noBorder(borderSize: number | undefined) {
  switch (borderSize) {
    case -1:
    case 12:
    case 13:
    case 14:
    case 15:
    case 10:
      return true
    default:
      return false
  }
}

export function noMargin(marginSize: number | undefined) {
  switch (marginSize) {
    case -1:
      return true
    default:
      return false
  }
}

export function noBottomMargin(marginSize: number | undefined) {
  switch (marginSize) {
    case -1:
    case 14:
      return true
    default:
      return false
  }
}

export default Canvas
