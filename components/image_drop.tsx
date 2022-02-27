import React, { useEffect, useRef, useState } from "react";
import { AiFillDelete, AiFillPicture } from "react-icons/ai";
import { BsCloudArrowDownFill } from "react-icons/bs";
import css from "../styles/ImageDrop.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "../styles/Editor.module.scss";
import { IoSparkles } from "react-icons/io5";

const ImageDrop: React.FC<{
  isStyle: boolean;
  onImageDropped: Function;
  imageP: string;
}> = ({ isStyle, onImageDropped, imageP }) => {
  const [fileDropped, setFileDropped] = useState<boolean>(false);
  const [dragEnter, setDragEnter] = useState<boolean>(false);
  const [imageHover, setImageHover] = useState<boolean>(false);
  const [image, setImage] = useState<string>(imageP);

  const inputChange = (file: any) => {
    setDragEnter(false);
    setFileDropped(true);
    setImage(URL.createObjectURL(file));
    onImageDropped(file, URL.createObjectURL(file));
  };
  const onImageDrop = (e: any) => {
    e.stopPropagation();
    e.preventDefault();
    inputChange(e.dataTransfer.files[0]);
  };

  const onInputChange = (e: any) => {
    e.stopPropagation();
    e.preventDefault();
    // inputChange(URL.createObjectURL(e.target.files[0]));
    inputChange(e.target.files[0]);
  };

  const removeImage = () => {
    setFileDropped(false);
    onImageDropped("");
  };

  useEffect(() => {
    if (image === "") {
      setFileDropped(false);
    }
  }, [image]);

  const onDragEnter = () => setDragEnter(true);
  const onDragExit = () => setDragEnter(false);
  const onMouseEnter = () => setImageHover(true);
  const onMouseLeave = () => setDragEnter(false);

  return (
    <div className={styles.canvasImage}>
      {!fileDropped ? (
        <div
          className={`${css.dropContainer} ${dragEnter ? css.dragEnter : ""}`}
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
                display: "flex",
                flexDirection: "column",
                alignContent: "center",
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
          className={css.imageContainer}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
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
          </div>
          <span style={{ display: "grid", placeItems: "center" }}>
            <img src={image} alt="" className={css.img} />
          </span>
        </div>
      )}
    </div>
  );
};

export default ImageDrop;
