import { event } from "@providers/gdpr_provider";
import {
  CheckboxHorizontal,
  FlexRow,
  ImageHolder,
  ItemHolderVertical,
} from './editor_menu_generator'
import styles from '@styles/Editor.module.scss'
import { FC, useEffect, useState } from 'react'
import { ColorPicker } from '@components/ColorPicker'
import { ACTIONS_EDITOR } from '@redux/actions';
import { onChangeTextActive, onSelectionBoxClicked, onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper';
import { useAppDispatch, useAppSelector } from '@redux/store';
import Div, { Slider } from "components/layout";
import { FormattedMessage } from "react-intl";
import { DB_FOREGROUND_TYPE, DB_StyleObjectType } from "_backend/functions/src/constants/DB_TYPES";
import { LocalizationReducerType, PriceType } from "@backend_types";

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
  const CURRENT_CANVAS_STATE = useAppSelector(
    state => state.editor.editorState.ACTIVE_EDITOR_STATE
  )
  const TEMPLATE_CANVAS_STATE = useAppSelector(
    state => state.editor.editorState.EDITOR_TEMPLATE
  )
  const key = 'style'
  const value: DB_FOREGROUND_TYPE | undefined = CURRENT_CANVAS_STATE?.style
  const rotate = CURRENT_CANVAS_STATE?.position.options.rotate
  const valuev = CURRENT_CANVAS_STATE?.texts.options.overlay
  const keyv = 'overlay'
  const keyvTitle = <FormattedMessage defaultMessage={'Text Overlay'} id={'editor.overlay'} />
  const originalColors = CURRENT_CANVAS_STATE?.style?.checkbox?.value
  const dispatch = useAppDispatch()

  const handleCloseColorPicker: any = () => {
    dispatch({ type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER, payload: false })
  }

  const getImageforID = (styleURL: string): string => {

    if (!originalColors) return styleURL
    if (originalColors) {
      return (
        styleURL.split('.')[0] +
        '_orig.' +
        styleURL.split('.')[1]
      )
    }
    return styleURL
  }

  const displayColorPicker: string | boolean = useAppSelector(
    state => state.editor.editorState?.displayColorPickerPopup
  )

  const handleShowColorPicker = (picker_id: string) => {
    dispatch({
      type: ACTIONS_EDITOR.SET_DISPLAY_COLOR_PICKER,
      payload: picker_id,
    })
  }

  const [showColorPicker, setShowColorPicker] = useState<boolean>(false)
  const localization: LocalizationReducerType = useAppSelector((state) => state.localization)
  if (!value) return null
  return (
    <ItemHolderVertical>
      <div className={styles.textsContainer}>
        <Slider
          defaultValue={0}
          value={rotate?.value || 0}
          title={
            <FormattedMessage
              defaultMessage={'Rotate image'}
              id={'editor.rotate'}
            />
          }
          onChange={(e: any) => {
            onSet_Current_Local_EditorState('position', {
              option1: 'rotate',
              data: e,
              value: true,
            })
          }}
          min={rotate?.min || 0}
          max={rotate?.max || 100}
          step={rotate?.step || 10}
        />
      </div>
      <div className={styles.textsContainer}>
        <span>
          <FormattedMessage
            defaultMessage={'Pick Foreground'}
            description={'Pick Foreground description'}
            /></span>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-evenly',
          width: '100%',
        }}
      >
        {
          value.selected !== "color" &&
          <ImageHolder
            imageUrl={(value.options[value.selected] as DB_StyleObjectType)?.value}
            onClick={() => {
              event("style_clicked", {
                category: "Editor engagement",
                label: "Clicked on style: " + key + " " + "original image",
                title: key + " " + "original image"
              });
              onSelectionBoxClicked(key, "painting" )
            }}
            selected={value.selected !== 'color'}
            title={
              (value.options[value.selected] as DB_StyleObjectType)?.styleName || 'none'
            }
            currencies={getStylePrice(value.options[value.selected] as DB_StyleObjectType, localization)}
          />}
        {
          value.selected === "color" &&
          <ImageHolder
            imageUrl={value.selected === "color" && (value.options["painting"] as DB_StyleObjectType).value || undefined}
            onClick={() => {
              event("style_clicked", {
                category: "Editor engagement",
                label: "Clicked on style: " + key + " " + "original image",
                title: key + " " + "original image"
              });
              onSelectionBoxClicked(key, 'painting')
            }}
            showColorPicker={true}
            color={value.options["color"].value}
            selected={value.selected !== 'color'}
            title={
              <FormattedMessage
                defaultMessage={'Style'}
                id={'editor.style'}
              />
            }
          />}
        <>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <ImageHolder
              color={value.options?.color?.value}
              onClick={() => {
                event("style_clicked", {
                  category: "Editor engagement",
                  label: "Clicked on style: " + key + " " + "color",
                  title: key + " " + "color"
                });
                onSelectionBoxClicked(key, 'color')
              }}
              showColorPicker={false}
              selected={value.selected === 'color'}
              title={
                <FormattedMessage
                  defaultMessage={'Color'}
                  description={'Color text'}
                />
              }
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
      {value.selected !== 'color' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {value.checkbox && (
            <>
              <CheckboxHorizontal
                defaultValue={value.checkbox.value}
                text={<FormattedMessage defaultMessage="Use Original Colors" description="Style menu checkbox text for using the original Colors" />}
                id={"use-original-colors"}
                onChange={(e: any) => {
                  onSet_Current_Local_EditorState(key, {
                    data: !value.checkbox.value,
                    checkbox: true,
                  })
                }}
              />
              <div style={{ fontSize: "16px" }}>
                <FormattedMessage defaultMessage="Use images original color with the style" description="Style menu checkbox text for using the original Colors" />
              </div>
              &nbsp;
            </>
          )}
          <FlexRow>
            {Object.entries(value.options).map((child: any, indexc: any) => {
              if(!child[1]) return
              if (child[0] === 'color') {
                return
              }
              // if(TEMPLATE_CANVAS_STATE?.inspirationID && CURRENT_CANVAS_STATE?.inspirationID && 
              //   TEMPLATE_CANVAS_STATE.inspirationID === CURRENT_CANVAS_STATE.inspirationID &&
              //   (child[0] === 'none' && TEMPLATE_CANVAS_STATE.style.selected !== "none"  || child[0] !== 'none' && !child[1].value)
              //   ){
              //     // Do not display styles that are not available in the template (not computed most likely)
              //     // Do not display 'none' style (original image) if it is not available in the template
              //     return
              //   }
              if(TEMPLATE_CANVAS_STATE?.inspirationID === CURRENT_CANVAS_STATE?.inspirationID && !CURRENT_CANVAS_STATE?.projectID && child[0] === 'none'){
                return
              }
              return (
                <ImageHolder
                  imageUrl={child[1] ? child[1]?.thumb ? getImageforID(child[1]?.value).replace("thumb", "mini_thumb") : child[1]?.value ? (!!child[1].styleID ? getImageforID(child[1].value) : child[1]?.value) : child[1]?.image : ""}
                  currencies={child[1]?.currencies}
                  onClick={() => {
                    event("style_clicked", {
                      category: "Editor engagement",
                      label: "Clicked on style: " + key + " " + child[0],
                      title: key + " " + child[0]
                    });
                    onSelectionBoxClicked(key, child[0])
                  }}
                  key={`${indexc}`}
                  selected={value.selected === child[0]}
                  computed={
                    (key === 'style' || key === 'segmentation') &&
                    !!(value.options[child[0]] as DB_StyleObjectType).value
                  }
                  title={child[1].styleName ? child[1].styleName : child[0]}
                  isLoading={child[0] !== 'none' && !child[1].value}
                ></ImageHolder>
              )
            })}
          </FlexRow>
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <ColorPicker
          color={value.options.color?.value || "#fff"}
          onChange={(color: any) => {
            onSet_Current_Local_EditorState('style', {
              option1: 'color',
              data: color.hex,
              value: true,
            })
          }}
          show={value.selected === 'color'}
          onClose={(color: string) => { }}
        />
        <Div
          className={styles.textsContainer}
          style={{
            fontFamily: "Arial",
          }}
          show={value.selected === 'color'}
        >
          <span>{keyvTitle}</span>
          <div
            style={{
              display: 'flex',
              width: '100%',
              alignItems: 'center',
              gap: '1px',
            }}
          >
            <input
              className={`${styles.textLong}`}
              disabled={!valuev?.is_active}
              type="text"
              style={{
                width: '100%',
                fontFamily:
                  (value.options[value.selected] as DB_StyleObjectType)?.value,
              }}
              value={valuev?.text}
              onChange={(e: any) => {
                onSet_Current_Local_EditorState('texts', {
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
                background: `${valuev?.color || 'black'}`,
                cursor: 'pointer',
              }}
              onClick={() => {
                setShowColorPicker(true)
              }}
            />
            <Div style={popover} show={showColorPicker}>
              {/* @ts-ignore */}
              <div style={cover} onClick={handleCloseColorPicker} />
              <ColorPicker
                color={valuev?.color}
                onChange={(e: any) => {
                  onSet_Current_Local_EditorState('texts', {
                    option1: keyv,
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
                  onChangeTextActive('texts', keyv, valuev?.is_active || false)
                }}
                checked={valuev?.is_active}
              />
            )}
          </div>

          {/* <span>
                  <input type="checkbox" title='required' id="reqired" onChange={(e: any) => {  }} defaultChecked={valuev.required} />
                  <label htmlFor='required'> &nbsp; Active</label>
                </span> */}
        </Div>
      </div>
    </ItemHolderVertical>
  )

  function getStylePrice(value:DB_StyleObjectType, localization:LocalizationReducerType): PriceType | undefined {
    if(!value) return undefined
    if(!value.currencies) return undefined
    if(!value.currencies[localization.currency]) {
      value.currencies[localization.currency] = value.currencies["SEK"] * localization.rates[`SEK_${localization.currency}`].rate
    }
    return value.currencies
  }
}
export default ForegroundMenu
