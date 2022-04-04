import React, { useEffect, useState, FC, useRef, useReducer } from "react";
import { NextPage } from "next";
import styles from "../../styles/Editor.module.scss";
import PropertiesComponent from "../../components/properties_component";
import EditorComponent from "../../components/editor_component";
import { useRouter } from "next/router";
import { BsGearFill } from "react-icons/bs";
import { PopoverPicker } from "../../components/PopoverPicker";
import { Slider } from "antd";
import axios from "axios";
import { FileUploader } from "react-drag-drop-files";
import { editorReducer, ACTIONS } from "reducers/reducers";
import {
  ItemHolderHorizontal,
  ItemHolderVertical,
  ImageHolder,
} from "../../components/helper_components";
import {
  doc,
  getDoc,
  collection,
  getFirestore,
  setDoc,
} from "firebase/firestore";
import { createFirebaseApp, getDB } from "@lib/firebase/firebaseConfig";
import { v1 as uuidv1 } from "uuid";
import { route } from "next/dist/server/router";
import { EditorMode } from "types/componentTypes";

export async function getServerSideProps(context: any) {
  const { id, projectID } = context.query;
  createFirebaseApp();

  let docRef: any = null;

  if (projectID) {
    // project exists, get it from firestore
    docRef = doc(getDB(), "userEditorSettings", projectID);
  } else {
    // project needst to be initiated

    // TODO: Fetch the values from firestore
    const modes: Array<string> = ["full", "bg", "text"];
    if (!modes.includes(id as string)) {
      return {
        notFound: true,
      };
    }
    docRef = doc(getDB(), "defaultEditorSettings", id as string);
  }
  if (!docRef) {
    return {
      notFound: true,
    };
  }

  // TODO: If there is an already started session, get user data
  // TODO: if there is no session, start a new editor with default settings
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return {
      notFound: true,
    };
  }

  return {
    props: {
      editorSettings: docSnap.data(),
      fromCookie: projectID ? projectID : false,
    }, // will be passed to the page component as props
  };
}

// editorSettings contains the default settings for the editor if the project is newly initialized
// if the project is already initialized, the settings with the user choices are loaded

const Editor: NextPage<{
  editorSettings: any;
  fromCookie: boolean | string;
}> = ({ editorSettings, fromCookie }) => {
  const router = useRouter();
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const [editorState, dispatch] = useReducer(editorReducer, {
    imageDropped: fromCookie ? true : false,
    windowRatio:1,
    isLoading: false,
    isMoving: false,
    isMovingActive: false,
    isResizing: false,
    imageFile: "",
    originalImageFile: "",
    projectID: fromCookie ? fromCookie : false,
    printRef: useRef<HTMLDivElement>(null),
    FIREBASE_STATE: editorSettings,
  });

  const getServerSideContent = (
    key: string,
    modelName: string
  ): Promise<any> => {
    console.log("getServerSideContent", key, modelName);
    if (!modelName) throw new Error("Model name is not defined");
    if (!key) throw new Error("Key is not defined");
    if (!editorState.imageFile) throw new Error("Image is not defined");
    if (key === "style" && modelName === "none") {
      dispatch({
        type: ACTIONS.SET_IMAGE_FILE,
        payload: editorState.originalImageFile,
      });
      return Promise.resolve();
    }
    if (modelName === "none") {
      return Promise.resolve();
    }
    setIsLoading(true);
    // TODO: implement the model inference before you set the state to the new selection
    if (
      editorState.FIREBASE_STATE[key]?.options[modelName] &&
      editorState.FIREBASE_STATE[key]?.options[modelName] !== ""
    ) {
      setIsLoading(false);
      return Promise.resolve(
        editorState.FIREBASE_STATE[key]?.options[modelName]
      );
    }

    const formData = new FormData();
    // @ts-ignore
    formData.append(
      "image",
      editorState.originalImageFile,
      editorState.originalImageFile.name
    );
    let params = {};
    if (key === "segmentation") {
      params = {
        segmentation: modelName,
      };
    } else if (key === "style") {
      params = {
        style: modelName,
      };
    }
    formData.append("params", JSON.stringify(params));
    return axios
      .post("/compute/predict", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "*/*",
          Connection: "keep-alive",
        },
      })
      .then((response) => {
        setFirebaseState(key, modelName, response.data.resurl as string);
        if (key === "style") {
          dispatch({
            type: ACTIONS.SET_IMAGE_FILE,
            payload: response.data.resurl as string,
          });
        }
        setIsLoading(false);
      })
      .catch((e: any) => {
        console.log(e);
      });

    // For debugging
    // const timerPromise = new Promise((resolve, reject) => {
    //   setTimeout(() => {
    //     console.log("timeout");
    //     setEditorSettingsState((p: any) => {
    //       let temp = Object.assign({}, p);
    //       temp[key].options[modelName] =
    //         "http://localhost:9199/v0/b/default-bucket/o/fugi2_mask.png?alt=media&token=d07aa5ad-13dc-45e0-8c62-b30f03cb67ed";
    //       return temp;
    //     });
    //     setIsLoading(false);
    //     resolve("hello");
    //   }, 12000);
    // });
    // return timerPromise;
  };

  const handleImageDrop = (e: string) => {
    dispatch({ type: ACTIONS.SET_ORIGINAL_IMAGE_FILE, payload: e });
    dispatch({ type: ACTIONS.SET_IMAGE_FILE, payload: e });
    saveImageToFirebaseStorage("style", "none", e);
  };

  const saveImageToFirebaseStorage = (
    key: string,
    option: string,
    file: any
  ) => {
    const formData = new FormData();
    formData.append("image", file, file.name);
    return axios
      .post("/api/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Accept: "*/*",
          Connection: "keep-alive",
        },
      })
      .then((res) => {
        if (
          process.env.NEXT_PUBLIC_NETWORK_HOST &&
          res.data.resurl.includes("localhost")
        ) {
          res.data.resurl = res.data.resurl.replace(
            "http://localhost:9199",
            "/localstorage"
          );
        }
        setFirebaseState(key, option, res.data.resurl as string);
      });
  };

  const setIsLoading = (isLoading: boolean) => {
    dispatch({ type: ACTIONS.SET_IS_LOADING, payload: isLoading });
  };

  const setFirebaseState = (
    key1: any,
    key2: any,
    data: any,
    selected?: boolean,
    value?: boolean | string
  ) => {
    let temp = Object.assign({}, editorState.FIREBASE_STATE);
    if (key2 && value) {
      if (typeof value === "string") {
        temp[key1].options[key2][value] = data;
      } else {
        temp[key1].options[key2].value = data;
      }
    } else if (key2) {
      temp[key1].options[key2] = data;
    } else if (selected) {
      temp[key1].selected = data;
    } else {
      temp[key1] = data;
    }
    dispatch({ type: ACTIONS.SET_FIREBASE_STATE, payload: temp });
  };

  const updateImagePosition = (left: string, top: string) => {
    setFirebaseState("imagePos", "position", top, false, "top");
    setFirebaseState("imagePos", "position", left, false, "left");
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE);
  };

  const onImageResize = (value: number) => {
    if(!value) return;
    setFirebaseState("imagePos", "scale", value, false, true);
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE);
    dispatch({ type: ACTIONS.SET_IMAGE_RESIZING, payload: true });
    dragElement(imageContainerRef.current, true);
  };

  const onImageDragActivated = (reset:any = false) => {
    if (editorState.isMovingActive && imageContainerRef.current) {
      if(reset){
        updateImagePosition("0px", "0px");
        dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: false });
        return;
      }
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING_ACTIVE, payload: false });
      dragElement(imageContainerRef.current, true);
    } else {
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING_ACTIVE, payload: true });
      dragElement(imageContainerRef.current);
    }
  };
  function dragElement(elmnt: any, cancel?: boolean) {
    if (cancel) {
      elmnt.onmousedown = () => {};
      elmnt.ontouchstart = () => {};
      return;
    }
    var pos1 = 0,
      pos2 = 0,
      pos3 = 0,
      pos4 = 0;
    console.log("Element: ", elmnt);
    elmnt.onmousedown = dragMouseDown;
    elmnt.addEventListener(
      "touchstart",
      (e: any) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        dragMouseDown(e);
      },
      { passive: false }
    );

    function dragMouseDown(e: any) {
      e = e || window.event;
      e.preventDefault();
      e.stopImmediatePropagation();
      // get the mouse cursor position at startup:
      pos3 = e.clientX;
      pos4 = e.clientY;
      document.onmouseup = closeDragElement;
      document.ontouchend = closeDragElement;
      // call a function whenever the cursor moves:
      document.onmousemove = elementDrag;
      document.ontouchmove = elementDrag;
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: true });
    }

    function elementDrag(e: any) {
      e = e || window.event;
      e.preventDefault();
      e.stopImmediatePropagation();
      // calculate the new cursor position:
      if (e.type === "touchmove") {
        pos1 = pos3 - e.touches[0].clientX;
        pos2 = pos4 - e.touches[0].clientY;
        pos3 = e.touches[0].clientX;
        pos4 = e.touches[0].clientY;
      } else {
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
      }
      // set the element's new position:
      elmnt.style.top = elmnt.offsetTop - pos2 + "px";
      elmnt.style.left = elmnt.offsetLeft - pos1 + "px";
    }

    function closeDragElement() {
      // stop moving when mouse button is released:
      document.onmouseup = null;
      document.onmousemove = null;
      document.ontouchend = null;
      document.ontouchmove = null;
      updateImagePosition(elmnt.style.left, elmnt.style.top);
      dispatch({ type: ACTIONS.SET_IMAGE_MOVING, payload: false });
    }
  }

  const dropBackgroundOnChange = (key: any, indexc: any, e: any) => {
    if (e) {
      const file = e;
      saveImageToFirebaseStorage(key, indexc, file);
    }
  };

  const selectionOnClicked = async (key: any, indexc: any) => {
    // make a request to the backend to get the model inference
    setFirebaseState(key, null, indexc, true);
    if (key === "segmentation" || key === "style") {
      await getServerSideContent(key, indexc);
    }
    saveUserStateToFirebase(editorState.projectID, editorState.FIREBASE_STATE);
  };

  const saveUserStateToFirebase = async (id: any, state: any) => {
    await setDoc(doc(getDB(true), "userEditorSettings", id), state);
  };

  const getOrigImageFromID = async () => {
    const response = await fetch(
      editorState.FIREBASE_STATE["style"].options["none"]
    );
    // here image is url/location of image
    const blob = await response.blob();
    const file = new File([blob], "image.jpg", { type: blob.type });
    dispatch({ type: ACTIONS.SET_ORIGINAL_IMAGE_FILE, payload: file });
    dispatch({ type: ACTIONS.SET_IMAGE_FILE, payload: file });
  };

  useEffect(() => {
    if (fromCookie) {
      getOrigImageFromID();
      return;
    }

    // create id for the new project
    const id = uuidv1() + "_" + router.query.id;
    dispatch({ type: ACTIONS.SET_PROJECT_ID, payload: id });
    console.log("editorState", editorState);
    // save the project settings in the firestore
    saveUserStateToFirebase(id, editorSettings);
  }, []);

  return (
    <div className={styles.container}>
      <EditorComponent
        editorState={editorState}
        mode={
          (router.query.projectID
            ? (router.query.projectID as string).split("_")[1]
            : router.query.id) as EditorMode
        }
        fromProject={fromCookie ? true : false}
        onImageSelected={(image: any) => {
          handleImageDrop(image);
        }}
        dispatch={dispatch}
        imageContainerRef={imageContainerRef}
        onImageDrag={onImageDragActivated}
        onImageResize={onImageResize}
      />
      <PropertiesComponent
        items={getItems(
          editorState.FIREBASE_STATE,
          selectionOnClicked,
          dropBackgroundOnChange,
          setFirebaseState,
          saveUserStateToFirebase,
          editorState
        )}
        editorState={editorState}
        dispatch={dispatch}
      />
    </div>
  );
};

function getItems(
  firebaseState: any,
  selectionOnClicked: Function,
  dropOnChange: any,
  setFirebaseState: any,
  saveUserStateToFirebase: any,
  editorState: any
) {
  let items: any = [];
  for (const [key, value] of Object.entries(firebaseState) as any) {
    let obj = {};
    if (value.type === "position") {
      continue;
    } else if (value.type === "selection") {
      obj = {
        title: key,
        children: (
          <ItemHolderHorizontal>
            <>
              {Object.entries(value.options).map((child: any, indexc: any) => {
                return (
                  // <div key={`${indexc}`} className={styles.listSubItem}>
                  //   {child}
                  // </div>
                  <ImageHolder
                    imageUrl={"https://picsum.photos/100/100"}
                    onClick={() => {
                      selectionOnClicked(key, child[0]);
                    }}
                    key={`${indexc}`}
                    selected={firebaseState[key].selected === child[0]}
                    computed={
                      (key === "style" || key === "segmentation") &&
                      firebaseState[key].options[child[0]] !== ""
                    }
                    title={child[0]}
                  />
                );
              })}
            </>
          </ItemHolderHorizontal>
        ),
      };
    } else if (value.type === "drop") {
      obj = {
        title: key,
        children: (
          <ItemHolderHorizontal>
            <>
              {Object.entries(value.options).map((child: any, indexc: any) => {
                return (
                  // <div key={`${indexc}`} className={styles.listSubItem}>
                  //   {child}
                  // </div>

                  child[0] === "none" ? (
                    <ImageHolder
                      imageUrl={"https://picsum.photos/100/100"}
                      onClick={() => {
                        selectionOnClicked(key, child[0]);
                      }}
                      key={`${indexc}`}
                      selected={firebaseState[key].selected === child[0]}
                      title={child[0]}
                    />
                  ) : (
                    <FileUploader
                      multiple={false}
                      handleChange={(e: any) => {
                        dropOnChange(key, child[0], e);
                        selectionOnClicked(key, child[0]);
                      }}
                      name="file"
                      types={["JPEG", "JPG", "PNG", "GIF"]}
                    />
                  )
                );
              })}
            </>
          </ItemHolderHorizontal>
        ),
      };
    } else if (value.type === "colors") {
      obj = {
        title: key,
        children: (
          <ItemHolderHorizontal>
            <>
              {Object.entries(value.options).map(
                ([keyv, value]: any, indexc: number) => {
                  return (
                    <div className={styles.imageSelectHolder} key={`${indexc}`}>
                      <PopoverPicker
                        color={firebaseState[key]["options"][keyv].color}
                        onChange={(color: any) => {
                          setFirebaseState(key, keyv, color, null, true);
                        }}
                        onClose={(color: string) => {
                          saveUserStateToFirebase(
                            editorState.projectID,
                            firebaseState
                          );
                        }}
                      />
                      <span>{keyv}</span>
                    </div>
                  );
                }
              )}
            </>
          </ItemHolderHorizontal>
        ),
      };
    } else if (value.type === "texts") {
      obj = {
        title: key,
        children: (
          <ItemHolderVertical>
            <>
              {Object.entries(value.options).map(
                ([keyv, valuev]: any, indexc: number) => {
                  return (
                    <div className={styles.textsContainer}>
                      <span>{keyv}</span>
                      <input
                        className={`${
                          valuev.type === "short"
                            ? styles.textShort
                            : styles.textLong
                        }`}
                        type="text"
                        value={valuev.text}
                        onChange={(e: any) => {
                          setFirebaseState(
                            key,
                            keyv,
                            e.target.value,
                            null,
                            "text"
                          );
                        }}
                        onBlur={(e: any) => {
                          saveUserStateToFirebase(
                            editorState.projectID,
                            firebaseState
                          );
                        }}
                      />
                    </div>
                  );
                }
              )}
            </>
          </ItemHolderVertical>
        ),
      };
    } else if (value.type === "ranges") {
      obj = {
        title: key,
        children: (
          <ItemHolderVertical>
            <>
              {Object.entries(value.options).map(
                ([keyv, valuev]: any, indexc: number) => {
                  return (
                    <div className={styles.textsContainer}>
                      <span>{keyv}</span>
                      <Slider
                        defaultValue={valuev.value}
                        onChange={(e: any) => {
                          setFirebaseState(key, keyv, e, null, true);
                        }}
                        onAfterChange={(e: any) => {
                          saveUserStateToFirebase(
                            editorState.projectID,
                            firebaseState
                          );
                        }}
                        trackStyle={{
                          backgroundColor: valuev.color
                            ? valuev.color
                            : "#0C37F6",
                        }}
                        min={valuev.min}
                        max={valuev.max}
                        step={valuev.step}
                      />
                    </div>
                  );
                }
              )}
            </>
          </ItemHolderVertical>
        ),
      };
    }
    if (!obj) continue;
    items.push(obj);
  }
  return items;
}

export default Editor;
