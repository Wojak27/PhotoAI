import { FC, ReactNode, useEffect, useState } from 'react'
import { Input, Radio, Select } from 'antd'
import { ColorPicker } from '@components/ColorPicker'

// Styles
import styles from '@styles/Editor.module.scss'

import { ItemHolderVertical } from './editor_menu_generator'
import Div from 'components/layout'
import { ACTIONS_EDITOR } from '@redux/actions'
import {
  onDropdownSelectionChange, onResetPosition,
  onSet_Current_Local_EditorState,
} from '@redux/helper_functions/editor.helper'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { AiOutlineAlignCenter, AiOutlineAlignLeft, AiOutlineAlignRight, AiOutlineMinus, AiOutlineVerticalAlignBottom, AiOutlineVerticalAlignMiddle, AiOutlineVerticalAlignTop } from 'react-icons/ai'
import { MdAlignHorizontalCenter, MdAlignVerticalCenter, MdSubdirectoryArrowRight, MdTableRows, MdViewColumn } from 'react-icons/md'
import { AVAILABLE_FONTS, EDITOR_MODES } from '@constants/projectConstants'
import { IoCloseOutline } from 'react-icons/io5'
import { FaMinus } from 'react-icons/fa'
import { EditorTextInput } from 'components/artsifai_design/editor_texteditor'
import { TbLayoutAlignBottom, TbLayoutAlignCenter, TbLayoutAlignLeft, TbLayoutAlignMiddle, TbLayoutAlignRight, TbLayoutAlignTop } from 'react-icons/tb'
import { FormattedMessage } from 'react-intl'
import { useRefs } from '@providers/ref_provider'
import { Button } from '@components/artsifai_design/buttons'

const { Option } = Select

export type JustifyType = "center" | "flex-start" | "flex-end"

const TextMenu: FC<{}> = () => {
  const textsMenuObject = useAppSelector(
    (state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts
  )
  const borders = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE?.position)
  const menuID = 'texts'

  const overlayTextObject = useAppSelector((state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts.options.overlayText)
  const overlayTextDescriptionObject = useAppSelector((state) => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts.options.overlayTextDescription)

  const dispatch = useAppDispatch()



  const CURRENT_CANVAS_STATE = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const currentBackgroundColor = CURRENT_CANVAS_STATE?.texts?.options?.background?.color

  const handlePickTextBackgroundColor = (color: any) => {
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
  const [hasLineSwitchState, setHasLineSwitchState] = useState<boolean>(typeof (overlayTextDescriptionObject?.hasLines) === "boolean" ? overlayTextDescriptionObject?.hasLines : true)
  const mode = useAppSelector((state) => state.editor.pageState.mode)
  const [isAdmin, setIsAdmin] = useState<boolean>(false)

  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
  }, [mode])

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
        return <TbLayoutAlignCenter size={35} onClick={() => { setJustifyPosXSwitchState("flex-end") }} />
      case "flex-end":
        return <TbLayoutAlignRight size={35} onClick={() => { setJustifyPosXSwitchState("flex-start") }} />
      case "flex-start":
        return <TbLayoutAlignLeft size={35} onClick={() => { setJustifyPosXSwitchState("center") }} />
    }
  }


  const getJustifyPosYIcon = (state: "bottom" | "top"): ReactNode => {
    switch (state) {
      case "top":
        return <TbLayoutAlignBottom size={35} onClick={() => { setJustifyPosYSwitchState("bottom") }} />
      case "bottom":
        return <TbLayoutAlignTop size={35} onClick={() => { setJustifyPosYSwitchState("top") }} />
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
        return <TbLayoutAlignCenter size={35} onClick={() => { setJustifyContentSwitchState("flex-end") }} />
      case "flex-end":
        return <TbLayoutAlignRight size={35} onClick={() => { setJustifyContentSwitchState("flex-start") }} />
      case "flex-start":
        return <TbLayoutAlignLeft size={35} onClick={() => { setJustifyContentSwitchState("center") }} />
    }
  }


  const getBreakLineTextIcon = (state: "horizontal" | "vertical"): ReactNode => {
    switch (state) {
      case "horizontal":
        return <MdViewColumn size={35} onClick={() => { setBreakLineSwitchState("vertical") }} />
      case "vertical":
        return <MdTableRows size={35} onClick={() => { setBreakLineSwitchState("horizontal") }} />
    }
  }

  const getAlignItemsTextIcon = (state: JustifyType): ReactNode => {
    switch (state) {
      case "center":
        return <TbLayoutAlignMiddle size={35} onClick={() => { setAlignItemsSwitchState("flex-end") }} />
      case "flex-end":
        return <TbLayoutAlignBottom size={35} onClick={() => { setAlignItemsSwitchState("flex-start") }} />
      case "flex-start":
        return <TbLayoutAlignTop size={35} onClick={() => { setAlignItemsSwitchState("center") }} />
    }
  }

  const { canvasButtonsRef, imageContainerRef, canvasRef, imageRef } = useRefs()

  // useEffect(() => {
  //   onResetPosition(
  //     canvasRef,
  //     imageContainerRef
  //   )
  // }, [canvasRef, imageContainerRef,CURRENT_CANVAS_STATE?.texts?.options.overlayText?.text, CURRENT_CANVAS_STATE?.texts?.options.overlayTextDescription?.text, CURRENT_CANVAS_STATE?.texts?.options.title?.text, CURRENT_CANVAS_STATE?.texts?.options.description?.text])

  return (
    <ItemHolderVertical className={`${styles.textMenu} flex-row`}>
      {borders && Object.entries(borders.options).map(
        ([keyv, valuev]: [string, any], indexc: number) => {
          if (keyv !== 'borderSize') {
            return
          }
          return (
            <div className={styles.textsContainer} key={indexc}>
              <span>
                <FormattedMessage
                  defaultMessage={"Border"}
                  description={"editor - border size"}
                />
              </span>
              <div
                style={{
                  display: 'flex',
                  width: '100%',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                }}
              >

                <Button
                  type="secondary-small"
                  style={{
                    fontFamily: 'AlbertSans',
                    color:
                      borders?.options.borderSize.value === -1
                        ? 'white'
                        : styles.primaryColor,
                    border: `1px solid #023047`,
                    flex: '1',
                    display: 'grid',
                    placeItems: 'center',
                    textAlign: 'center',
                  }}
                  onClick={() => {
                    onSet_Current_Local_EditorState("position", {
                      option1: "borderSize",
                      data: -1,
                      value: true,
                    })
                  }}
                  active={
                    borders.options.borderSize.value === -1
                  }
                >
                  <FormattedMessage
                    defaultMessage={"Cover"}
                    description={"editor - border size"}
                  />
                </Button>
                <Button
                  type="secondary-small"
                  style={{
                    fontFamily: 'AlbertSans',
                    color:
                      borders?.options.borderSize.value !== -1 // only when it is not cover, will change later
                        ? 'white'
                        : styles.primaryColor,
                    border: `1px solid #023047`,
                    flex: '1',
                    display: 'grid',
                    placeItems: 'center',
                    textAlign: 'center',
                  }}
                  onClick={() => {
                    onSet_Current_Local_EditorState("position", {
                      option1: "borderSize",
                      data: 0,
                      value: true,
                    })
                  }}
                  active={
                    borders.options.borderSize.value !== -1
                  }
                >
                  <FormattedMessage
                    defaultMessage={"White"}
                    description={"editor - border size"}
                  />
                </Button>
              </div>

              {/* {isInspirationCreatorAndAdmin && (
                    <span>
                      <br />
                      <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, keyv, valuev.required) }} defaultChecked={valuev.required} />
                      <label htmlFor='required'> &nbsp; required</label>
                    </span>
                  )} */}
            </div>
          )
        }
      )}
      <>
        <div className={styles.textsContainer}>

          {textsMenuObject &&
            // (isAdmin ? true : textsMenuObject?.options?.title?.required) && 
            (
              <EditorTextInput
                textsMenuObject={textsMenuObject}
                textsMenuItemKey={'title'}
                defaultFontSize={4}
                textsMenuItemTitle={<FormattedMessage
                  defaultMessage={"Heading"}
                  description={"editor - bottom text"}
                />
                }
                textsMenuItem={textsMenuObject?.options.title}
                // allDisabled={!textsMenuObject?.options?.title?.required}
                menuID={menuID}
              />
            )}
          {textsMenuObject &&
            // textsMenuObject?.options?.title?.required &&
            // (isAdmin ? true : textsMenuObject?.options?.description?.required) && 
            (
              <EditorTextInput
                textsMenuObject={textsMenuObject}
                defaultFontSize={2}
                textsMenuItemTitle={
                  <FormattedMessage
                    defaultMessage={"Subheading"}
                    description={"editor - bottom text description"}
                  />}
                textsMenuItemKey={'description'}
                allDisabled={!textsMenuObject?.options?.title?.required}
                textsMenuItem={textsMenuObject?.options.description}
                menuID={menuID}
              />
            )}
          {textsMenuObject &&
            (isAdmin ? true : (textsMenuObject?.options?.overlayText?.required)) &&
            (
              <EditorTextInput
                textsMenuObject={textsMenuObject}
                defaultFontSize={8}
                textsMenuItemTitle={<FormattedMessage
                  defaultMessage={"Canvas Text"}
                  description={"editor - top text"}
                />}
                textsMenuItemKey={'overlayText'}
                // allDisabled={!textsMenuObject?.options?.overlayText?.required}
                textsMenuItem={textsMenuObject?.options.overlayText || {
                  text: "",
                  color: "#000000",
                  required: false,
                  maxLen: 30
                }}
                menuID={menuID}
                helperButtons={[getJustifyContentTextIcon(justifyContentSwitchState), getAlignItemsTextIcon(alignItemsSwitchState), getBreakLineTextIcon(breakLineSwitchState)]}
              />
            )}
          {textsMenuObject && textsMenuObject?.options?.overlayText?.required &&
            (isAdmin ? true : textsMenuObject.options?.overlayTextDescription?.required) &&
            (
              <EditorTextInput
                textsMenuObject={textsMenuObject}
                defaultFontSize={3}
                textsMenuItemTitle={<FormattedMessage
                  defaultMessage={"Canvas Subtext"}
                  description={"editor - top text description"}
                />}
                isSubcomponent={true}
                textsMenuItemKey={'overlayTextDescription'}
                allDisabled={!textsMenuObject?.options?.overlayText?.required}
                textsMenuItem={textsMenuObject?.options?.overlayTextDescription || {
                  maxLen: 30,
                  text: "",
                  required: false,
                  color: "black",
                  positionY: "bottom",
                  positionX: "center",
                  hasLines: true
                }}
                menuID={menuID}
                helperButtons={[getJustifyPosYIcon(justifyPosYSwitchState), getJustifyXIcon(justifyPosXSwitchState), getHasLineIcon(hasLineSwitchState)]}
              />
            )}

          {
            <>
              <span>
                <FormattedMessage
                  defaultMessage={"Font Family"}
                  description={"editor - font family"}
                />
              </span>
              <Select
                bordered={false}
                value={
                  AVAILABLE_FONTS[
                  textsMenuObject?.options.fontfamily.selected || "standard"
                  ] && AVAILABLE_FONTS[
                    textsMenuObject?.options.fontfamily.selected || "standard"
                  ]?.text || AVAILABLE_FONTS["standard"]?.text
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
            </>}
        </div>
      </>
      {
        isAdmin ?
          <>
            <div className='my-2'>
              <span>
                <FormattedMessage
                  defaultMessage={"Text Background Color"}
                  description={"editor - text background color"}
                />
              </span>
            </div>
            <ColorPicker
              color={currentBackgroundColor}
              onChange={handlePickTextBackgroundColor}
              onClose={() => { }}
              show={true}
            />
          </> : ""}
    </ItemHolderVertical>
  )
}


export default TextMenu
