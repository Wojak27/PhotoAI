import { FC } from 'react'
// Styles
import styles from '@styles/Editor.module.scss'
import { Slider } from '../../../layout'
import { ItemHolderVertical } from './editor_menu_generator'
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'
import { useAppSelector } from '@redux/store'

const AdjustmentsMenu: FC<{}> = () => {
  const key = 'adjustments'
  const activeProjectState = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const value = activeProjectState?.adjustments
  return (
    <ItemHolderVertical>
      <>
        {Object.entries(value?.options || {}).map(
          ([keyv, valuev]: any, indexc: number) => {
            return (
              <div className={styles.textsContainer} key={indexc}>
                <span>{keyv}</span>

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
                )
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
