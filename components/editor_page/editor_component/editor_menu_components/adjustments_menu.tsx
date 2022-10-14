import { FC } from 'react'
// Styles
import styles from '@styles/Editor.module.scss'
import { Button } from '@artsifai'
import { useSelector } from 'react-redux'
import { Slider } from '../../../layout'
import { ItemHolderVertical } from './editor_menu_generator'
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'

const AdjustmentsMenu: FC<{}> = () => {
  const key = 'adjustments'
  const firebaseState = useSelector(
    (state: any) => state.editor.editorState.FIREBASE_STATE
  )
  const value = firebaseState.adjustments
  return (
    <ItemHolderVertical>
      <>
        {Object.entries(value.options).map(
          ([keyv, valuev]: any, indexc: number) => {
            return (
              <div className={styles.textsContainer} key={indexc}>
                <span>{keyv}</span>
                {value.options[keyv]['buttons'] ? (
                  <div
                    style={{
                      display: 'flex',
                      width: '100%',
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

export default AdjustmentsMenu
