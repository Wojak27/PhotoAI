import { CSSProperties, FC, ReactNode, useEffect, useState } from 'react'
import { Select } from 'antd'
import { ColorPicker } from '@components/ColorPicker'
import { GridLoader } from 'react-spinners'

// Styles
import styles from '@styles/Editor.module.scss'
import { ArtOutlineCheckIcon } from '../../../artsifai_design/artsifai_icons'
import ForegroundMenu from './foreground_menu'
import TextMenu from './text_menu'
import BackgroundMenu from './background_menu'
import AddToCartMenu from './add_to_cart_menu'
import AdjustmentsMenu from './adjustments_menu'
import BorderMenu from './border_menu'
import { PriceType, LocalizationReducerType } from '@backend_types'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { onSet_Current_Local_EditorState } from '@redux/helper_functions/editor.helper'
import { useAppSelector } from '@redux/store'
import { FormattedMessage } from 'react-intl'
import React from 'react'
import { ALLOWED_PUBLIC_EDITOR_PROPERTIES, EDITOR_MODES } from '@constants/projectConstants'
import { debug } from 'console'

const { Option } = Select

const menuItems = [
  "style",
  "background",
  "dropdown",
  "texts",
  "position",
  "adjustments"
]

export function EditorMenuGenerator(
  editorFirebaseState: any
) {
  let items: any = []
  const mode = useAppSelector((state) => state.editor.pageState.mode)
  // debugger
  const [isAdmin, setIsAdmin] = useState<boolean>(false)
  
  useEffect(() => {
    const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
    setIsAdmin(isAdmin)
  }, [mode])
  if (!editorFirebaseState) return
  for (const [key, value] of Object.entries(editorFirebaseState) as any) {
    if (!menuItems.includes(key)) continue
    let obj = {}
    if (value?.type === 'position' || value?.type === 'metadata') {
      continue
    } else if (!ALLOWED_PUBLIC_EDITOR_PROPERTIES.includes(key) && !isAdmin) {
      continue
    } else if (key === 'style') {
      obj = {
        title: <FormattedMessage
          defaultMessage="Foreground"
          description="Editor menus Header text"
        />,
        icon: value.icon,
        order: value.order,
        children: <ForegroundMenu />,
      }
    } else if (key === 'background') {
      obj = {
        title: <FormattedMessage
          defaultMessage="Background"
          description="Editor menus Header text"
        />,
        icon: value.icon,
        order: value.order,
        children: <BackgroundMenu />,
      }
    } else if (key === 'texts') {
      obj = {
        title: <FormattedMessage
          defaultMessage="Text"
          description="Editor menus Header text"
        />,
        icon: value.icon,
        order: value.order,
        children: <TextMenu />,
      }
    } else if (key === 'dropdown') {
      obj = {
        title: 'Canvas size',
        icon: value.icon,
        order: value.order,
        children: <AddToCartMenu key={key} />,
      }
    } else if (key === 'position') {
      obj = {
        title: <FormattedMessage
          defaultMessage="Border"
          description="Editor menus Header text"
        />,
        icon: value.icon,
        order: value.order,
        children: <BorderMenu />,
      }
    } else if (key === 'adjustments') {
      obj = {
        title: <FormattedMessage
          defaultMessage="Adjustments"
          description="Editor menus Header text"
        />,
        icon: value.icon,
        order: value.order,
        children: <AdjustmentsMenu />,
      }
    }
    if (!obj) continue
    items.push(obj)
  }
  items.sort((a: any, b: any) => (a.order > b.order ? 1 : -1))
  return items
}

export const FlexRow: FC<{ children?: any; props?: any; show?: boolean }> = ({
  children,
  props,
  show,
}) => {
  return (
    <>
      {show !== false ? (
        <div className={styles.flexRow} {...props}>
          {children}
        </div>
      ) : (
        ''
      )}
    </>
  )
}

export const CheckboxHorizontal: FC<{
  defaultValue: boolean
  text: string | ReactNode
  id: string
  props?: any
  onChange: (event: any) => void
}> = ({ defaultValue, text, props, onChange, id }) => {
  return (
    <div className={styles.checkboxHorizontal} {...props}>
      <input
        type="checkbox"
        defaultChecked={defaultValue}
        id={id}
        onChange={onChange}
      />
      <label htmlFor={id}>{text}</label>
    </div>
  )
}

export const MaxWidth1500px: FC<{
  children?: any
  props?: any
  color?: string
  styleContainer?: any
  backgroundImage?: boolean
  classNameBackground?: any
  classNameContainer?: any
}> = ({ children, props, color, styleContainer, backgroundImage, classNameBackground }) => {
  return (
    <div
      className={classNameBackground}
      style={{
        width: '100%',
        display: "flex",
        zIndex: color ? '1' : '0',
        justifyContent: 'center',
        backgroundColor: color ? color : 'inherit',
        backgroundImage: backgroundImage ? 'url(/background_pattern.png)' : '',
        backgroundSize: '100px',
        backgroundBlendMode: 'lighten',
      }}
    >
      <div
        className={`${styles.maxWidth1500px} ${styles.classNameContainer}`}
        {...props}
        style={{ width: '1500px', ...styleContainer, maxWidth: "100% !important" }}
      >
        {children}
      </div>
    </div>
  )
}

export const MaxWidth700px: FC<{
  children?: any
  props?: any
  color?: string
  style?: any
}> = ({ children, props, color, style }) => {
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        zIndex: color ? '1' : '0',
        justifyContent: 'center',
        backgroundColor: color ? color : 'inherit',
        backgroundSize: 'cover',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        className={styles.maxWidth700px}
        {...props}
        style={{ width: '700px' }}
      >
        {children}
      </div>
    </div>
  )
}


export const Section: FC<{
  children?: any
  props?: any
  style_Container?: any
  width_container?: string | number
  width_background?: string | number
  backgroundImage?: boolean
  className_Background?: any
  className_Container?: any
}> = ({ children, props, style_Container: styleContainer, backgroundImage, className_Background, className_Container, width_background = "100%", width_container = "1200px" }) => {
  return (
    <div
      className={className_Background}
      style={{
        width: width_background,
        display: "flex",
        zIndex: 0,
        justifyContent: 'center',
        backgroundImage: backgroundImage ? 'url(/background_pattern.png)' : '',
        backgroundSize: '100px',
        backgroundBlendMode: 'lighten',
      }}
    >
      <div
        className={`${styles.maxWidth1500px} ${styles.classNameContainer} ${className_Container}`}
        {...props}
        style={{ width: width_container, maxWidth: "100% !important", ...styleContainer }}
      >
        {children}
      </div>
    </div>
  )
}

export const ItemHolderHorizontal: FC<{ children?: any }> = ({ children }) => {
  return <div className={styles.editorItemContentHorizontal}>{children}</div>
}

export const ItemHolderList: FC<{ children?: any, className?: string, style?: CSSProperties }> = ({ children, className, style }) => {
  return <div className={`flex flex-col w-full justify-start place-items-start ${className}`} style={style}>{children}</div>
}

export const ItemHolderVertical: FC<{ children?: any, style?: CSSProperties, className?: string }> = ({ children, style, className }) => {
  return <div className={`${styles.editorItemContentVertical} ${className}`} style={{ ...style }}>{children}</div>
}

type ImageHolderProps = {
  onClick: (e: any) => void,
  selected: boolean,
  title?: ReactNode,
  computed?: boolean,
  children?: any,
  imageUrl?: string,
  color?: any,
  showColorPicker?: boolean,
  onChangeColorCallback?: (color: any) => void,
  isLoading?: boolean,
  currencies?: PriceType,
  imageSize?: number
}

function ImageHolderNoMemo({
  onClick,
  selected,
  title,
  computed,
  children,
  imageUrl,
  color,
  showColorPicker,
  onChangeColorCallback,
  isLoading,
  currencies,
  imageSize }: ImageHolderProps
) {
  // console.log('color', color, 'selected', selected)
  // console.log("Style price: ", currencies)
  const localization: LocalizationReducerType = useAppSelector((state: RootReducerType) => state.localization)
  useEffect(() => {
    console.log("Re-render ImageHolder")
  })
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div className={styles.imageSelectHolder}>
        <div
          className={`${styles.prefImageHolder} ${(selected || isLoading || true) && styles.active
            } ${!computed && styles.notcomputed} ${computed && styles.computed}`}
          style={{
            cursor: 'pointer',
            backgroundColor: `${color ? color : !imageUrl ? '#ffffff' : '#ffffff'}`,
            position: "relative",
          }}
          onClick={onClick}
        >
          {
            imageUrl &&
            <img
              src={imageUrl}
              height={imageSize || 200}
              width={imageSize || 200}
              style={{
                boxShadow: '0px 0px 10px rgba(0,0,0,0.5) inset',
                objectFit: 'cover',
              }}
            />
          }
          {selected && (
            <ArtOutlineCheckIcon
              color={'white'}
              style={{
                zIndex: '1',
                height: '40%',
                width: '40%',
                position: 'absolute',
              }}
            />
          )}
          <span style={{ position: "absolute" }}>
            {isLoading && <GridLoader color={'#ffffff'} />}
          </span>
        </div>
        <span className={`${styles.titleHolder} ${selected && styles.active}`}>
          {title && <div>{title}</div>}
          {/* {currencies && <div>+{currencies[localization.currency]}{localization.currency}</div>} */}
        </span>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <ColorPicker
          color={color}
          show={color && selected && showColorPicker !== false}
          onChange={
            onChangeColorCallback
              ? onChangeColorCallback
              : (color: any) => {
                onSet_Current_Local_EditorState('style', {
                  option1: 'color',
                  data: color.hex,
                  value: true,
                })
              }
          }
          onClose={(color: string) => { }}
        />
      </div>
      {children}
    </div>
  )
}


export const ImageHolder = React.memo(ImageHolderNoMemo);
