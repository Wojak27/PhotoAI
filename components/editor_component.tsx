import React , { useState } from 'react';
import styles from "../styles/Editor.module.scss";
import ImageDrop from './image_drop';

const EditorComponent: React.FC<{}> = () => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer}>
        <div className={styles.canvas}>
          <ImageDrop isStyle={false} onImageDropped={() => {}} imageP={""} />
        </div>
      </div>
    </div>
  );
};

export default EditorComponent;