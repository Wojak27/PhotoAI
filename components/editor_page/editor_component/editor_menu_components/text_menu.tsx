import { FC, ReactNode, useEffect, useState } from 'react'
import { Select } from 'antd'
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
import { AiOutlineAlignCenter, AiOutlineAlignLeft, AiOutlineAlignRight, AiOutlineVerticalAlignBottom, AiOutlineVerticalAlignMiddle, AiOutlineVerticalAlignTop } from 'react-icons/ai'
import { MdAlignHorizontalCenter, MdAlignVerticalCenter } from 'react-icons/md'

const { Option } = Select

export type JustifyType = "center" | "flex-start" | "flex-end"

const TextMenu: FC<{}> = () => {
  const textsMenuObject = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts
  )
  const menuID = 'texts'

  const overlayTextObject = useAppSelector((state)=>state.editor.editorState.ACTIVE_EDITOR_STATE?.texts.options.overlayText)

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
  const [alignItemsSwitchState, setAlignItemsSwitchState] = useState<JustifyType>(overlayTextObject?.alignItems ||"center")
  const [breakLineSwitchState, setBreakLineSwitchState] = useState<"horizontal" | "vertical">(overlayTextObject?.breakLine || "horizontal")
  useEffect(()=>{
    if (!CURRENT_CANVAS_STATE) return
    CURRENT_CANVAS_STATE.texts.options.overlayText.alignItems = alignItemsSwitchState
    CURRENT_CANVAS_STATE.texts.options.overlayText.justifyContent = justifyContentSwitchState
    CURRENT_CANVAS_STATE.texts.options.overlayText.breakLine = breakLineSwitchState
    dispatch({
      type: ACTIONS_EDITOR.SET_ACTIVE_EDITOR_STATE,
      payload: { ...CURRENT_CANVAS_STATE }
    })
  },[justifyContentSwitchState,alignItemsSwitchState,breakLineSwitchState])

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
              textsMenuObject?.options.fontfamily['options'][
                textsMenuObject.options.fontfamily.selected
              ]?.text
            }
            onChange={(item: any) => {
              onDropdownSelectionChange(menuID, item)
            }}
          >
            {textsMenuObject?.options.fontfamily.options &&
              Object.keys(textsMenuObject?.options.fontfamily.options).map(
                (item: string, indexd: number) => {
                  const value =
                    textsMenuObject?.options.fontfamily.options[item]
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
  helperButtons?: ReactNode[]
}> = ({ textsMenuObject, textsMenuItemKey, textsMenuItem, menuID, helperButtons }) => {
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
          width: '100%',
          alignItems: 'center',
          gap: '1px',
        }}
      >
        <input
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
              textsMenuObject?.options.fontfamily.options[
                textsMenuObject.options.fontfamily.selected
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
        <div
          style={{
            width: '50px',
            height: '42px',
            borderRadius: '8px',
            border: '1px solid transparent',
            padding: '0px',
            margin: '0px',
            transform: !!helperButtons ? 'translate(0,0)' : 'translateX(-20px)',
            zIndex: '0',
            background: `${textsMenuItem.color || 'black'}`,
            cursor: 'pointer',
          }}
          onClick={() => {
            setShowColorPicker(true)
          }}
        />
        {
          helperButtons ? helperButtons.map((item: any) => item) : ""
        }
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
            onClose={() => setShowColorPicker(false)}
            show={true}
          />
        </Div>

        {true && (
          <input
            type="checkbox"
            title="active"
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
        )}
      </div>

    </div>
  )
}

export default TextMenu
