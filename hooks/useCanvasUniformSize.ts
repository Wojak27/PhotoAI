import { useWindowSize } from "./useWindowSize";
import useMediaQuery from "../hooks/mediaquery";
import styles from "../styles/Editor.module.scss";

export default function useCanvasUniformSize(windowRatio: number, aspectRatio: number, rotated?: boolean) {
  const isDesktop = useMediaQuery("(min-width: 960px)");
  const { width, height } = useWindowSize();
  const editorContainerPadding = 0.05;
  const headerHeight = parseInt(styles.headerHeight.replace("px", ""))
  let canvasHeight =
    windowRatio > 1 && !isDesktop
      ? ((width || 1)*0.9 - headerHeight - 2*editorContainerPadding*(width || 1))
      : ((height || 1)*0.9 - headerHeight - 2*editorContainerPadding*(height || 1));

  let canvasWidth =
    windowRatio > 1 && !isDesktop
      ? ((width||1)*0.9 - headerHeight - 2*editorContainerPadding*(width || 1))*aspectRatio
      : ((height||1)*0.9 - headerHeight - 2*editorContainerPadding*(height || 1))*aspectRatio;
  const canvasMinHeight =
    windowRatio > 1 ? 300/aspectRatio : 300;
  const canvasMinWidth =
    windowRatio > 1 ? 300 : 300 *aspectRatio;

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
    canvasUnit: canvasWidth/100
  };
}
