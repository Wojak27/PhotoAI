import React, { useState, FC } from "react";
import styles from "../styles/Editor.module.scss";
import {
  BsFillCartPlusFill,
  BsChevronRight,
} from "react-icons/bs";
import useMediaQuery from "../hooks/mediaquery";

import { TiArrowRightThick } from "react-icons/ti";

const PropertiesComponent: FC<{ items: Array<any>, projectID?: string }> = ({ items, projectID }) => {
  const isMobile = useMediaQuery("(max-width: 960px)");
  const [defaultOpen, setDefaultOpen] = useState<number>(0);
  return (
    <>
      {!isMobile && (
        <PropertiesDesktopComponent items={items} defaultOpen={defaultOpen} projectID={projectID} />
      )}
      {isMobile && (
        <PropertiesMobileComponent items={items} defaultOpen={defaultOpen} />
      )}
    </>
  );
};

const PropertiesDesktopComponent: React.FC<{
  defaultOpen: number;
  items: Array<any>;
  projectID?: string;
}> = ({ defaultOpen, items, projectID }) => {
  return (
    <div className={styles.propertiesContainer}>
      <div className={styles.listContainer}>
        <div className={styles.listHeader}>
          <h1>Customize your style</h1>
          {/* <p>Change illustration, labels and appearance</p> */}
          <p>ID: {projectID} </p>
        </div>
        <ListBody defaultOpen={defaultOpen} items={items} />
        <ListFooter />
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
            key={index}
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
            data-type ={listItem.name="colors" ? "colors" : ""}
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

export default PropertiesComponent;