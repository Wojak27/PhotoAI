import React, { useEffect, useRef, useState } from "react";
import {
  FileImageFilled,
  PictureFilled,
  DeleteFilled,
} from "@ant-design/icons";
import css from "../styles/ImageDrop.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const ImageDrop: React.FC<{
  isStyle: boolean;
  onImageDropped: Function;
  image: string;
}> = ({ isStyle, onImageDropped, image }) => {
  const [fileDropped, setFileDropped] = useState<boolean>(false);
  const [dragEnter, setDragEnter] = useState<boolean>(false);
  const [imageHover, setImageHover] = useState<boolean>(false);

  const inputChange = (file: any) => {
    setDragEnter(false);
    setFileDropped(true);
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
  const onMouseLeave = () => setImageHover(false);

  return (
    <div className={css.container}>
      {!fileDropped ? (
        <div
          className={`${css.dropContainer} ${dragEnter && css.dragEnter}`}
          onDrop={onImageDrop}
          onDragOver={(e: any) => e.preventDefault()}
          onDragEnter={onDragEnter}
          onDragExit={onDragExit}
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
                color: "rgb(200,200,200)",
              }}
            >
              <PictureFilled
                style={{ fontSize: "100px", color: "rgb(200,200,200)" }}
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
                color: "rgb(200,200,200)",
              }}
            >
              {/* @ts-ignore */}
              <FontAwesomeIcon icon="fa-solid fa-id-badge"
                style={{ fontSize: "100px", color: "rgb(200,200,200)" }}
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
            <DeleteFilled style={{ color: "white", fontSize: "70px" }} />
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
