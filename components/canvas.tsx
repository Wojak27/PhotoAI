import React, { FC, useState, useRef, useEffect } from 'react'
import ReactDOM from 'react-dom'
import { useWindowSize, Size } from 'hooks/useWindowSize'
import css from '../styles/ImageDrop.module.scss'
import cssText from '../styles/TheBird.module.scss'
import { ImagePainterCallbacks, type EditorMode } from 'types/componentTypes'
import useCanvasUniformSize, {
  CanvasUnits,
} from '../hooks/useCanvasUniformSize'

interface CanvasProps {
  mode: EditorMode
  imageFile: any
  imgRef: any
  print?: any
  parentRef?: any
  editorState?: any
  editorPrintSettings?: any
  imageContainerRef?: any
  imagePainterCallbacks?: ImagePainterCallbacks
}

const Canvas: FC<CanvasProps> = ({
  mode,
  imageFile,
  imgRef,
  print,
  parentRef,
  editorState,
  editorPrintSettings,
  imageContainerRef,
  imagePainterCallbacks,
}) => {
  const { canvasWidth, canvasHeight, canvasUnit }: CanvasUnits =
    useCanvasUniformSize(editorState)

  const DEFAULT_FONT_SIZE = 1
  const fontSize =
    (!print ? editorState.FIREBASE_STATE : editorPrintSettings).ranges?.options
      ?.textSize?.value / 10
  const color = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .colors?.options?.background?.color
  const textColor = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .colors?.options?.text?.color
  const borderColor = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).colors?.options?.border?.color
  const sentenceText = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.text?.text
  const titleText = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .texts?.options?.title?.text
  const descriptionText = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).texts?.options?.description?.text
  const valueScale = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .imagePos?.options?.scale?.value
  const rotate = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.rotate?.value
  const contrast = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.contrast?.value
  const blur = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.blur?.value
  const grayscale = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.grayscale?.value
  const hueRotate = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.hueRotate?.value
  const invert = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.invert?.value
  const sepia = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.sepia?.value
  const opacity = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.opacity?.value
  const brightness = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.brightness?.value
  const saturate = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .adjustments?.options?.saturate?.value
  const useDetection = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).detection?.options?.useDetection?.value
  const borderSize = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    .position?.options?.borderSize?.value
  const segmenationMask = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).segmentation?.options[
    (!print ? editorState.FIREBASE_STATE : editorPrintSettings).segmentation
      .selected
  ]
  const extraMask = (!print ? editorState.FIREBASE_STATE : editorPrintSettings)
    ?.imagePos?.options?.eraser
  const backgroundImage = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).background?.options[
    (!print ? editorState.FIREBASE_STATE : editorPrintSettings).background
      ?.selected
  ]
  const selectedStyleURL = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.options[
    (!print ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected
  ]
  const selectedStyle = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.selected
  const originalColors = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.checkbox?.value
  const defaultSentence = ` The bird is the word `
  const componentRef = useRef<HTMLDivElement>(null)
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000
  const imagePainterRef = editorState?.refs?.imagePainterRef
  const isDrawingActive = editorState?.drawing.isDrawingActive

  const getImageforID = (): any => {
    if (!selectedStyleURL) return imageFile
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

  const [defaultCanvasLayerProps, setDefaultCanvasProps] =
    useState<CanvasLayerProps>({
      imageContainerRef: imageContainerRef,
      fontSize: fontSize,
      canvasUnit: canvasUnit,
      color: color,
      editorState: editorState,
      textColor: textColor,
      editorPrintSettings: editorPrintSettings,
      print: print,
      valueScale: valueScale,
      contrast: contrast,
      blur: blur,
      invert: invert,
      brightness: brightness,
      grayscale: grayscale,
      hueRotate: hueRotate,
      sepia: sepia,
      saturate: saturate,
      rotate: rotate,
      segmenationMask: segmenationMask,
      backgroundImage: backgroundImage,
      titleText: titleText,
      descriptionText: descriptionText,
      opacity: opacity,
      extraMask: extraMask,
      imgRef: imgRef,
      image: imageFile,
      selectedStyle: selectedStyleURL,
    })

  useEffect(() => {
    setDefaultCanvasProps((p: any) => ({
      imageContainerRef: imageContainerRef,
      fontSize: fontSize,
      canvasUnit: canvasUnit,
      color: color,
      editorState: editorState,
      textColor: textColor,
      editorPrintSettings: editorPrintSettings,
      print: print,
      valueScale: valueScale,
      contrast: contrast,
      blur: blur,
      invert: invert,
      brightness: brightness,
      grayscale: grayscale,
      hueRotate: hueRotate,
      sepia: sepia,
      saturate: saturate,
      rotate: rotate,
      segmenationMask: segmenationMask,
      backgroundImage: backgroundImage,
      titleText: titleText,
      descriptionText: descriptionText,
      opacity: opacity,
      extraMask: extraMask,
      imgRef: imgRef,
      image: imageFile,
      selectedStyle: selectedStyleURL,
    }))
  }, [editorState.FIREBASE_STATE])

  return (
    <span
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
      }}
      ref={componentRef}
    >
      {mode === 'text' ? (
        <div className={cssText.container}>
          {/* <div className={css.shaped}></div> */}
          <div
            className={`${cssText.contentContainer} ${
              editorState.isMovingActive && cssText.isMoving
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
      ) : mode === 'bg' ? (
        <div className={cssText.container}>
          {/* <div className={css.shaped}></div> */}
          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${
              editorState?.isMovingActive && cssText.isMoving
            } ${editorState?.isResizing && cssText.isResizing} ${
              editorState?.drawing.isDrawingActive && cssText.isDrawing
            }`}
            style={{
              border: `${borderSize * canvasUnit}px solid ${'black'}`,
              overflow: 'hidden',
            }}
          >
            {imagePainterCallbacks && editorState?.drawing.isDrawingActive && (
              <canvas
                onMouseDown={imagePainterCallbacks.onStartDrawing}
                onMouseUp={imagePainterCallbacks.onEndDrawing}
                onMouseMove={imagePainterCallbacks.onDraw}
                ref={imagePainterRef}
                height={imageContainerRef.current?.clientHeight}
                width={imageContainerRef.current?.clientWidth}
                style={{
                  zIndex: '11',
                }}
              />
            )}
            <CanvasLayer
              imageContainerRef={imageContainerRef}
              fontSize={fontSize}
              canvasUnit={canvasUnit}
              color={color}
              editorState={editorState}
              textColor={textColor}
              editorPrintSettings={editorPrintSettings}
              print={print}
              valueScale={valueScale}
              contrast={contrast}
              blur={blur}
              invert={invert}
              brightness={brightness}
              grayscale={grayscale}
              hueRotate={hueRotate}
              sepia={sepia}
              saturate={saturate}
              rotate={rotate}
              segmenationMask={segmenationMask}
              backgroundImage={backgroundImage}
              titleText={titleText}
              descriptionText={descriptionText}
              opacity={opacity}
              extraMask={extraMask}
              imgRef={imgRef}
              image={imageFile}
              selectedStyle={selectedStyleURL}
            >
              <img
                src={getImageforID()}
                alt=""
                className={cssText.img}
                ref={imgRef}
                style={{
                  filter: `sepia(${invert}%)`,
                }}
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
          src={!print ? imageFile : editorPrintSettings.style.options.none}
          alt=""
          className={css.img}
          ref={imgRef}
        />
      )}
    </span>
  )
}

type CanvasLayerProps = {
  imageContainerRef: any
  fontSize: any
  canvasUnit: any
  color: any
  textColor: any
  editorState: any
  maskBorder?: any
  editorPrintSettings: any
  valueScale: number
  contrast: number
  blur: number
  invert: number
  brightness: number
  grayscale: number
  hueRotate: number
  sepia: number
  saturate: number
  rotate: number
  segmenationMask: string
  backgroundImage: string
  titleText: string
  descriptionText: string
  opacity: number
  extraMask: string
  imgRef: any
  image: any
  selectedStyle: any
  children?: any
  print: boolean | undefined
}

const CanvasLayer: FC<CanvasLayerProps> = ({
  imageContainerRef,
  fontSize,
  canvasUnit,
  color,
  textColor,
  editorState,
  maskBorder,
  editorPrintSettings,
  valueScale,
  contrast,
  blur,
  invert,
  brightness,
  grayscale,
  hueRotate,
  sepia,
  saturate,
  rotate,
  segmenationMask,
  backgroundImage,
  descriptionText,
  opacity,
  extraMask,
  imgRef,
  image,
  selectedStyle,
  children,
  print,
}): JSX.Element => {
  return (
    <div
      className={cssText.contentBg}
      ref={imageContainerRef}
      style={{
        fontSize: `${fontSize * canvasUnit}px`,
        backgroundColor: color,
        color: textColor,
        cursor: editorState?.isMovingActive
          ? editorState?.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: (!print ? editorState?.FIREBASE_STATE : editorPrintSettings)
          .imagePos.options.position.left,
        top: (!print ? editorState?.FIREBASE_STATE : editorPrintSettings)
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
                    ${
                      extraMask && extraMask !== '' && 'url(' + extraMask + ')'
                    } 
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
        maskComposite: 'intersect',
        WebkitBackfaceVisibility: 'hidden',
        backfaceVisibility: 'hidden',
      }}
    >
      {children}
    </div>
  )
}

export default Canvas
