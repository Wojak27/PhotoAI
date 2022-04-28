import React, { useState, FC, useRef } from "react";
import styles from "../styles/Editor.module.scss";
import { BsFillCartPlusFill, BsChevronRight,BsBack } from "react-icons/bs";
import ReactToPrint from "react-to-print";
import useIsEditorDesktop from "hooks/useIsEditorDesktop";
import {
  exportComponentAsJPEG,
  exportComponentAsPDF,
  exportComponentAsPNG,
} from "react-component-export-image";
import {FaAdjust, FaBorderAll, FaPaintBrush, FaCat, FaMagic} from "react-icons/fa";
import {AiFillQuestionCircle} from "react-icons/ai";
import { TiArrowRightThick } from "react-icons/ti";
import {MdTextFields, MdPhotoSizeSelectLarge} from "react-icons/md";

const PropertiesComponent: FC<{
  editorProperties: Array<any>;
  editorState: any;
  dispatch: any;
  addToCart: Function;
  saveForLaterCallback: Function;
}> = ({ editorProperties: items, editorState, dispatch, addToCart, saveForLaterCallback }) => {
  const [defaultOpen, setDefaultOpen] = useState<number>(0);
  const isDesktop = useIsEditorDesktop(editorState);
  return (
    <>
      {isDesktop && (
        <PropertiesDesktopComponent
          items={items}
          defaultOpen={defaultOpen}
          projectID={editorState.projectID}
          printRef={editorState.refs.printRef}
          show={editorState.imageDropped}
          addToCart={addToCart}
          saveForLaterCallback={saveForLaterCallback}
        />
      )}
      {!isDesktop && (
        <PropertiesMobileComponent
          items={items}
          defaultOpen={defaultOpen}
          printRef={editorState.refs.printRef}
          show={editorState.imageDropped}
          addToCart={addToCart}
          saveForLaterCallback={saveForLaterCallback}
        />
      )}
    </>
  );
};

const PropertiesDesktopComponent: React.FC<{
  ref?: any;
  defaultOpen: number;
  items: Array<any>;
  projectID?: string;
  printRef: any;
  show: boolean;
  addToCart: Function;
  saveForLaterCallback: Function;
}> = ({ ref, defaultOpen, items, projectID, printRef, show, addToCart,saveForLaterCallback }) => {
  return (
    <div ref={ref} className={`${styles.propertiesContainer} ${show && styles.active}`}>
      <div className={styles.listContainer}>
        <div className={styles.listHeader}>
          <h1>Customize your style</h1>
          {/* <p>Change illustration, labels and appearance</p> */}
          <p>ID: {projectID} </p>
        </div>
        <ListBody defaultOpen={defaultOpen} items={items} />
        <ListFooter printRef={printRef} addToCart={addToCart} saveForLaterCallback={saveForLaterCallback}/>
      </div>
    </div>
  );
};

const PropertiesMobileComponent: React.FC<{
  defaultOpen: number;
  items: Array<any>;
  printRef: any;
  show: boolean;
  addToCart: Function;
  saveForLaterCallback: Function;
}> = ({ defaultOpen, items, printRef, show, addToCart, saveForLaterCallback }) => {
  const [current, setCurrent] = useState<number>(defaultOpen);

  

  return (
    <div className={`${styles.mobilePropertiesContainer} ${show && styles.active}`}>
      <div className={styles.tabContainer}>
        {items.map((item, index) => (
          <div
            key={index}
            className={`${styles.tab} ${index === current && styles.tabActive}`}
            onClick={() => setCurrent(index)}
          >
            {!item.icon && item.title}
            {item.icon && getIcon(item.icon, {size: 20})}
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
      <ListFooter printRef={printRef} addToCart={addToCart} saveForLaterCallback={saveForLaterCallback}/>
    </div>
  );
};

const ListFooter: React.FC<{ printRef: any; addToCart:Function; saveForLaterCallback:Function; }> = ({ printRef, addToCart,saveForLaterCallback }) => {
  return (
    <>
      <a href="#" onClick={()=>saveForLaterCallback()}> Save for later </a>
      <div className={styles.listFooter} onClick={()=>addToCart()}>
        <span className={styles.priceCont}>
          <BsFillCartPlusFill size={20} />
          <span className={styles.cartPrice}>49€</span>
        </span>
        <span className={styles.addToCart}>
          Add to cart
          <TiArrowRightThick size={20} />
        </span>

        {/* <button className="btn btn-primary"  onClick={() => exportComponentAsJPEG(printRef)}>Print to PDF!</button> */}
        <ReactToPrint
          content={() => printRef.current}
          trigger={() => (
            <button className="btn btn-primary">Print to PDF!</button>
          )}
        />
      </div>
    </>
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
            icon={listItem.icon}
            data-type={(listItem.name = "colors" ? "colors" : "")}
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
  icon: string;
  isOpen: boolean;
  openCallback: () => void;
  children: any;
}> = ({ title, icon, isOpen, openCallback, children }) => {
  return (
    <div className={`${styles.listItem}`} onClick={openCallback}>
      <span className={styles.listItemTitle}>
        <span className={`${styles.listItemContent}  ${isOpen && styles.active} `}>
          <BsChevronRight size={13} className={isOpen ? styles.rotate90 : "" } />
          <span>{icon && getIcon(icon, {size:15})} {title}</span>
        </span>
      </span>
      {isOpen && <span className={styles.listSubItem}> {children}</span>}
    </div>
  );
};

const getIcon = (name:string, properties:any) => {
    switch (name) {
      case "FaAdjust":
        return <FaAdjust {...properties}/>;
      case "FaPaintBrush":
        return <FaPaintBrush {...properties}/>;
      case "FaBorderAll":
        return <FaBorderAll {...properties}/>;
      case "BsBack":
        return <BsBack {...properties}/>;
      case "FaCat":
        return <FaCat {...properties}/>;
      case "MdTextFields":
        return <MdTextFields {...properties}/>;
      case "MdPhotoSizeSelectLarge":
        return <MdPhotoSizeSelectLarge {...properties}/>;
      case "FaMagic":
        return <FaMagic {...properties}/>;
      default:
        return <AiFillQuestionCircle {...properties}/>;
    }
  };

export default PropertiesComponent;
