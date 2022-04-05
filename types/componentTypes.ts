import { type } from "os";

export type EditorMode = "full" | "bg" | "text";

export type EditorState = {
    imageFile: string;
    originalImageFile: string;
    imageDropped: boolean;
    projectID: string;
    isLoading: boolean;
    windowRatio: number;
    FIREBASE_STATE: any;
    isMoving: boolean;
};

export type ImageCallbacks = {
    onImageRotate: () => void;
    onImageSelected: (e: string) => void;
    onImageDragActivated: (reset?:any) => void;
    onImageResize: (value: number|boolean) => void;
}