import React, { useState, useRef } from "react";
import { EditorMode } from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";

interface EditorProps {
  mode: EditorMode;
  editorState?: any;
  onImageSelected: Function;
  fromProject?: boolean;
  dispatch?: any;
}

const EditorComponent: React.FC<EditorProps> = ({
  mode,
  editorState,
  onImageSelected,
  fromProject,
  dispatch,
}) => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer} ref={editorState.printRef}>
        <div
          className={`${styles.canvas} ${editorState.isLoading && styles.frameLoading}`}
          style={{ aspectRatio: "3/4" }}
        >
          <ImageEditor
            mode={mode}
            isStyle={false}
            onImageDropped={onImageSelected}
            editorState={editorState}
            fromProject={fromProject}
            dispatch={dispatch}
          />
        </div>
      </div>
    </div>
  );
};

export default EditorComponent;
