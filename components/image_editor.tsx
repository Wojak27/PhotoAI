import React, { useEffect, useRef, useState } from "react";
import { AiFillDelete, AiFillPicture } from "react-icons/ai";
import { BsCloudArrowDownFill, BsXCircle, BsCheckCircle } from "react-icons/bs";
import css from "../styles/ImageDrop.module.scss";
import styles from "../styles/Editor.module.scss";
import { IoSparkles } from "react-icons/io5";
import { ToastContainer, toast } from "react-toastify";
import Canvas from "./canvas";
import { EditorMode, ImagePainterCallbacks } from "types/componentTypes";
import { ACTIONS } from "../reducers/reducers";
import useCanvasUniformSize from "../hooks/useCanvasUniformSize";
import {FaMagic} from "react-icons/fa";

interface ImageProps {
  mode: EditorMode;
  print?: any;
  isStyle?: boolean;
  onImageDropped?: Function;
  isLoading?: boolean;
  editorState?: any;
  editorPrintSettings?: any;
  fromProject?: boolean;
  dispatch?: any;
  imageContainerRef?: any;
  imagePainterCallbacks?: ImagePainterCallbacks;
}

const ImageEditor: React.FC<ImageProps> = ({
  mode,
  print,
  isStyle,
  onImageDropped,
  isLoading,
  editorState,
  editorPrintSettings,
  fromProject,
  dispatch,
  imageContainerRef,
  imagePainterCallbacks,
}) => {
  const [newDrop, setNewDrop] = useState<boolean>(true);
  const [fileDropped, setFileDropped] = useState<boolean>(print ? true : fromProject ? fromProject : false
  );
  const [dragEnter, setDragEnter] = useState<boolean>(false);
  const [imageHover, setImageHover] = useState<boolean>(false);
  const [image, setImage] = useState<string>(editorState?.imageFile ? editorState.imageFile : "");
  const { canvasWidth, canvasHeight, canvasUnit } = useCanvasUniformSize(editorState, editorPrintSettings);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMargin = 4;
  

  const inputChange = (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false);
    setFileDropped(true);
    setImage(URL.createObjectURL(file));
    if (onImageDropped) {
      onImageDropped(file, URL.createObjectURL(file));
    }
    dispatch({ type: ACTIONS.SET_IMAGE_DROPED });
  };
  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    e.stopPropagation();
    e.preventDefault();
    inputChange(e.dataTransfer.files[0]);
  };

  const onInputChange = (e: any) => {
    // What happens if user inputs an image through the input
    // Goes to inputChange
    e.stopPropagation();
    e.preventDefault();
    // inputChange(URL.createObjectURL(e.target.files[0]));
    inputChange(e.target.files[0]);
  };

  const removeImage = () => {
    setFileDropped(false);
    if(onImageDropped) {
      onImageDropped("");
    }
    setNewDrop(true);
    dispatch({ type: ACTIONS.SET_IMAGE_REMOVED });
  };

  // const analyseImage = async () => {
  //   // Analyses the image if needed
  //   require("@tensorflow/tfjs-backend-cpu");
  //   require("@tensorflow/tfjs-backend-webgl");
  //   const cocoSsd = require("@tensorflow-models/coco-ssd");

  //   const img = imgRef.current;

  //   // Load the model.
  //   const model = await cocoSsd.load();

  //   // Classify the image.
  //   const predictions = await model.detect(img);

  //   if (predictions.length > 0) {
  //     return Promise.resolve(predictions);
  //   } else {
  //     return Promise.reject("No object detected");
  //   }
  // };

  function capitalizeFirstLetter(string: string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  // useEffect(() => {
  //   return; // Don't analyuse image if it's not a style image
  //   if (image === "") {
  //     setFileDropped(false);
  //   } else if (newDrop) {
  //     toast.promise(analyseImage, {
  //       pending: "Analysing image...",
  //       success: {
  //         render: ({ data }: any) => {
  //           return (
  //             "Found: " +
  //             data
  //               ?.map((prediction: any) => {
  //                 return capitalizeFirstLetter(prediction.class);
  //               })
  //               .join()
  //           );
  //         },
  //         autoClose: 2000,
  //         icon: <BsCheckCircle />,
  //       },
  //       error: {
  //         render: "No objects found, are you sure you uploaded correct image?",
  //         autoClose: 3000,
  //         icon: <BsXCircle />,
  //       },
  //     });
  //     setNewDrop(false);
  //   }
  // }, [image]);

  const onDragEnter = () => setDragEnter(true);
  const onDragExit = () => setDragEnter(false);
  const onMouseEnter = () => setImageHover(true);
  const onMouseLeave = () => setDragEnter(false);

  return (
    <div
      className={`${styles.canvasImage} ${fileDropped && styles.active}`}
      style={{
        margin: `${canvasUnit*canvasMargin}px`
      }}
      ref={containerRef}
    >
      {!fileDropped ? (
        <div
          className={`${css.dropContainer}  ${dragEnter ? css.dragEnter : ""}`}
          onDrop={onImageDrop}
          onDragOver={(e: any) => e.preventDefault()}
          onDragEnter={onDragEnter}
          onDragExit={onDragExit}
          onDragLeave={onDragExit}
        >
          <input
            type="file"
            style={{
              opacity: 0.0,
              position: "absolute",
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              width: "100%",
              height: "100%",
              cursor: "pointer",
            }}
            onChange={onInputChange}
          />
          {isStyle ? (
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                alignContent: "center",
                gap: "1em",
                color: "rgb(250,250,250)",
              }}
            >
              <AiFillPicture
                style={{ fontSize: "100px", color: "rgb(250,250,250)" }}
              />
              {dragEnter ? (
                <span>Drop your style here</span>
              ) : (
                <span>Drag your style here</span>
              )}
            </span>
          ) : (
            <span
              style={{
                display: "grid",
                placeItems: "center",
                justifyContent: "center",
                gap: "1em",
                color: "rgb(250,250,250)",
              }}
            >
              {/* @ts-ignore */}
              <BsCloudArrowDownFill
                style={{ fontSize: "4em", color: "rgb(250,250,250)" }}
              />
              {dragEnter ? (
                <span>Drop the image here</span>
              ) : (
                <span>Drag and drop the image here</span>
              )}
            </span>
          )}
        </div>
      ) : (
        <div
          className={`${css.imageContainer}`}
          style={{
            backgroundColor: !fileDropped ? "rgb(195, 131, 103)" : "none",
          }}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          {!print &&
          <div className={css.imgHoverShadow} onClick={removeImage}>
            <span className={css.imgHoverShadowButton}>
              <span className={css.imageButtonContainer}>
                <AiFillDelete style={{ color: "white", fontSize: "70px" }} />
                <span>Delete</span>
              </span>
            </span>
            <span className={css.imgHoverShadowButton}>
              <span className={css.imageButtonContainer}>
                <IoSparkles style={{ color: "white", fontSize: "70px" }} />
                <span>Stylize</span>
              </span>
            </span>
          </div>}
          {containerRef.current && (
            <Canvas
              mode={mode}
              imgRef={imgRef}
              imageFile={image}
              parentRef={containerRef}
              editorState={editorState}
              print={print}
              editorPrintSettings={editorPrintSettings}
              imageContainerRef={imageContainerRef}
              imagePainterCallbacks={imagePainterCallbacks}
            />
          )}
        </div>
      )}
      {fileDropped && !print && (
        <div className={`${styles.loading} ${isLoading && styles.active}`}>
          {" "}
          <span
            className={`${styles.loadingText} ${isLoading && styles.active}`}
          >
            {isLoading ? <><FaMagic size={20} style={{color:"white"}} /> Performing magic</> : <>Done!</>}
          </span>
        </div>
      )}
      {!print &&
      <ToastContainer
        position="top-center"
        autoClose={2000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        draggable
      />}
    </div>
  );
};

export default ImageEditor;
