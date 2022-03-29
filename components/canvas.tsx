import React, { FC, useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import { useWindowSize, Size } from "hooks/useWindowSize";
import css from "../styles/ImageDrop.module.scss";
import cssText from "../styles/TheBird.module.scss";
import { type EditorMode } from "types/componentTypes";
import fugi2 from "../images/fugi2.jpg";

interface CanvasProps {
  mode: EditorMode;
  image: any;
  imgRef: any;
  parentRef?: any;
  state: any;
}

const Canvas: FC<CanvasProps> = ({ mode, image, imgRef, parentRef, state }) => {
  const defaultFontSize = 1;
  const fontSize = state.ranges?.options?.textSize?.value / 10;
  const color = state.colors?.options?.background?.color;
  const textColor = state.colors?.options?.text?.color;
  const borderColor = state.colors?.options?.border?.color;
  const sentenceText = state.texts?.options?.text?.text;
  const titleText = state.texts?.options?.title?.text;
  const descriptionText = state.texts?.options?.description?.text;
  const segmenationMask =
    state.segmentation?.options[state.segmentation?.selected];
  const backgroundImage = state.background?.options[state.background?.selected];
  const style = state.style?.options[state.style?.selected];
  const defaultSentence = ` The bird is the word `;
  const componentRef = useRef<HTMLDivElement>(null);
  const defaultLength = defaultSentence.length;
  const repeatTimes = 1000;
  const defaultRatio = 1.4142;
  const [ratio, setRatio] = useState(defaultRatio);
  const size: Size = useWindowSize();
  const [screenRatio, setScreenRatio] = useState(1);
  const parentComponent = parentRef ? parentRef.current : null;
  console.log("parent component: ", parentComponent);
  console.log(
    "parent:",
    parseInt(window.getComputedStyle(parentComponent).width),
    "screen: ",
    document.documentElement.clientWidth
  );
  console.log(
    "parent:",
    parseInt(window.getComputedStyle(parentComponent).height),
    "screen: ",
    document.documentElement.clientHeight
  );
  const canvasWidth =
    (parseInt(window.getComputedStyle(parentComponent).width) /
      document.documentElement.clientWidth) *
    100;
  const canvasHeight =
    (parseInt(window.getComputedStyle(parentComponent).height) /
      parseInt(window.getComputedStyle(parentComponent).width)) *
    canvasWidth;
  console.log("canvas Size: ", canvasWidth);
  console.log("canvas Size: ", canvasHeight);

  useEffect(() => {
    console.log("useEffect", segmenationMask);
  }, [segmenationMask]);

  useEffect(() => {
    console.log("Image: ", image);
  }, [image]);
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
                maskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain"
                    : "none",
                maskClip:
                  segmenationMask && segmenationMask !== "none"
                    ? "margin-box"
                    : "none",
              }}
            >
              {sentenceText.repeat(
                sentenceText.length !== 0
                  ? (((defaultFontSize / fontSize) * defaultLength) /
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
            }}
          >
            <div
              className={cssText.contentBg}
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
                maskSize:
                  segmenationMask && segmenationMask !== "none"
                    ? "contain"
                    : "none",
                maskClip:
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
              />
            </div>
            <img
              src={backgroundImage}
              alt=""
              className={css.canvasBackground}
            />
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
