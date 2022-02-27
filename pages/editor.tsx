import React, { useEffect, useState } from "react";
import { NextPage } from "next";
import Image from "next/image";
import styles from "../styles/Editor.module.scss";
import { ListGroup } from "react-bootstrap";
import image1 from "../images/image1.jpeg";
import ImageDrop from "../components/image_drop";
import useMediaQuery from "../hooks/mediaquery";
import {
  BsFillCartPlusFill,
  BsChevronRight,
  BsChevronDown,
} from "react-icons/bs";
import { TiArrowRightThick } from "react-icons/ti";

const Editor: NextPage = () => {
  const isDesktop = useMediaQuery("(min-width: 960px)");

  const [defaultOpen, setDefaultOpen] = useState<number>(0);

  const items = [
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
  ];
  return (
    <div className={styles.container}>
      <EditorComponent />
      {isDesktop && (
        <PropertiesComponent items={items} defaultOpen={defaultOpen} />
      )}
      {!isDesktop && (
        <PropertiesMobileComponent items={items} defaultOpen={defaultOpen} />
      )}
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

const PropertiesMobileComponent: React.FC<{
  defaultOpen: number;
  items: Array<any>;
}> = ({ defaultOpen, items }) => {
  const [current, setCurrent] = useState<number>(defaultOpen);
  return (
    <div className={styles.mobilePropertiesContainer}>
      <div className={styles.tabContainer}>
        {items.map((item, index) => (
          <div
            className={`${styles.tab} ${index === current && styles.tabActive}`}
            onClick={() => setCurrent(index)}
          >
            {item.title}
            <span
              className={`${styles.tabLine} ${
                index === current && styles.active
              }`}
            />
          </div>
        ))}
      </div>
      <div className={styles.tabContent}>
        <div className={`${styles.tabContentItem}`}>
          {items[current].children}
        </div>
      </div>
      <ListFooter />
    </div>
  );
};

const PropertiesComponent: React.FC<{
  defaultOpen: number;
  items: Array<any>;
}> = ({ defaultOpen, items }) => {
  return (
    <div className={styles.propertiesContainer}>
      <div className={styles.listContainer}>
        <div className={styles.listHeader}>
          <h1>Customize your style</h1>
          <p>Change illustration, labels and appearance</p>
        </div>
        <ListBody defaultOpen={defaultOpen} items={items} />
        <ListFooter />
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

const ListFooter: React.FC<{}> = () => {
  return (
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
  );
};

export default Editor;
