import { useWindowSize } from "./useWindowSize";
import useMediaQuery from "../hooks/mediaquery";
import styles from "../styles/Editor.module.scss";

export default function useCanvasUniformSize(
  editorState?: any,
  firebaseSettings?: any
) {
  const isDesktop = useMediaQuery("(min-width: 960px)");
  const { width, height } = useWindowSize();
  const editorContainerPadding = 0.05;
  const headerHeight = parseInt(styles.headerHeight.replace("px", ""));
  const aspectRatio =
    editorState?.FIREBASE_STATE?.dropdown?.options[editorState?.FIREBASE_STATE?.dropdown?.selected].value ||
    firebaseSettings?.dropdown?.options[firebaseSettings?.dropdown?.selected].value || 1;
  const isRotated = editorState?.FIREBASE_STATE?.imagePos?.options?.rotate || firebaseSettings?.imagePos?.options?.rotate;
  const getCanvasHeight = () => {
    let cheight =
      editorState?.windowRatio > 1 && !isDesktop
        ? (width || 1) * 0.9 - headerHeight - 2 * editorContainerPadding * (width || 1)
        : firebaseSettings ? (height || 1) 
        : (height || 1) * 0.9 - headerHeight - 2 * editorContainerPadding * (height || 1);
    return cheight;
  };

  const getCanvasWidth = (isRotated: boolean) => {
    let cwidth =
      editorState?.windowRatio > 1 && !isDesktop
        ? ((width || 1) * 0.9 - headerHeight - 2 * editorContainerPadding * (width || 1)) * (isRotated ? 1 / aspectRatio : aspectRatio)
        : firebaseSettings ? (height || 1) * (isRotated ? 1 / aspectRatio : aspectRatio)
        : ((height || 1) * 0.9 - headerHeight - 2 * editorContainerPadding * (height || 1)) * (isRotated ? 1 / aspectRatio : aspectRatio);
    return cwidth;
  };

  let canvasHeight = getCanvasHeight();

  let canvasWidth = getCanvasWidth(isRotated);

  const canvasMinHeight = editorState?.windowRatio > 1 ? 300 / aspectRatio : 300;
  const canvasMinWidth = editorState?.windowRatio > 1 ? 300 : 300 * aspectRatio;

  if (canvasWidth < canvasMinWidth) {
    canvasWidth = canvasMinWidth;
    canvasHeight = canvasMinHeight;
  }
  if (canvasHeight < canvasMinHeight) {
    canvasHeight = canvasMinHeight;
    canvasWidth = canvasMinWidth;
  }

  return {
    canvasWidth: canvasWidth,
    canvasHeight: canvasHeight,
    canvasUnit: isRotated ? canvasHeight / 100 : canvasWidth / 100,
  };
}
