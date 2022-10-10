import Protected from '@admin-components/protected'
import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { useFirestoreHooks, AuthHooksType } from '@providers/auth_provider'
import { useModalHooks } from '@providers/modal_provider'
import { Button, Modal, Select, Steps } from 'antd'
import Cropper from 'react-cropper'
import 'cropperjs/dist/cropper.css'
import { testBearerAdmin } from '_backend/functions/src/constants/testing'
import {
  LoadingOutlined,
  SmileOutlined,
  CloudUploadOutlined,
  FireOutlined,
  FontSizeOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons'
import Search from 'antd/lib/input/Search'
import { useEffect, useState } from 'react'
import { FileUploader } from 'react-drag-drop-files'
import axios from 'axios'
import { onGetOriginalImageFromURL } from '@redux/editor.thunk'
import { getFirebaseToken } from '@lib/firebase/firebaseConfig'
import {
  deleteStyle,
  saveStyleName,
} from '@redux/reducers/admin/inspirations.slice'
import { ListBody } from '@components/editor_page/editor_component/properties_component'
import { EditorMenuGenerator } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import { useSelector } from 'react-redux'
import { Button as ArtButton } from '@artsifai/buttons'
import { ToastContainer, toast } from 'react-toastify'
import {
  ArtEditIcon,
  ArtPlusIcon,
  ArtTrashIcon,
} from '@components/artsifai_design/artsifai_icons'
import { EditText } from 'react-edit-text'
import {
  LocalizationReducerType,
  DB_StyleObjectType,
} from '_backend/functions/src/constants/types'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { FIRESTORE_COLLECTION } from '@backend_constants'
const { Option } = Select

const { Step } = Steps
const defaultSrc =
  'https://raw.githubusercontent.com/roadmanfong/react-cropper/master/example/img/child.jpg'
function style_list() {
  const [styleList, setStyleList] = useState<DB_StyleObjectType[]>([])
  const { getCollectionFromFirebase, getDocumentFromFirebase }: AuthHooksType =
    useFirestoreHooks()
  const [image, setImage] = useState(defaultSrc)
  const [cropData, setCropData] = useState('#')
  const [cropper, setCropper] = useState<any>()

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
    getCollectionFromFirebase(
      FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION
    ).then((styles: any) => {
      styles = styles.map((object: any) => {
        const imageURL: string = object.image
        delete object.image
        return { ...object, styleImage: imageURL }
      })
      setStyleList(styles)
    })
  }, [])
  const [droppedImage, setDroppedImage] = useState<any>(null)
  const [styledImage, setStyledImage] = useState<any>(null)
  const [activeStep, setActiveStep] = useState<number>(0)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isError, setIsError] = useState<string | boolean>(false)
  const [styleID, setStyleID] = useState<string>('')
  const [styleName, setStyleName] = useState<string>('')

  const getCropData = () => {
    if (typeof cropper !== 'undefined') {
      setCropData(cropper.getCroppedCanvas().toDataURL())
    }
  }

  const handleCreateStyleThumbnail = async (style: string): Promise<void> => {
    setIsError(false)
    const styleIDs = styleList.map(function (item: any) {
      return item['styleID']
    })
    const styleID = styleIDs.find(function (item: any) {
      return item === style
    })
    if (styleID) {
      setIsError('Style ID already exists, continue to overwrite')
    }
    setIsLoading(true)
    setStyleID(style)
    const formData = new FormData()
    const thumbnailImage = await onGetOriginalImageFromURL(cropData)
    formData.append('image', thumbnailImage, thumbnailImage.name)
    formData.append('style', style)
    fetch(ADMIN_BACKEND_PATH.CREATE_STYLE_THUMBNAIL, {
      method: 'POST',
      body: formData,
    })
      .then((res: any) => {
        return res.blob()
      })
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
      })
      .catch((err) => {
        setIsError('Style does not exist!')
        setIsLoading(false)
      })
  }

  const handleEditStyleThumbnail = async (style: string): Promise<void> => {
    const formData = new FormData()
    const thumbnailImage = await onGetOriginalImageFromURL(cropData)
    formData.append('image', thumbnailImage, thumbnailImage.name)
    formData.append('style', style)
    fetch(ADMIN_BACKEND_PATH.CREATE_STYLE_THUMBNAIL, {
      method: 'POST',
      body: formData,
    })
      .then((res: any) => {
        return res.blob()
      })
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
      })
      .catch((err) => {
        setIsError('Style does not exist!')
        setIsLoading(false)
      })
  }

  const getSteps = (): any => {
    return [
      {
        title: 'Upload Image',
        icon:
          activeStep === 0 ? <CloudUploadOutlined /> : <CheckCircleOutlined />,
        description: 'Upload an image to be styled',
        status: activeStep === 0 ? 'process' : 'finish',
      },
      {
        title: 'Test Style',
        icon:
          activeStep >= 1 ? (
            isLoading && activeStep === 1 ? (
              <LoadingOutlined />
            ) : (
              <FireOutlined />
            )
          ) : (
            <CheckCircleOutlined />
          ),
        description: 'Style the image',
        status:
          activeStep >= 1
            ? isLoading && activeStep === 1
              ? 'process'
              : 'finish'
            : 'wait',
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
        description: '',
        status: activeStep === 3 ? 'finish' : 'wait',
      },
    ]
  }

  const saveStyleToFirebase = async (
    styleObject: DB_StyleObjectType,
    update?: boolean
  ): Promise<void> => {
    setIsLoading(true)
    setIsError(false)
    const formData = new FormData()
    if (styledImage) {
      formData.append('image', styledImage, styledImage.name)
    }
    formData.append('styleObject', JSON.stringify(styleObject))
    if (update) {
      formData.append('update', 'true')
    }
    const headers = await getFirebaseToken()
    axios.post(ADMIN_BACKEND_PATH.CREATE_STYLE, formData, headers).then(() => {
      setIsLoading(false)
      setIsError(false)
      setStyleID('')
      setImage(defaultSrc)
      setDroppedImage(null)
      setStyledImage(null)
      setCropData('#')
      setStyleName('')
      getCollectionFromFirebase(
        FIRESTORE_COLLECTION.ADMIN_STYLES_ALL_COLLECTION
      )
        .then((styles: any) => {
          setStyleList(styles)
        })
        .catch((err: any) => {
          setIsError(true)
          setIsLoading(false)
        })
    })
  }

  const getStepContent = (step: number): React.ReactNode => {
    switch (step) {
      case 1:
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <img
              src={cropData}
              alt="test"
              style={{ maxWidth: '400px', maxHeight: '400px' }}
            />
          </div>
        )
      case 2:
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-evenly',
            }}
          >
            <img
              src={cropData}
              alt="test"
              style={{ maxWidth: '400px', maxHeight: '400px' }}
            />
            <img
              src={URL.createObjectURL(styledImage)}
              alt="test"
              style={{ maxWidth: '400px', maxHeight: '400px' }}
            />
          </div>
        )
      case 3:
        return (
          <div>
            {isLoading && <LoadingOutlined />}
            {!isLoading && (
              <>
                <h1>Style created!</h1>
                <p>You can now view the style in the styles page</p>
              </>
            )}
          </div>
        )
      default:
        return (
          <>
            {!droppedImage ? (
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
            ) : (
              <div>
                <div style={{ width: '100%' }}>
                  <Cropper
                    style={{ height: 400, width: '100%' }}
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
                      setCropper(instance)
                    }}
                    guides={true}
                  />
                </div>
                <div>
                  <div className="box" style={{ width: '50%', float: 'right' }}>
                    <h4>Preview</h4>
                    <div
                      className="img-preview"
                      style={{ width: '100%', float: 'left', height: '300px' }}
                    />
                  </div>
                  <div
                    className="box"
                    style={{ width: '50%', float: 'right', height: '300px' }}
                  >
                    <h4>Crop</h4>
                    <img
                      style={{ width: '300px', height: '300px' }}
                      src={cropData}
                      alt="cropped"
                    />
                  </div>
                </div>
                <br style={{ clear: 'both' }} />
              </div>
            )}
          </>
        )
    }
  }

  const getStepFooter = (step: number): React.ReactNode => {
    switch (step) {
      case 0:
        return (
          <>
            {droppedImage && (
              <button style={{ float: 'right' }} onClick={getCropData}>
                Crop Image
              </button>
            )}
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
          <div style={{ display: 'flex' }}>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
            >
              <Search
                placeholder="Write style id"
                onSearch={(value: string) => handleCreateStyleThumbnail(value)}
                loading={isLoading}
                enterButton="Find style"
              />
              {isError && <span className="error">{isError}</span>}
              {styledImage && <span className="success">Style found!</span>}
            </div>
            {styledImage && (
              <Button
                type="primary"
                onClick={() => {
                  handleNext(2)
                }}
              >
                Next
              </Button>
            )}
          </div>
        )
      case 2:
        return (
          <div style={{ display: 'flex' }}>
            <Search
              placeholder="Write style name"
              onSearch={(value: string) => setStyleName(value)}
              loading={isLoading}
              enterButton="Set Name"
            />
            {styleName && (
              <Button
                type="primary"
                onClick={() => {
                  handleNext(3)
                }}
              >
                Publish
              </Button>
            )}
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
  useEffect(() => {}, [styleList])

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
        saveStyleToFirebase({ styleName: styleName, styleID: styleID })
        break
      default:
        setActiveStep(nextStep)
        break
    }
  }

  const onDeleteStyle = async (styleObject: DB_StyleObjectType) => {
    setEditingStyleObject(null)
    try {
      await deleteStyle(styleObject.styleID)
      toast('Style ' + styleObject.styleID + ' deleted', {
        position: 'top-center',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
      })
    } catch (e: any) {
      toast('Something went wrong, try again', {
        position: 'top-center',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: false,
        draggable: false,
        progress: undefined,
      })
    }
  }

  const showNameEditModal = (id: string, name: string) => {
    onSetModalTitle('Edit Style Name')
    onSetModalContent(
      <div>
        <Search
          placeholder="Write style name"
          onSearch={(value: string) => setStyleName(value)}
          loading={isLoading}
          enterButton="Set Name"
        />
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
    onSetModalFooter('')
    onShowModal()
  }
  const onEditStyle = (id: string, name: string) => {
    styleList?.forEach((item: DB_StyleObjectType) => {
      console.log('item: ', item, ' id: ', id)
      if (item.styleID === id) {
        setEditingStyleObject(item)
        return
      }
    })
    toast.error('Woops!', {
      position: 'top-center',
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: false,
      progress: undefined,
    })
  }

  useEffect((): void => {
    onSetModalTitle(droppedImage ? 'Test style' : 'Create Style')
    onSetModalSize('lg')
    onSetBackdrop(true)
    onSetModalContent(
      <div>
        {getStepContent(activeStep)}
        <Steps>
          {getSteps().map((step: any, index: number) => {
            return (
              <Step status={step.status} title={step.title} icon={step.icon} />
            )
          })}
        </Steps>
      </div>
    )
    onSetModalFooter(<>{getStepFooter(activeStep)}</>)
  }, [
    droppedImage,
    styledImage,
    activeStep,
    isLoading,
    isError,
    cropData,
    image,
    cropper,
    styleName,
  ])
  const firestoreHooks: AuthHooksType = useFirestoreHooks()
  const [items, setItems] = useState<any[]>([])
  const [currentRow, setCurrentRow] = useState<number>(0)
  const editorFirebaseState: any = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )

  const getItems = async (): Promise<any> => {
    const itemsList: any[] = await firestoreHooks.getCollectionFromFirebase(
      FIRESTORE_COLLECTION.STYLES_ALL_COLLECTION
    )
    let styles: any = {}
    let segmentation: any = {}
    itemsList.forEach((item: any) => {
      if (item.styleID === 'deeplab') {
        segmentation = {
          deeplab: item,
        }
      } else {
        styles[item.styleID] = item
      }
    })

    let temp: any = {
      style: {
        selected: 'none',
        type: 'selection',
        options: {
          ...styles,
          none: '',
        },
      },
      segmentation: {
        selected: 'none',
        type: 'selection',
        options: {
          none: '',
          ...segmentation,
        },
      },
    }

    temp = EditorMenuGenerator(editorFirebaseState)
    setItems(temp)
  }
  useEffect((): void => {
    getItems()
  }, [currentRow])

  const [editingStyleObject, setEditingStyleObject] =
    useState<DB_StyleObjectType | null>()

  const onShowEditStyleModal = (styleObject: DB_StyleObjectType) => {
    setEditingStyleObject(styleObject)
  }

  const onUpdateStyle = (styleObject: DB_StyleObjectType) => {
    saveStyleToFirebase(styleObject, true)
  }

  const localization: LocalizationReducerType = useSelector(
    (state: RootReducerType) => state.localization
  )
  return (
    <Protected>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            flexDirection: 'row',
            gap: '20px',
            justifyContent: 'center',
            overflow: 'auto',
            position: 'relative',
          }}
        >
          {styleList.length > 0 &&
            styleList.map((style: DB_StyleObjectType) => {
              return (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    padding: '10px',
                    alignItems: 'center',
                    border: `5px solid ${
                      style.currencies ? 'lightgrey' : 'red'
                    }`,
                    width: 'fit-content',
                    height: 'auto',
                    borderRadius: '10%',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={style.styleImage}
                    height={200}
                    width={200}
                    style={{
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: '2px solid black',
                    }}
                  />
                  <span>STYLE NAME: {style.styleName}</span>
                  <span>STYLE ID: {style.styleID}</span>
                  <span>
                    Price:{' '}
                    {style.currencies &&
                      style.currencies[localization.currency]}
                    {localization.currency}
                  </span>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <ArtButton
                      type="secondary"
                      onClick={() => onShowEditStyleModal(style)}
                    >
                      <ArtEditIcon size={15} color="black" /> Edit
                    </ArtButton>
                  </div>
                </div>
              )
            })}
          {styleList.length === 0 && <div>No Styles yet</div>}

          <Button
            type="primary"
            icon={<ArtPlusIcon />}
            size={'large'}
            shape="circle"
            style={{ position: 'fixed', right: '50px', bottom: '50px' }}
            onClick={onShowModal}
          />
        </div>
        <div style={{ maxWidth: '400px', minWidth: '350px', height: 'auto' }}>
          <ListBody
            callbackClick={(index: number) => {
              if (currentRow !== index) {
                setCurrentRow(index)
              }
            }}
            items={items}
            currentRow={currentRow}
          />
        </div>
      </div>

      <Modal
        visible={!!editingStyleObject}
        onCancel={() => setEditingStyleObject(null)}
        footer={
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'flex-end',
            }}
          >
            <ArtButton
              type="secondary"
              onClick={() => {
                setEditingStyleObject(null)
              }}
            >
              Cancel
            </ArtButton>
            <ArtButton
              type="danger"
              onClick={() => {
                onDeleteStyle(editingStyleObject!)
              }}
            >
              Delete
            </ArtButton>
            <ArtButton
              type="primary"
              onClick={() => {
                onUpdateStyle(editingStyleObject!)
              }}
            >
              Update
            </ArtButton>
          </div>
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            padding: '10px',
            alignItems: 'center',
            width: 'fit-content',
            height: 'auto',
            borderRadius: '10%',
            overflow: 'hidden',
          }}
        >
          <img
            src={editingStyleObject?.styleImage}
            height={400}
            width={400}
            style={{
              borderRadius: '50%',
              overflow: 'hidden',
              border: '2px solid black',
            }}
          />
          <span>STYLE ID: {editingStyleObject?.styleID}</span>
          {/* <span>STYLE NAME: {editingStyleObject?.styleName}</span> */}
          <div className="flex-row w-full">
            <ArtButton type="primary" onClick={() => {}}>
              Upload new image
            </ArtButton>
          </div>
          <div className="flex-row w-full">
            <h5>Style Name:</h5>
            <EditText
              name="styleName"
              type="text"
              value={editingStyleObject?.styleName}
              onChange={(text) => {
                setEditingStyleObject((p: any) => {
                  return {
                    ...p,
                    styleName: text,
                  }
                })
              }}
            />
          </div>
          <div className="flex-row w-full">
            <h5>Price:</h5>
            <EditText
              name="stylePrice"
              type="number"
              value={
                editingStyleObject?.currencies
                  ? editingStyleObject?.currencies[
                      editingStyleObject.selectedCurrency || 'SEK'
                    ]?.toString()
                  : 'not_set'
              }
              onChange={(e: any) => {
                console.log('Price changed', e.target.value)
                setEditingStyleObject((p: any) => {
                  return {
                    ...p,
                    currencies: {
                      ...p.currencies,
                      [p.selectedCurrency || 'SEK']: parseInt(e.target.value),
                    },
                  }
                })
              }}
            />
            <Select
              defaultValue="SEK"
              style={{ width: 120 }}
              onChange={(e) => {
                setEditingStyleObject((p: any) => {
                  return {
                    ...p,
                    selectedCurrency: e,
                  }
                })
              }}
            >
              <Option value="SEK">SEK</Option>
              <Option value="EUR">EUR</Option>
            </Select>
          </div>
        </div>
      </Modal>
    </Protected>
  )
}

style_list.auth = true

export default style_list


