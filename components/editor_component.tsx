import React, { useState, useRef } from "react";
import { EditorMode } from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";
import { FaTrash } from "react-icons/fa";
import { GiResize } from "react-icons/gi";
import { BsArrowsMove } from "react-icons/bs";

interface EditorProps {
  mode: EditorMode;
  editorState?: any;
  onImageSelected: Function;
  fromProject?: boolean;
  dispatch?: any;
  imageContainerRef?: any;
  onImageDrag: Function;
}

const EditorComponent: React.FC<EditorProps> = ({
  mode,
  editorState,
  onImageSelected,
  fromProject,
  dispatch,
  imageContainerRef,
  onImageDrag,
}) => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer} ref={editorState.printRef}>
        <div
          className={`${styles.canvas} ${
            editorState.imageDropped && styles.active
          } ${editorState.isLoading && styles.frameLoading}`}
          style={{ aspectRatio: "3/4", zIndex: "1" }}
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
              <CanvasButton onClick={()=>{}}>
                  <FaTrash size={23} color={"rgb(255,100,100)"} />
                </CanvasButton>
              <div className={styles.popupButtonsRowSubContainer}>
                
                <CanvasButton onClick={()=>{}}>
                  <GiResize size={23} />
                </CanvasButton>
                <CanvasButton onClick={()=>onImageDrag()} backgroundColor={editorState.isMovingActive && "rgb(0,200,0)"}>
                  <BsArrowsMove size={23} />
                </CanvasButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CanvasButton:React.FC<{onClick: Function, backgroundColor?: string, children: any}> = ({onClick,backgroundColor, children}) => {
  return (
    <div
      onClick={()=>onClick()}
      style={{
        height: "40px",
        width: "40px",
        backgroundColor: backgroundColor ? backgroundColor : "white",
        zIndex: "10",
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      {children}
    </div>
  );
};

export default EditorComponent;
