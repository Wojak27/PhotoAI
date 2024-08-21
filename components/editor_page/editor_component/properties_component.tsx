import { useState, FC, useEffect, useCallback, useRef, useMemo } from 'react'
import Cropper, { ReactCropperElement } from 'react-cropper'
import 'cropperjs/dist/cropper.css'
import Skeleton from 'react-loading-skeleton';
import { Button as AntButton, Card, Spin, Typography, Alert, message, Space } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

// Local imports
import { EDITOR_MODES } from '@constants/projectConstants'

// Styles
import styles from '@styles/Editor.module.scss'
import { EditorMenuGenerator } from './editor_menu_components/editor_menu_generator'
import {
  API_Editor_GetInspirationThumbnail_FromID,
  API_Editor_SaveCurrentEditorState_To_Database,
  API_Editor_CreateFinalInspiration_FromID,
  API_Editor_CloneFinalInspiration,
  API_Editor_GetInspirationProjectFromID,
  API_Editor_ShareProject,
} from '@redux/api_endpoints/editor.api.endpoint'
import { CanvasUnits, GenericPropsFunctionType } from '@/types/componentTypes'
import Router, { useRouter } from 'next/router'
import useCanvasUniformSize from '@hooks/useCanvasUniformSize'
import {
  ArtAdjustIcon,
  ArtAngleRightIcon,
  ArtBackIcon,
  ArtBagAddIcon,
  ArtBagIcon,
  ArtBorderIcon,
  ArtCatIcon,
  ArtCloudArrowDownIcon,
  ArtMagicIcon,
  ArtPaintBrushIcon,
  ArtQuestionIcon,
  ArtSaveIcon,
  ArtShareIcon,
  ArtTextIcon,
} from 'components/artsifai_design/artsifai_icons'
import { Input, List, Modal, Select } from 'antd'
import { Button } from 'components/artsifai_design/buttons'
import { ScaleLoader as Spinner } from 'react-spinners'
import { ROUTER_PATH } from '@constants/routes'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { EditText } from 'react-edit-text'
import {
  PriceType,
  LocalizationReducerType,
  CartReduxStateType,
} from '_backend/functions/src/constants/types'
import { setRedux_CartState } from '@redux/reducers/cart.slice'
import { toaster } from '@functions/functions'
import {
  API_Cart_AddCurrentProjectToCart,
  API_Cart_GetCartItems,
} from '@redux/api_endpoints/cart.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import {
  addInspirationProject_ToLocalArray,
  onGetOriginalImageFromURL,
  onHandleImageDrop,
  onHandleTemplateChange,
  onResetPosition,
  onResetScaleAspectRatio,
  onShowAddToCartModal,
  recalculateProjectPrice,
} from '@redux/helper_functions/editor.helper'
import { useAppSelector, useAppDispatch } from '@redux/store'
import { DB_ProjectStateType, DB_Translation } from '_backend/functions/src/constants/DB_TYPES'
import { FormattedMessage } from 'react-intl'
import { FileUploader } from 'react-drag-drop-files'
import axios_ from '@functions/axios'
import { ADMIN_BACKEND_PATHS } from '../../../constants/routes'
import { AiOutlineCheckCircle } from 'react-icons/ai'
import { MiniGalleryHolder } from '@components/artsifai_design/list_item'
import { useAuth } from '@providers/auth_provider'
import { useDropzone } from 'react-dropzone'
import useMediaQuery from '@hooks/mediaquery'
import { BsFillCloudUploadFill } from 'react-icons/bs'
import { useRefs } from '@providers/ref_provider';
import { FaAngleDown, FaAngleUp } from 'react-icons/fa';
import { set } from 'lodash';
import { getCurrencySymbol } from 'util/currencies';
import { useTranslations } from 'util/translationsHook';
import Paragraph from 'antd/es/skeleton/Paragraph';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { getDB } from '@lib/firebase/firebaseConfig';

const PropertiesComponent: FC<{ editorFirebaseState: DB_ProjectStateType }> = ({ editorFirebaseState }) => {
  const defaultOpen: number = 0

  const [items, setItems] = useState<any>([])
  const [isAdmin, setIsAdmin] = useState<boolean>(false)
  const mode = useAppSelector((state) => state.editor.pageState.mode)
  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
    const it = EditorMenuGenerator(editorFirebaseState, mode, isAdmin)
    setItems(it)
    console.log("Items: ", it)
  }, [mode, editorFirebaseState])


  const show = true
  return (
    <>
      <AdaptivePropertiesComponent
        defaultOpen={defaultOpen}
        items={items}
        show={show}
      />
    </>
  )
}

const ListHeader: FC<{}> = () => {
  const activeEditorState = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )

  const dispatch = useAppDispatch()

  const showEmailSignupModal = () =>
    dispatch({
      type: ACTIONS_EDITOR.SHOW_EMAIL_MODAL,
      payload: true,
    })

  const onHandleSaveClicked = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    if (!activeEditorState?.email) {
      showEmailSignupModal()
    }
  }
  const onHandleShare = async () => {
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    const projectID = await API_Editor_ShareProject()
    if (projectID) {
      dispatch({
        type: ACTIONS_EDITOR.SHOW_SHARE_MODAL,
        payload: { show: true, projectID: projectID },
      })
      return
    }
    toaster.error('Could not share project')
    return
  }
  return (
    <div className={`${styles.listHeaderContainer} `}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <div
          className={`${styles.headerTabs} `}
          style={{
            paddingLeft: '15px',
            paddingRight: '15px',
            width: '100%',
            fontSize: '20px',
            marginRight: '15px',
            color: 'grey',
            display: 'flex',
            justifyContent: 'center',
          }}
          onClick={onHandleShare}
        >
          <FormattedMessage
            defaultMessage="Share"
            description="Editor Share button text"
          />
          &nbsp;
          <ArtShareIcon size={25} />
        </div>
        <div
          className={`${styles.headerTabs} `}
          style={{
            paddingLeft: '15px',
            paddingRight: '15px',
            width: '100%',
            fontSize: '20px',
            marginRight: '15px',
            color: 'grey',
            display: 'flex',
            justifyContent: 'center',
          }}
          onClick={onHandleSaveClicked}
        >
          {activeEditorState?.email ? (
            <>
              <FormattedMessage
                defaultMessage="Saved"
                description="Editor Saved button text"
              />
              &nbsp;
              <AiOutlineCheckCircle size={25} />
            </>
          ) : (
            <>
              <FormattedMessage
                defaultMessage="Save"
                description="Editor Save button text"
              />
              &nbsp;
              <ArtSaveIcon size={30} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const AdaptivePropertiesComponent: React.FC<{
  defaultOpen: number
  items: Array<any>
  show: boolean
}> = ({ defaultOpen, items, show }) => {
  const [current, setCurrent] = useState<number>(defaultOpen)

  const isDesktop = useAppSelector((state) => state.editor.pageState.isDesktop)
  const editorState = useAppSelector((state) => state.editor.editorState)
  const pageState = useAppSelector((state) => state.editor.pageState)

  const mode = useAppSelector((state) => state.editor.pageState.mode)
  const [isAdmin, setIsAdmin] = useState<boolean>(false)

  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
  }, [mode])


  // const { canvasHeight }: CanvasUnits = useCanvasUniformSize(null, editorState)

  const onCloneClicked = async () => {
    const url = await API_Editor_CloneFinalInspiration(
      editorState.ACTIVE_EDITOR_STATE?.inspirationID || ''
    )
    if (url) {
      const editorSettings = await API_Editor_GetInspirationProjectFromID(url)
      if (editorSettings) {
        addInspirationProject_ToLocalArray(editorSettings)
        Router.push(ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + url)
      }
    }
  }
  if (!items) return <></>

  if (
    editorState.ACTIVE_EDITOR_STATE?.isFinal &&
    pageState.mode === EDITOR_MODES.INSPIRATION_CREATOR
  ) {
    return (
      <FinalTemplateProperties
        onCloneClicked={() => onCloneClicked()}
        inspirationSettings={editorState.ACTIVE_EDITOR_STATE}
      />
    )
  }

  return (
    <div
      className={`${isDesktop
        ? styles.propertiesContainer
        : styles.mobilePropertiesContainer
        } ${show && styles.active} h-[100%] md:pr-1`}
      style={{
        justifyContent: "flex-start",
        width: "100%",
      }}
    >
      <div className={styles.listContainer}>
        <div
          className={`${styles.tabContainer}`}
          style={{
            justifyContent: 'space-between',
          }}
        >
          {items.length === 1 && <></>}
          {items.length > 1 &&
            items.map((item, index) => (
              <div
                key={index}
                className={`${styles.tab} ${!isAdmin && "flex-1 justify-center"} ${index === current && styles.tabActive
                  }`}
                onClick={() => setCurrent(index)}
              >
                <span className={`${!isAdmin && "flex flex-row align-center text-md gap-2 items-center"} ${index !== current && 'text-md'}`}>
                  {!item.icon && item.title}
                  {item.icon &&
                    getIcon(item.icon, { size: index === current ? 24 : 18 }, !isAdmin)}
                </span>
                <span
                  className={`${styles.tabLine} ${index === current && styles.active
                    }`}
                  style={{
                    marginTop: '5px',
                  }}
                />
              </div>
            ))}
        </div>
        <div className={`${styles.tabContent} ${styles.listSubItemContainer}`}>
          <div
            className={`${isDesktop ? styles.listContainer : styles.tabContentItem
              }`}
          >
            {items[current]?.children}
          </div>
        </div>

        {/* <ListHeader /> */}
        &nbsp;
        <ListFooter />
        <AddImage />
        <FirebaseTranslationDisplay origStorageID={editorState.EDITOR_TEMPLATE?.inspirationID || ''} />
      </div>
    </div>
  )
}

interface FirebaseTranslationDisplayProps {
  origStorageID: string;
}

interface FirebaseTranslationDisplayProps {
  origStorageID: string;
}

const FirebaseTranslationDisplay: React.FC<FirebaseTranslationDisplayProps> = ({ origStorageID }) => {
  const locale = useAppSelector(state => state.localization.localization);
  const [translation, setTranslation] = useState<DB_Translation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = getDB();
    const fetchTranslation = async () => {
      setLoading(true);
      setError(null);
      try {
        const translationsRef = collection(db, FIRESTORE_COLLECTION.TRANSLATIONS._);
        const q = query(
          translationsRef,
          where('objectID', '==', origStorageID),
          where('localityId', '==', locale)
        );
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          const data = doc.data() as DB_Translation;
          setTranslation({
            ...data
          });
        } else {
          setError(`No translation found for ID: ${origStorageID} and locale: ${locale}`);
        }
      } catch (err) {
        console.error('Error fetching translation:', err);
        setError('Failed to fetch translation');
        setTranslation(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTranslation();
  }, [origStorageID, locale]);

  return (
    // <Card style={{ width: '100%', marginTop: 16 }}>
    //   <Title level={4}>Translation for ID: {origStorageID}</Title>
    //   <Text strong>Current Locale: {locale}</Text>
    //   {loading ? (
    //     <Spin size="large" />
    //   ) : error ? (
    //     <Text type="danger">{error}</Text>
    //   ) : translation ? (
    //     <>
    //       <Text style={{ display: 'block', marginTop: 16 }}>Message: {translation.message}</Text>
    //       <Text>Last Updated: {translation.date.toLocaleString()}</Text>
    //     </>
    //   ) : (
    //     <Text>No translation available</Text>
    //   )}
    // </Card>
    <>{
      translation ?
        <span className='w-full text-left'>
          <b>
            <FormattedMessage
              defaultMessage="Filter Description"
              description="Filter description"
            />
          </b>
          <p>
            {
              translation.message
            }
          </p>
        </span> :
        <></>}
    </>
  );
};


const fileTypes = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/jpg': ['.jpg', '.jpeg'],
}

export const AddImage: FC<{ fullPage?: boolean }> = ({ fullPage }) => {
  const session = useAuth()
  const [uploadModal, setUploadModal] = useState<{ show: boolean, image: any | null }>({ show: false, image: null })
  const [image, setImage] = useState("")

  useEffect(() => {
    if (!uploadModal.show) return
    if (!uploadModal.image) return
    setImage(URL.createObjectURL(uploadModal.image))
  }, [uploadModal])

  const editorMode = useAppSelector(state => state.editor.pageState.mode)
  const { canvasButtonsRef, imageContainerRef, canvasRef, imageRef } = useRefs()
  const cropperRef = useRef<ReactCropperElement>(null);
  const [cropper, setCropper] = useState<any>()

  const [blockUploadButton, setBlockUploadButton] = useState<boolean>(false)

  useEffect(() => {
    setBlockUploadButton(false)
  }, [uploadModal.show])

  const onCroppedImageConfirm = async () => {
    if (blockUploadButton) return
    setBlockUploadButton(true)
    if (typeof cropper === 'undefined') {
      setUploadModal({ show: false, image: null })
      toaster.error("No image selected")
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      return
    }
    // Do something with the files
    const croppedDataURL = cropper.getCroppedCanvas().toDataURL()
    const file = await onGetOriginalImageFromURL(croppedDataURL)

    // Capture the file name here, with a fallback
    const fileName = file?.name || `image_${Date.now()}.jpg`

    // What happens when user uploads an image
    setDragEnter(false)
    const isInspirationCreator = !!session && (editorMode === "inspiration_creator")
    const imageContainer = new Image()
    imageContainer.onerror = () => {
      toaster.error("Image is not valid")
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      setUploadModal({ show: false, image: null })
    }
    imageContainer.onload = async () => {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: true
      })
      try {
        const { width, height } = imageContainer
        let newWidth = width
        let newHeight = height

        if (width > height && width > 1024) {
          newWidth = 1024
          newHeight = Math.round((height / width) * 1024)
        } else if (height > 1024) {
          newHeight = 1024
          newWidth = Math.round((width / height) * 1024)
        }

        // Create a canvas to resize the image
        const canvas = document.createElement('canvas')
        canvas.width = newWidth
        canvas.height = newHeight
        const ctx = canvas.getContext('2d')

        if (ctx === null) {
          throw new Error("Unable to get 2D context for canvas")
        }

        ctx.drawImage(imageContainer, 0, 0, newWidth, newHeight)

        // Convert canvas to Blob
        const resizedBlob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95))

        if (resizedBlob === null) {
          throw new Error("Failed to create blob from canvas")
        }

        // Convert Blob to File
        const resizedFile = new File([resizedBlob], fileName, { type: 'image/jpeg', lastModified: Date.now() })

        const imageAspectRatio = newWidth / newHeight
        const containerAspectRatio = (imageContainerRef as any)?.current?.clientWidth / (imageContainerRef as any)?.current?.clientHeight || 0.72
        const scale = 1.02
        const newScale = onResetScaleAspectRatio(imageAspectRatio, containerAspectRatio) * scale
        const imageDropped = await onHandleImageDrop(resizedFile, newScale, isInspirationCreator)
        if (!imageDropped) {
          toaster.error(<FormattedMessage
            defaultMessage="Problem occurred while dropping image, try again"
          />)
        }
      } catch (err) {
        toaster.error(<FormattedMessage
          defaultMessage="Problem occurred while uploading image, try again"
        />)
      }
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      setUploadModal({ show: false, image: null })
    }
    imageContainer.src = croppedDataURL
  }

  const showDroppedImageModal = async (file: any) => {
    setUploadModal({ show: true, image: file })
  }

  const handleWarmup = async () => {
    try {
      const response = await fetch('/api/warmup', {
        method: 'GET', // Match the method used in your API route
      });
      const data = await response.json();
    } catch (error) {
    }
  };

  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    if (e.dataTransfer) {
      e.stopPropagation()
      e.preventDefault()
      showDroppedImageModal(e.dataTransfer.files[0])
    } else {
      showDroppedImageModal(e[0])
    }
    handleWarmup()
  }

  const [dragEnter, setDragEnter] = useState<boolean>(false)

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)
  const dispatch = useAppDispatch()
  // const mode = useAppSelector(state=>state.editor.pageState.mode)

  const onDrop = useCallback(acceptedFiles => {
    setDragEnter(false)
    if (!acceptedFiles || acceptedFiles.length === 0) return toaster.error(<FormattedMessage
      defaultMessage="Only jpg and png files are accepted"
      description={`editor - only jpg and png files are accepted`}
    />)
    onImageDrop(acceptedFiles)
  }, [])
  const router = useRouter()
  const isImageDropLoading = useAppSelector(state => state.editor.pageState.isElementLoading.imageDrop)
  // Call useAppSelector once at the top level
  const inspirationProjects = useAppSelector(state => state.editor.editorState.INSPIRATION_PROJECTS);
  const userProjects = useAppSelector(state => state.editor.editorState.USER_PROJECTS);

  // Conditionally assign the value based on your conditions
  const localUserProjects = session && router.asPath.includes("superduperadmin1337")
    ? inspirationProjects
    : userProjects;


  const CURRENT_TEMPLATE_SETTINGS = useAppSelector(state => state.editor.editorState.EDITOR_TEMPLATE)
  const CURRENT_EDITOR_SETTINGS = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)

  const mode = useAppSelector((state) => state.editor.pageState.mode)
  const [isAdmin, setIsAdmin] = useState<boolean>(false)

  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
  }, [mode])

  const [collapseImagesContainer, setCollapseImagesContainer] = useState<boolean>(true)
  const onClick = (chosenEditorState: DB_ProjectStateType) => {
    setCollapseImagesContainer(true)
    const previousEditorDropdownState = CURRENT_EDITOR_SETTINGS!.dropdown!.selected
    if (!CURRENT_TEMPLATE_SETTINGS) return
    if (!!session && isAdmin) {
      dispatch({
        type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
        payload: chosenEditorState
      })
    } else {
      if (CURRENT_EDITOR_SETTINGS?.projectID === chosenEditorState.projectID) return
      if (!chosenEditorState.projectID) {
        dispatch({
          type: ACTIONS_EDITOR.SET_TEMPLATE_AS_ACTIVE
        })
        return
      }
      const tmp = CURRENT_TEMPLATE_SETTINGS
      tmp.dropdown.selected = previousEditorDropdownState
      onHandleTemplateChange(chosenEditorState, tmp)
      recalculateProjectPrice()

    }
  }

  // useEffect(() => {
  //   onResetPosition(
  //     canvasRef,
  //     imageContainerRef
  //   )
  // }, [canvasRef, imageContainerRef, activeProjectState?.dropdown.selected, activeProjectState?.projectID])


  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: fileTypes, multiple: false })
  console.log("User Projects: ", userProjects, "len:", userProjects.length)
  return (
    <div className={`flex justify-center w-full py-2`} style={fullPage ? { height: "80vh", width: "100vw" } : {}} >
      {!router.asPath.includes("_bg") &&
        <div className='w-full h-full scrolling-auto overflow-auto' style={fullPage ? { justifyItems: "center", alignContent: "center", textAlign: "center" } : { flex: "8" }} >

          {userProjects.length > 0 && <div
            style={{
              border: "1px solid rgb(240,240,240)",
              backgroundColor: "rgba(235,235,235,0.2)",
              cursor: "pointer",
            }}
            className='w-full text-center rounded-md inline-flex justify-center items-center' onClick={() => { setCollapseImagesContainer((p: any) => !p) }}>
            {
              collapseImagesContainer ?
                <FaAngleDown size={20} /> :
                <FaAngleUp size={20} />
            }
            <b>
              {
                collapseImagesContainer ?
                  <FormattedMessage
                    defaultMessage="Show Uploaded Images"
                    description="Editor add to cart menu show images button"
                  /> :
                  <FormattedMessage
                    defaultMessage="Hide Uploaded Images"
                    description="Editor add to cart menu hide images button"
                  />
              }
            </b>
            {
              collapseImagesContainer ?
                <FaAngleDown size={20} /> :
                <FaAngleUp size={20} />
            }
          </div>}
          <div className='w-full h-full min-h-500px box-border border-1 grid rounded-xl grid-cols-3 row-gap-2 col-gap-4'
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              borderColor: "white",
              justifyContent: "flex-start",
              display: collapseImagesContainer ? "none" : "grid",
              flex: "8",
            }}
          >
            {
              localUserProjects &&
              localUserProjects.map((item) => {
                return (
                  <MiniGalleryHolder urlImg={item.style?.options?.none?.value || ""}
                    key={item.projectID || item.inspirationID}
                    onClick={() => onClick(item)} isActive={(isAdmin ?
                      CURRENT_EDITOR_SETTINGS?.inspirationID === item.inspirationID :
                      CURRENT_EDITOR_SETTINGS?.projectID === item.projectID)} />

                )
              })
            }

          </div>

          <button
            {...getRootProps({
              onClick: (event: any) => console.log(event),
              role: 'button',
              'aria-label': 'drag and drop area',
            })}
            className={`flex-row justify-content-center antialiased text-sm p-1 w-full`}
            style={fullPage ? { display: "none" } : {}}
          >
            <input {...getInputProps()} disabled={isImageDropLoading} />
            <div
              className='flex flex-row justify-center text-center items-center gap-1 w-full antialiased text-sm p-1'
              style={{
                height: "25px",
                width: "100%",
                // backgroundColor: "#023047",
                // color: "white",
                pointerEvents: "none"
              }}
              {...getRootProps()}
            >
              {
                isImageDropLoading ?
                <Spinner height={20} color="#ffffff" /> :
                  <ArtCloudArrowDownIcon size={20} />
              }

              <span className=''>{
                isImageDropLoading ?
                  <FormattedMessage
                    defaultMessage="Creating project"
                    description="Editor add to cart menu Drop Image text on image drop"
                  /> :
                  <FormattedMessage
                    defaultMessage="Upload New Image"
                    description="Editor add to cart menu Drop Image text"
                  />

              }


              </span>
            </div>
          </button>
          <button
            {...getRootProps({
              onClick: (event: any) => console.log(event),
              role: 'button',
              'aria-label': 'drag and drop area',
            })}
            className='border-2 border-black border-dashed rounded-3xl flex-row justify-content-center antialiased text-sm p-3 h-[70vh] w-full max-w-[1024px]'
            style={fullPage ? {
              width: "100%",
              backgroundColor: "white",
              opacity: dragEnter ? "0.4" : "0.7",
              cursor: "pointer",
            } : {
              display: "none"
            }}
            onDragOver={onDragEnter}
            onDragStart={onDragEnter}
            onDragExit={onDragExit}
            onDragLeave={onDragExit}
            disabled={isImageDropLoading}
          >
            <input {...getInputProps()} disabled={isImageDropLoading} />
            <div
              className='flex flex-row justify-center items-center gap-1 w-full antialiased text-sm p-1'
              style={{
                height: "50px",
                width: "100%",
                fontSize: 36,
                pointerEvents: "none"
              }}
              {...getRootProps()}
            >
              {
                isImageDropLoading ?
                <Spinner height={20} color="#ffffff" />:
                  <ArtCloudArrowDownIcon size={40} className="animate-bounce duration-300" />
              }
              {
                dragEnter ?
                  <span>
                    <FormattedMessage
                      defaultMessage="Drop Here!"
                      description="Editor add to cart menu Drop Image text on image drop"
                    />
                  </span> :
                  <span>{
                    isImageDropLoading ?
                      <FormattedMessage
                        defaultMessage="Creating project"
                        description="Editor add to cart menu Drop Image text on image drop"
                      /> :
                      <FormattedMessage
                        defaultMessage="Drop YOUR image here!"
                        description="Editor add to cart menu Drop Image text"
                      />

                  }


                  </span>}
            </div>
          </button>

        </div>}

      <Modal
        width={"min-content"}
        centered={true}
        title={
          <span className='flex justify-center' style={{ fontFamily: "AlbertSans" }}>
            <h4>
              <FormattedMessage
                defaultMessage="Preview Image"
                description="Editor add to cart menu preview image modal title"
              />
            </h4>
          </span>
        }
        closable={false}
        maskClosable={false}
        open={uploadModal.show}
        onOk={onCroppedImageConfirm}
        footer={
          <div className='flex flex-row w-full justify-end'>
            <Button key="back" type='link' disabled={blockUploadButton} onClick={() => setUploadModal({ show: false, image: null })}>
              <FormattedMessage
                defaultMessage="Cancel"
                description="Editor add to cart menu cancel button"
              />
            </Button>
            <Button key="submit" type="primary" onClick={onCroppedImageConfirm}>
              {
                isImageDropLoading ?
                <Spinner height={20} color="#ffffff" /> : <BsFillCloudUploadFill size={20} />
              }
              &nbsp;
              <FormattedMessage
                defaultMessage="Upload"
                description="Editor add to cart menu upload button"
              />
            </Button>
          </div>
        }
      >
        <div className='w-full h-full flex justify-center items-center'>
          <div className='relative w-[300px] md:w-[500px] h-[300px] md:h-[500px]'>
            {
              uploadModal.image ?
                <div className='absolute top-0 left-0 h-full'>
                  {/* <img src={URL.createObjectURL(uploadModal.image)} alt="uploaded image" style={{ objectFit: "contain" }} className=' w-[300px] md:w-[500px] h-[300px] md:h-[500px]' /> */}
                  <Cropper
                    src={image}
                    style={{ height: "100%", width: "100%", backgroundColor: "black" }}
                    // Cropper.js options
                    aspectRatio={3 / 4}
                    autoCropArea={1}
                    background={false}
                    zoomable={true}
                    guides={true}
                    viewMode={1}
                    highlight={true}
                    responsive={true}
                    dragMode='move'
                    movable={true}
                    // scalable={false}
                    cropBoxResizable={false}
                    checkOrientation={false} // https://github.com/fengyuanchen/cropperjs/issues/671
                    onInitialized={(instance) => {
                      setCropper(instance)
                    }}
                    cropBoxMovable={false}
                    ref={cropperRef}
                  />
                </div>
                :
                <Skeleton width={"300px"} height={"300px"} className="absolute top-0 left-0" />
            }
          </div>
        </div>

      </Modal>
    </div >
  )
}

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const FinalTemplateProperties: FC<{
  onCloneClicked: () => void;
  inspirationSettings: DB_ProjectStateType;
}> = ({ onCloneClicked, inspirationSettings }) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showTranslationModal, setShowTranslationModal] = useState<boolean>(false);
  const [translationText, setTranslationText] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [editingTranslation, setEditingTranslation] = useState<DB_Translation | null>(null);
  const [selectedTranslationId, setSelectedTranslationId] = useState<string | null>(null);

  const {
    availableLanguages,
    translations,
    loading,
    error,
    addTranslation,
    updateTranslation
  } = useTranslations(inspirationSettings.origStorageID);

  const usedLanguages = useMemo(() => new Set(translations.map(t => t.localityId)), [translations]);
  const allTranslationsPresent = useMemo(() => usedLanguages.size === availableLanguages.length, [usedLanguages, availableLanguages]);

  // Preselect the first translation when translations are loaded
  useEffect(() => {
    if (translations.length > 0 && !selectedTranslationId) {
      setSelectedTranslationId(translations[0].id);
    }
  }, [translations, selectedTranslationId]);

  const handleAddOrUpdateTranslation = async () => {
    if (translationText && selectedLanguage) {
      if (editingTranslation) {
        await updateTranslation(editingTranslation.id, {
          message: translationText,
        });
      } else {
        if (usedLanguages.has(selectedLanguage)) {
          message.error('A translation for this language already exists.');
          return;
        }
        await addTranslation({
          localityId: selectedLanguage,
          message: translationText,
          objectID: inspirationSettings.origStorageID,
        });
      }
      setShowTranslationModal(false);
      setTranslationText('');
      setSelectedLanguage('');
      setEditingTranslation(null);
    }
  };

  const handleEditTranslation = () => {
    const translation = translations.find(t => t.id === selectedTranslationId);
    if (translation) {
      setEditingTranslation(translation);
      setTranslationText(translation.message);
      setSelectedLanguage(translation.localityId);
      setShowTranslationModal(true);
    }
  };

  const selectedTranslation = useMemo(() =>
    translations.find(t => t.id === selectedTranslationId),
    [translations, selectedTranslationId]
  );

  return (
    <Card style={{ width: 500, maxWidth: '100%' }}>
      <Title level={2}>{inspirationSettings.inspirationName}</Title>
      <Text strong>InspirationID:</Text>
      <Text>{inspirationSettings.inspirationID}</Text>
      <br />
      <Text strong>Files in:</Text>
      <Text>{inspirationSettings.origStorageID}</Text>
      <br />
      <Text>
        This is a final inspiration which means it cannot be edited, however you
        can clone it and start a new project
      </Text>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
        {inspirationSettings.inspirationHoverImage &&
          inspirationSettings.inspirationHoverImage.includes(
            inspirationSettings.inspirationID!
          ) ? (
          <img
            height={200}
            width={200}
            src={inspirationSettings.inspirationHoverImage}
            alt="Inspiration hover thumbnail"
          />
        ) : (
          <Text strong underline>
            !!! There is no hover thumbnail for this inspiration !!!
          </Text>
        )}
      </div>
      <AntButton onClick={onCloneClicked} type="primary" block>
        CREATE NEW PROJECT
      </AntButton>
      <AntButton
        onClick={() => setShowModal(true)}
        icon={<EditOutlined />}
        block
        style={{ marginTop: 10 }}
      >
        {inspirationSettings.inspirationHoverImage &&
          inspirationSettings.inspirationHoverImage.includes(
            inspirationSettings.inspirationID!
          )
          ? 'Change hover thumbnail'
          : 'Add hover thumbnail'}
      </AntButton>

      {error && (
        <Alert
          message="Failed to fetch translations"
          description={error}
          type="error"
          showIcon
          style={{ marginTop: 10, marginBottom: 10 }}
        />
      )}

      {!allTranslationsPresent && (
        <Alert
          message="Missing Translations"
          description="One or more translations are missing. Please add all required translations."
          type="warning"
          showIcon
          style={{ marginTop: 10, marginBottom: 10 }}
        />
      )}

      <AntButton
        onClick={() => {
          setEditingTranslation(null);
          setTranslationText('');
          setSelectedLanguage('');
          setShowTranslationModal(true);
        }}
        icon={<PlusOutlined />}
        block
        style={{ marginTop: 10 }}
        disabled={loading || !!error || allTranslationsPresent}
      >
        Add Template Description Translation
      </AntButton>

      <div style={{ marginTop: 20 }}>
        <Text strong>Translations:</Text>
        {loading ? (
          <Spin size="small" />
        ) : translations.length === 0 ? (
          <Text type="warning"> No translations available</Text>
        ) : (
          <Space direction="vertical" style={{ width: '100%', marginTop: 10 }}>
            <Select
              style={{ width: '100%' }}
              placeholder="Select a translation"
              onChange={setSelectedTranslationId}
              value={selectedTranslationId}
            >
              {translations.map((translation) => (
                <Option key={translation.id} value={translation.id}>
                  {availableLanguages.find(lang => lang.id === translation.localityId)?.name}
                </Option>
              ))}
            </Select>
            {selectedTranslation && (
              <>
                <Card size="small">
                  <Text strong>{availableLanguages.find(lang => lang.id === selectedTranslation.localityId)?.name}:</Text>
                  <div>{selectedTranslation.message}</div>
                </Card>
                <AntButton
                  onClick={handleEditTranslation}
                  icon={<EditOutlined />}
                >
                  Edit Selected Translation
                </AntButton>
              </>
            )}
          </Space>
        )}
      </div>

      <NewHoverThumbModalComponent
        inspirationID={inspirationSettings.inspirationID!}
        onCancel={() => setShowModal(false)}
        onSubmit={() => setShowModal(false)}
        show={showModal}
      />
      <Modal
        title={editingTranslation ? "Edit Translation" : "Add Translation"}
        open={showTranslationModal}
        onOk={handleAddOrUpdateTranslation}
        onCancel={() => setShowTranslationModal(false)}
        okButtonProps={{ disabled: !translationText || !selectedLanguage }}
      >
        <TextArea
          placeholder="Enter translation text"
          value={translationText}
          onChange={(e) => setTranslationText(e.target.value)}
          style={{ marginBottom: 10 }}
          rows={4}
        />
        <Select
          style={{ width: '100%' }}
          placeholder="Select language"
          value={selectedLanguage}
          onChange={setSelectedLanguage}
          disabled={!!editingTranslation}
        >
          {availableLanguages
            .filter(lang => editingTranslation ? lang.id === editingTranslation.localityId : !usedLanguages.has(lang.id))
            .map((lang) => (
              <Option key={lang.id} value={lang.id}>
                {lang.name}
              </Option>
            ))}
        </Select>
      </Modal>
    </Card>
  );
};

export function NewHoverThumbModalComponent({
  inspirationID,
  onCancel,
  onSubmit,
  show,
}: {
  inspirationID: string
  onCancel: () => void
  onSubmit: () => void
  show: boolean
}) {
  const [image, setImage] = useState<any>(null)
  const [croppedImage, setCroppedImage] = useState<any>(null)
  const [cropData, setCropData] = useState('#')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const getCropData = () => {
    if (typeof croppedImage !== 'undefined') {
      setCropData(croppedImage.getCroppedCanvas().toDataURL())
    }
  }

  const onAddClicked = async () => {
    setIsLoading(true)
    const thumbnailImage = await onGetOriginalImageFromURL(cropData)
    const formData = new FormData()
    formData.append('image', thumbnailImage, thumbnailImage.name)
    try {
      await axios_.post(
        ADMIN_BACKEND_PATHS.UPLOAD_INSPIRATION_HOVER_IMAGE +
        '/' +
        inspirationID,
        formData
      )
      toaster.success('Hover image uploaded')
    } catch (e) {
      toaster.error('Something went wrong uploading hover image')
    }
    setIsLoading(false)
    onSubmit()
  }
  return (
    <>
      <Modal
        centered
        open={show}
        title="New hover thumbnail"
        footer={
          <span>
            {!isLoading && (
              <>
                <Button type="link" onClick={onCancel}>
                  Cancel
                </Button>
                {cropData !== '#' && (
                  <Button onClick={onAddClicked}>Add Hover Thumbnail</Button>
                )}
              </>
            )}
          </span>
        }
      >
        {!image ? (
          'Uplad the new hover image for this inspiration'
        ) : (
          <div className="flex flex-col w-full">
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
                setCroppedImage(instance)
              }}
              guides={true}
            />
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
                  style={{ width: '100%', height: 'auto' }}
                  src={cropData}
                  alt="cropped"
                />
              </div>
            </div>
            <br style={{ clear: 'both' }} />
            <button
              style={{
                float: 'right',
                border: '1px solid black',
                marginBottom: '10px',
              }}
              onClick={getCropData}
            >
              Crop Image
            </button>
          </div>
        )}
        <FileUploader
          multiple={false}
          handleChange={(file: any) => {
            setImage(URL.createObjectURL(file))
          }}
          name="file"
          types={['JPEG', 'PNG', 'GIF', 'JPG']}
        />
      </Modal>
    </>
  )
}

const ListFooter: React.FC<{}> = ({ }) => {
  const dispatch = useAppDispatch()
  const mode = useAppSelector((state) => state.editor.pageState.mode)
  const router = useRouter()
  const onShowInspirationPreviewModal: GenericPropsFunctionType = async () => {
    await API_Editor_GetInspirationThumbnail_FromID(
      router.asPath.includes('inspiration_creator') ? false : true
    )
  }
  const cartObject = useAppSelector((state: RootReducerType) => state.cart)
  const activeEditorState = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const templateSettings = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.EDITOR_TEMPLATE
  )
  const projectID: string | undefined =
    activeEditorState?.projectID || activeEditorState?.inspirationID!

  const onHandleSaveToCart = async () => {
    if (!activeEditorState) return
    if (!activeEditorState.projectID) {
      return toaster.info(
        <FormattedMessage
          defaultMessage={'Drop Your Own Image'}
          description={'Please add an image to the canvas before saving to cart'}
        />
      )
    }
    dispatch({
      type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
      payload: true,
    })
    if (
      activeEditorState.projectID &&
      router.asPath.includes('_bg') &&
      !router.query.duplicate &&
      Object.keys(cartObject.items).includes(activeEditorState.projectID)
    ) {
      try {
        await API_Editor_SaveCurrentEditorState_To_Database(
          projectID,
          activeEditorState,
          false
        )
        await API_Cart_GetCartItems()
      } catch (e) {
        return toaster.error(
          <FormattedMessage
            defaultMessage={'Could not save changes'}
            description={'Could not save changes'}
          />
        )
      }
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      toaster.success(
        <FormattedMessage
          defaultMessage={'Cart updated'}
          description={
            'Please add an image to the canvas before saving to cart'
          }
        />
      )
      router.push('/checkout')
      return
    }
    if (
      activeEditorState.projectID &&
      !router.asPath.includes('_bg') &&
      Object.keys(cartObject.items).includes(activeEditorState.projectID)
    ) {
      activeEditorState.inspirationID = templateSettings?.inspirationID || ''
      activeEditorState.inspirationName =
        templateSettings?.inspirationName || ''
      try {
        const newCartState: CartReduxStateType | undefined =
          await API_Cart_AddCurrentProjectToCart({
            currentProjectID: projectID || '',
            currentProjectObject: activeEditorState!,
            duplicate: true,
          })
        if (!newCartState) {
          dispatch({
            type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
            payload: false,
          })
          throw new Error('Something went wrong while saving project')
        }
        onShowAddToCartModal()
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        return setRedux_CartState(newCartState)
      } catch (e: any) {
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        return toaster.error(
          <FormattedMessage
            defaultMessage={'Something went wrong while saving project'}
            description={'Something went wrong while saving project'}
          />
        )
      }
    }
    // Check the EDITOR_MODE if no image has been dropped, clone the existing inspiration
    try {
      if (projectID.includes('_bg')) {
        activeEditorState.inspirationID = templateSettings?.inspirationID || ''
        activeEditorState.inspirationName =
          templateSettings?.inspirationName || ''
      }
      const newCartState: CartReduxStateType | undefined =
        await API_Cart_AddCurrentProjectToCart({
          currentProjectID: projectID || '',
          currentProjectObject: activeEditorState!,
        })
      if (!newCartState) {
        dispatch({
          type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
          payload: false,
        })
        throw new Error('Something went wrong while saving project')
      }
      onShowAddToCartModal()
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      return setRedux_CartState(newCartState)
    } catch (e: any) {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_ADD_TO_CART_LOADING,
        payload: false,
      })
      return toaster.error(
        <FormattedMessage
          defaultMessage={'Something went wrong while saving project'}
          description={'Something went wrong while saving project'}
        />
      )
    }
  }

  const thumbnailURL = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.thumbnail
  )

  const [errors, setErrors] = useState<{
    inspirationName: boolean
  }>({
    inspirationName: false,
  })

  var timeoutHandle: any

  const [textValue, setTextValue] = useState<string>(
    activeEditorState?.inspirationName || ''
  )
  const onInspirationNameChange = (e: any) => {
    setTextValue(e.target.value)
    clearTimeout(timeoutHandle)

    timeoutHandle = window.setTimeout(() => {
      dispatch({
        type: ACTIONS_EDITOR.UPDATE_INSPIRATION_NAME,
        payload: textValue,
      })
    }, 2000)
  }
  const onSaveNewFinalInspirationClicked = async () => {
    if (
      !activeEditorState?.inspirationName ||
      activeEditorState.inspirationName === ''
    ) {
      setErrors((p) => ({ ...p, inpirationName: true }))
      toaster.error('No inspiration name set')
      return
    }
    setErrors((p) => ({ ...p, inspirationName: false }))

    const inspirationURL = await API_Editor_CreateFinalInspiration_FromID(
      textValue
    )
    if (inspirationURL) {
      router.push(
        ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + inspirationURL
      )
    }
  }

  const propertiesCallbacks = {
    seeInspirationPreview:
      mode === EDITOR_MODES.INSPIRATION_CREATOR
        ? onShowInspirationPreviewModal
        : undefined,
  }
  const originalImage = activeEditorState?.style?.options.none?.value

  const [showInspirationModal, setShowInspirationModal] =
    useState<boolean>(false)

  return (
    <span className="bottom-0 w-full">
      {mode !== EDITOR_MODES.INSPIRATION_CREATOR && (
        <AddToCartButton addToCart={onHandleSaveToCart} />
      )}
      {
        // Only show the print button if the user is logged in
        mode === EDITOR_MODES.INSPIRATION_CREATOR && (
          <CreateInspirationButton
            seePreview={() => {
              const isFinal = !Router.asPath.includes('inspiration_creator')
              if (!activeEditorState) return
              API_Editor_SaveCurrentEditorState_To_Database(
                projectID,
                activeEditorState,
                isFinal
              ).then(() => {
                propertiesCallbacks.seeInspirationPreview!()
                setShowInspirationModal(true)
              })
            }}
          />
        )
      }
      <Modal
        open={showInspirationModal}
        title={'Create Inspiration'}
        onCancel={() => setShowInspirationModal(false)}
        footer={
          <span className="flex-row justify-end">
            <Button type="primary" onClick={onSaveNewFinalInspirationClicked}>
              Save new Inspiration
            </Button>
          </span>
        }
      >
        <div className="flex-col">
          <div
            style={{
              display: 'flex',
              height: '500px',
              width: '100%',
              alignContent: 'center',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignContent: 'center',
              }}
            >
              {originalImage && (
                <img
                  src={originalImage}
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'contain',
                  }}
                />
              )}
            </div>
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignContent: 'center',
              }}
            >
              {thumbnailURL !== '' &&
                thumbnailURL !== undefined &&
                thumbnailURL !== null ? (
                <img
                  src={thumbnailURL}
                  style={{
                    height: '100%',
                    width: '100%',
                    objectFit: 'contain',
                  }}
                />
              ) : (
                originalImage && (
                  <div
                    style={{
                      height: '100%',
                      width: '100%',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: '100%',
                        position: 'relative',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <img
                        src={originalImage}
                        style={{
                          height: '100%',
                          width: '100%',
                          objectFit: 'contain',
                          position: 'absolute',
                          top: '0',
                          left: '0',
                        }}
                      />
                      <div
                        style={{
                          height: '100%',
                          width: '100%',
                          backgroundColor: 'rgba(0,0,0,0.7)',
                          position: 'absolute',
                          top: '0',
                          left: '0',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Spinner height={20} color="#ffffff" />
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
          <span>Inspiration Name:</span>
          <EditText
            value={textValue}
            placeholder={'No inspiration name set'}
            onChange={(e: any) => onInspirationNameChange(e)}
            style={{ border: '1px solid black' }}
          />
          {errors.inspirationName && (
            <span className="error-span">Inspiration name is not set</span>
          )}
        </div>
      </Modal>
    </span>
  )
}

const CreateInspirationButton: FC<{
  seePreview: any
}> = ({ seePreview }) => {
  const firebaseState: DB_ProjectStateType | null = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const localization: LocalizationReducerType = useAppSelector(
    (state: RootReducerType) => state.localization
  )
  return (
    <>
      <div
        className={styles.listFooter}
        onClick={seePreview}
        style={{ backgroundColor: 'blue' }}
      >
        Price:{' '}
        {firebaseState?.price && firebaseState.price[localization.currency]}{' '}
        {getCurrencySymbol(localization.currency)}
        &nbsp; See preview
      </div>
    </>
  )
}

const AddToCartButton: FC<{
  addToCart: any
}> = ({ addToCart }) => {
  const ACTIVE_EDITOR_STATE: DB_ProjectStateType | null = useAppSelector(
    (state: RootReducerType) => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const cart = useAppSelector((state: RootReducerType) => state.cart)
  const isDesktop = useAppSelector((state) => state.editor.pageState.isDesktop)
  const price: PriceType | undefined = useAppSelector(
    (state: RootReducerType) =>
      state.editor.editorState.ACTIVE_EDITOR_STATE?.price
  )
  const localization: LocalizationReducerType = useAppSelector(
    (state: RootReducerType) => state.localization
  )
  const isAddToButtonLoading = useAppSelector(
    (state) => state.editor.pageState.isElementLoading.isAddToCartLoading
  )
  const router = useRouter()
  if (!ACTIVE_EDITOR_STATE) return <></>
  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        padding: isDesktop ? '0px' : '10px',
      }}
    >
      {/* <a href="#" onClick={() => {
        saveForLaterCallback();
      }}>
        {' '}
        Save for later{' '}
      </a> */}
      <button
        className={`${styles.listFooter} rounded-md bg-[rgb(51,51,51)] ${ACTIVE_EDITOR_STATE.projectID ? "cursor-pointer" : "cursor-not-allowed"}`}
        onClick={addToCart}
        style={{
          boxSizing: 'border-box',
        }}
        disabled={isAddToButtonLoading}
      >
        <div className={`${styles.addToCart} w-full justify-center `}>
          <span className="flex">
            {isAddToButtonLoading && (
              <Spinner height={20} color="#ffffff" />
            )
              // : ( <AddToCartIcon />)
            }
            &nbsp;
            {router.asPath.includes('_bg') &&
              !router.query.duplicate &&
              ACTIVE_EDITOR_STATE?.projectID &&
              Object.keys(cart.items).includes(ACTIVE_EDITOR_STATE.projectID) ? (
              <FormattedMessage
                defaultMessage="Save changes"
                description="Editor Update user project"
              />
            ) : (
              <FormattedMessage
                defaultMessage="ADD TO CART"
                description="Editor Save to cart button text"
              />
            )}
          </span>
          <span className='font-bold'>
            (
            {price && price[localization.currency]}{' '}
            {price && getCurrencySymbol(localization.currency)}
            )
          </span>
        </div>
      </button>
    </div>
  )
}

export const AddToCartIcon: FC<{ size?: number }> = ({ size }) => {
  return (
    <div
      style={{
        position: 'relative',
        height: '30px',
        width: '30px',
      }}
    >
      <ArtBagIcon
        size={size || 30}
        style={{
          position: 'absolute',
          top: '0',
          left: '0',
        }}
        className="animate-pulse"
      />
      {/* <FiPlus size={20}
        style={{
          position: "absolute",
          top: "9px",
          left: "5px",
        }}
      /> */}
    </div>
  )
}

export const ListBody: React.FC<{
  items: Array<any>
  callbackClick?: Function
  currentRow?: number
}> = ({ items, callbackClick, currentRow }) => {
  const chosenEditor = useAppSelector(
    (state) => state.editor.editorState.chosenEditor.type
  )
  // Always call hooks at the top level
  const editorState = useAppSelector(state => state.editor.editorState);

  // Now, you can use editorState in your logic
  const chosenIndex = typeof currentRow === 'number'
    ? currentRow
    : editorState.chosenEditor.currentRow[chosenEditor];

  const dispatch = useAppDispatch()

  let handleClick = callbackClick
    ? callbackClick
    : (index: number) => {
      dispatch({
        type: ACTIONS_EDITOR.SET_EDITOR_INDEX,
        payload: {
          type: chosenEditor,
          index: index,
        },
      })
    }

  return (
    <div className={styles.listBody}>
      {items.map((listItem, index) => {
        return (
          <ListItem
            title={listItem.title}
            icon={listItem.icon}
            data-type={(listItem.name = 'colors' ? 'colors' : '')}
            key={index}
            isOpen={index === chosenIndex}
            openCallback={() => handleClick(index)}
          >
            {listItem.children}
          </ListItem>
        )
      })}
    </div>
  )
}

const ListItem: React.FC<{
  title: string
  icon: string
  isOpen: boolean
  openCallback: () => void
  children: any
}> = ({ title, icon, isOpen, openCallback, children }) => {
  return (
    <div
      className={`${styles.listItem}`}
      onClick={!isOpen ? openCallback : () => { }}
    >
      <span className={styles.listItemTitle}>
        <span
          className={`${styles.listItemContent}  ${isOpen && styles.active} `}
        >
          <ArtAngleRightIcon
            size={13}
            className={isOpen ? styles.rotate90 : ''}
          />
          <span
            style={{
              fontWeight: '400',
              fontFamily: 'AlbertSans',
            }}
          >
            {icon && getIcon(icon, { size: 15 })} {title}
          </span>
        </span>
        <div className={styles.listSubItemContainer}>
          {isOpen && <span className={styles.listSubItem}> {children}</span>}
        </div>
      </span>
    </div>
  )
}

const getIcon = (name: string, properties: any, withText: boolean = false) => {
  switch (name) {
    case 'FaAdjust':
      return <ArtAdjustIcon {...properties} />
    case 'FaPaintBrush':
      return <ArtPaintBrushIcon {...properties} />
    case 'FaBorderAll':
      return <ArtBorderIcon {...properties} />
    case 'BsBack':
      return <ArtBackIcon {...properties} />
    case 'FaCat':
      return <ArtCatIcon {...properties} />
    case 'MdTextFields':
      return withText ? <>
        <ArtTextIcon {...properties} />
        <FormattedMessage
          defaultMessage='TEXT & FONTS'
          description='Text' />
      </> : <ArtTextIcon {...properties} />
    case 'MdPhotoSizeSelectLarge':
      return withText ? <>
        <ArtBagAddIcon {...properties} size={30} />
        <FormattedMessage
          defaultMessage='FILTERS & SIZE'
          description='Add to cart' />
      </> : <ArtBagAddIcon {...properties} size={30} />
    case 'FaMagic':
      return <ArtMagicIcon {...properties} />
    default:
      return <ArtQuestionIcon {...properties} />
  }
}

export default PropertiesComponent
function dispatch(arg0: { type: string }) {
  throw new Error('Function not implemented.')
}


