import React, { FC } from "react";
import styles from "../styles/Editor.module.scss";
import { AiOutlineCheck } from "react-icons/ai";

export const ItemHolderHorizontal: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContent}>{children}</div>;
};

export const ItemHolderVertical: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContentVertical}>{children}</div>;
};

export const ImageHolder: FC<{
  imageUrl: string;
  onClick: () => void;
  selected: boolean;
  title?: string;
  computed?: boolean;
}> = ({ imageUrl, onClick, selected, title, computed }) => {
  return (
    <div className={styles.imageSelectHolder}>
      <div
        className={`${styles.prefImageHolder} ${selected && styles.active} ${
          computed && styles.computed
        }`}
        style={{ backgroundImage: `url(${imageUrl})` }}
        onClick={onClick}
      >
        {selected && (
          <AiOutlineCheck
            color={"white"}
            style={{ zIndex: "1000", height: "40%", width: "40%" }}
          />
        )}
      </div>
      <span className={`${styles.titleHolder} ${selected && styles.active}`}>
        {title && <span>{title}</span>}
      </span>
    </div>
  );
};