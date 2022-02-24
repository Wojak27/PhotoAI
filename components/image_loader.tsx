import React, { useEffect, useRef, useState } from "react";
import {
  FileImageFilled,
  PictureFilled,
  SendOutlined,
  DislikeOutlined,
  DeleteFilled,
} from "@ant-design/icons";
import css from "../styles/ImageDrop.module.scss";
import CoffeeAnimation from "./coffee_animation";
import Image from "next/image";

const ImageLoader: React.FC<{
  imageSrc: any;
  onReset: Function;
  onAccept: Function;
}> = ({ imageSrc, onReset, onAccept }) => {
  const [fileDropped, setFileDropped] = useState<boolean>(false);
  const [imageHover, setImageHover] = useState<boolean>(false);
  const [image, setImage] = useState<string>("");

  const removeImage = () => {
    setFileDropped(false);
    setImage("");
    onReset();
  };

  const onMouseEnter = () => setImageHover(true);
  const onMouseLeave = () => setImageHover(false);

  useEffect(() => {
    if (imageSrc) {
      setFileDropped(true);
      setImage(imageSrc);
    }
  }, [imageSrc]);

  return (
    <div className={css.container}>
      {!fileDropped ? (
        <div className={`${css.dropContainer} ${css.resultContainer}`}>
          <span
            style={{
              display: "flex",
              flexDirection: "column",
              alignContent: "center",
              gap: "1em",
            }}
          >
            <CoffeeAnimation />
            <h1
              style={{
                fontSize: "20px",
                color: "rgb(100,100,100)",
                textAlign: "center",
              }}
            >
              Relax and have some coffee while process the image
              <br />
              This can tace a couple of minutes
            </h1>
          </span>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            placeItems: "center",
          }}
        >
          <div
            className={css.resultImageContainer}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            style={{
              maxHeight: "90vh",
              width: "fit-content",
              marginTop: "5vh",
              marginBottom: "5vh",
            }}
          >
            <div className={css.imgHoverShadow} onClick={removeImage}>
              <div className={css.imgHoverShadowButton}>
                <span className={css.imageButtonContainer}>
                  <DislikeOutlined
                    style={{ color: "white", fontSize: "70px" }}
                  />
                  <span>
                    I don't like this
                    <br />
                    <b>Try again</b>
                  </span>
                </span>
              </div>
              <div className={css.imgHoverShadowButton}>
                <span className={css.imageButtonContainer}>
                  <SendOutlined style={{ color: "white", fontSize: "70px" }} />
                  <span>
                    Looks perfect!
                    <br />
                    <b>Go to checkout</b>
                  </span>
                </span>
              </div>
            </div>
            <img
              src={image}
              alt=""
              className={css.img2}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageLoader;
