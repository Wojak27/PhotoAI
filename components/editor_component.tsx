import React, { useState, useRef } from "react";
import { EditorMode } from "types/componentTypes";
import styles from "../styles/Editor.module.scss";
import ImageEditor from "./image_editor";

interface EditorProps {
  mode: EditorMode;
  isLoading?: boolean;
  state?: any;
  onImageSelected: Function;
  image: string;
  fromProject?: boolean;
  printRef: any;
}

const EditorComponent: React.FC<EditorProps> = ({ mode, isLoading, state, onImageSelected, image, fromProject, printRef }) => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer} ref={printRef}>
        <div className={`${styles.canvas} ${isLoading && styles.frameLoading}`} style={{aspectRatio:"3/4"}} >
          <ImageEditor
            mode={mode}
            isStyle={false}
            onImageDropped={onImageSelected}
            imageP={image}
            isLoading={isLoading}
            state={state}
            fromProject={fromProject}
          />
        </div>
      </div>
    </div>
  );
};

export default EditorComponent;
