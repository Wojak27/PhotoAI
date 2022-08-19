import { FC, useEffect, useState } from 'react'
import { AiOutlineCheck } from 'react-icons/ai'
import { FileUploader } from 'react-drag-drop-files'
import { Slider, Select } from 'antd'
import { ColorPicker } from './ColorPicker'

// Styles
import styles from '@styles/Editor.module.scss'
import { Button } from './artsifai_design'
import { ChosenEditorType, EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { changeTextActive, dropOnChange, onDropdownSelectionChange, requiredChanged, requiredSectionChanged, selectionOnClicked } from '@redux/editor.thunk'
import { useSelector } from 'react-redux'
import { setFirebaseState } from '@redux/editor.thunk'
import Image from 'next/image'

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
  defaultValue: boolean
  text: string
  props?: any
  onChange: (event: any) => void
}> = ({ defaultValue, text, props, onChange }) => {
  return (
    <div className={styles.checkboxHorizontal} {...props}>
      <input
        type="checkbox"
        defaultChecked={defaultValue}
        id={text.split(' ').join('-')}
        onChange={onChange}
      />
      <label htmlFor={text.split(' ').join('-')}>{text}</label>
    </div>
  )
}

export const MaxWidth1500px: FC<{ children?: any; props?: any, color?: string }> = ({
  children,
  props,
}) => {
  return (
    <div style={{ width: "100%", backgroundColor: props?.color ? props.color : "white", display: "inherit", justifyContent: "center" }}>
      <div className={styles.maxWidth1500px} {...props}>
        {children}
      </div>
    </div>
  )
}

export const MaxWidth1000px: FC<{ children?: any; props?: any, color?: string, style?: any }> = ({
  children,
  props,
  color,
  style
}) => {
  return (
    <div style={{ width: "100%", display: "flex", zIndex: color ? "1" : "0", justifyContent: "center", backgroundColor: color ? color : "white", backgroundSize: "cover", backdropFilter: "blur(10px)", }}>
      <div className={styles.maxWidth1500px} {...props} style={{ width: "1000px" }}>
        {children}
      </div>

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
  color?: any
  showColorPicker?: boolean
  onChangeColorCallback?: (color: any) => void
}> = ({ imageUrl, onClick, selected, title, computed, children, color, onChangeColorCallback, showColorPicker }) => {
  console.log("color", color, "selected", selected)
  return (
    <div style={{
      display: "flex", flexDirection: "column",
    }}>

      <div className={styles.imageSelectHolder}>
        <div
          className={`${styles.prefImageHolder} ${selected && styles.active} ${computed && styles.computed
            }`}
          style={{
            cursor: "pointer",
            backgroundColor: `${color ? color : !imageUrl ? "#ffffff" : "undefined"}`
          }}
          onClick={onClick}
        >
          <Image src={imageUrl ? imageUrl : "/b.jpg"} height={200} width={200} quality={1} priority={true} style={{
            boxShadow: "0px 0px 10px rgba(0,0,0,0.5) inset",
          }} />
          {selected && (
            <AiOutlineCheck
              color={'white'}
              style={{
                zIndex: '1000',
                height: '40%', width: '40%',
                position: 'absolute',
              }}
            />
          )}
        </div>
        <span className={`${styles.titleHolder} ${selected && styles.active}`}>
          {title && <span>{title}</span>}
        </span>
      </div>
      {
        color && selected && showColorPicker !== false &&
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
          {title && <span>{title}</span>}
          <ColorPicker
            color={color}
            onChange={
              onChangeColorCallback ?
                onChangeColorCallback :
                (color: any) => {
                  setFirebaseState("style", {
                    option1: "color",
                    data: color.hex,
                    value: true,
                  })
                }}
            onClose={(color: string) => {

            }}
          />
        </div>
      }
      {children}
    </div>
  )
}

export function EditorProperitesList(
  session: any,
  chosenEditor: ChosenEditorType,
  pageType: EditorMode,
) {
  const editorFirebaseState: any = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  let items: any = []
  const isInspirationCreatorAndAdmin = pageType === EDITOR_MODES.INSPIRATION_CREATOR && !!session
  for (const [key, value] of Object.entries(editorFirebaseState) as any) {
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
        title: "Foreground",
        icon: value.icon,
        order: value.order,
        children: (
          <ItemHolderVertical>
            {
              <>
                <div style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-evenly",
                  width: "100%",
                }}>


                  <ImageHolder
                    imageUrl={editorFirebaseState[key].options[editorFirebaseState[key].selected]?.image}
                    onClick={() => {
                      selectionOnClicked(key, "none")
                    }
                    }
                    selected={editorFirebaseState[key].selected !== "color"}
                    computed={false}
                    title={editorFirebaseState[key].options[editorFirebaseState[key].selected]?.styleName ? editorFirebaseState[key].options[editorFirebaseState[key].selected].styleName : "none"}
                  />
                  <>
                    {
                      editorFirebaseState[key]?.options?.color && chosenEditor.type === "inspiration" &&
                      editorFirebaseState[key]?.options?.color?.required
                      || editorFirebaseState[key]?.options?.color && chosenEditor.type !== "inspiration" &&
                      <div style={{
                        display: "flex", flexDirection: "column", alignItems: "center", gap: "10px",
                      }}>
                        <ImageHolder
                          color={editorFirebaseState["style"]?.options?.color?.value}
                          onClick={() => {
                            selectionOnClicked(key, "color")
                          }}
                          showColorPicker={false}
                          selected={editorFirebaseState[key].selected === "color"}
                          computed={false}
                          title={"color"}
                        >
                          {isInspirationCreatorAndAdmin && (
                            <span>
                              <br />
                              <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, "color", editorFirebaseState[key]?.options?.color.required) }} defaultChecked={editorFirebaseState[key]?.options?.color.required} />
                              <label htmlFor='required'> &nbsp; required</label>
                            </span>
                          )}
                        </ImageHolder>
                      </div>

                    }
                  </>
                </div>
                {
                  editorFirebaseState[key].selected !== "color" &&
                  <div style={{
                    display: "flex",
                    flexDirection: "column",
                  }}>
                    {value.checkbox && (
                      <CheckboxHorizontal
                        defaultValue={value.checkbox.value}
                        text={value.checkbox.text}
                        onChange={(e: any) => {
                          setFirebaseState(key, {
                            data: !value.checkbox.value,
                            checkbox: true,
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
                        if (tot_not_required === tot_len || tot_len === 1) {
                          requiredSectionChanged(key, false)
                          return;
                        }
                        if (child[0] === 'color') {
                          return
                        }
                        return (
                          // <div key={`${indexc}`} className={styles.listSubItem}>
                          //   {child}
                          // </div>
                          <ImageHolder
                            imageUrl={child[1].image}
                            onClick={() => {
                              selectionOnClicked(key, child[0])
                            }}
                            key={`${indexc}`}
                            selected={editorFirebaseState[key].selected === child[0]}
                            computed={
                              (key === 'style' || key === 'segmentation') &&
                              editorFirebaseState[key].options[child[0]]?.value && editorFirebaseState[key].options[child[0]]?.value !== ''
                            }
                            title={child[1].styleName ? child[1].styleName : child[0]}
                          >
                            {isInspirationCreatorAndAdmin && child[0] !== "none" && child[0] !== "color" && (
                              <span>
                                <br />
                                <input type="checkbox" title='required' id="reqired"
                                  onChange={(e: any) => { requiredChanged(key, child[0], child[1].required) }} defaultChecked={child[1].required} />
                                <label htmlFor='required'> &nbsp; required</label>
                              </span>
                            )}
                          </ImageHolder>
                        )
                      })}
                    </FlexRow>
                  </div>
                }
                {
                  editorFirebaseState[key].selected === "color" &&
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                    <ColorPicker
                      color={
                        editorFirebaseState[key].options[editorFirebaseState[key].selected].value
                      }
                      onChange={
                        (color: any) => {
                          setFirebaseState("style", {
                            option1: "color",
                            data: color.hex,
                            value: true,
                          })
                        }}
                      onClose={(color: string) => {

                      }}
                    />
                  </div>
                }
              </>
            }

          </ItemHolderVertical>
        ),
      }
    } else if (value.type === 'drop') {
      obj = {
        title: "Background",
        icon: value.icon,
        order: value.order,
        children: (
          <BackgroundMenu
            key={key}
            value={value}
          />
        ),
      }
    } else if (value.type === 'texts') {
      let tot_not_required = 0
      let tot_len = Object.keys(value.options).length
      obj = {
        title: "Text",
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
                  if (valuev.type === 'dropdown') {
                    return (
                      <div className={styles.textsContainer}>
                        <span>{keyv}</span>
                        <Select
                          value={
                            valuev['options'][valuev.selected]
                              ?.text
                          }
                          onChange={(item: any) => {
                            onDropdownSelectionChange(key, item)
                          }}
                        >
                          {Object.keys(valuev.options).map(
                            (item: string, indexd: number) => {
                              const value = valuev.options[item]
                              return (
                                <Option value={item} key={indexd}>
                                  <span style={{
                                    fontFamily: value.value
                                  }}>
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
                    <div className={styles.textsContainer} key={indexc}>
                      <span>{keyv}</span>
                      <div style={{
                        display: "flex",
                        width: "100%",
                        alignItems: "center",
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
                              option1: keyv,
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
            </>
          </ItemHolderVertical>
        ),
      }
    } else if (value.type === 'dropdown') {
      obj = {
        title: "Canvas size",
        icon: value.icon,
        order: value.order,
        children: (
          <SizePickerMenu key={key} />
        ),
      }
    } else if (value.type === 'ranges') {
      const tot_len = Object.keys(value.options).length
      let tot_not_required = 0
      obj = {
        title: key === "position" ? "Border" : "Adjustments",
        icon: value.icon,
        order: value.order,
        children: (
          <AdjustmentsMenu
            tot_not_required={tot_not_required}
            value={value}
            chosenEditor={chosenEditor}
            isInspirationCreatorAndAdmin={isInspirationCreatorAndAdmin}
            tot_len={tot_len} />
        ),
      }
    }
    if (!obj) continue
    items.push(obj)
  }
  items.sort((a: any, b: any) => (a.order > b.order ? 1 : -1))
  return items
}

const BackgroundMenu: React.FC<{ value: any }> = ({ value }) => {
  const key = "drop"
  const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  if (!firebaseState) return null

  return (
    <ItemHolderVertical>

      {Object.entries(value.options)
        .sort((a: any, b: any) =>
          (b[0] === "color") ? -1 :
            (b[0] === "original") ? 1 :
              0)
        .map((child: any, indexc: any) => {
          return (
            child[0] === "original" ? (
              <ImageHolder
                imageUrl={'https://picsum.photos/100/100'}
                onClick={() => {
                  selectionOnClicked(key, child[0])
                }}
                key={`${indexc}`}
                selected={firebaseState[key]?.selected === child[0]}
                title={child[0]}
              />
            ) : (
              child[0] === "svgurl" ?
                <>
                  <ImageHolder
                    imageUrl=''
                    onClick={() => {
                      setFirebaseState("background", {
                        option1: "svgurl",
                        data: {
                          ...child[1],
                          active: !child[1].active
                        },
                      })
                    }
                    }
                    key={`${indexc}`}
                    selected={child[1]?.active ? true : false}
                    title={"border"}
                  />
                </>
                :
                child[0] === 'color' ?
                  <ImageHolder
                    color={child[1].value || '#ffffff'}
                    onChangeColorCallback={(color: any) => {
                      selectionOnClicked(key, "color")
                      setFirebaseState("background", {
                        option1: "color",
                        data: color.hex,
                        value: true,
                      })
                    }}
                    onClick={() => {
                      selectionOnClicked(key, child[0])
                    }}
                    showColorPicker={false}
                    selected={firebaseState[key]?.selected === child[0]}
                    title={child[0]}
                  /> :
                  child[0] === "deeplab" ?
                    <ImageHolder
                      imageUrl={child[1].image}
                      onClick={() => {
                        if (child[1].value === "") {
                          selectionOnClicked("background", child[0])
                        }
                        setFirebaseState("background", {
                          option1: child[0],
                          data: {
                            ...child[1],
                            active: child[1].active === false ? true : false
                          },
                        })
                      }}
                      key={`${indexc}`}
                      selected={child[1].active ? true : false}
                      title={"Background Removal"}
                    />
                    :
                    child[0] !== "none" &&
                    <ImageHolder
                      imageUrl={child[1].value}
                      onClick={() => {
                        dropOnChange(key, child[0])
                        // selectionOnClicked(key, child[0])
                      }
                      }
                      key={`${indexc}`}
                      selected={firebaseState[key]?.selected === child[0]}
                      title={child[0]}
                    />
            )
          )
        })}
      {
        firebaseState[key]?.selected === "color" &&
        <ColorPicker
          color={
            firebaseState[key]?.options[firebaseState[key]?.selected].value
          }
          onChange={
            (color: any) => {
              setFirebaseState("background", {
                option1: "color",
                data: color.hex,
                value: true,
              })
            }}
          onClose={(color: string) => {
          }}
        />
      }
    </ItemHolderVertical>
  )
}


const SizePickerMenu: FC<{}> = ({ }) => {
  const key = "dropdown"
  const editorFirebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  console.log("editorFirebaseState", editorFirebaseState)
  return (
    <ItemHolderVertical>
      <>
        <div className={styles.textsContainer}>
          <span>{key}</span>
          <Select
            value={
              editorFirebaseState && editorFirebaseState[key] && editorFirebaseState[key].selected &&
              editorFirebaseState[key]['options'][editorFirebaseState[key].selected]
                .text
            }
            onChange={(item: any) => {
              onDropdownSelectionChange(key, item)
            }}
          >
            {editorFirebaseState[key] && Object.keys(editorFirebaseState[key].options).map(
              (item: string, indexd: number) => {
                const value = editorFirebaseState[key].options[item]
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
  )
}

const AdjustmentsMenu: FC<{
  value: any,
  chosenEditor: any,
  isInspirationCreatorAndAdmin: boolean
  tot_not_required: number,
  tot_len: number,
}> =
  ({ isInspirationCreatorAndAdmin, value, chosenEditor, tot_not_required, tot_len }) => {
    const key = "ranges"
    const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
    return (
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
                          <Button type="secondary-small"
                            style={{
                              fontFamily: "AlbertSans"
                            }}
                            onClick={() => {
                              setFirebaseState(key, {
                                option1: keyv,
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
                          option1: keyv,
                          data: e,
                          value: true,
                        })
                      }}
                      trackStyle={{
                        backgroundColor: valuev.color
                          ? valuev.color
                          : '#2596be',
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
    )
  }