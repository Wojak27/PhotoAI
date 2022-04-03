import React, { useState, useRef } from "react";
import { EditorMode } from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";
import { FaTrash } from "react-icons/fa";
import { GiResize } from "react-icons/gi";
import { BsArrowsMove } from "react-icons/bs";
import { Slider } from "antd";
import useMediaQuery from "../hooks/mediaquery";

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
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer} ref={editorState.printRef}>
        <div
          className={`${styles.canvas} ${
            editorState.imageDropped && styles.active
          } ${editorState.isLoading && styles.frameLoading}`}
          style={{ aspectRatio: "3/4", zIndex: "5" }}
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
          className={styles.canvas}
          style={{ position: "absolute", zIndex: "0" }}
        >
          <div
            style={{
              position: "relative",
              backgroundColor: "red",
              height: "100%",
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
                    <div
                      style={{
                        display: "inline-block",
                        height: isDesktop ? 250 : "auto",
                        width: isDesktop ? "auto" : 250,
                        marginBottom: isDesktop ? "20px" : "auto",
                        marginTop: isDesktop ? "10px" : "auto",
                        marginRight: isDesktop ? "auto" : "20px",
                      }}
                    >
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
                <CanvasButton
                  onClick={() => onImageDrag()}
                  backgroundColor={
                    editorState.isMovingActive && "rgb(0, 149, 255)"
                  }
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
        paddingBottom: isDesktop ? expand ? "10px" : "0" : "0",
        display: isDesktop ? "grid" : "flex",
        flexDirection: isDesktop ? "column" : "row-reverse",
        paddingLeft: isDesktop ? "auto" : expand ? "20px" :"0px",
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
