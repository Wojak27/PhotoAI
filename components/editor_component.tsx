import React, { useState, useRef, useEffect } from "react";
import {
  EditorMode,
  ImageCallbacks,
  ImagePainterCallbacks,
} from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";
import { Slider } from "antd";
import useMediaQuery from "../hooks/mediaquery";
import { useWindowSize } from "../hooks/useWindowSize";
import { ACTIONS } from "../reducers/reducers";
import useOutsideAlerter from "../hooks/useOutsideAlerter";
import useCanvasUniformSize from "../hooks/useCanvasUniformSize";
import useIsEditorDesktop from "../hooks/useIsEditorDesktop";
import { isTouchDevice } from "../helper_functions/functions";

// React Icons
import { FaTrash, FaEraser } from "react-icons/fa";
import { GiResize } from "react-icons/gi";
import { BsArrowsMove } from "react-icons/bs";
import { RiCloseCircleLine } from "react-icons/ri";
import { BiRotateLeft } from "react-icons/bi";
import { UpdateAction } from "react-quick-pinch-zoom";

interface EditorProps {
  mode: EditorMode;
  print?: boolean;
  editorState?: any;
  editorPrintSettings?: any;
  fromProject?: boolean;
  dispatch?: any;
  imageContainerRef?: any;
  imageCallbacks?: ImageCallbacks;
  imagePainterCallbacks?: ImagePainterCallbacks;
}

const EditorComponent: React.FC<EditorProps> = ({
  mode,
  print,
  editorState,
  editorPrintSettings,
  fromProject,
  dispatch,
  imageContainerRef,
  imageCallbacks,
  imagePainterCallbacks,
}) => {
  const { canvasWidth, canvasHeight } = useCanvasUniformSize(editorState, editorPrintSettings);
  const isDesktop = useIsEditorDesktop(editorState, print);
  const isPointerMouse = useMediaQuery("(pointer: fine)");

  const sliderColor = "rgb(0, 149, 255)";
  const { width, height } = useWindowSize();

  const canvasStyle = {
    height: canvasHeight,
    width: canvasWidth,
    marginRight: isDesktop && !print ? "50px" : "0px",
    zIndex: "1",
  };

  const sliderContainerStyle = {
    display: "inline-block",
    height: isDesktop ? 250 : "auto",
    width: isDesktop ? "auto" : 100,
    marginBottom: isDesktop ? "20px" : "auto",
    marginTop: isDesktop ? "10px" : "auto",
    marginRight: isDesktop ? "auto" : "20px",
  };

  const hasResized =
    editorState?.FIREBASE_STATE?.imagePos?.options?.scale?.value !== 1;
  const hasMoved =
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.left != "0px" ||
    editorState?.FIREBASE_STATE?.imagePos?.options?.position?.top != "0px";
  const hasRotated = editorState?.FIREBASE_STATE?.imagePos?.options?.rotate;
  const isDrawingActive = editorState?.drawing.isDrawingActive;

  useOutsideAlerter(editorState?.refs.canvasButtonsRef, () => {
    dispatch({ type: ACTIONS.INACTIVATE_CANVAS_BUTTONS });
  });

  useEffect(() => {
    if (width && height && !print) {
      dispatch({ type: ACTIONS.SET_WINDOW_RATIO, payload: height / width });
    }
  }, [width, height]);

  const onUpdatePinch = ({x,y,scale}:UpdateAction) => {
    console.log("update pinch", x, y, scale);
    if(!x || !y || !scale) return;
    console.log(imageContainerRef.current.style);
    imageCallbacks?.onImageResize(scale);
    imageCallbacks?.updateImagePosition(x, y);
  }

  const onDragEnd = () => {
    console.log("Drag end");
    imageCallbacks?.updateImagePosition(editorState?.FIREBASE_STATE?.imagePos?.options?.position?.left, editorState?.FIREBASE_STATE?.imagePos?.options?.position?.top, true);
  }

  const onZoomEnd = () => {
    console.log("Zoom end");
    imageCallbacks?.onImageResize(imageContainerRef.current.style.transform.split("scale(")[1].split(")")[0], true);
  }


  return (
    <div
      className={`${styles.editorContainer} ${print && styles.print}`}
      style={{
        padding: isDesktop ? "0px" : `${styles.editorContainerPaddingH} 0`,
        boxSizing: isDesktop ? "border-box" : "content-box",
        flex: isDesktop ? "0 1 auto" : "1 1",
        paddingBottom: isDesktop ? "0px" : `60px`,
      }}
    >
      <div className={`${styles.canvasContainer}`} ref={editorState?.refs.printRef}>
        <div
          className={`${styles.canvas} ${print && styles.print} ${
            (editorState?.imageDropped || print) && styles.active
          } ${(editorState?.isLoading) && styles.frameLoading}`}
          style={canvasStyle}
        >
          
            <ImageEditor
              mode={mode}
              isStyle={false}
              print={print}
              onImageDropped={imageCallbacks?.onImageSelected}
              editorState={editorState}
              fromProject={fromProject}
              editorPrintSettings={editorPrintSettings}
              dispatch={dispatch}
              isLoading={print ? false : editorState?.isLoading}
              imageContainerRef={imageContainerRef}
              imagePainterCallbacks={imagePainterCallbacks}
              onPinchCallbacks={{
                update: onUpdatePinch,
                onDragEnd: onDragEnd,
                onZoomEnd: onZoomEnd,
              }}
            />
          
        </div>
        { 
        // Only in editor mode
        !print && (
          <div
            id="canvasButtons"
            className={styles.canvas}
            style={{ ...canvasStyle, position: "absolute", zIndex: "0" }}
          >
            <div
              style={{
                ...canvasStyle,
                position: "relative",
              }}
            >
              <div
                ref={editorState?.refs?.canvasButtonsRef}
                className={`${styles.popupButtonsRow} ${
                  editorState?.imageDropped && styles.active
                }`}
              >
                <CanvasButton onClick={() => {}} size={40} isDesktop={isDesktop}>
                  <FaTrash size={23} color={"rgb(255,100,100)"} />
                </CanvasButton>
                <div className={styles.popupButtonsRowSubContainer}>
                  {/* {imagePainterCallbacks && (
                    <CanvasButton
                      isDesktop={isDesktop}
                      size={40}
                      backgroundColor={
                        isDrawingActive ? "rgb(0, 149, 255)" : "white"
                      }
                      onClick={() => {
                        imagePainterCallbacks.onActivateDrawing();
                      }}
                    >
                      <FaEraser
                        size={20}
                        color={isDrawingActive ? "white" : "black"}
                      />
                    </CanvasButton>
                  )} */}
                  {imageCallbacks && (
                    <CanvasButton
                      isDesktop={isDesktop}
                      size={40}
                      backgroundColor={hasRotated ? "rgb(0, 149, 255)" : "white"}
                      onClick={() => {
                        imageCallbacks.onImageRotate();
                      }}
                    >
                      <BiRotateLeft
                        size={20}
                        color={hasRotated ? "white" : "black"}
                      />
                    </CanvasButton>
                  )}
                  {imageCallbacks &&
                    !editorState.isResizing && isPointerMouse &&
                    hasResized && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        size={35}
                        backgroundColor={"red"}
                        onClick={() => {
                          imageCallbacks.onImageResize(1);
                        }}
                      >
                        <RiCloseCircleLine size={20} color={"white"} />
                      </CanvasButton>
                    )}
                  {imageCallbacks  && isPointerMouse && (
                    <CanvasButton
                      isDesktop={isDesktop}
                      onClick={() => imageCallbacks.onImageResize(true)}
                      size={40}
                      expand={editorState.isResizing}
                      backgroundColor={
                        editorState.isResizing ? "rgb(0, 149, 255)" : "white"
                      }
                    >
                      {editorState.isResizing && (
                        <div style={sliderContainerStyle}>
                          <Slider
                            vertical={isDesktop ? true : false}
                            min={
                              editorState.FIREBASE_STATE.imagePos.options.scale
                                .min
                            }
                            max={
                              editorState.FIREBASE_STATE.imagePos.options.scale
                                .max
                            }
                            step={
                              editorState.FIREBASE_STATE.imagePos.options.scale
                                .step
                            }
                            value={
                              editorState.FIREBASE_STATE.imagePos.options.scale
                                .value
                            }
                            onChange={(value) => {
                              imageCallbacks.onImageResize(value, true);
                            }}
                            trackStyle={{
                              backgroundColor: "yellow",
                            }}
                          />
                        </div>
                      )}
                      <GiResize
                        size={23}
                        color={editorState.isResizing ? "white" : "black"}
                      />
                    </CanvasButton>
                  )}
                  {imageCallbacks &&
                    editorState.isMovingActive && isPointerMouse &&
                    hasMoved && (
                      <CanvasButton
                        isDesktop={isDesktop}
                        size={35}
                        backgroundColor={"red"}
                        onClick={() => {
                          imageCallbacks.onImageDragActivated(true);
                        }}
                      >
                        <RiCloseCircleLine size={20} color={"white"} />
                      </CanvasButton>
                    )}
                  {imageCallbacks && isPointerMouse && (
                    <CanvasButton
                      isDesktop={isDesktop}
                      onClick={() => imageCallbacks.onImageDragActivated()}
                      backgroundColor={editorState.isMovingActive && sliderColor}
                      size={40}
                    >
                      <BsArrowsMove
                        size={23}
                        color={editorState.isMovingActive ? "white" : "black"}
                      />
                    </CanvasButton>
                  )}
                </div>
              </div>
            </div>
          </div>)}
      </div>
    </div>
  );
};

const CanvasButton: React.FC<{
  onClick: Function;
  backgroundColor?: string;
  expand?: boolean;
  size: number;
  isDesktop: any;
  children: any;
}> = ({ onClick, backgroundColor, expand, size, isDesktop, children }) => {
  return (
    <div
      onClick={() => onClick()}
      style={{
        height: isDesktop ? (expand ? "auto" : `${size}px`) : `${size}px`,
        width: isDesktop ? `${size}px` : expand ? "auto" : `${size}px`,
        backgroundColor: backgroundColor ? backgroundColor : "white",
        zIndex: "10",
        borderRadius: expand ? `${size / 2}px` : "50%",
        paddingBottom: isDesktop ? (expand ? "10px" : "0") : "0",
        display: isDesktop ? "grid" : "flex",
        flexDirection: isDesktop ? "column" : "row-reverse",
        paddingLeft: isDesktop ? "0px" : expand ? "20px" : "0px",
        justifyContent: "center",
        alignItems: "center",
        placeItems: "center",
        cursor: "pointer",
        boxShadow: "0px 2px 5px 2px rgba(0,0,0,0.2)",
      }}
    >
      {children}
    </div>
  );
};

export default EditorComponent;
