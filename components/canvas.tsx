import React, { FC, useState, useRef, useEffect } from 'react'
import ReactDOM from 'react-dom'
import { useWindowSize, Size } from 'hooks/useWindowSize'
import css from '../styles/ImageDrop.module.scss'
import cssText from '../styles/TheBird.module.scss'
import { ImagePainterCallbacks, type EditorMode } from 'types/componentTypes'
import useCanvasUniformSize, {
  CanvasUnits,
} from '../hooks/useCanvasUniformSize';
const cv = require('opencv.js');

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
  console.log('Mode: ', mode)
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
  const selectedStyle = (!print ? editorState.FIREBASE_STATE : editorPrintSettings).style?.selected;
  const originalColors = (
    !print ? editorState.FIREBASE_STATE : editorPrintSettings
  ).style?.checkbox?.value;
  const defaultSentence = ` The bird is the word `
  const componentRef = useRef<HTMLDivElement>(null)
  const defaultLength = defaultSentence.length
  const repeatTimes = 1000
  const imagePainterRef = editorState?.refs?.imagePainterRef
  const isDrawingActive = editorState?.drawing.isDrawingActive

  const getImageforID = ():any => {
    console.log('getImageforID', selectedStyleURL)
    if(!selectedStyleURL) return imageFile
    if(selectedStyle === "none") return selectedStyleURL;
    if(selectedStyleURL && !originalColors) return selectedStyleURL;
    if(selectedStyleURL && originalColors) {
      return selectedStyleURL.split('.')[0]+"_orig."+selectedStyleURL.split('.')[1];
    }
  }

  const defaultCanvasLayerProps: CanvasLayerProps = {
    imageContainerRef:imageContainerRef,
    fontSize:fontSize,
    canvasUnit:canvasUnit,
    color:color,
    editorState:editorState,
    textColor:textColor,
    editorPrintSettings:editorPrintSettings,
    print:print,
    valueScale:valueScale,
    contrast:contrast,
    blur:blur,
    invert:invert,
    brightness:brightness,
    grayscale:grayscale,
    hueRotate:hueRotate,
    sepia:sepia,
    saturate:saturate,
    rotate:rotate,
    segmenationMask:segmenationMask,
    backgroundImage:backgroundImage,
    titleText:titleText,
    descriptionText:descriptionText,
    opacity:opacity,
    extraMask:extraMask,
    imgRef:imgRef,
    image:imageFile,
    selectedStyle:selectedStyleURL,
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
              {...defaultCanvasLayerProps}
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

const CanvasLayer: FC<CanvasLayerProps> = (props): JSX.Element => {

  const [dilatedMask, setDilatedMask] = useState(props.segmenationMask);

  const dilateMask = async(): Promise<void> => {
    return new Promise(async(resolve, reject) => {
    if (!props.maskBorder) setDilatedMask(props.segmenationMask);
    if (props.segmenationMask === 'none') setDilatedMask(props.segmenationMask);
    let img = new Image();
    img.onload = async () => {
      const src = cv.imread(img);
      // following lines is copy&paste of opencv.js dilate tutorial:
      let dst = new cv.Mat();
      let M = cv.Mat.ones(5, 5, cv.CV_8U);
      let anchor = new cv.Point(-1, -1);
      cv.erode(src, dst, M, anchor, 1, cv.BORDER_CONSTANT, cv.morphologyDefaultBorderValue());
      console.log(dst.data);
      setDilatedMask(`data:image/png;base64,${Buffer.from(dst.data).toString('base64')}`)
    }
    img.src = props.segmenationMask;

    })
  }
  useEffect(() => {
    if(!props.maskBorder || !props.segmenationMask) return;
    dilateMask()
  }, [props.maskBorder])
  return (
    <div
      className={cssText.contentBg}
      ref={props.imageContainerRef}
      style={{
        fontSize: `${props.fontSize * props.canvasUnit}px`,
        backgroundColor: props.color,
        color: props.textColor,
        cursor: props.editorState?.isMovingActive
          ? props.editorState?.isMoving
            ? 'grabbing'
            : 'grab'
          : 'default',
        touchAction: 'none',
        left: (!props.print
          ? props.editorState?.FIREBASE_STATE
          : props.editorPrintSettings
        ).imagePos.options.position.left,
        top: (!props.print
          ? props.editorState?.FIREBASE_STATE
          : props.editorPrintSettings
        ).imagePos.options.position.top,
        transform: `scale(${props.valueScale}) rotate(${props.rotate}deg)`,
        filter: `contrast(${props.contrast}%) blur(${blur}px) invert(${props.invert}%) opacity(${props.opacity}%) brightness(${props.brightness}%) grayscale(${props.grayscale}%) hue-rotate(${props.hueRotate}deg) sepia(${props.sepia}%) saturate(${props.saturate}%)`,
        maskImage:
          (props.segmenationMask && props.segmenationMask !== 'none') ||
          (props.extraMask && props.extraMask !== '')
            ? ` 
              ${
                props.segmenationMask &&
                props.segmenationMask !== 'none' && !dilatedMask ?
                'url(' + props.segmenationMask + ')' :
                'url(' + dilatedMask + ')'
              }
              ${
                props.segmenationMask &&
                props.segmenationMask !== 'none' &&
                props.extraMask &&
                props.extraMask !== '' &&
                ','
              } 
              ${
                props.extraMask &&
                props.extraMask !== '' &&
                'url(' + props.extraMask + ')'
              } 
                `
            : 'none',
        WebkitMaskImage:
          (props.segmenationMask && props.segmenationMask !== 'none') ||
          (props.extraMask && props.extraMask !== '')
            ? ` 
                    ${
                      props.segmenationMask &&
                      props.segmenationMask !== 'none' && !dilatedMask ?
                      'url(' + props.segmenationMask + ')' :
                      'url(' + dilatedMask + ')'
                    }
                    ${
                      props.segmenationMask &&
                      props.segmenationMask !== 'none' &&
                      props.extraMask &&
                      props.extraMask !== '' &&
                      ','
                    } 
                    ${
                      props.extraMask &&
                      props.extraMask !== '' &&
                      'url(' + props.extraMask + ')'
                    } 
                      `
            : 'none',
        maskSize:
          props.segmenationMask && props.segmenationMask !== 'none'
            ? 'contain, contain'
            : 'none',
        WebkitMaskSize:
          props.segmenationMask && props.segmenationMask !== 'none'
            ? 'contain'
            : 'none',
        maskClip:
          props.segmenationMask && props.segmenationMask !== 'none'
            ? 'margin-box'
            : 'none',
        WebkitMaskClip:
          props.segmenationMask && props.segmenationMask !== 'none'
            ? 'margin-box'
            : 'none',
        WebkitMaskPosition: 'center, center',
        maskPosition: 'center center',
        maskMode: 'alpha, luminance',
        maskComposite: 'intersect',
        WebkitBackfaceVisibility: 'hidden',
        backfaceVisibility: 'hidden',
      }}
    >{props.children}</div>
  )
}

export default Canvas;
