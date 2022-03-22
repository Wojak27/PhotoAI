import React , { useState } from 'react';
import styles from "../styles/Editor.module.scss";
import ImageDrop from './image_drop';

const EditorComponent: React.FC<{isLoading?: boolean}> = ({isLoading}) => {
  return (
    <div className={styles.editorContainer}>
      <div className={styles.canvasContainer}>
        <div className={`${styles.canvas} ${isLoading && styles.frameLoading}`}>
          <ImageDrop isStyle={false} onImageDropped={() => {}} imageP={""} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default EditorComponent;