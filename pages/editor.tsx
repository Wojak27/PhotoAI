import React, { useEffect, useState } from "react";
import { NextPage } from "next";
import Image from "next/image";
import styles from "../styles/Editor.module.scss";
import { ListGroup } from "react-bootstrap";
import image1 from "../images/image1.jpeg";
import ImageDrop from "../components/image_drop";
import {
  BsFillCartPlusFill,
  BsChevronRight,
  BsChevronDown,
} from "react-icons/bs";
import { TiArrowRightThick } from "react-icons/ti";

const Editor: NextPage = () => {
  return (
    <div className={styles.container}>
      <EditorComponent />
      <PropertiesComponent />
    </div>
  );
};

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

const PropertiesComponent: React.FC<{}> = () => {
  return (
    <div className={styles.propertiesContainer}>
      <div className={styles.listContainer}>
        <div className={styles.listHeader}>
          <h1>Customize your style</h1>
          <p>Change illustration, labels and appearance</p>
        </div>
        <ListBody
          defaultOpen={0}
          items={[
            {
              title: "Title1",
              children: [
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
              ],
            },
            {
              title: "General",
              children: [<div className={styles.listSubItem}>Test test</div>],
            },
            {
              title: "General",
              children: [
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
              ],
            },
            {
              title: "General",
              children: [
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test</div>,
              ],
            },
            {
              title: "General",
              children: [
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test2</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test2</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test2</div>,
                <div className={styles.listSubItem}>Test test</div>,
                <div className={styles.listSubItem}>Test test2</div>,
              ],
            },
          ]}
        />
        <div className={styles.listFooter}>
          <span className={styles.priceCont}>
            <BsFillCartPlusFill size={20} />
            <span className={styles.cartPrice}>49€</span>
          </span>
          <span className={styles.addToCart}>
            Add to cart
            <TiArrowRightThick size={20} />
          </span>
        </div>
      </div>
    </div>
  );
};

const ListBody: React.FC<{ defaultOpen: number; items: Array<any> }> = ({
  defaultOpen,
  items,
}) => {
  const [current, setCurrent] = useState<number>(defaultOpen);

  const handleClick = (index: number) => {
    setCurrent(index);
  };

  return (
    <div className={styles.listBody}>
      {items.map((listItem, index) => {
        return (
          <ListItem
            title={listItem.title}
            key={index}
            isOpen={index === current}
            openCallback={() => handleClick(index)}
          >
            {listItem.children}
          </ListItem>
        );
      })}
    </div>
  );
};

const ListItem: React.FC<{
  title: string;
  isOpen: boolean;
  openCallback: () => void;
  children: any;
}> = ({ title, isOpen, openCallback, children }) => {
  return (
    <div className={`${styles.listItem}`} onClick={openCallback}>
      <span className={styles.listItemTitle}>
        <span
          className={`${styles.listItemContent}  ${isOpen && styles.active} `}
        >
          <BsChevronRight size={13} className={isOpen && styles.rotate90} />
          <span>{title}</span>
        </span>
      </span>
      {isOpen && <span className={styles.listSubItem}> {children}</span>}
    </div>
  );
};

export default Editor;
