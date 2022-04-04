import React, { useState, useRef, useEffect } from "react";
import { EditorMode } from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";
import { FaTrash } from "react-icons/fa";
import { GiResize } from "react-icons/gi";
import { BsArrowsMove } from "react-icons/bs";
import { Slider } from "antd";
import useMediaQuery from "../hooks/mediaquery";
import { useWindowSize } from "../hooks/useWindowSize";
import { ACTIONS } from "../reducers/reducers";
import { RiCloseCircleLine } from "react-icons/ri";
import useOutsideAlerter from "../hooks/useOutsideAlerter";
import useCanvasUniformSize from "../hooks/useCanvasUniformSize";
import useIsEditorDesktop from "../hooks/useIsEditorDesktop";

interface EditorProps {
  mode: EditorMode;
  editorState?: any;
  onImageSelected: Function;
  fromProject?: boolean;
  dispatch?: any;
  imageContainerRef?: any;
  onImageDrag: Function;
  onImageResize: Function;
}

const EditorComponent: React.FC<EditorProps> = ({
  mode,
  editorState,
  onImageSelected,
  fromProject,
  dispatch,
  imageContainerRef,
  onImageDrag,
  onImageResize,
}) => {
  const [aspectRatio, setAspectRatio] = useState(3 / 4);
  const { canvasWidth, canvasHeight } = useCanvasUniformSize(
    editorState.windowRatio,
    aspectRatio
  );
  const isDesktop = useIsEditorDesktop(editorState.windowRatio);

  const sliderColor = "rgb(0, 149, 255)";
  const { width, height } = useWindowSize();

  const canvasStyle = {
    height: canvasHeight,
    width: canvasWidth,
    marginRight: isDesktop ? "50px" : "0px",
    zIndex: "1",
  };

  const sliderContainerStyle = {
    display: "inline-block",
    height: isDesktop ? 250 : "auto",
    width: isDesktop ? "auto" : 140,
    marginBottom: isDesktop ? "20px" : "auto",
    marginTop: isDesktop ? "10px" : "auto",
    marginRight: isDesktop ? "auto" : "20px",
  };

  const hasResized =
    editorState.FIREBASE_STATE.imagePos.options.scale.value !== 1;
  const hasMoved =
    editorState.FIREBASE_STATE.imagePos.options.position.left != "0px" ||
    editorState.FIREBASE_STATE.imagePos.options.position.top != "0px";

  useOutsideAlerter(editorState.canvasButtonsRef, () => {
    dispatch({ type: ACTIONS.INACTIVATE_CANVAS_BUTTONS });
  });

  useEffect(() => {
    if (width && height) {
      dispatch({ type: ACTIONS.SET_WINDOW_RATIO, payload: height / width });
    }
  }, [width, height]);

  return (
    <div
      className={styles.editorContainer}
      style={{
        padding: isDesktop ? "0px" : `${styles.editorContainerPaddingH} 0`,
        boxSizing: isDesktop ? "border-box" : "content-box",
        flex: isDesktop ? "0 1 auto" : "1 1",
        paddingBottom: isDesktop ? "0px" : `60px`,
      }}
    >
      <div className={styles.canvasContainer} ref={editorState.printRef}>
        <div
          className={`${styles.canvas} ${
            editorState.imageDropped && styles.active
          } ${editorState.isLoading && styles.frameLoading}`}
          style={canvasStyle}
        >
          <ImageEditor
            mode={mode}
            isStyle={false}
            onImageDropped={onImageSelected}
            editorState={editorState}
            fromProject={fromProject}
            dispatch={dispatch}
            imageContainerRef={imageContainerRef}
          />
        </div>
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
              ref={editorState.canvasButtonsRef}
              className={`${styles.popupButtonsRow} ${
                editorState.imageDropped && styles.active
              }`}
            >
              <CanvasButton onClick={() => {}} size={40} isDesktop={isDesktop}>
                <FaTrash size={23} color={"rgb(255,100,100)"} />
              </CanvasButton>
              <div className={styles.popupButtonsRowSubContainer}>
                {editorState.isResizing && hasResized && (
                  <CanvasButton
                    isDesktop={isDesktop}
                    size={35}
                    backgroundColor={"red"}
                    onClick={() => {
                      onImageResize(1);
                    }}
                  >
                    <RiCloseCircleLine size={20} color={"white"} />
                  </CanvasButton>
                )}
                <CanvasButton
                  isDesktop={isDesktop}
                  onClick={() => onImageResize(true)}
                  size={40}
                  expand={editorState.isResizing}
                  backgroundColor={editorState.isResizing && "rgb(0, 149, 255)"}
                >
                  {editorState.isResizing && (
                    <div style={sliderContainerStyle}>
                      <Slider
                        vertical={isDesktop ? true : false}
                        min={
                          editorState.FIREBASE_STATE.imagePos.options.scale.min
                        }
                        max={
                          editorState.FIREBASE_STATE.imagePos.options.scale.max
                        }
                        step={
                          editorState.FIREBASE_STATE.imagePos.options.scale.step
                        }
                        value={
                          editorState.FIREBASE_STATE.imagePos.options.scale
                            .value
                        }
                        onChange={(value) => {
                          onImageResize(value);
                        }}
                        trackStyle={{
                          backgroundColor: "yellow",
                        }}
                      />
                    </div>
                  )}
                  <GiResize
                    size={23}
                    color={editorState.isResizing && "white"}
                  />
                </CanvasButton>
                {editorState.isMovingActive && hasMoved && (
                  <CanvasButton
                    isDesktop={isDesktop}
                    size={35}
                    backgroundColor={"red"}
                    onClick={() => {
                      onImageDrag(true);
                    }}
                  >
                    <RiCloseCircleLine size={20} color={"white"} />
                  </CanvasButton>
                )}
                <CanvasButton
                  isDesktop={isDesktop}
                  onClick={() => onImageDrag()}
                  backgroundColor={editorState.isMovingActive && sliderColor}
                  size={40}
                >
                  <BsArrowsMove
                    size={23}
                    color={editorState.isMovingActive && "white"}
                  />
                </CanvasButton>
              </div>
            </div>
          </div>
        </div>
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
      }}
    >
      {children}
    </div>
  );
};

export default EditorComponent;
