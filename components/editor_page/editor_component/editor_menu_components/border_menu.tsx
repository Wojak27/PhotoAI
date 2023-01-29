import { FC } from 'react'
import { Select } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { Button } from 'components/artsifai_design'
import { Slider } from '../../../layout'
import { ItemHolderVertical } from './editor_menu_generator'
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'
import { useAppSelector } from '@redux/store'
import { FormattedMessage } from 'react-intl'

const { Option } = Select

const BorderMenu: FC<{}> = () => {
  const activeEditorState = useAppSelector(state => state.editor.editorState.ACTIVE_EDITOR_STATE)
  const value = activeEditorState?.position
  if (!value) return null

  const getRowName = function (row_id: string) {
    switch (row_id) {
      case 'borderSize':
        return 'Border'
      case 'rotate':
        return 'Image rotation'
    }
  }
  return (
    <ItemHolderVertical>
      <>
        {Object.entries(value.options).map(
          ([keyv, valuev]: [string, any], indexc: number) => {
            if (keyv !== 'borderSize') {
              return
            }
            return (
              <div className={styles.textsContainer} key={indexc}>
                <span>{getRowName(keyv)}</span>
                {value.options[keyv]['buttons'] ? (
                  <div
                    style={{
                      display: 'flex',
                      width: '100%',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                    }}
                  >
                    {Object.values(value.options.borderSize.buttons)
                      .sort((a: any, b: any) => a.value - b.value)
                      .map((button: any, buttonIndex: number) => {
                        return (
                          <Button
                            type="secondary-small"
                            key={buttonIndex}
                            style={{
                              fontFamily: 'AlbertSans',
                              color:
                                activeEditorState.position?.options.borderSize.value ===
                                  button.value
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
                                option1: keyv,
                                data: button.value,
                                value: true,
                              })
                            }}
                            active={
                              activeEditorState?.position.options.borderSize.value ===
                              button.value
                            }
                          >
                            {button.text}
                          </Button>
                        )
                      })}
                    <Button
                      type="secondary-small"
                      style={{
                        fontFamily: 'AlbertSans',
                        color:
                          'white',
                        border: `1px solid #023047`,
                        flex: '1',
                        display: 'grid',
                        placeItems: 'center',
                        textAlign: 'center',
                      }}
                      onClick={() => {
                        onSet_Current_Local_EditorState("position", {
                          option1: keyv,
                          data: 13,
                          value: true,
                        })
                      }}
                      active={
                        activeEditorState?.position.options.borderSize.value === 13
                      }
                    >
                      <FormattedMessage
                        defaultMessage={'Gradient Bottom'}
                        description={'Gradient Bottom'}
                      />
                    </Button>
                    <Button
                      type="secondary-small"
                      style={{
                        fontFamily: 'AlbertSans',
                        color:
                          'white',
                        border: `1px solid #023047`,
                        flex: '1',
                        display: 'grid',
                        placeItems: 'center',
                        textAlign: 'center',
                      }}
                      onClick={() => {
                        onSet_Current_Local_EditorState("position", {
                          option1: keyv,
                          data: 14,
                          value: true,
                        })
                      }}
                      active={
                        activeEditorState?.position.options.borderSize.value === 14
                      }
                    >
                      <FormattedMessage
                        defaultMessage={'Gradient Left'}
                        description={'Gradient Left'}
                      />
                    </Button>
                    <Button
                      type="secondary-small"
                      style={{
                        fontFamily: 'AlbertSans',
                        color:
                          'white',
                        border: `1px solid #023047`,
                        flex: '1',
                        display: 'grid',
                        placeItems: 'center',
                        textAlign: 'center',
                      }}
                      onClick={() => {
                        onSet_Current_Local_EditorState("position", {
                          option1: keyv,
                          data: 15,
                          value: true,
                        })
                      }}
                      active={
                        activeEditorState?.position.options.borderSize.value === 15
                      }
                    >
                      <FormattedMessage
                        defaultMessage={'Portal'}
                        description={'Portal'}
                      />
                    </Button>
                  </div>
                ) : (
                  ""
                )}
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
      </>
    </ItemHolderVertical>
  )
}

export default BorderMenu
