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
  const isDesktop = useMediaQuery("(min-width: 960px)");

  const sliderColor = "rgb(0, 149, 255)";
  const [aspectRatio, setAspectRatio] = useState(3 / 4);
  const { width, height } = useWindowSize();
  const canvasHeight =
    editorState.windowRatio > 1 && !isDesktop
      ? `calc((${width}px*0.9 - ${styles.headerHeight} - 2*${styles.editorContainerPaddingH})`
      : `calc(${height}px*0.9 - ${styles.headerHeight} - 2*${styles.editorContainerPaddingH})`;

  const canvasWidth =
    editorState.windowRatio > 1 && !isDesktop
      ? `calc((${width}px*0.9 - ${styles.headerHeight} - 2*${styles.editorContainerPaddingH})*${aspectRatio})`
      : `calc((${height}px*0.9 - ${styles.headerHeight} - 2*${styles.editorContainerPaddingH})*${aspectRatio})`;
  const canvasMinHeight =
    editorState.windowRatio > 1 ? `calc(300px/${aspectRatio})` : `300px`;
  const canvasMinWidth =
    editorState.windowRatio > 1 ? `300px` : `calc(300px *${aspectRatio} )`;

  const canvasStyle = {
    height: canvasHeight,
    width: canvasWidth,
    minHeight: canvasMinHeight,
    minWidth: canvasMinWidth,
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
  console.log("editorSate left", editorState.FIREBASE_STATE.imagePos.options.position.left)
  console.log("editorSate top", editorState.FIREBASE_STATE.imagePos.options.position.top)

  useEffect(() => {
    if (width && height) {
      dispatch({ type: ACTIONS.SET_WINDOW_RATIO, payload: height / width });
    }
  }, [width, height]);

  return (
    <div className={styles.editorContainer}>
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
              className={`${styles.popupButtonsRow} ${
                editorState.imageDropped && styles.active
              }`}
            >
              <CanvasButton onClick={() => {}} size={40}>
                <FaTrash size={23} color={"rgb(255,100,100)"} />
              </CanvasButton>
              <div className={styles.popupButtonsRowSubContainer}>
                {editorState.isResizing && hasResized && (
                  <CanvasButton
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
                  onClick={() =>
                    onImageResize(
                      editorState.FIREBASE_STATE.imagePos.options.scale.value
                    )
                  }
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
  children: any;
}> = ({ onClick, backgroundColor, expand, size, children }) => {
  const isDesktop = useMediaQuery("(min-width: 960px)");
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
