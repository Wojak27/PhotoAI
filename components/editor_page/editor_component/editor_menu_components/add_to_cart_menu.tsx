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
import { useRefs } from '@providers/ref_provider';
import { Button } from '@components/artsifai_design/buttons';
import { toaster } from '@functions/functions';
import Skeleton from 'react-loading-skeleton';
import { BsFillCloudUploadFill } from 'react-icons/bs';
import { onGetOriginalImageFromURL } from 'util/getImageFromURL';
import { EDITOR_MODES } from '@constants/projectConstants';
import useMediaQuery from '@hooks/mediaquery';
import { HorizontalScrollGallery, HorizontalTemplateGallery } from 'pages';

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
  const session = useAuth()
  const availableTemplates: DB_ProjectStateType[] | undefined = useAppSelector(state => state.editor.editorState.AVAILABLE_TEMPLATES)

  const dispatch = useAppDispatch()

  const router = useRouter()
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

  // useEffect(() => {
  //   onResetPosition(
  //     canvasRef,
  //     imageContainerRef
  //   )
  // }, [canvasRef, imageContainerRef, activeProjectState?.dropdown.selected, activeProjectState?.projectID])

  useEffect(() => {
    if (!activeProjectState?.dropdown?.selected) return
    recalculateProjectPrice()
  }, [activeProjectState?.dropdown?.selected])

  return (
    <ItemHolderVertical style={{ flexDirection: "column" }}>
      <>
        <span>
          <FormattedMessage
            defaultMessage="Size"
          />
        </span>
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
            30x40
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
            50x70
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
            70x100
          </button>
        </div>
        {!router.asPath.includes("_bg") &&
          <div className={`w-full h-full scrolling-auto overflow-auto `} style={{ flex: "8" }} >
            <div className='w-full'>
              <span>
                {isAdmin ?
                  <FormattedMessage
                    defaultMessage="Your Images"
                  /> :
                  <FormattedMessage
                    defaultMessage="Templates"
                  />}
              </span>
            </div>
            {/* {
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
            */}
            {
              isAdmin && localUserProjects &&
              <div className={`${isAdmin && "grid grid-cols-4"}`}>
                {localUserProjects.map((item) => {
                  return (
                    <MiniGalleryHolder urlImg={item.style?.options?.none?.value || ""}
                      key={item.projectID || item.inspirationID}
                      onClick={() => onClick(item)} isActive={(isAdmin ?
                        CURRENT_EDITOR_SETTINGS?.inspirationID === item.inspirationID :
                        CURRENT_EDITOR_SETTINGS?.projectID === item.projectID)} />

                  )
                })}
              </div>
            }
            {
              !isAdmin && activeProjectState &&
              <HorizontalTemplateGallery firstRow={availableTemplates} currentCanvasState={activeProjectState} />
            }

          </div>}
      </>

    </ItemHolderVertical >
  )
}




export default AddToCartMenu
