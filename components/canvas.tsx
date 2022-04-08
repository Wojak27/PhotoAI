import React, { FC, useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { useWindowSize, Size } from "hooks/useWindowSize";
import css from "../styles/ImageDrop.module.scss";
import cssText from "../styles/TheBird.module.scss";
import { ImagePainterCallbacks, type EditorMode } from "types/componentTypes";
import useCanvasUniformSize from "../hooks/useCanvasUniformSize";

interface CanvasProps {
  mode: EditorMode;
  image: any;
  imgRef: any;
  parentRef?: any;
  editorState: any;
  imageContainerRef?: any;
  imagePainterCallbacks: ImagePainterCallbacks;
}

const Canvas: FC<CanvasProps> = ({
  mode,
  image,
  imgRef,
  parentRef,
  editorState,
  imageContainerRef,
  imagePainterCallbacks,
}) => {
  const { canvasWidth, canvasHeight, canvasUnit } =
    useCanvasUniformSize(editorState);

  const DEFAULT_FONT_SIZE = 1;
  const fontSize =
    editorState.FIREBASE_STATE.ranges?.options?.textSize?.value / 10;
  const color = editorState.FIREBASE_STATE.colors?.options?.background?.color;
  const textColor = editorState.FIREBASE_STATE.colors?.options?.text?.color;
  const borderColor = editorState.FIREBASE_STATE.colors?.options?.border?.color;
  const sentenceText = editorState.FIREBASE_STATE.texts?.options?.text?.text;
  const titleText = editorState.FIREBASE_STATE.texts?.options?.title?.text;
  const descriptionText =
    editorState.FIREBASE_STATE.texts?.options?.description?.text;
  const valueScale = editorState.FIREBASE_STATE.imagePos?.options?.scale?.value;
  const rotate = editorState.FIREBASE_STATE.position?.options?.rotate?.value;
  const contrast =
    editorState.FIREBASE_STATE.adjustments?.options?.contrast?.value;
  const blur = editorState.FIREBASE_STATE.adjustments?.options?.blur?.value;
  const grayscale =
    editorState.FIREBASE_STATE.adjustments?.options?.grayscale?.value;
  const hueRotate =
    editorState.FIREBASE_STATE.adjustments?.options?.hueRotate?.value;
  const invert = editorState.FIREBASE_STATE.adjustments?.options?.invert?.value;
  const sepia = editorState.FIREBASE_STATE.adjustments?.options?.sepia?.value;
  const opacity =
    editorState.FIREBASE_STATE.adjustments?.options?.opacity?.value;
  const brightness =
    editorState.FIREBASE_STATE.adjustments?.options?.brightness?.value;
  const saturate =
    editorState.FIREBASE_STATE.adjustments?.options?.saturate?.value;
  const useDetection =
    editorState.FIREBASE_STATE.detection?.options?.useDetection?.value;
  const borderSize =
    editorState.FIREBASE_STATE.position?.options?.borderSize?.value;
  const segmenationMask =
    editorState.FIREBASE_STATE.segmentation?.options[
      editorState.FIREBASE_STATE.segmentation.selected
    ];
  // const [segmenationMask, setSegmentationMask] = useState<any>(null);
  // const [extraMask, setExtraMask] = useState<any>(null);
  const extraMask = editorState.FIREBASE_STATE?.imagePos?.options?.eraser;
  const backgroundImage =
    editorState.FIREBASE_STATE.background?.options[
      editorState.FIREBASE_STATE.background?.selected
    ];
  const style =
    editorState.FIREBASE_STATE.style?.options[
      editorState.FIREBASE_STATE.style?.selected
    ];
  const defaultSentence = ` The bird is the word `;
  const componentRef = useRef<HTMLDivElement>(null);
  const defaultLength = defaultSentence.length;
  const repeatTimes = 1000;
  const imagePainterRef = editorState?.refs?.imagePainterRef;
  const isDrawingActive = editorState?.drawing.isDrawingActive;

  // useEffect(() => {
  //   console.log("extraMask", extraMask, "segmenationMask", segmenationMaskURL);
  //   if (segmenationMaskURL) {
  //     fetch(segmenationMaskURL)
  //       .then((res) => res.blob())
  //       .then((blob) => {
  //         const reader = new FileReader();
  //         reader.addEventListener(
  //           "load",
  //           function () {
  //             // convert image file to base64 string
  //             setSegmentationMask(reader.result);
  //           },
  //           false
  //         );

  //         reader.readAsDataURL(blob);
  //       });
  //   }
  //   if (extraMaskURL) {
  //     fetch(extraMaskURL)
  //       .then((res) => res.blob())
  //       .then((blob) => {
  //         const reader = new FileReader();
  //         reader.addEventListener(
  //           "load",
  //           function () {
  //             // convert image file to base64 string
  //             setExtraMask(reader.result);
  //           },
  //           false
  //         );

  //         reader.readAsDataURL(blob);
  //       });
  //   }
  // }, [extraMaskURL, segmenationMaskURL]);

  return (
    <span
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "grid",
        placeItems: "center",
      }}
      ref={componentRef}
    >
      {mode === "text" ? (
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
      ) : mode === "bg" ? (
        <div className={cssText.container}>
          {/* <div className={css.shaped}></div> */}
          <div
            className={`${cssText.contentContainer} ${cssText.overlay} ${
              editorState.isMovingActive && cssText.isMoving
            } ${editorState.isResizing && cssText.isResizing} ${
              editorState.drawing.isDrawingActive && cssText.isDrawing
            }`}
            style={{
              border: `${borderSize * canvasUnit}px solid ${"black"}`,
              overflow: "hidden",
            }}
          >
            {editorState.drawing.isDrawingActive && (
              <canvas
                onMouseDown={imagePainterCallbacks.onStartDrawing}
                onMouseUp={imagePainterCallbacks.onEndDrawing}
                onMouseMove={imagePainterCallbacks.onDraw}
                ref={imagePainterRef}
                height={imageContainerRef.current?.clientHeight}
                width={imageContainerRef.current?.clientWidth}
                style={{
                  zIndex: "11",
                }}
              />
            )}
            <div
              className={cssText.contentBg}
              ref={imageContainerRef}
              style={{
                fontSize: `${fontSize * canvasUnit}px`,
                backgroundColor: color,
                color: textColor,
                cursor: editorState.isMovingActive
                  ? editorState.isMoving
                    ? "grabbing"
                    : "grab"
                  : "default",
                touchAction: "none",
                left: editorState.FIREBASE_STATE.imagePos.options.position.left,
                top: editorState.FIREBASE_STATE.imagePos.options.position.top,
                transform: `scale(${valueScale}) rotate(${rotate}deg)`,
                filter: `contrast(${contrast}%) blur(${blur}px) invert(${invert}%) opacity(${opacity}%) brightness(${brightness}%) grayscale(${grayscale}%) hue-rotate(${hueRotate}deg) sepia(${sepia}%) saturate(${saturate}%)`,
                maskImage:
                  (segmenationMask && segmenationMask !== "none") ||
                  (extraMask && extraMask !== "")
                    ? ` 
                    ${
                      segmenationMask &&
                      segmenationMask !== "none" &&
                      "url(" + segmenationMask + ")"
                    }
                    ${
                      segmenationMask &&
                      segmenationMask !== "none" &&
                      extraMask &&
                      extraMask !== "" &&
                      ","
                    } 
                    ${
                      extraMask && extraMask !== "" && "url(" + extraMask + ")"
                    } 
                      `
                    : "none",
                WebkitMaskImage:
                  (segmenationMask && segmenationMask !== "none") ||
                  (extraMask && extraMask !== "")
                    ? ` 
                    ${
                      segmenationMask &&
                      segmenationMask !== "none" &&
                      "url(" + segmenationMask + ")"
                    }
                    ${
                      segmenationMask &&
                      segmenationMask !== "none" &&
                      extraMask &&
                      extraMask !== "" &&
                      ","
                    } 
                    ${
                      extraMask && extraMask !== "" && "url(" + extraMask + ")"
                    } 
                      `
                    : "none",
                maskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain, contain"
                    : "none",
                WebkitMaskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain"
                    : "none",
                maskClip:
                  segmenationMask && segmenationMask !== "none"
                    ? "margin-box"
                    : "none",
                WebkitMaskClip:
                  segmenationMask && segmenationMask !== "none"
                    ? "margin-box"
                    : "none",
                WebkitMaskPosition: "center, center",
                maskPosition: "center center",
                maskMode: "alpha, luminance",
                maskComposite: "intersect",
                WebkitBackfaceVisibility: "hidden",
                backfaceVisibility: "hidden",
              }}
            >
              <img
                src={style ? style : image}
                alt=""
                className={cssText.img}
                ref={imgRef}
                style={{
                  filter: `sepia(${invert}%)`,
                }}
              />
            </div>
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
        <img src={image} alt="" className={css.img} ref={imgRef} />
      )}
    </span>
  );
};

export default Canvas;
