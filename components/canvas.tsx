import React, { FC, useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { useWindowSize, Size } from "hooks/useWindowSize";
import css from "../styles/ImageDrop.module.scss";
import cssText from "../styles/TheBird.module.scss";
import { type EditorMode } from "types/componentTypes";
import {editorReducer} from "../reducers/reducers";

interface CanvasProps {
  mode: EditorMode;
  image: any;
  imgRef: any;
  parentRef?: any;
  editorState: any;
  imageContainerRef?: any;
}

const Canvas: FC<CanvasProps> = ({ mode, image, imgRef, parentRef, editorState, imageContainerRef }) => {

  const DEFAULT_FONT_SIZE = 1;
  const fontSize = editorState.FIREBASE_STATE.ranges?.options?.textSize?.value / 10;
  const color = editorState.FIREBASE_STATE.colors?.options?.background?.color;
  const textColor = editorState.FIREBASE_STATE.colors?.options?.text?.color;
  const borderColor = editorState.FIREBASE_STATE.colors?.options?.border?.color;
  const sentenceText = editorState.FIREBASE_STATE.texts?.options?.text?.text;
  const titleText = editorState.FIREBASE_STATE.texts?.options?.title?.text;
  const descriptionText = editorState.FIREBASE_STATE.texts?.options?.description?.text;
  const valueXAxis = editorState.FIREBASE_STATE.position?.options?.leftright?.value;
  const valueYAxis = editorState.FIREBASE_STATE.position?.options?.updown?.value;
  const valueScale = editorState.FIREBASE_STATE.position?.options?.scale?.value;
  const rotate = editorState.FIREBASE_STATE.position?.options?.rotate?.value;
  const contrast = editorState.FIREBASE_STATE.adjustments?.options?.contrast?.value;
  const blur = editorState.FIREBASE_STATE.adjustments?.options?.blur?.value;
  const grayscale = editorState.FIREBASE_STATE.adjustments?.options?.grayscale?.value;
  const hueRotate = editorState.FIREBASE_STATE.adjustments?.options?.hueRotate?.value;
  const invert = editorState.FIREBASE_STATE.adjustments?.options?.invert?.value;
  const sepia = editorState.FIREBASE_STATE.adjustments?.options?.sepia?.value;
  const opacity = editorState.FIREBASE_STATE.adjustments?.options?.opacity?.value;
  const brightness = editorState.FIREBASE_STATE.adjustments?.options?.brightness?.value;
  const saturate = editorState.FIREBASE_STATE.adjustments?.options?.saturate?.value;
  const useDetection = editorState.FIREBASE_STATE.detection?.options?.useDetection?.value;
  const segmenationMask =
    editorState.FIREBASE_STATE.segmentation?.options[editorState.FIREBASE_STATE.segmentation.selected];
  const backgroundImage = editorState.FIREBASE_STATE.background?.options[editorState.FIREBASE_STATE.background?.selected];
  const style = editorState.FIREBASE_STATE.style?.options[editorState.FIREBASE_STATE.style?.selected];
  const defaultSentence = ` The bird is the word `;
  const componentRef = useRef<HTMLDivElement>(null);
  const defaultLength = defaultSentence.length;
  const repeatTimes = 1000;
  const defaultRatio = 1.4142;
  const [ratio, setRatio] = useState(defaultRatio);
  const size: Size = useWindowSize();
  const [screenRatio, setScreenRatio] = useState(1);
  const parentComponent = parentRef ? parentRef.current : null;
  
  const canvasWidth =
    (parseInt(window.getComputedStyle(parentComponent).width) /
      document.documentElement.clientWidth) *
    100;
  const canvasHeight =
    (parseInt(window.getComputedStyle(parentComponent).height) /
      parseInt(window.getComputedStyle(parentComponent).width)) *
    canvasWidth;
  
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
            className={cssText.contentContainer}
            style={{
              height: `${canvasHeight}vw`,
              border: `5px solid ${borderColor}`,
            }}
          >
            <div
              className={cssText.content}
              style={{
                fontSize: `${(fontSize * canvasWidth) / 100}vw`,
                width: `${canvasWidth}vw`,
                height: `${(canvasHeight * 18) / 20}vw`,
                backgroundColor: color,
                color: textColor,
                mask:
                  segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                WebkitMask:segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                WebkitMaskImage:segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                maskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain"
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
              gap: `${(2 * canvasWidth) / 100}vw`,
              fontSize: `${(1.2 * canvasWidth) / 100}vw`,
              height: `${(canvasHeight * 2) / 20}vw`,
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
            className={cssText.contentContainer}
            style={{
              height: `${canvasHeight}vw`,
              border: `5px solid ${borderColor}`,
              overflow: "hidden",
              
            }}
          >
            <div
              className={cssText.contentBg}
              ref={imageContainerRef}
              style={{
                fontSize: `${(fontSize * canvasWidth) / 100}vw`,
                width: `${canvasWidth}vw`,
                height: `${(canvasHeight * 18) / 20}vw`,
                backgroundColor: color,
                color: textColor,
                cursor: editorState.isMovingActive ? editorState.isMoving ? "grabbing" : "grab" : "default",
                touchAction: "none",
                left:editorState.FIREBASE_STATE.imagePos.options.position.left,
                top:editorState.FIREBASE_STATE.imagePos.options.position.top,
                transform: `scale(${valueScale}) rotate(${rotate}deg)`,
                filter: `contrast(${contrast}%) blur(${blur}px) invert(${invert}%) opacity(${opacity}%) brightness(${brightness}%) grayscale(${grayscale}%) hue-rotate(${hueRotate}deg) sepia(${sepia}%) saturate(${saturate}%)`,
                mask:
                  segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                WebkitMask:segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                WebkitMaskImage:segmenationMask && segmenationMask !== "none"
                    ? `url(${segmenationMask}) center center no-repeat`
                    : "none",
                maskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain"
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
              }}
            >
              <img
                src={style ? style : image}
                alt=""
                className={cssText.img}
                ref={imgRef}
                style={{
                  filter: `sepia(${invert}%)`
                }}
              />
            </div>
            {
              backgroundImage &&
              <img
              src={backgroundImage}
              alt=""
              className={css.canvasBackground}
            />}
          </div>
          <div
            className={cssText.buttomTextContainer}
            style={{
              fontSize: `${(1.2 * canvasWidth) / 100}vw`,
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
