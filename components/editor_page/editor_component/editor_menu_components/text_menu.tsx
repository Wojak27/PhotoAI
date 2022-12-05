import { FC, ReactNode, useEffect, useState } from 'react'
import { Input, Radio, Select } from 'antd'
import { ColorPicker } from '@components/ColorPicker'

// Styles
import styles from '@styles/Editor.module.scss'

import { ItemHolderVertical } from './editor_menu_generator'
import Div from '@components/layout'
import { ACTIONS_EDITOR } from '@redux/actions'
import {
  onChangeTextActive,
  onDropdownSelectionChange,
  onRequiredChanged,
  onSet_Current_Local_EditorState,
} from '@redux/helper_functions/editor.helper'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { FIREBASE_TEXT_TYPE } from '@backend_types'
import { AiOutlineAlignCenter, AiOutlineAlignLeft, AiOutlineAlignRight, AiOutlineMinus, AiOutlineVerticalAlignBottom, AiOutlineVerticalAlignMiddle, AiOutlineVerticalAlignTop } from 'react-icons/ai'
import { MdAlignHorizontalCenter, MdAlignVerticalCenter } from 'react-icons/md'
import { AVAILABLE_FONTS } from '@constants/projectConstants'
import { IoCloseOutline } from 'react-icons/io5'
import { FaMinus } from 'react-icons/fa'

const { Option } = Select

export type JustifyType = "center" | "flex-start" | "flex-end"

const TextMenu: FC<{}> = () => {
  const textsMenuObject = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts
  )
  const menuID = 'texts'

  const overlayTextObject = useAppSelector((state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts.options.overlayText)
  const overlayTextDescriptionObject = useAppSelector((state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts.options.overlayTextDescription)

  const dispatch = useAppDispatch()



  const CURRENT_CANVAS_STATE = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const currentBackgroundColor = CURRENT_CANVAS_STATE?.texts?.options?.background?.color

  const handlePickTextBackgroundColor = (color: any) => {
    console.log("On change", color)
    if (!CURRENT_CANVAS_STATE) return
    CURRENT_CANVAS_STATE.texts.options.background = {
      color: color.hex
    }
    dispatch({
      type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
      payload: { ...CURRENT_CANVAS_STATE }
    })
  }


  const [justifyContentSwitchState, setJustifyContentSwitchState] = useState<JustifyType>(overlayTextObject?.justifyContent || "center")
  const [alignItemsSwitchState, setAlignItemsSwitchState] = useState<JustifyType>(overlayTextObject?.alignItems || "center")
  const [breakLineSwitchState, setBreakLineSwitchState] = useState<"horizontal" | "vertical">(overlayTextObject?.breakLine || "horizontal")
  const [justifyPosYSwitchState, setJustifyPosYSwitchState] = useState<"top" | "bottom">(overlayTextDescriptionObject?.positionY || "bottom")
  const [justifyPosXSwitchState, setJustifyPosXSwitchState] = useState<JustifyType>(overlayTextDescriptionObject?.positionX || "center")
  const [hasLineSwitchState, setHasLineSwitchState] = useState<boolean>(overlayTextDescriptionObject?.hasLines || true)
  useEffect(() => {
    if (!CURRENT_CANVAS_STATE) return
    CURRENT_CANVAS_STATE.texts.options.overlayText = {
      ...CURRENT_CANVAS_STATE.texts.options.overlayText,
      alignItems: alignItemsSwitchState,
      justifyContent: justifyContentSwitchState,
      breakLine: breakLineSwitchState
    }
    dispatch({
      type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
      payload: { ...CURRENT_CANVAS_STATE }
    })
  }, [justifyContentSwitchState, alignItemsSwitchState, breakLineSwitchState])

  useEffect(() => {
    if (!CURRENT_CANVAS_STATE) return
    CURRENT_CANVAS_STATE.texts.options.overlayTextDescription = {
      ...CURRENT_CANVAS_STATE.texts.options.overlayTextDescription,
      positionY: justifyPosYSwitchState,
      positionX: justifyPosXSwitchState,
      hasLines: hasLineSwitchState
    }
    dispatch({
      type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
      payload: { ...CURRENT_CANVAS_STATE }
    })
  }, [justifyPosYSwitchState, justifyPosXSwitchState, hasLineSwitchState])

  const getJustifyXIcon = (state: JustifyType): ReactNode => {
    switch (state) {
      case "center":
        return <AiOutlineAlignCenter size={35} onClick={() => { setJustifyPosXSwitchState("flex-end") }} />
      case "flex-end":
        return <AiOutlineAlignRight size={35} onClick={() => { setJustifyPosXSwitchState("flex-start") }} />
      case "flex-start":
        return <AiOutlineAlignLeft size={35} onClick={() => { setJustifyPosXSwitchState("center") }} />
    }
  }


  const getJustifyPosYIcon = (state: "bottom" | "top"): ReactNode => {
    switch (state) {
      case "top":
        return <AiOutlineVerticalAlignBottom size={35} onClick={() => { setJustifyPosYSwitchState("bottom") }} />
      case "bottom":
        return <AiOutlineVerticalAlignTop size={35} onClick={() => { setJustifyPosYSwitchState("top") }} />
    }
  }

  const getHasLineIcon = (state: boolean): ReactNode => {
    switch (state) {
      case true:
        return <FaMinus size={35} onClick={() => { setHasLineSwitchState(false) }} />
      case false:
        return <IoCloseOutline size={35} onClick={() => { setHasLineSwitchState(true) }} />
    }
  }

  const getJustifyContentTextIcon = (state: JustifyType): ReactNode => {
    switch (state) {
      case "center":
        return <AiOutlineAlignCenter size={35} onClick={() => { setJustifyContentSwitchState("flex-end") }} />
      case "flex-end":
        return <AiOutlineAlignRight size={35} onClick={() => { setJustifyContentSwitchState("flex-start") }} />
      case "flex-start":
        return <AiOutlineAlignLeft size={35} onClick={() => { setJustifyContentSwitchState("center") }} />
    }
  }


  const getBreakLineTextIcon = (state: "horizontal" | "vertical"): ReactNode => {
    switch (state) {
      case "horizontal":
        return <MdAlignVerticalCenter size={35} onClick={() => { setBreakLineSwitchState("vertical") }} />
      case "vertical":
        return <MdAlignHorizontalCenter size={35} onClick={() => { setBreakLineSwitchState("horizontal") }} />
    }
  }

  const getAlignItemsTextIcon = (state: JustifyType): ReactNode => {
    switch (state) {
      case "center":
        return <AiOutlineVerticalAlignMiddle size={35} onClick={() => { setAlignItemsSwitchState("flex-end") }} />
      case "flex-end":
        return <AiOutlineVerticalAlignBottom size={35} onClick={() => { setAlignItemsSwitchState("flex-start") }} />
      case "flex-start":
        return <AiOutlineVerticalAlignTop size={35} onClick={() => { setAlignItemsSwitchState("center") }} />
    }
  }

  return (
    <ItemHolderVertical className={`${styles.textMenu} flex-row`}>
      <>
        <div className={styles.textsContainer}>
          <span>{'fontfamily'}</span>
          <Select
            bordered={false}
            value={
              AVAILABLE_FONTS[
                textsMenuObject?.options.fontfamily.selected || "standard"
              ]?.text
            }
            onChange={(item: any) => {
              onDropdownSelectionChange(menuID, item)
            }}
          >
            {AVAILABLE_FONTS &&
              Object.keys(AVAILABLE_FONTS).map(
                (item: string, indexd: number) => {
                  const value =
                    AVAILABLE_FONTS[item]
                  return (
                    <Option value={item} key={indexd}>
                      <span
                        style={{
                          fontFamily: value.value,
                        }}
                      >
                        {value.text}
                      </span>
                    </Option>
                  )
                }
              )}
          </Select>
        </div>
        {textsMenuObject && (
          <EditorTextInput
            textsMenuObject={textsMenuObject}
            textsMenuItemKey={'title'}
            textsMenuItem={textsMenuObject?.options.title}
            menuID={menuID}
          />
        )}
        {textsMenuObject && (
          <EditorTextInput
            textsMenuObject={textsMenuObject}
            textsMenuItemKey={'description'}
            textsMenuItem={textsMenuObject?.options.description}
            menuID={menuID}
          />
        )}
        {textsMenuObject && (
          <EditorTextInput
            textsMenuObject={textsMenuObject}
            textsMenuItemKey={'overlayText'}
            textsMenuItem={textsMenuObject?.options.overlayText || {
              text: "Test",
              color: "#000000",
              required: false,
              maxLen: 30
            }}
            menuID={menuID}
            helperButtons={[getJustifyContentTextIcon(justifyContentSwitchState), getAlignItemsTextIcon(alignItemsSwitchState), getBreakLineTextIcon(breakLineSwitchState)]}
          />
        )}
        {textsMenuObject && (
          <EditorTextInput
            textsMenuObject={textsMenuObject}
            textsMenuItemKey={'overlayTextDescription'}
            allDisabled={!textsMenuObject.options?.overlayText?.required}
            textsMenuItem={textsMenuObject?.options?.overlayTextDescription || {
              maxLen:30,
              text:"Middle text description",
              required:false,
              color: "black",
              positionY: "bottom",
              positionX: "center",
              hasLines:true
            }}
            menuID={menuID}
            helperButtons={[getJustifyPosYIcon(justifyPosYSwitchState), getJustifyXIcon(justifyPosXSwitchState), getHasLineIcon(hasLineSwitchState)]}
          />
        )}
      </>

      <div className='my-2'>
        <span>Text Background Color</span>
      </div>
      <ColorPicker
        color={currentBackgroundColor}
        onChange={handlePickTextBackgroundColor}
        onClose={() => { }}
        show={true}
      />
    </ItemHolderVertical>
  )
}

export const EditorTextInput: FC<{
  textsMenuObject: FIREBASE_TEXT_TYPE
  textsMenuItemKey: string
  textsMenuItem: any
  menuID: string,
  helperButtons?: ReactNode[],
  allDisabled?:boolean
}> = ({ textsMenuObject, textsMenuItemKey, textsMenuItem, menuID, helperButtons, allDisabled }) => {
  const popover = {
    position: 'absolute',
    zIndex: '2',
    backgroundColor: '#f0f0f0',
    marginRight: '10px',
    boxShadow: '0px 10px 20px 10px rgba(0, 0, 0, 0.3)',
    borderRadius: '8px',
    padding: '15px 10px',
    maxWidth: '360px',
  }
  const cover = {
    position: 'fixed',
    top: '0px',
    right: '0px',
    bottom: '0px',
    left: '0px',
  }

  const displayColorPicker: string | boolean = useAppSelector(
    (state) => state.editor.editorState.displayColorPickerPopup
  )
  const dispatch = useAppDispatch()

  const [showColorPicker, setShowColorPicker] = useState<boolean>(false)

  const handleShowColorPicker = (picker_id: string) => {
    console.log('handle show picker : ', picker_id)
    dispatch({
      type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER,
      payload: picker_id,
    })
  }

  const handleCloseColorPicker: any = () => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
  }

  const selectAfter = (
    <Select defaultValue="14" style={{border:"none"}} disabled={allDisabled}>
      <Option value="12">12</Option>
      <Option value="14">14</Option>
      <Option value="16">16</Option>
      <Option value="18">18</Option>
      <Option value="20">20</Option>
      <Option value="22">22</Option>
    </Select>
  );


  return (
    <div
      className={styles.textsContainer}
      style={{
        fontFamily: textsMenuObject ? textsMenuObject.font_type : 'inherit',
      }}
    >
      <span>{textsMenuItemKey}</span>
      <div
        style={{
          display: 'flex',
          flexDirection: !!helperButtons ? "column" : "row",
          width: '100%',
          alignItems: 'center',
          gap: '1px',
        }}
      >
        <Div
          className='flex flex-row'
          style={{ width: "100%" }}
          show={!!helperButtons}
        >
          {
            helperButtons && (typeof textsMenuItem.is_active === 'boolean'
              ? textsMenuItem.is_active
              : textsMenuItem.required) ?
              <div style={{ width: "100%", display: "flex", justifyContent: "space-evenly", border: "1px solid grey", borderRadius: "7px", marginBottom: "7px" }}>
                {
                  helperButtons.map((item: any) => item)
                }
                {/* <Radio.Button value="optional">Optional</Radio.Button>
          <Radio.Button value>Required</Radio.Button>
          <Radio.Button value={false}>Hidden</Radio.Button> */}
              </div>
              : ""
          }
        </Div>
        <Div style={popover} show={showColorPicker}>
          {/* @ts-ignore */}
          <div style={cover} onClick={() => setShowColorPicker(false)} />
          <ColorPicker
            color={textsMenuItem.color}
            onChange={(e: any) => {
              onSet_Current_Local_EditorState(menuID, {
                option1: textsMenuItemKey,
                data: e.hex,
                value: 'color',
              })
              setShowColorPicker(false)
            }}
            onClose={allDisabled ? ()=>{} : () => setShowColorPicker(false)}
            show={true}
          />
        </Div>
        <Input
          defaultValue="Type here"
          addonBefore={
            <div style={{ display: "flex" }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  display: "block",
                  padding: 0,
                  borderRadius: "7px",
                  border: '1px solid transparent',
                  background: `${textsMenuItem.color || 'black'}`,
                  color: `${textsMenuItem.color || 'black'}`,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setShowColorPicker(true)
                }}
              >
              </div>
              {selectAfter}
            </div>
          }
          addonAfter={
            <div style={{ display: "flex", paddingLeft: "5px", paddingRight: "5px" }}>
              <Input
                type="checkbox"
                disabled={allDisabled}
                title="active"
                style={{ height: "20px", width: "20px", accentColor: "grey" }}
                onChange={(e: any) => {
                  if (textsMenuItem.is_active) {
                    onChangeTextActive(
                      menuID,
                      textsMenuItemKey,
                      textsMenuItem.is_active
                    )
                  } else {
                    onRequiredChanged(
                      menuID,
                      textsMenuItemKey,
                      textsMenuItem.required
                    )
                  }
                }}
                checked={
                  textsMenuItem.is_active === true
                    ? textsMenuItem.is_active
                    : textsMenuItem.required
                }
              />
            </div>
          }
          className={`${textsMenuItem.type === 'short' ? styles.textShort : styles.textLong
            }`}
          disabled={
            typeof textsMenuItem.is_active === 'boolean'
              ? !textsMenuItem.is_active
              : !textsMenuItem.required
          }
          type="text"
          style={{
            width: '100%',
            fontFamily:
              AVAILABLE_FONTS[
                textsMenuObject?.options.fontfamily.selected || "standard"
              ].value,
          }}
          value={textsMenuItem.text}
          onChange={(e: any) => {
            onSet_Current_Local_EditorState(menuID, {
              option1: textsMenuItemKey,
              data: e.target.value,
              value: 'text',
            })
          }}
        />

      </div>

    </div>
  )
}

export default TextMenu
