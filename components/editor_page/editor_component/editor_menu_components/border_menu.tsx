import { FC } from 'react'
import { Select } from 'antd'

// Styles
import styles from '@styles/Editor.module.scss'
import { Button } from '@artsifai'
import { Slider } from '../../../layout'
import { ItemHolderVertical } from './editor_menu_generator'
import { useSelector } from 'react-redux'
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'

const { Option } = Select

const BorderMenu: FC<{}> = () => {
  const key = 'position'
  const firebaseState = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  const value = firebaseState[key]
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
          ([keyv, valuev]: any, indexc: number) => {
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
                    {Object.values(value.options[keyv].buttons)
                      .sort((a: any, b: any) => a.value - b.value)
                      .map((button: any, buttonIndex: number) => {
                        return (
                          <Button
                            type="secondary-small"
                            style={{
                              fontFamily: 'AlbertSans',
                              color:
                                firebaseState[key]?.options[keyv].value ===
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
                              onSet_Current_Local_EditorState(key, {
                                option1: keyv,
                                data: button.value,
                                value: true,
                              })
                            }}
                            active={
                              firebaseState[key]?.options[keyv].value ===
                              button.value
                            }
                          >
                            {button.text}
                          </Button>
                        )
                      })}
                  </div>
                ) : (
                  <Slider
                    defaultValue={valuev.value}
                    onChange={(e: any) => {
                      onSet_Current_Local_EditorState(key, {
                        option1: keyv,
                        data: e,
                        value: true,
                      })
                    }}
                    min={valuev.min}
                    max={valuev.max}
                    step={valuev.step}
                  />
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
