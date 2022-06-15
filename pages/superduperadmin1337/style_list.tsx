import Protected from '@admin-components/protected'
import { ADMIN_BACKEND_PATH, FIREBASE_PATH } from '@constants/routes'
import { useFirestoreHooks, AuthHooksType } from '@providers/auth_provider'
import { useModalHooks } from '@providers/modal_provider'
import { Button, Steps, } from 'antd'
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import {
  LoadingOutlined,
  SmileOutlined,
  CloudUploadOutlined,
  FireOutlined,
  FontSizeOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import Search from 'antd/lib/input/Search'
import { useEffect, useState } from 'react'
import { FileUploader } from 'react-drag-drop-files'
import { TiPlusOutline } from 'react-icons/ti'
import axios from 'axios'
import { getImageFromURL } from '@redux/editor.thunk'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import { BsFillTrashFill } from 'react-icons/bs'
import { deleteStyle, saveStyleName } from '@redux/reducers/admin/inspirations.slice'
import { FiEdit } from 'react-icons/fi'
import { ListBody } from '@components/editor_page/editor_component/properties_component'
import { generateEditorProperties } from '@components/helper_components'

const { Step } = Steps;
const defaultSrc =
  "https://raw.githubusercontent.com/roadmanfong/react-cropper/master/example/img/child.jpg";
function style_list() {
  const [styleList, setStyleList] = useState<any[]>([])
  const { getCollectionFromFirebase, getDocumentFromFirebase }: AuthHooksType = useFirestoreHooks()
  const [image, setImage] = useState(defaultSrc);
  const [cropData, setCropData] = useState("#");
  const [cropper, setCropper] = useState<any>();

  const {
    onHideModal,
    onShowModal,
    onSetModalContent,
    onSetModalFooter,
    onSetModalTitle,
    onSetModalSize,
    onSetBackdrop,
  } = useModalHooks()

  useEffect((): void => {
    getCollectionFromFirebase(FIREBASE_PATH.ADMIN_STYLES_ALL_COLLECTION).then((styles: any) => {
      setStyleList(styles)
    })
  }, [])
  const [droppedImage, setDroppedImage] = useState<any>(null)
  const [styledImage, setStyledImage] = useState<any>(null)
  const [activeStep, setActiveStep] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isError, setIsError] = useState<string | boolean>(false)
  const [styleID, setStyleID] = useState<string>("")
  const [styleName, setStyleName] = useState<string>("")

  const getCropData = () => {
    if (typeof cropper !== "undefined") {
      setCropData(cropper.getCroppedCanvas().toDataURL());
    }
  };

  const [overwrite, setOverwrite] = useState<boolean>(false)

  const handleCreateStyleThumbnail = async (style: string): Promise<void> => {
    setIsError(false)
    const styleIDs = styleList.map(function (item: any) {
      return item['styleID'];
    });
    const styleID = styleIDs.find(function (item: any) {
      return item === style;
    });
    if (styleID) {
      setIsError("Style ID already exists, continue to overwrite")
    }
    setIsLoading(true)
    setStyleID(style)
    const formData = new FormData()
    const thumbnailImage = await getImageFromURL(cropData)
    formData.append('image', thumbnailImage, thumbnailImage.name)
    formData.append('style', style)
    fetch(ADMIN_BACKEND_PATH.CREATE_STYLE_THUMBNAIL, {
      method: 'POST',
      body: formData
    })
      .then((res: any) => { return res.blob() })
      .then((blob: Blob) => {
        if (blob.size === 0) {
          setIsLoading(false)
          setIsError('Style does not exist!')
          return
        }
        const styleThumbnail = blob
        setStyledImage(styleThumbnail)
        if (!styleID) {
          setIsError(false)
        }
        setIsLoading(false)
      }
      ).catch((err) => {
        setIsError('Style does not exist!')
        setIsLoading(false)
      })
  }


  const getSteps = (): any => {
    return [
      {
        title: 'Upload Image',
        icon: activeStep === 0 ? <CloudUploadOutlined /> : <CheckCircleOutlined />,
        description: 'Upload an image to be styled',
        status: activeStep === 0 ? 'process' : 'finish',
      },
      {
        title: 'Test Style',
        icon: activeStep >= 1 ? isLoading && activeStep === 1 ? <LoadingOutlined /> : <FireOutlined /> : <CheckCircleOutlined />,
        description: 'Style the image',
        status: activeStep >= 1 ? isLoading && activeStep === 1 ? 'process' : 'finish' : 'wait',
      },
      {
        title: 'Name style',
        icon: activeStep >= 2 ? <FontSizeOutlined /> : <CheckCircleOutlined />,
        description: 'Name the style',
        status: activeStep >= 2 ? 'finish' : 'wait',
      },
      {
        title: 'Publish',
        icon: <SmileOutlined />,
        description: "",
        status: activeStep === 3 ? 'finish' : 'wait',
      }
    ];
  };

  const saveStyleToFirebase = async (styleName: string): Promise<void> => {
    setIsLoading(true)
    setIsError(false)
    const formData = new FormData()
    const styleImage = styledImage
    formData.append('image', styleImage, styleImage.name)
    formData.append('styleName', styleName)
    formData.append('styleID', styleID)
    const headers = await getFirebaseToken()
    axios.post(ADMIN_BACKEND_PATH.CREATE_STYLE, formData, headers).then(() => {
      setIsLoading(false)
      setIsError(false)
      setStyleID("")
      setImage(defaultSrc)
      setDroppedImage(null)
      setStyledImage(null)
      setCropData("#")
      setStyleName("")
      getCollectionFromFirebase(FIREBASE_PATH.ADMIN_STYLES_ALL_COLLECTION).then((styles: any) => {
        setStyleList(styles)
      }).catch((err: any) => {
        setIsError(true)
        setIsLoading(false)
      })
    })
  }

  const getStepContent = (step: number): React.ReactNode => {
    switch (step) {
      case 1:
        return (
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}>
            <img src={cropData} alt="test" style={{ maxWidth: "400px", maxHeight: "400px" }} />
          </div>
        )
      case 2:
        return (
          <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-evenly" }}>
            <img src={cropData} alt="test" style={{ maxWidth: "400px", maxHeight: "400px" }} />
            <img src={URL.createObjectURL(styledImage)} alt="test" style={{ maxWidth: "400px", maxHeight: "400px" }} />
          </div>
        )
      case 3:
        return (
          <div>
            {
              isLoading && <LoadingOutlined />
            }
            {
              !isLoading &&
              <>
                <h1>Style created!</h1>
                <p>You can now view the style in the styles page</p>
              </>
            }
          </div>
        )
      default:
        return (
          <>
            {
              !droppedImage ?
                <>
                  <h4>Drop the suggested style thumbnail here</h4>
                  <FileUploader
                    multiple={false}
                    handleChange={(file: any) => {
                      setImage(URL.createObjectURL(file))
                      setDroppedImage(file)
                    }}
                    name="file"
                    types={['JPEG', 'PNG', 'GIF', 'JPG']}
                  />
                </>
                :
                <div>
                  <div style={{ width: "100%" }}>
                    <Cropper
                      style={{ height: 400, width: "100%" }}
                      zoomTo={0.5}
                      aspectRatio={1}
                      preview=".img-preview"
                      src={image}
                      viewMode={1}
                      minCropBoxHeight={10}
                      minCropBoxWidth={10}
                      background={false}
                      responsive={true}
                      zoomable={true}
                      autoCropArea={1}
                      checkOrientation={false} // https://github.com/fengyuanchen/cropperjs/issues/671
                      onInitialized={(instance) => {
                        setCropper(instance);
                      }}
                      guides={true}
                    />
                  </div>
                  <div>
                    <div className="box" style={{ width: "50%", float: "right" }}>
                      <h4>Preview</h4>
                      <div
                        className="img-preview"
                        style={{ width: "100%", float: "left", height: "300px" }}
                      />
                    </div>
                    <div
                      className="box"
                      style={{ width: "50%", float: "right", height: "300px" }}
                    >
                      <h4>
                        Crop
                      </h4>
                      <img style={{ width: "300px", height: "300px" }} src={cropData} alt="cropped" />
                    </div>
                  </div>
                  <br style={{ clear: "both" }} />
                </div>

            }
          </>
        )
    }
  }

  const getStepFooter = (step: number): React.ReactNode => {
    switch (step) {
      case 0:
        return (
          <>
            {droppedImage &&
              <button style={{ float: "right" }} onClick={getCropData}>
                Crop Image
              </button>}
            <Button
              type="primary"
              onClick={() => {
                handleNext(1)
              }}
            >
              Next
            </Button>
          </>
        )
      case 1:
        return (
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <Search placeholder="Write style id" onSearch={(value: string) => handleCreateStyleThumbnail(value)} loading={isLoading} enterButton="Find style" />
              {isError && <span className='error'>{isError}</span>}
              {styledImage && <span className="success">Style found!</span>}
            </div>
            {styledImage &&
              <Button
                type="primary"
                onClick={() => {
                  handleNext(2)
                }}
              >
                Next
              </Button>}
          </div>
        )
      case 2:
        return (
          <div style={{ display: "flex" }}>
            <Search placeholder="Write style name" onSearch={(value: string) => setStyleName(value)} loading={isLoading} enterButton="Set Name" />
            {
              styleName &&
              <Button
                type="primary"
                onClick={() => {
                  handleNext(3)
                }}
              >
                Publish
              </Button>
            }
          </div>
        )
      default:
        return (
          <Button
            type="primary"
            onClick={() => {
              setActiveStep(0)
              onHideModal()
            }}
          >
            Close
          </Button>
        )
    }
  }
  useEffect(() => {
  }, [styleList])

  const handleNext = (nextStep: number): void => {
    switch (nextStep) {
      case 1:
        droppedImage && setActiveStep(nextStep)
        break
      case 2:
        styledImage && setActiveStep(nextStep)
        break
      case 3:
        styleName && setActiveStep(nextStep)
        saveStyleToFirebase(styleName)
        break
      default:
        setActiveStep(nextStep)
        break
    }
  };

  const onDeleteStyle = (id: string) => {
    deleteStyle(id)
  }

  const showNameEditModal = (id: string, name: string) => {
    onSetModalTitle("Edit Style Name")
    onSetModalContent(
      <div>
        <Search placeholder="Write style name" onSearch={(value: string) => setStyleName(value)} loading={isLoading} enterButton="Set Name" />
        <Button
          type="primary"
          onClick={() => {
            onHideModal()
            saveStyleName(id, styleName)
          }}
        >
          Save
        </Button>
      </div>
    )
    onSetModalFooter("")
    onShowModal()
  }


  const onEditStyle = (id: string, name: string) => {
    showNameEditModal(id, name)
  }


  useEffect((): void => {
    onSetModalTitle(
      droppedImage ? 'Test style' : 'Create Style'
    )
    onSetModalSize('lg')
    onSetBackdrop(true)
    onSetModalContent(
      <div>
        {
          getStepContent(activeStep)
        }
        <Steps>
          {
            getSteps().map((step: any, index: number) => {
              return <Step status={step.status} title={step.title} icon={step.icon} />
            }
            )
          }
        </Steps>
      </div>
    )
    onSetModalFooter(
      <>
        {
          getStepFooter(activeStep)
        }
      </>
    )
  }, [droppedImage, styledImage, activeStep, isLoading, isError, cropData, image, cropper, styleName])
  const firestoreHooks: AuthHooksType = useFirestoreHooks()
  const [items, setItems] = useState<any[]>([])
  const [currentRow, setCurrentRow] = useState<number>(0)
  const getItems = async (): Promise<any> => {
    const itemsList: any[] = await firestoreHooks.getCollectionFromFirebase(FIREBASE_PATH.STYLES_ALL_COLLECTION)
    console.log("itemsList", itemsList)
    let styles: any = {}
    let segmentation: any = {}
    itemsList.forEach((item: any) => {
      console.log("item", item)
      if (item.styleID === "deeplab") {
        segmentation = {
          deeplab: item
        }
      }
      else {
        styles[item.styleID] = item
      }
    }
    )

    let temp: any = {
      style: {
        selected: "none",
        type: "selection",
        options: {
          ...styles,
          "none": ""
        }
      },
      segmentation: {
        selected: "none",
        type: "selection",
        options: {
          "none": "",
          ...segmentation,
        }
      }
    }

    console.log("temp", temp)
    temp = generateEditorProperties(
      temp,
      () => { },
      () => { },
      () => { },
      () => { },
      null,
      {
        type: 'pro',
        currentRow: { inspiration: currentRow, pro: currentRow }
      },
      "inspiration_creator"
    )
    console.log("Set items", temp, "currentRow", currentRow)
    setItems(temp)
  }
  useEffect((): void => {
    getItems()
  }, [currentRow])
  return (
    <Protected>
      <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", width: "100%", }}>
        <div style={{ display: "flex", flexWrap: "wrap", flexDirection: "row", gap: "20px", justifyContent: "center", overflow: "auto", position: "relative" }}>
          {
            styleList.length > 0 &&
            styleList.map((style: any) => {
              return (
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "10px", alignItems: "center", border: "5px solid lightgrey", width: "fit-content", height: "auto", borderRadius: "10%", overflow: "hidden" }}>
                  <img src={style.image} height={200} width={200} style={{ borderRadius: "50%", overflow: "hidden", border: "2px solid black" }} />
                  <span>STYLE NAME: {style.styleName}</span>
                  <span>STYLE ID: {style.styleID}</span>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <Button type="default" onClick={() => onDeleteStyle(styleID)}>
                      <BsFillTrashFill size={15} color="black" /> Delete style
                    </Button>
                    <Button type="default" onClick={() => onEditStyle(styleID, styleName)}>
                      <FiEdit size={15} color="black" /> Rename
                    </Button>
                  </div>
                </div>
              )
            })}
          {
            styleList.length === 0 &&
            <div>No Styles yet</div>

          }

          <Button type="primary" icon={<TiPlusOutline />} size={'large'} shape="circle" style={{ position: "fixed", right: "50px", bottom: "50px" }} onClick={onShowModal} />
        </div>
        <div style={{ maxWidth: "400px", minWidth: "350px", height: "auto" }}>

          <ListBody callbackClick={(index: number) => {
            console.log("row clicked", index);
            if (currentRow !== index) {
              setCurrentRow(index)
            }
          }} items={items} currentRow={currentRow} />
        </div>
      </div>
    </Protected>
  )
}

style_list.auth = true

export default style_list
