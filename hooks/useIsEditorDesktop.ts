import { useWindowSize } from "./useWindowSize";
import useCanvasUniformSize from "./useCanvasUniformSize";

export default function useIsEditorDesktop(editorState: any):boolean {
    const {canvasWidth, canvasHeight, canvasUnit} = useCanvasUniformSize(editorState.windowRatio, 3/4);
    const {width: windowWidth, height} = useWindowSize();
    const canvasButtonOffset = 50;
    const minPropertiesWidth = 400;
    const offset = 10;
  const isDesktop:boolean = ((windowWidth || 1) - ((minPropertiesWidth || 1) + canvasWidth + canvasButtonOffset + offset))>0;
  return isDesktop;
}