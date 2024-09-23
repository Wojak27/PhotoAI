import { FC, useEffect, useState } from 'react'
import { Select } from 'antd'
import "cropperjs/dist/cropper.css";

// Styles
import styles from '@styles/Editor.module.scss'
import { useRouter } from 'next/router'
import {
  ItemHolderVertical,
} from './editor_menu_generator'
import { onDropdownSelectionChange, onHandleImageDrop, onHandleTemplateChange, onResetPosition, onResetScaleAspectRatio, recalculateProjectPrice } from '@redux/helper_functions/editor.helper';
import { useAppSelector, useAppDispatch } from '@redux/store';
import { useAuth } from '@providers/auth_provider';
import { ACTIONS_EDITOR } from '@redux/actions';
import { FormattedMessage } from 'react-intl';
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES';
import { MiniGalleryHolder } from '@components/artsifai_design/list_item';
import { EDITOR_MODES } from '@constants/projectConstants';
import { HorizontalTemplateGallery } from 'pages';
import { useRefs } from '@providers/ref_provider';
import { EditorSelectButton } from './text_menu';
import useMediaQuery from '@hooks/mediaquery';

const { Option } = Select

export type FrameTypesType = {
  id: string
  name: string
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
      // recalculateProjectPrice()

    }
  }

  const selectCanvasSize = (size: "medium" | "small" | "large") => {
    onDropdownSelectionChange("dropdown", size)
    recalculateProjectPrice()
  }

  const isMobile = useMediaQuery('(max-width: 768px)')

  return (
    <ItemHolderVertical style={{ flexDirection: "column" }} className={`${isMobile ? "p-0" : ""}`}>
      <>
        <span className='font-semibold text-base'>
          <FormattedMessage
            defaultMessage="Size"
          />
        </span>
        <div className={`${styles.sizesContainer} gap-2`} style={{ flex: "1" }}>

          <EditorSelectButton
            style={{
              fontFamily: 'AlbertSans',
            }}
            className='w-full'
            onClick={() => {
              selectCanvasSize("small")
            }}
            isSelected={
              activeProjectState?.dropdown.selected === "small"
            }
          >
            30x40
          </EditorSelectButton>
          <EditorSelectButton
            style={{
              fontFamily: 'AlbertSans',
            }}
            className='w-full'
            onClick={() => {
              selectCanvasSize("medium")
            }}
            isSelected={
              activeProjectState?.dropdown.selected === "medium"
            }
          >
            50x70
          </EditorSelectButton>
          <EditorSelectButton
            style={{
              fontFamily: 'AlbertSans',
            }}
            className='w-full'
            onClick={() => {
              selectCanvasSize("large")
            }}
            isSelected={
              activeProjectState?.dropdown.selected === "large"
            }
          >
            70x100
          </EditorSelectButton>
        </div>
        {!router.asPath.includes("_bg") &&
          <div className={`w-full h-full scrolling-auto overflow-auto `} style={{ flex: "8" }} >
            <div className='w-full text-base font-semibold'>
              <span>
                <p className='text-xs'>
                  {isAdmin && (activeProjectState?.inspirationID !== activeProjectState?.origStorageID) ? `Derived from: ${activeProjectState?.origStorageID}` : ""}
                </p>

                {isAdmin ?
                  <FormattedMessage
                    defaultMessage="Your Images"
                  /> :
                  <FormattedMessage
                    defaultMessage="Filters"
                  />}
              </span>
            </div>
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
