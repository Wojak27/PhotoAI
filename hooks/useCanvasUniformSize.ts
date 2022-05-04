import { useWindowSize } from "./useWindowSize";
import useMediaQuery from "../hooks/mediaquery";
import styles from "../styles/Editor.module.scss";
import { useState, useEffect } from "react";

export default function useCanvasUniformSize(
  editorState?: any,
  firebaseSettings?: any
) {
  const [unitState, setUnitState] = useState({
    canvasWidth: 1,
    canvasHeight: 1,
    canvasUnit: 1 / 100,
  });
  const isDesktop = useMediaQuery("(min-width: 960px)");
  const { width, height } = useWindowSize();
  useEffect(() => {
    if(!editorState && !firebaseSettings) {
      console.log("useCanvasUniformSize: editorState and firebaseSettings are undefined");
      return;
    };

    console.log("firebase settings:", firebaseSettings);
    console.log(
      "firebaseSettings?.imagePos?.options?.rotate",
      firebaseSettings?.imagePos?.options?.rotate
    );
    const windowAspectRatio = width / height;
    const editorContainerPadding = 0.05;
    const headerHeight = parseInt(styles.headerHeight.replace("px", ""));
    let canvasAspectRatio =
      editorState?.FIREBASE_STATE?.dropdown?.options[
        editorState?.FIREBASE_STATE?.dropdown?.selected
      ].value ||
      firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected]
        .value;
    // if the image is not rotated the aspec ratio will be < 1
    // if the image is rotated the aspec ratio will be > 1
    const isRotated =
      editorState?.FIREBASE_STATE?.imagePos?.options?.rotate ||
      firebaseSettings?.imagePos?.options?.rotate;

    if (isRotated) {
      canvasAspectRatio = 1 / canvasAspectRatio;
    }
    console.log("canvasAspectRatio", canvasAspectRatio);
    console.log("windowAspectRatio", windowAspectRatio);
    console.log("isRotated", isRotated);
    const getCanvasHeight = () => {
      let cheight = firebaseSettings
        ? windowAspectRatio < canvasAspectRatio
          ? height / canvasAspectRatio
          : height
        : editorState?.windowRatio > 1 && !isDesktop
        ? width * 0.9 - headerHeight - 2 * editorContainerPadding * width
        : height * 0.9 - headerHeight - 2 * editorContainerPadding * height;
      return cheight;
    };

    const getCanvasWidth = () => {
      let cwidth = firebaseSettings
        ? (windowAspectRatio < canvasAspectRatio
            ? height / canvasAspectRatio
            : height) * canvasAspectRatio
        : windowAspectRatio > 1 && !isDesktop
        ? (width * 0.9 - headerHeight - 2 * editorContainerPadding * width) *
          canvasAspectRatio
        : (height * 0.9 - headerHeight - 2 * editorContainerPadding * height) *
          canvasAspectRatio;
      return cwidth;
    };

    let canvasHeight = getCanvasHeight();

    let canvasWidth = getCanvasWidth();

    const canvasMinHeight =
      windowAspectRatio > 1 ? 300 / canvasAspectRatio : 300;
    const canvasMinWidth =
      windowAspectRatio > 1 ? 300 : 300 * canvasAspectRatio;
    console.log("canvasMinHeight", canvasMinHeight, "canvasMinWidth", canvasMinWidth);
    console.log("canvasHeight", canvasHeight, "canvasWidth", canvasWidth);
    if (canvasWidth < canvasMinWidth) {
      canvasWidth = canvasMinWidth;
      canvasHeight = canvasMinHeight;
    }
    if (canvasHeight < canvasMinHeight) {
      canvasHeight = canvasMinHeight;
      canvasWidth = canvasMinWidth;
    }

    setUnitState({
      canvasWidth: canvasWidth,
      canvasHeight: canvasHeight,
      canvasUnit: isRotated ? canvasHeight / 100 : canvasWidth / 100,
    });
  }, [editorState, firebaseSettings]);
  return unitState;
}
