import React, { useEffect, useState, FC, useRef } from "react";
import { NextPage } from "next";
import styles from "../../styles/Editor.module.scss";
import PropertiesComponent from "../../components/properties_component";
import EditorComponent from "../../components/editor_component";
import { useRouter } from "next/router";
import { AiOutlineCheck } from "react-icons/ai";
import { BsGearFill } from "react-icons/bs";
import { PopoverPicker } from "../../components/PopoverPicker";
import { Slider } from "antd";
import axios from "axios";
import { FileUploader } from "react-drag-drop-files";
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
  console.log(docSnap.data());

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

  const [editorSettingsState, setEditorSettingsState] =
    useState(editorSettings);
  const [projectID, setProjectID] = useState<string | boolean>(fromCookie);
  // TODO: upload the image to firebase storage via a cloudfunction
  const [image, setImage] = useState<string | File>("");
  const [originalImage, setOriginalImage] = useState<string | File>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const printRef = useRef<HTMLDivElement>(null);

  const getServerSideContent = (
    key: string,
    modelName: string
  ): Promise<any> => {
    if (!modelName) throw new Error("Model name is not defined");
    if (!key) throw new Error("Key is not defined");
    if (!image) throw new Error("Image is not defined");
    if (key === "style" && modelName === "none") {
      setImage(originalImage);
    }
    if (modelName === "none") {
      return Promise.resolve();
    }
    setIsLoading(true);
    // TODO: implement the model inference before you set the state to the new selection
    if (
      editorSettingsState[key]?.options[modelName] &&
      editorSettingsState[key]?.options[modelName] !== ""
    ) {
      console.log("modelName", editorSettingsState[key]?.options[modelName]);
      setIsLoading(false);
      return Promise.resolve(editorSettingsState[key]?.options[modelName]);
    }

    const formData = new FormData();
    // @ts-ignore
    formData.append("image", originalImage, originalImage.name);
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
        setEditorSettingsState((p: any) => {
          let temp = Object.assign({}, p);
          temp[key].options[modelName] = response.data.resurl as string;
          return temp;
        });
        console.log("key", key);
        if (key === "style") {
          console.log("setting image to", response.data.resurl);
          setImage(response.data.resurl as string);
        }
        setIsLoading(false);
      })
      .catch((e: any) => {
        console.log(e);
      });

    // For debugging
    const timerPromise = new Promise((resolve, reject) => {
      setTimeout(() => {
        console.log("timeout");
        setEditorSettingsState((p: any) => {
          let temp = Object.assign({}, p);
          temp[key].options[modelName] =
            "http://localhost:9199/v0/b/default-bucket/o/fugi2_mask.png?alt=media&token=d07aa5ad-13dc-45e0-8c62-b30f03cb67ed";
          return temp;
        });
        setIsLoading(false);
        resolve("hello");
      }, 12000);
    });
    return timerPromise;
  };

  const handleImageUpload = (e: string) => {
    console.log("Set image: ", e);
    setOriginalImage(e);
    setImage(e);
    saveOriginalImage(e);
  };

  const saveOriginalImage = async (file: any) => {
    // TODO: upload the image to firebase storage via a cloudfunction

    saveImageToStorage("style", "none", file);
  };

  const saveImageToStorage = (key: string, option: string, file: any) => {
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
        console.log("res", res);
        setEditorSettingsState((p: any) => {
          let temp = Object.assign({}, p);
          if (
            process.env.NEXT_PUBLIC_NETWORK_HOST &&
            res.data.resurl.includes("localhost")
          ) {
            res.data.resurl = res.data.resurl.replace(
              "http://localhost:9199",
              "/localstorage"
            );
          }
          temp[key].options[option] = res.data.resurl as string;
          saveUserSettings(projectID, temp);
          return temp;
        });
      });
  };

  const dropOnChange = (key: any, indexc: any, e: any) => {
    console.log("dropImageChange", e);
    if (e) {
      const file = e;
      saveImageToStorage(key, indexc, file);
    }
  };

  const selectionOnClicked = async (key: any, indexc: any) => {
    // make a request to the backend to get the model inference
    console.log("Selection clicked");
    setEditorSettingsState((p: any) => {
      let temp = Object.assign({}, p);
      temp[key].selected = indexc;
      return temp;
    });
    if (key === "segmentation" || key === "style") {
      await getServerSideContent(key, indexc);
    }
    saveUserSettings(projectID, editorSettingsState);
    // TODO: update firebase settings
    // update firebase object
  };
  const getItems = () => {
    let items: any = [];
    for (const [key, value] of Object.entries(editorSettings) as any) {
      console.log(`${key}: ${value}`);
      let obj = {};
      if (value.type === "selection") {
        obj = {
          title: key,
          children: (
            <ItemHolderHorizontal>
              <>
                {Object.entries(value.options).map(
                  (child: any, indexc: any) => {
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
                        selected={
                          editorSettingsState[key].selected === child[0]
                        }
                        computed={
                          (key === "style" || key === "segmentation") &&
                          editorSettingsState[key].options[child[0]] !== ""
                        }
                        title={child[0]}
                      />
                    );
                  }
                )}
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
                {Object.entries(value.options).map(
                  (child: any, indexc: any) => {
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
                          selected={
                            editorSettingsState[key].selected === child[0]
                          }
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
                  }
                )}
              </>
            </ItemHolderHorizontal>
          ),
        };
      } else if (value.type === "colors") {
        console.log("colors");
        obj = {
          title: key,
          children: (
            <ItemHolderHorizontal>
              <>
                {Object.entries(value.options).map(
                  ([keyv, value]: any, indexc: number) => {
                    console.log(`${keyv}: ${value}`);
                    return (
                      <div
                        className={styles.imageSelectHolder}
                        key={`${indexc}`}
                      >
                        <PopoverPicker
                          color={
                            editorSettingsState[key]["options"][keyv].color
                          }
                          onChange={(color: any) => {
                            setEditorSettingsState((p: any) => {
                              let temp = Object.assign({}, p);
                              temp[key]["options"][keyv].color = color;
                              return temp;
                            });
                          }}
                          onClose={(color: string) => {
                            saveUserSettings(projectID, editorSettingsState);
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
                    console.log(`${keyv}: ${valuev}`);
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
                            setEditorSettingsState((p: any) => {
                              let temp = Object.assign({}, p);
                              temp[key]["options"][keyv].text = e.target.value;
                              return temp;
                            });
                          }}
                          onBlur={(e: any) => {
                            saveUserSettings(projectID, editorSettingsState);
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
                    console.log(`${keyv}: ${valuev}`);
                    return (
                      <div className={styles.textsContainer}>
                        <span>{keyv}</span>
                        <Slider
                          defaultValue={valuev.value}
                          onChange={(e: any) => {
                            setEditorSettingsState((p: any) => {
                              let temp = Object.assign({}, p);
                              temp[key]["options"][keyv].value = e;
                              return temp;
                            });
                          }}
                          onAfterChange={(e: any) => {
                            saveUserSettings(projectID, editorSettingsState);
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
  };

  const saveUserSettings = async (id: any, settings: any) => {
    console.log("Save user settings");
    await setDoc(doc(getDB(true), "userEditorSettings", id), settings);
  };

  const getOrigImageFromID = async () => {
    const response = await fetch(editorSettingsState["style"].options["none"]);
    // here image is url/location of image
    const blob = await response.blob();
    const file = new File([blob], "image.jpg", { type: blob.type });
    console.log(
      "Downloaded file :",
      editorSettingsState["style"].options["none"]
    );
    console.log(file);
    setOriginalImage(file);
    setImage(file);
  };

  useEffect(() => {
    if (fromCookie) {
      getOrigImageFromID();
      return;
    }

    console.log("Create new project");
    // create id for the new project
    const id = uuidv1() + "_" + router.query.id;
    setProjectID(id);
    // save the project settings in the firestore
    saveUserSettings(id, editorSettings);
  }, []);

  console.log("Editor: ", editorSettings);

  return (
    <div className={styles.container}>
      <EditorComponent
        isLoading={isLoading}
        state={editorSettingsState}
        mode={
          (router.query.projectID
            ? (router.query.projectID as string).split("_")[1]
            : router.query.id) as EditorMode
        }
        fromProject={fromCookie ? true : false}
        onImageSelected={(image: any) => {
          handleImageUpload(image);
        }}
        image={image as string}
        printRef={printRef}
      />
      <PropertiesComponent
        items={getItems()}
        projectID={projectID as string}
        printRef={printRef}
      />
    </div>
  );
};

const ItemHolderHorizontal: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContent}>{children}</div>;
};

const ItemHolderVertical: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContentVertical}>{children}</div>;
};

const ImageHolder: FC<{
  imageUrl: string;
  onClick: () => void;
  selected: boolean;
  title?: string;
  computed?: boolean;
}> = ({ imageUrl, onClick, selected, title, computed }) => {
  return (
    <div className={styles.imageSelectHolder}>
      <div
        className={`${styles.prefImageHolder} ${selected && styles.active} ${
          computed && styles.computed
        }`}
        style={{ backgroundImage: `url(${imageUrl})` }}
        onClick={onClick}
      >
        {selected && (
          <AiOutlineCheck
            color={"white"}
            style={{ zIndex: "1000", height: "40%", width: "40%" }}
          />
        )}
      </div>
      <span className={`${styles.titleHolder} ${selected && styles.active}`}>
        {title && <span>{title}</span>}
      </span>
    </div>
  );
};

export default Editor;
