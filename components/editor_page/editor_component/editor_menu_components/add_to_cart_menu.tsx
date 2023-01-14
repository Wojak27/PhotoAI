import { FC, useCallback, useEffect, useState } from 'react'
import { event } from "nextjs-google-analytics";
import { Select, Spin } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import {
  ItemHolderVertical,
} from './editor_menu_generator'
import { ArtCloudArrowDownIcon } from 'components/artsifai_design/artsifai_icons'
import { useDropzone } from 'react-dropzone';
import { onDropdownSelectionChange, onHandleImageDrop, onHandleInspirationChange, onResetScaleAspectRatio } from '@redux/helper_functions/editor.helper';
import store, { useAppSelector, useAppDispatch } from '@redux/store';
import { useAuth } from '@providers/auth_provider';
import { ACTIONS_EDITOR } from '@redux/actions';
import { Spinner } from 'react-bootstrap';
import { FormattedMessage } from 'react-intl';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';
import { MiniGalleryHolder } from '@components/artsifai_design/list_item';
import useIsEditorDesktop from '@hooks/useIsEditorDesktop';
import { useRefs } from '@providers/ref_provider';
import { onImageResize } from '../../../../redux/helper_functions/editor.helper';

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

  const editorMode = useAppSelector(state => state.editor.pageState.mode)
  const { canvasButtonsRef, imageContainerRef, canvasRef, imageRef } = useRefs()

  const inputChange = async (file: any) => {
    // What happens when user uploads an image
    setDragEnter(false)
    const isInspirationCreator = !!session && (editorMode === "inspiration_creator")
    const imageDropped = await onHandleImageDrop(file, isInspirationCreator)
    if (imageDropped) {
      // Can stop loading
      const dispatch = store.dispatch
      dispatch({
        type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
        payload: false
      })
      const imageConatiner = new Image()
      imageConatiner.src = URL.createObjectURL(file)
      imageConatiner.onload = () => {
        console.log("Image loaded", imageConatiner.naturalWidth, imageConatiner.naturalHeight)
        console.log("Image loaded", (imageContainerRef as any).current.clientHeight)
        const imageAspectRatio = imageConatiner.naturalWidth / imageConatiner.naturalHeight
        const containerAspectRatio = (imageContainerRef as any).current.clientWidth / (imageContainerRef as any).current.clientHeight
        onResetScaleAspectRatio(imageAspectRatio, containerAspectRatio)
      }
    }
  }



  const onImageDrop = (e: any) => {
    // What happens if user drag and drops an image
    // Goes to inputChange
    if (e.dataTransfer) {
      e.stopPropagation()
      e.preventDefault()
      inputChange(e.dataTransfer.files[0])
    } else {
      inputChange(e[0])
    }
  }

  const [dragEnter, setDragEnter] = useState<boolean>(false)

  const onDragEnter = () => setDragEnter(true)
  const onDragExit = () => setDragEnter(false)
  const onMouseLeave = () => setDragEnter(false)
  const dispatch = useAppDispatch()
  // const mode = useAppSelector(state=>state.editor.pageState.mode)

  const onDrop = useCallback(acceptedFiles => {
    // Do something with the files
    dispatch({
      type: ACTIONS_EDITOR.SET_IS_IMAGE_DROP_LOADING,
      payload: true
    })
    onImageDrop(acceptedFiles)
  }, [])
  const router = useRouter()
  const isImageDropLoading = useAppSelector(state => state.editor.pageState.isElementLoading.imageDrop)
  const localUserProjects = session && router.asPath.includes("superduperadmin1337")
    ? useAppSelector(state => state.editor.editorState.INSPIRATION_PROJECTS)
    : useAppSelector(state => state.editor.editorState.USER_PROJECTS)

  const CURRENT_TEMPLATE_SETTINGS = useAppSelector(state => state.editor.editorState.EDITOR_TEMPLATE)
  const CURRENT_EDITOR_SETTINGS = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)

  const onClick = (chosenEditorState: DB_ProjectStateType) => {
    if (!CURRENT_TEMPLATE_SETTINGS) return
    if (!!session && router.asPath.includes("superduperadmin1337")) {
      dispatch({
        type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
        payload: chosenEditorState
      })
    } else {
      if (CURRENT_EDITOR_SETTINGS?.projectID === chosenEditorState.projectID) return
      onHandleInspirationChange(chosenEditorState, CURRENT_TEMPLATE_SETTINGS)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: fileTypes, multiple: false })

  return (
    <ItemHolderVertical style={{ flexDirection: "column" }}>
      <>
        <div className={`${styles.textsContainer} rounded-xl`} style={{ flex: "1" }}>
          {/* <span>{key}</span> */}
          <span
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
          </Select>
        </div>
        {!router.asPath.includes("_bg") &&
          <div className='w-full h-full scrolling-auto rounded-xl overflow-auto' style={{ flex: "8" }} >
            <button
              {...getRootProps({
                onClick: (event: any) => console.log(event),
                role: 'button',
                'aria-label': 'drag and drop area',
              })}
              className='border-2 rounded-xl flex-row justify-content-center antialiased text-sm p-3'
              style={{
                width: "100%",
                backgroundColor: "#023047",
                color: "white",
                opacity: dragEnter ? "0.7" : "1",
                cursor: "pointer",
              }}
              onDrop={onImageDrop}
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
                      Drop Here!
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
                !router.asPath.includes("superduperadmin1337") &&
                <>
                  <MiniGalleryHolder
                    urlImg={templateProject?.style?.options[templateProject?.style?.selected]?.value || ""}
                    onClick={() => onClick(templateProject!)}
                    isOriginal={true}
                    isActive={!CURRENT_EDITOR_SETTINGS?.projectID} />
                </>
              }
              {
                localUserProjects &&
                localUserProjects.map((item) => {
                  return (
                    <MiniGalleryHolder urlImg={item.style?.options.none.value || ""} onClick={() => onClick(item)} isActive={(router.asPath.includes("superduperadmin1337") ?
                      CURRENT_EDITOR_SETTINGS?.inspirationID === item.inspirationID :
                      CURRENT_EDITOR_SETTINGS?.projectID === item.projectID)} />

                  )
                })
              }

            </div>
          </div>}
      </>
    </ItemHolderVertical >
  )
}




export default AddToCartMenu
