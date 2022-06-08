import { FC } from 'react'
import { AiOutlineCheck } from 'react-icons/ai'
import { FileUploader } from 'react-drag-drop-files'
import { Slider, Select } from 'antd'
import { PopoverPicker } from './PopoverPicker'

// Styles
import styles from '@styles/Editor.module.scss'
import { Button } from './artsifai_design'
import { ChosenEditorType, EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { changeTextActive, requiredChanged, requiredSectionChanged } from '@redux/editor.thunk'

const { Option } = Select

export const FlexRow: FC<{ children?: any; props?: any }> = ({
  children,
  props,
}) => {
  return (
    <div className={styles.flexRow} {...props}>
      {children}
    </div>
  )
}

export const CheckboxHorizontal: FC<{
  value: boolean
  text: string
  props?: any
  onChange: (event: any) => void
}> = ({ value, text, props, onChange }) => {
  return (
    <div className={styles.checkboxHorizontal} {...props}>
      <input
        type="checkbox"
        checked={value}
        id={text.split(' ').join('-')}
        onChange={onChange}
      />
      <label htmlFor={text.split(' ').join('-')}>{text}</label>
    </div>
  )
}

export const MaxWidth1500px: FC<{ children?: any; props?: any }> = ({
  children,
  props,
}) => {
  return (
    <div className={styles.maxWidth1500px} {...props}>
      {children}
    </div>
  )
}

export const ItemHolderHorizontal: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContentHorizontal}>{children}</div>
}

export const ItemHolderVertical: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContentVertical}>{children}</div>
}

export const ImageHolder: FC<{
  onClick: () => void
  selected: boolean
  title?: string
  computed?: boolean,
  children?: any,
  imageUrl?: string
  color?:any
}> = ({ imageUrl, onClick, selected, title, computed, children, color }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div className={styles.imageSelectHolder}>
        <div
          className={`${styles.prefImageHolder} ${selected && styles.active} ${computed && styles.computed
            }`}
          style={{ backgroundImage: `${imageUrl ? "url("+imageUrl+")" : "undefined"}`, backgroundColor: `${color ? color: "undefined"}` }}
          onClick={onClick}
        >
          {selected && (
            <AiOutlineCheck
              color={'white'}
              style={{ zIndex: '1000', height: '40%', width: '40%' }}
            />
          )}
        </div>
        <span className={`${styles.titleHolder} ${selected && styles.active}`}>
          {title && <span>{title}</span>}
        </span>
      </div>
      {children}
    </div>
  )
}

export function generateEditorProperties(
  firebaseState: any,
  selectionOnClicked: Function,
  dropOnChange: any,
  setFirebaseState: any,
  onDropdownSelectionChange: Function,
  session: any,
  chosenEditor: ChosenEditorType,
  pageType: EditorMode,
) {
  let items: any = []
  const isInspirationCreatorAndAdmin = pageType === EDITOR_MODES.INSPIRATION_CREATOR && !!session
  for (const [key, value] of Object.entries(firebaseState) as any) {
    if (key === 'last_modified') continue
    if (key === 'thumbnail') continue
    if (chosenEditor.type === "inspiration" && !value.required) continue
    let obj = {}
    if (value?.type === 'position' || value?.type === 'metadata') {
      continue
    } else if (value?.type === 'selection') {
      let tot_not_required = 0
      const tot_len = Object.keys(value.options).length
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderVertical>
            {
              firebaseState[key]?.options?.color &&
              <>
            <ImageHolder
                    color={firebaseState[key]?.options?.color}
                    onClick={() => {
                    }}
                    selected={firebaseState[key].selected === "color"}
                    computed={false}
                    title={"color"}
                  >
                    {isInspirationCreatorAndAdmin  && (
                      <span>
                        <br />
                        <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, "color", firebaseState[key]?.options?.color.required) }} defaultChecked={firebaseState[key]?.options?.color.required} />
                        <label htmlFor='required'> &nbsp; required</label>
                      </span>
                    )}
                  </ImageHolder>
              </>

            }
            {value.checkbox && (
              <CheckboxHorizontal
                value={value.checkbox.value}
                text={value.checkbox.text}
                onChange={() => {
                  setFirebaseState(key, {
                    data: !value.checkbox.value,
                    checkbox: true,
                    sync: true,
                  })
                }}
              />
            )}
            <FlexRow>
              {Object.entries(value.options).map((child: any, indexc: any) => {
                if (chosenEditor.type === "inspiration" && !child[1].required && child[0] !== "none") {
                  tot_not_required++;
                  if (tot_not_required === tot_len || tot_len === 1) {
                    requiredSectionChanged(key, false)
                    return;
                  }
                  return

                }
                if (child[0] === 'none') {
                  tot_not_required++;
                }
                if (child[0] === 'color'){
                  tot_not_required++;
                }
                if (tot_not_required === tot_len || tot_len === 1) {
                  requiredSectionChanged(key, false)
                  return;
                }
                return (
                  // <div key={`${indexc}`} className={styles.listSubItem}>
                  //   {child}
                  // </div>
                  <ImageHolder
                    imageUrl={'https://picsum.photos/100/100'}
                    onClick={() => {
                      selectionOnClicked(key, child[0])
                    }}
                    key={`${indexc}`}
                    selected={firebaseState[key].selected === child[0]}
                    computed={
                      (key === 'style' || key === 'segmentation') &&
                      firebaseState[key].options[child[0]] !== ''
                    }
                    title={child[0]}
                  >
                    {isInspirationCreatorAndAdmin && child[0] !== "none" && child[0] !== "color" && (
                      <span>
                        <br />
                        <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, child[0], child[1].required) }} defaultChecked={child[1].required} />
                        <label htmlFor='required'> &nbsp; required</label>
                      </span>
                    )}
                  </ImageHolder>
                )
              })}
            </FlexRow>
          </ItemHolderVertical>
        ),
      }
    } else if (value.type === 'drop') {
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderHorizontal>
            <>
              {Object.entries(value.options).map((child: any, indexc: any) => {
                return (
                  // <div key={`${indexc}`} className={styles.listSubItem}>
                  //   {child}
                  // </div>

                  child[0] === 'none' ? (
                    <ImageHolder
                      imageUrl={'https://picsum.photos/100/100'}
                      onClick={() => {
                        selectionOnClicked(key, child[0])
                      }}
                      key={`${indexc}`}
                      selected={firebaseState[key].selected === child[0]}
                      title={child[0]}
                    />
                  ) : (
                    child[0] === 'svg' ?
                      <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, child[0], child[1].required) }} defaultChecked={child[1].required} />
                      :
                      <FileUploader
                        key={`${indexc}`}
                        multiple={false}
                        handleChange={(e: any) => {
                          dropOnChange(key, child[0], e)
                          selectionOnClicked(key, child[0])
                        }}
                        name="file"
                        types={['JPEG', 'JPG', 'PNG', 'GIF']}
                      />
                  )
                )
              })}
            </>
          </ItemHolderHorizontal>
        ),
      }
    } else if (value.type === 'colors') {
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderHorizontal>
            <>
              {Object.entries(value.options).map(
                ([keyv, value]: any, indexc: number) => {
                  return (
                    <div className={styles.imageSelectHolder} key={`${indexc}`}>
                      <PopoverPicker
                        key={`${indexc}`}
                        color={firebaseState[key]['options'][keyv].color}
                        onChange={(color: any) => {
                          setFirebaseState(key, {
                            key2: keyv,
                            data: color,
                            value: true,
                          })
                        }}
                        onClose={(color: string) => {

                        }}
                      />
                      <span>{keyv}</span>
                    </div>
                  )
                }
              )}
            </>
          </ItemHolderHorizontal>
        ),
      }
    } else if (value.type === 'texts') {
      let tot_not_required = 0
      let tot_len = Object.keys(value.options).length
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderVertical>
            <>
              {Object.entries(value.options).map(
                ([keyv, valuev]: any, indexc: number) => {
                  if (chosenEditor.type === "inspiration" && !valuev.required) {
                    tot_not_required++;
                    if (tot_not_required === tot_len) {
                      requiredSectionChanged(key, false)
                      return;
                    }
                    return
                  }
                  return (
                    <div className={styles.textsContainer} key={indexc}>
                      <span>{keyv}</span>
                      <div style={{
                        display: "flex", width: "100%", alignItems: "center",
                        gap: "10px"

                      }}>
                        {typeof (valuev.is_active) === "boolean" &&
                          <input type="checkbox" title='active' onChange={(e: any) => { changeTextActive(key, keyv, valuev.is_active) }} checked={valuev.is_active} />}
                        <input
                          className={`${valuev.type === 'short'
                            ? styles.textShort
                            : styles.textLong
                            }`}
                          type="text"
                          style={{ width: "100%" }}
                          value={valuev.text}
                          onChange={(e: any) => {
                            setFirebaseState(key, {
                              key2: keyv,
                              data: e.target.value,
                              value: 'text',
                            })
                          }}
                        />
                      </div>
                      {isInspirationCreatorAndAdmin && (
                        <span>
                          <br />
                          <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, keyv, valuev.required) }} defaultChecked={valuev.required} />
                          <label htmlFor='required'> &nbsp; required</label>
                        </span>
                      )}
                    </div>
                  )
                }
              )}
              {
                // value.font_type &&
                // <div className={styles.textsContainer} key={indexc}>
                //   <span>{keyv}</span>
                //   <input
                //     className={`${valuev.type === 'short'
                //       ? styles.textShort
                //       : styles.textLong
                //       }`}
                //     type="text"
                //     value={valuev.text}
                //     onChange={(e: any) => {
                //       setFirebaseState(key, {
                //         key2: keyv,
                //         data: e.target.value,
                //         value: 'text',
                //       })
                //     }}
                //   />
                //   {isInspirationCreatorAndAdmin && (
                //     <span>
                //       <br />
                //       <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, keyv, valuev.required) }} defaultChecked={valuev.required} />
                //       <label htmlFor='required'> &nbsp; required</label>
                //     </span>
                //   )}
                // </div>
              }
            </>
          </ItemHolderVertical>
        ),
      }
    } else if (value.type === 'dropdown') {
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderVertical>
            <>
              <div className={styles.textsContainer}>
                <span>{key}</span>
                <Select
                  value={
                    firebaseState[key]['options'][firebaseState[key].selected]
                      .text
                  }
                  onChange={(item: any) => {
                    onDropdownSelectionChange(key, item)
                  }}
                >
                  {Object.keys(firebaseState[key].options).map(
                    (item: string, indexd: number) => {
                      const value = firebaseState[key].options[item]
                      return (
                        <Option value={item} key={indexd}>
                          {value.text}
                        </Option>
                      )
                    }
                  )}
                </Select>
              </div>
            </>
          </ItemHolderVertical>
        ),
      }
    } else if (value.type === 'ranges') {
      const tot_len = Object.keys(value.options).length
      let tot_not_required = 0
      obj = {
        title: key,
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderVertical>
            <>
              {Object.entries(value.options).map(
                ([keyv, valuev]: any, indexc: number) => {
                  if (chosenEditor.type === "inspiration" && !valuev.required) {
                    tot_not_required++;
                    if (tot_not_required === tot_len) {
                      requiredSectionChanged(key, false)
                      return;
                    }
                    return
                  }
                  return (
                    <div className={styles.textsContainer} key={indexc}>
                      <span>{keyv}</span>
                      {value.options[keyv]["buttons"] ?
                        <div style={{ display: "flex", width: "100%", justifyContent: "space-between" }}>
                          {Object.values(value.options[keyv].buttons).sort((a: any, b: any) => a.value - b.value).map((button: any, buttonIndex: number) => {
                            return (
                              <Button type="secondary-small" onClick={() => {
                                setFirebaseState(key, {
                                  key2: keyv,
                                  data: button.value,
                                  value: true,
                                })
                              }}
                                active={firebaseState[key]['options'][keyv].value === button.value}
                              >
                                {button.text}
                              </Button>
                            )
                          })}
                        </div>
                        :

                        <Slider
                          defaultValue={valuev.value}
                          onChange={(e: any) => {
                            setFirebaseState(key, {
                              key2: keyv,
                              data: e,
                              value: true,
                            })
                          }}
                          trackStyle={{
                            backgroundColor: valuev.color
                              ? valuev.color
                              : '#0C37F6',
                          }}
                          min={valuev.min}
                          max={valuev.max}
                          step={valuev.step}
                        />
                      }
                      {isInspirationCreatorAndAdmin && (
                        <span>
                          <br />
                          <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, keyv, valuev.required) }} defaultChecked={valuev.required} />
                          <label htmlFor='required'> &nbsp; required</label>
                        </span>
                      )}
                    </div>
                  )
                }
              )}
            </>
          </ItemHolderVertical>
        ),
      }
    }
    if (!obj) continue
    items.push(obj)
  }
  items.sort((a: any, b: any) => (a.order > b.order ? 1 : -1))
  return items
}
