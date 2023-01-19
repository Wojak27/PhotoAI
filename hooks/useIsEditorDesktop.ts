import { useWindowSize } from "./useWindowSize";
import useCanvasUniformSize from "./useCanvasUniformSize";
import store from "@redux/store";

export default function useIsEditorDesktop(editorState: any, print?:any):boolean {
  if(print){
    return true;
  }
  const { canvasWidth, canvasHeight, canvasUnit } = useCanvasUniformSize(null, editorState);
    const {width: windowWidth, height} = useWindowSize();
    const canvasButtonOffset = 50;
    const minPropertiesWidth = 400;
    const offset = 10;
  const isDesktop:boolean = ((windowWidth || 1) - (minPropertiesWidth + canvasWidth + canvasButtonOffset + offset))>0;
  return canvasWidth ? isDesktop : store.getState()?.editor?.pageState?.isDesktop || false;
}