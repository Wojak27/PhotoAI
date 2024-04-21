import { FC, useCallback, useEffect, useRef, useState } from 'react'
import { event } from "nextjs-google-analytics";
import { Modal, Select, Spin } from 'antd'

import Cropper, { ReactCropperElement } from "react-cropper";
import "cropperjs/dist/cropper.css";

// Styles
import styles from '@styles/Editor.module.scss'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import {
  ItemHolderVertical,
} from './editor_menu_generator'
import { ArtCloudArrowDownIcon } from 'components/artsifai_design/artsifai_icons'
import { useDropzone } from 'react-dropzone';
import { onDropdownSelectionChange, onHandleImageDrop, onHandleTemplateChange, onResetPosition, onResetScaleAspectRatio, recalculateProjectPrice } from '@redux/helper_functions/editor.helper';
import store, { useAppSelector, useAppDispatch } from '@redux/store';
import { useAuth } from '@providers/auth_provider';
import { ACTIONS_EDITOR } from '@redux/actions';
import { Spinner } from 'react-bootstrap';
import { FormattedMessage } from 'react-intl';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';
import { MiniGalleryHolder } from '@components/artsifai_design/list_item';
import useIsEditorDesktop from '@hooks/useIsEditorDesktop';
import { useRefs } from '@providers/ref_provider';
import { Button } from '@components/artsifai_design/buttons';
import { toaster } from '@functions/functions';
import Skeleton from 'react-loading-skeleton';
import { BsFillCloudUploadFill } from 'react-icons/bs';
import { onGetOriginalImageFromURL } from 'util/getImageFromURL';
import { EDITOR_MODES } from '@constants/projectConstants';

const { Option } = Select

export type FrameTypesType = {
  id: string
  name: string
}


const fileTypes = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/jpg': ['.jpg', '.jpeg'],
}

const AddToCartMenu: FC<{}> = ({ }) => {
  const activeProjectState = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const editorState = useAppSelector(state => state.editor.editorState)
  const isDesktop = useIsEditorDesktop(editorState)
  const templateProject = useAppSelector(state => state.editor.editorState.EDITOR_TEMPLATE)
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

    const file = await onGetOriginalImageFromURL(cropper.getCroppedCanvas().toDataURL())
    // What happens when user uploads an image
    setDragEnter(false)
    const isInspirationCreator = !!session && (editorMode === "inspiration_creator")
    const imageConatiner = new Image()
    imageConatiner.onerror = () => {
      toaster.error("Image is not valid")
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      setUploadModal({ show: false, image: null })
    }
    imageConatiner.onload = async () => {
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: true
      })
      try {
        const imageAspectRatio = imageConatiner.naturalWidth / imageConatiner.naturalHeight
        const containerAspectRatio = (imageContainerRef as any)?.current?.clientWidth / (imageContainerRef as any)?.current?.clientHeight || 0.72
        const scale = 1.02
        const newScale = onResetScaleAspectRatio(imageAspectRatio, containerAspectRatio) * scale
        const imageDropped = await onHandleImageDrop(file, newScale, isInspirationCreator)
        if (!imageDropped) {
          toaster.error(<FormattedMessage
            defaultMessage="Problem occured while dropping image, try again"
          />)
        }

      } catch (err) {
        toaster.error(<FormattedMessage
          defaultMessage="Problem occured while uploading image, try again"
        />)
      }
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      setUploadModal({ show: false, image: null })
    }
    imageConatiner.src = URL.createObjectURL(file)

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
      console.log('API Warmup initiated:', data.message);
    } catch (error) {
      console.error('Failed to initiate warmup:', error);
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

  const onClick = (chosenEditorState: DB_ProjectStateType) => {
    const previousEditorState = CURRENT_EDITOR_SETTINGS!.dropdown!.selected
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
      tmp.dropdown.selected = previousEditorState
      onHandleTemplateChange(chosenEditorState, tmp)
      recalculateProjectPrice()

    }
  }

  useEffect(() => {
    onResetPosition(
      canvasRef,
      imageContainerRef
    )
  }, [canvasRef, imageContainerRef, activeProjectState?.dropdown.selected, activeProjectState?.projectID])

  useEffect(() => {
    if (!activeProjectState?.dropdown?.selected) return
    recalculateProjectPrice()
  }, [activeProjectState?.dropdown?.selected])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: fileTypes, multiple: false })

  return (
    <ItemHolderVertical style={{ flexDirection: "column" }}>
      <>
        <div className={`${styles.sizesContainer} rounded-xl`} style={{ flex: "1" }}>
          <button className='rounded-lg border-2 border-orange-900 text-sm p-2 flex-1 text-center mr-2' style={{
            backgroundColor: activeProjectState?.dropdown.selected === "small" ? "rgba(0,0,0,0.8)" : "transparent",
            color: activeProjectState?.dropdown.selected === "small" ? "white" : "black"
          }}
            onClick={
              (item: any) => {
                onDropdownSelectionChange("dropdown", "small")

              }
            }
          >
            30/40cm
          </button>
          <button className='rounded-lg border-2 border-orange-900 text-sm p-2 flex-1 text-center mx-2'
            style={{
              backgroundColor: activeProjectState?.dropdown.selected === "medium" ? "rgba(0,0,0,0.8)" : "transparent",
              color: activeProjectState?.dropdown.selected === "medium" ? "white" : "black"
            }}
            onClick={
              (item: any) => {
                onDropdownSelectionChange("dropdown", "medium")

              }
            }
          >
            50/70cm
          </button>
          <button className='rounded-lg border-2 border-orange-900 text-sm p-2 flex-1 text-center mx-2'
            style={{
              backgroundColor: activeProjectState?.dropdown.selected === "large" ? "rgba(0,0,0,0.8)" : "transparent",
              color: activeProjectState?.dropdown.selected === "large" ? "white" : "black"
            }}
            onClick={
              (item: any) => {
                onDropdownSelectionChange("dropdown", "large")

              }
            }
          >
            70/100cm
          </button>
          {/* <span>{key}</span> */}
          {/* <span
            style={{
              marginBottom: '10px',
            }}
          >
            <FormattedMessage
              defaultMessage="Poster Size:"
              description="Editor add to cart menu label for poster size"
            />
          </span>
          <Select
            dropdownStyle={{
              borderRadius: '10px',
            }}
            bordered={false}
            value={
              activeProjectState &&
              activeProjectState.dropdown &&
              activeProjectState.dropdown.selected &&
              `${activeProjectState.dropdown.selected} ${activeProjectState.dropdown.options[activeProjectState.dropdown.selected].text}`
            }
            onChange={(item: any) => {
              onDropdownSelectionChange("dropdown", item)

            }}
          >
            {activeProjectState?.dropdown &&
              Object.keys(activeProjectState.dropdown.options).map(
                (key: string, indexd: number) => {
                  // @ts-ignore
                  const value: any = activeProjectState?.dropdown.options[key].value
                  return (
                    <Option value={key} key={indexd} title={`${value.text} ${activeProjectState.dropdown.options[activeProjectState.dropdown.selected].text}`}>

                    </Option>
                  )
                }
              )}
          </Select> */}
        </div>
        {!router.asPath.includes("_bg") &&
          <div className='w-full h-full scrolling-auto rounded-xl overflow-auto' style={{ flex: "8" }} >
            <button
              {...getRootProps({
                onClick: (event: any) => console.log(event),
                role: 'button',
                'aria-label': 'drag and drop area',
              })}
              className='border-2 rounded-2xl flex-row justify-content-center antialiased text-sm p-3'
              style={{
                width: "100%",
                backgroundColor: "#023047",
                color: "white",
                opacity: dragEnter ? "0.7" : "1",
                cursor: "pointer",
              }}
              onDragOver={onDragEnter}
              onDragStart={onDragEnter}
              onDragExit={onDragExit}
              onDragLeave={onDragExit}
              disabled={isImageDropLoading}
            >
              <input {...getInputProps()} disabled={isImageDropLoading} />
              <div
                className='border-2 border-dotted border-white-900 rounded-xl flex flex-row justify-center items-center gap-1 w-full antialiased text-sm p-1'
                style={{
                  height: "50px",
                  width: "100%",
                  backgroundColor: "#023047",
                  color: "white",
                  pointerEvents: "none"
                }}
                {...getRootProps()}
              >
                {
                  isImageDropLoading ?
                    <Spinner animation={'border'} /> :
                    <ArtCloudArrowDownIcon size={20} className="animate-bounce duration-300" />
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
            <div className='w-full'>
              <b>
                <FormattedMessage
                  defaultMessage="Your Images"
                />
              </b>
            </div>
            <div className='w-full h-full min-h-500px box-border border-1 grid rounded-xl grid-cols-3 row-gap-2 col-gap-4'
              style={{
                backgroundColor: "rgba(255,255,255,0.2)",
                borderColor: "white",
                justifyContent: "flex-start",
                flex: "8",
                minHeight: isDesktop ? "auto" : "300px",
              }}
            >
              {
                !isAdmin &&
                <>
                  <MiniGalleryHolder
                    urlImg={templateProject?.style?.options[templateProject?.style?.selected]?.value || ""}
                    onClick={() => onClick(templateProject!)}
                    isOriginal={true}
                    key="original"
                    isActive={!CURRENT_EDITOR_SETTINGS?.projectID} />
                </>
              }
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
          </div>}
      </>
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
                  <Spinner animation={'border'} /> : <BsFillCloudUploadFill size={20} />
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

    </ItemHolderVertical >
  )
}




export default AddToCartMenu
