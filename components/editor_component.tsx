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
}

const EditorComponent: React.FC<EditorProps> = ({ mode, isLoading, state, onImageSelected, image, fromProject }) => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer}>
        <div className={`${styles.canvas} ${isLoading && styles.frameLoading}`}>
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
