import React, { FC, useState } from 'react'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { ButtonType } from '@/types/componentTypes'
import { ArtTimes } from './artsifai_icons'
import Div from 'components/layout'

export const Button: FC<{
  children: any
  onClick: Function
  type?: ButtonType
  round?: boolean
  size?: number
  fontSize?: number
  disabled?: boolean
  borderRadius?: number
  paddingHorizontal?: number
  paddingVertical?: number
  style?: any
  active?: boolean
  id?: string
  show?: boolean
}> = ({
  children,
  onClick,
  type = 'primary',
  round = false,
  size = 20,
  borderRadius,
  paddingHorizontal = 20,
  paddingVertical= 2,
  active = false,
  fontSize,
  style,
  show,
  id,
  ...props
}) => {
    const [mouseOver, setMouseOver] = useState(false)
    const getButtonBackgroundColor = (type: ButtonType) => {
      switch (type) {
        case 'primary':
          return mouseOver ? styles.colorPrimaryHover : styles.colorPrimary
        case 'secondary':
          return mouseOver ? "grey" : styles.colorSecondary
        case 'danger':
          return mouseOver ? styles.colorDangerHover : styles.colorDanger
        case 'success':
          return "#8A9A5B"
        case 'warning':
          return mouseOver ? styles.colorWarningHover : styles.colorWarning
        case 'info':
          return mouseOver ? styles.colorInfoHover : styles.colorInfo
        case 'light':
          return mouseOver ? styles.colorLightHover : styles.colorLight
        case 'link':
          return mouseOver ? styles.colorLinkHover : styles.colorLink
        case 'danger-light':
          return 'transparent'
        case 'secondary-small':
          return mouseOver ? styles.colorSecondaryHover : active ? styles.colorPrimary : styles.colorSecondary
        default:
          return styles.colorPrimary
      }
    }

    const getButtonTextColor = (type: ButtonType) => {
      switch (type) {
        case 'secondary':
          return styles.textSecondaryColor
        case 'secondary-small':
          return styles.textSecondaryColor
        case 'light':
          return styles.colorTitle
        case 'link':
          return "black"
        case 'danger-light':
          return mouseOver ? styles.colorDangerHover : styles.colorDanger
        case 'secondary-small':
          return styles.textPrimaryColor
        default:
          return styles.textPrimaryColor
      }
    }

    const getBorder = (type: ButtonType) => {
      switch (type) {
        case 'light-outline':
          return `1px solid ${styles.colorLight}`
        default:
          return 'none'
      }
    }
    
    const getBorderRadius = (type: ButtonType) => {
      if(round){
        return (borderRadius ? borderRadius : size) + 'px'
      }
      switch (type) {
        case 'light-outline':
          return '6px'
        default:
          return '3px'
      }
    }

    return (
      <>
        {
          show !== false &&
          <div
            className={`${styles.button}`}
            disabled={props.disabled}
            id={id}
            tabIndex={0}
            style={{
              backgroundColor: getButtonBackgroundColor(type),
              color: getButtonTextColor(type),
              border: getBorder(type),
              borderRadius: getBorderRadius(type),
              fontSize: `${fontSize ? fontSize : type.split('-')[1] === 'small' ? 18 : 22
                }px`,
              paddingLeft: `${paddingHorizontal}px`,
              paddingRight: `${paddingHorizontal}px`,
              paddingTop: `${paddingVertical ? paddingVertical : type.split('-')[1] === 'small' ? 0 : 7}px`,
              paddingBottom: `${paddingVertical ? paddingVertical : type.split('-')[1] === 'small' ? 0 : 7}px`,
              textDecoration: type === "link" ? "underline" : "none",
              cursor: 'pointer',
              ...style,
            }}
            onMouseOver={() => {
              setMouseOver(true)
            }}
            onMouseOut={() => {
              setMouseOver(false)
            }}
            onClick={() => {
              onClick()
            }}
            {...props}
          >
            {children}
          </div>}
      </>
    )
  }


export const RemoveItem: FC<{ onClick?: () => void, show?: boolean, size?: number }> = ({ onClick, show, size = 20 }) => {

  return (
    <Div
      onClick={onClick}
      show={show}
      className={styles.removeItemButton}
      style={{
        height: size + 8,
        width: size + 8
      }}
    ><ArtTimes size={size} className={styles.removeItemTimes} /></Div>
  )
}

