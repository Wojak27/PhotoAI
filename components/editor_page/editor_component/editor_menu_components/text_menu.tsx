import { FC } from 'react'
import { Select } from 'antd'
import { ColorPicker } from '@components/ColorPicker'

// Styles
import styles from '@styles/Editor.module.scss'

import { ItemHolderVertical } from './editor_menu_generator'
import Div from '@components/layout'
import { ACTIONS_EDITOR } from '@redux/actions'
import { onChangeTextActive, onDropdownSelectionChange, onRequiredChanged, onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'
import { useAppDispatch, useAppSelector } from '@redux/store'

const { Option } = Select

const TextMenu: FC<{}> = () => {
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

  const key = 'texts'
  const value = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE?.texts
  )
  const displayColorPicker: string | boolean = useAppSelector(
    state => state.editor.editorState.displayColorPickerPopup
  )
  const dispatch = useAppDispatch()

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

  const handleChooseColor: any = (color: string) => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
    // setFirebaseState(key, {
    //   data: color,
    //   value: true,
    // })
  }

  return (
    <ItemHolderVertical>
      <>
        {Object.entries(value ? value.options : {}).map(
          ([keyv, valuev]: any, indexc: number) => {
            if (keyv === 'overlay') return null
            if (valuev.type === 'dropdown') {
              return (
                <div className={styles.textsContainer}>
                  <span>{keyv}</span>
                  <Select
                    bordered={false}
                    value={valuev['options'][valuev.selected]?.text}
                    onChange={(item: any) => {
                      onDropdownSelectionChange(key, item)
                    }}
                  >
                    {Object.keys(valuev.options).map(
                      (item: string, indexd: number) => {
                        const value = valuev.options[item]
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
              )
            }
            return (
              <div
                className={styles.textsContainer}
                key={indexc}
                style={{
                  fontFamily: value ? value.font_type : "inherit",
                }}
              >
                <span>{keyv}</span>
                <div
                  style={{
                    display: 'flex',
                    width: '100%',
                    alignItems: 'center',
                    gap: '1px',
                  }}
                >
                  <input
                    className={`${valuev.type === 'short'
                      ? styles.textShort
                      : styles.textLong
                      }`}
                    disabled={
                      typeof valuev.is_active === 'boolean'
                        ? !valuev.is_active
                        : !valuev.required
                    }
                    type="text"
                    style={{
                      width: '100%',
                      fontFamily:
                        value?.options.fontfamily.options[
                          value.options.fontfamily.selected
                        ].value,
                    }}
                    value={valuev.text}
                    onChange={(e: any) => {
                      onSet_Current_Local_EditorState(key, {
                        option1: keyv,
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
                      transform: 'translateX(-20px)',
                      zIndex: '0',
                      background: `${valuev.color || 'black'}`,
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      handleShowColorPicker(keyv)
                    }}
                  />
                  <Div style={popover} show={displayColorPicker === keyv}>
                    {/* @ts-ignore */}
                    <div style={cover} onClick={handleCloseColorPicker} />
                    <ColorPicker
                      color={valuev.color}
                      onChange={(e: any) => {
                        onSet_Current_Local_EditorState(key, {
                          option1: keyv,
                          data: e.hex,
                          value: 'color',
                        })
                      }}
                      onClose={handleCloseColorPicker}
                      show={true}
                    />
                  </Div>

                  {true && (
                    <input
                      type="checkbox"
                      title="active"
                      onChange={(e: any) => {
                        if (valuev.is_active) {
                          onChangeTextActive(key, keyv, valuev.is_active)
                        } else {
                          onRequiredChanged(key, keyv, valuev.required)
                        }
                      }}
                      checked={
                        valuev.is_active === true
                          ? valuev.is_active
                          : valuev.required
                      }
                    />
                  )}
                </div>

                {/* <span>
                  <input type="checkbox" title='required' id="reqired" onChange={(e: any) => {  }} defaultChecked={valuev.required} />
                  <label htmlFor='required'> &nbsp; Active</label>
                </span> */}
              </div>
            )
          }
        )}
      </>
    </ItemHolderVertical>
  )
}

export default TextMenu
