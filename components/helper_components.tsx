import { FC, useEffect, useState } from 'react'
import { AiOutlineCheck } from 'react-icons/ai'
import { FileUploader } from 'react-drag-drop-files'
import { Select, Spin } from 'antd'
import { ColorPicker } from './ColorPicker'
import Loader from 'react-loaders'
import { GridLoader } from "react-spinners"

// Styles
import styles from '@styles/Editor.module.scss'
import { Button, GalleryItemComponent } from './artsifai_design'
import { ChosenEditorType, EditorMode } from '@/types/componentTypes'
import { EDITOR_MODES } from '@constants/projectConstants'
import { changeTextActive, dropOnChange, onDropdownSelectionChange, requiredChanged, requiredSectionChanged, selectionOnClicked } from '@redux/editor.thunk'
import { useDispatch, useSelector } from 'react-redux'
import { setFirebaseState } from '@redux/editor.thunk'
import Image from 'next/image'
import css_consts from '@styles/ArtsifaiDesign.module.scss'
import Div, { Slider } from './layout'
import { ACTIONS_EDITOR } from '@redux/types'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'

const { Option } = Select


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
    let obj = {}
    if (value?.type === 'position' || value?.type === 'metadata') {
      continue
    } else if (key === 'style') {
      obj = {
        title: "Foreground",
        icon: value.icon,
        order: value.order,
        children: (
          <ForegroundMenu />
        ),
      }
    } else if (key === 'background') {
      obj = {
        title: "Background",
        icon: value.icon,
        order: value.order,
        children: (
          <BackgroundMenu />
        ),
      }
    } else if (key === 'texts') {
      obj = {
        title: "Text",
        icon: value.icon,
        order: value.order,
        children: (
          <TextMenu />
        ),
      }
    } else if (key === 'dropdown') {
      obj = {
        title: "Canvas size",
        icon: value.icon,
        order: value.order,
        children: (
          <SizePickerMenu key={key} />
        ),
      }
    } else if (key === 'position') {
      obj = {
        title: "Border",
        icon: value.icon,
        order: value.order,
        children: (
          <PositionMenu />
        ),
      }
    }
    else if (key === 'adjustments') {
      obj = {
        title: "Adjustments",
        icon: value.icon,
        order: value.order,
        children: (
          <AdjustmentsMenu />
        ),
      }
    }
    if (!obj) continue
    items.push(obj)
  }
  items.sort((a: any, b: any) => (a.order > b.order ? 1 : -1))
  return items
}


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

const ForegroundMenu: FC<{}> = () => {

  const editorFirebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  const key = "style"
  const value = editorFirebaseState[key]
  const rotate = editorFirebaseState.position.options.rotate
  const valuev = editorFirebaseState.texts.options.overlay
  const keyv = "overlay"
  const keyvTitle = "Text overlay"
  const dispatch = useDispatch()

  const handleCloseColorPicker: any = () => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
  };


  const displayColorPicker: string = useSelector((state: any) => state.editor.editorState.displayColorPicker)

  const handleShowColorPicker = (picker_id: string) => {
    console.log("handle show picker : ", picker_id)
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: picker_id })
  };
  if (!value) return null
  return (
    <ItemHolderVertical>
      <div className={styles.textsContainer}>
        <span>Rotate image</span>
        <Slider
          defaultValue={rotate.value}
          onChange={(e: any) => {
            setFirebaseState("position", {
              option1: "rotate",
              data: e,
              value: true,
            })
          }}
          min={rotate.min}
          max={rotate.max}
          step={rotate.step}
        />
      </div>
      <div className={styles.textsContainer}>
        <span>Pick style</span>
      </div>
      <div style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-evenly",
        width: "100%",
      }}>
        <ImageHolder
          imageUrl={value.options[value.selected]?.image}
          onClick={() => {
            selectionOnClicked(key, "none")
          }
          }
          selected={value.selected !== "color"}
          title={value.options[value.selected]?.styleName ? value.options[value.selected].styleName : "none"}
        />
        <>
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: "10px",
          }}>
            <ImageHolder
              color={value.options?.color?.value}
              onClick={() => {
                selectionOnClicked(key, "color")
              }}
              showColorPicker={false}
              selected={value.selected === "color"}
              title={"color"}
            >
              {/* <span>
                    <br />
                    <input type="checkbox" title='required' id="reqired" onChange={(e: any) => { requiredChanged(key, "color", value.options?.color.required) }} defaultChecked={editorFirebaseState[key]?.options?.color.required} />
                    <label htmlFor='required'> &nbsp; required</label>
                  </span> */}
            </ImageHolder>
          </div>
        </>
      </div>
      {
        value.selected !== "color" &&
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
              if (child[0] === 'color') {
                return
              }
              const inactive = !child[1].value
              return (
                // <div key={`${indexc}`} className={styles.listSubItem}>
                //   {child}
                // </div>
                <ImageHolder
                  imageUrl={child[1].value ? child[1].value : child[1].image}
                  onClick={() => {
                    if (inactive) {
                      return
                    }
                    selectionOnClicked(key, child[0])
                  }}
                  key={`${indexc}`}
                  selected={value.selected === child[0]}
                  computed={
                    (key === 'style' || key === 'segmentation') &&
                    value.options[child[0]]?.value && value.options[child[0]]?.value !== ''
                  }
                  title={child[1].styleName ? child[1].styleName : child[0]}
                  isLoading={child[0] !== "none" && !child[1].value}
                >
                  {/* {child[0] !== "none" && child[0] !== "color" && (
                    <span>
                      <br />
                      <input type="checkbox" title='required' id="reqired"
                        onChange={(e: any) => { requiredChanged(key, child[0], child[1].required) }} defaultChecked={child[1].required} />
                      <label htmlFor='required'> &nbsp; required</label>
                    </span>
                  )} */}
                </ImageHolder>
              )
            })}
          </FlexRow>
        </div>
      }
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <ColorPicker
          color={
            value.options[value.selected].value
          }
          onChange={
            (color: any) => {
              setFirebaseState("style", {
                option1: "color",
                data: color.hex,
                value: true,
              })
            }}
          show={value.selected === "color"}
          onClose={(color: string) => {

          }}
        />
        <Div className={styles.textsContainer}
          style={{
            fontFamily: value.value
          }}
          show={value.selected === "color"}
        >
          <span>{keyvTitle}</span>
          <div style={{
            display: "flex",
            width: "100%",
            alignItems: "center",
            gap: "1px"

          }}>

            <input
              className={`${valuev.type === 'short'
                ? styles.textShort
                : styles.textLong
                }`}
              disabled={!valuev.is_active}
              type="text"
              style={{ width: "100%", fontFamily: value.options?.fontfamily?.options[value.options?.fontfamily?.selected].value }}
              value={valuev.text}
              onChange={(e: any) => {
                setFirebaseState("texts", {
                  option1: keyv,
                  data: e.target.value,
                  value: 'text',
                })
              }}
            />
            <div style={
              {
                width: '50px',
                height: '42px',
                borderRadius: '8px',
                border: "1px solid transparent",
                padding: '0px',
                margin: '0px',
                transform: 'translateX(-20px)',
                zIndex: '0',
                background: `${valuev.color || "black"}`,
                cursor: 'pointer',
              }
            }
              onClick={() => {
                handleShowColorPicker(keyv)
              }}
            />
            <Div style={popover} show={displayColorPicker === keyv}>
              {
                      /* @ts-ignore */}
              <div style={cover} onClick={handleCloseColorPicker} />
              <ColorPicker color={valuev.color} onChange={(e: any) => {
                setFirebaseState("texts", {
                  option1: keyv,
                  data: e.hex,
                  value: 'color',
                })
              }} onClose={handleCloseColorPicker} show={true} />
            </Div>

            {true &&
              <input type="checkbox" title='active' onChange={(e: any) => {

                changeTextActive("texts", keyv, valuev.is_active)
              }} checked={valuev.is_active} />}
          </div>

          {/* <span>
                  <input type="checkbox" title='required' id="reqired" onChange={(e: any) => {  }} defaultChecked={valuev.required} />
                  <label htmlFor='required'> &nbsp; Active</label>
                </span> */}
        </Div>
      </div>
    </ItemHolderVertical>
  )
}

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

  const key = "texts"
  const value = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE.texts)
  const displayColorPicker: string = useSelector((state: any) => state.editor.editorState.displayColorPicker)
  const dispatch = useDispatch()

  const handleShowColorPicker = (picker_id: string) => {
    console.log("handle show picker : ", picker_id)
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: picker_id })
  };

  const handleCloseColorPicker: any = () => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
  };

  const handleChooseColor: any = (color: string) => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
    // setFirebaseState(key, {
    //   data: color,
    //   value: true,
    // })
  };


  return (
    <ItemHolderVertical>
      <>
        {Object.entries(value.options).map(
          ([keyv, valuev]: any, indexc: number) => {
            if (keyv === "overlay") return null
            if (valuev.type === 'dropdown') {
              return (
                <div className={styles.textsContainer}>
                  <span>{keyv}</span>
                  <Select
                    bordered={false}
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
              <div className={styles.textsContainer} key={indexc}
                style={{
                  fontFamily: value.value
                }}
              >
                <span>{keyv}</span>
                <div style={{
                  display: "flex",
                  width: "100%",
                  alignItems: "center",
                  gap: "1px"

                }}>

                  <input
                    className={`${valuev.type === 'short'
                      ? styles.textShort
                      : styles.textLong
                      }`}
                    disabled={typeof valuev.is_active === "boolean" ? !valuev.is_active : !valuev.required}
                    type="text"
                    style={{ width: "100%", fontFamily: value.options.fontfamily.options[value.options.fontfamily.selected].value }}
                    value={valuev.text}
                    onChange={(e: any) => {
                      setFirebaseState(key, {
                        option1: keyv,
                        data: e.target.value,
                        value: 'text',
                      })
                    }}
                  />
                  <div style={
                    {
                      width: '50px',
                      height: '42px',
                      borderRadius: '8px',
                      border: "1px solid transparent",
                      padding: '0px',
                      margin: '0px',
                      transform: 'translateX(-20px)',
                      zIndex: '0',
                      background: `${valuev.color || "black"}`,
                      cursor: 'pointer',
                    }
                  }
                    onClick={() => {
                      handleShowColorPicker(keyv)
                    }}
                  />
                  <Div style={popover} show={displayColorPicker === keyv}>
                    {
                      /* @ts-ignore */}
                    <div style={cover} onClick={handleCloseColorPicker} />
                    <ColorPicker color={valuev.color} onChange={(e: any) => {
                      setFirebaseState(key, {
                        option1: keyv,
                        data: e.hex,
                        value: 'color',
                      })
                    }} onClose={handleCloseColorPicker} show={true} />
                  </Div>

                  {true &&
                    <input type="checkbox" title='active' onChange={(e: any) => {

                      if (valuev.is_active) {
                        changeTextActive(key, keyv, valuev.is_active)
                      } else {
                        requiredChanged(key, keyv, valuev.required)
                      }
                    }} checked={valuev.is_active === true ? valuev.is_active : valuev.required} />}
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

const BackgroundMenu: React.FC<{}> = () => {
  const key = "background"
  const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  const value = firebaseState[key]
  if (!value) return null

  const getName = (key: string) => {
    switch (key) {
      case "deeplab":
        return "Remove background"
      case "original":
        return "Original Background"
      case "color":
        return "Color Background"
      case "background1":
        return "Search image"
      case "svgurl":
        return "Foreground Border"
    }
  }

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
                imageUrl={firebaseState.style.options.none.value}
                onClick={() => {
                  selectionOnClicked(key, child[0])
                }}
                key={`${indexc}`}
                selected={firebaseState[key]?.selected === child[0]}
                title={getName(child[0])}
              />
            ) : (
              child[0] === "svgurl" ?
                <>
                  <ImageHolder
                    imageUrl={"/svg_mask_background.jpg"}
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
                    title={getName(child[0])}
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
                    title={getName(child[0])}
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
                      title={getName(child[0])}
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
                      title={getName(child[0])}
                    />
            )
          )
        })}
      <ColorPicker
        show={firebaseState[key]?.selected === "color"}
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
    </ItemHolderVertical>
  )
}


const SizePickerMenu: FC<{}> = ({ }) => {
  const key = "dropdown"
  const editorFirebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
  console.log("editorFirebaseState", editorFirebaseState)

  const router = useRouter()

  const editFinalInspiration = (item: any) => {
    console.log("Going to edit inspiration:", item.data.inspirationID)
    router.push(ROUTER_PATH.SAVED_CREATOR + "/projectID=" + item.data.inspirationID).then(() => {
    })
  }
  const inspirationRow = useSelector((state: any) => state.editor.editorState.inspirationsRow)

  return (
    <ItemHolderVertical>
      <>
        <div className={styles.textsContainer}>
          {/* <span>{key}</span> */}
          <span
            style={{
              marginBottom: "10px",
            }}
          >
            Size
          </span>
          <Select
            dropdownStyle={{
              borderRadius: "10px",
            }}
            bordered={false}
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
          <span
            style={{
              marginBottom: "10px",
              marginTop: "10px"
            }}
          >
            Other inspirations:
          </span>
          <Div
            style={{
              flex: "1",
              width: "100%",
              paddingTop: "15px",
              display: "inline",
              overflowX: "auto",
              overflowY: "hidden",
              whiteSpace: "nowrap",
            }}
            className={styles.inspirationSuggestionsContainer}
          >
            {
              inspirationRow &&
              Object.values(inspirationRow).map((item: any, index: number) => {
                console.log("Item:", item)
                return (
                  <div style={{
                    display: "inline-block",
                    marginRight: "20px"
                  }}>
                    <GalleryItemComponent item={item} maxSize={200} key={1} inEditorCallback={editFinalInspiration}
                      dataTestid="index_page_gallery_item"
                    />
                  </div>
                )
              })
            }
          </Div>
        </div>
      </>
    </ItemHolderVertical>
  )
}

const PositionMenu: FC<{}> =
  () => {
    const key = "position"
    const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
    const value = firebaseState[key]
    if (!value) return null

    const getRowName = function (row_id: string) {
      switch (row_id) {
        case "borderSize":
          return "Border"
        case "rotate":
          return "Image rotation"
      }
    }
    return (
      <ItemHolderVertical>
        <>
          {Object.entries(value.options).map(
            ([keyv, valuev]: any, indexc: number) => {
              if (keyv !== "borderSize") {
                return
              }
              return (
                <div className={styles.textsContainer} key={indexc}>
                  <span>{getRowName(keyv)}</span>
                  {value.options[keyv]["buttons"] ?
                    <div style={{ display: "flex", width: "100%", flexWrap: "wrap", justifyContent: "space-between" }}>
                      {Object.values(value.options[keyv].buttons).sort((a: any, b: any) => a.value - b.value).map((button: any, buttonIndex: number) => {
                        return (
                          <Button type="secondary-small"
                            style={{
                              fontFamily: "AlbertSans",
                              color: firebaseState[key]?.options[keyv].value === button.value ? "white" : styles.primaryColor,
                              border: `1px solid #023047`,
                            }}
                            onClick={() => {
                              setFirebaseState(key, {
                                option1: keyv,
                                data: button.value,
                                value: true,
                              })
                            }}
                            active={firebaseState[key]?.options[keyv].value === button.value}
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
                      min={valuev.min}
                      max={valuev.max}
                      step={valuev.step}
                    />
                  }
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

const AdjustmentsMenu: FC<{}> =
  () => {
    const key = "adjustments"
    const firebaseState = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE)
    const value = firebaseState.adjustments
    return (
      <ItemHolderVertical>
        <>
          {Object.entries(value.options).map(
            ([keyv, valuev]: any, indexc: number) => {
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
                            active={firebaseState[key]?.options[keyv].value === button.value}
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
                      min={valuev.min}
                      max={valuev.max}
                      step={valuev.step}
                    />
                  }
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
  isLoading?: boolean
}> = ({ imageUrl, onClick, selected, title, computed, children, color, onChangeColorCallback, showColorPicker, isLoading }) => {
  console.log("color", color, "selected", selected)
  return (
    <div style={{
      display: "flex", flexDirection: "column",
    }}>

      <div className={styles.imageSelectHolder}>
        <div
          className={`${styles.prefImageHolder} ${(selected || isLoading || true) && styles.active} ${!computed && styles.notcomputed
            } ${computed && styles.computed
            }`}
          style={{
            cursor: "pointer",
            backgroundColor: `${color ? color : !imageUrl ? "#ffffff" : "undefined"}`
          }}
          onClick={onClick}
        >
          <Image src={imageUrl ? imageUrl : "/b.jpg"} height={200} width={200} quality={1} priority={true} style={{
            boxShadow: "0px 0px 10px rgba(0,0,0,0.5) inset",
          }}
            layout={"fill"}
            objectFit={"cover"}
          />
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
          {isLoading && (
            < GridLoader color={"#ffffff"} />
          )}

        </div>
        <span className={`${styles.titleHolder} ${selected && styles.active}`}>
          {title && <span>{title}</span>}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <ColorPicker
          color={color}
          show={color && selected && showColorPicker !== false}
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
      {children}
    </div>
  )
}

