import React, { FC, useState } from 'react'
import style from '@styles/ArtsifaiDesign.module.scss'
import { ButtonType } from '@/types/componentTypes'

export const Button: FC<{
  children: any
  onClick: Function
  type?: ButtonType
  round?: boolean
  size?: number
  disabled?: boolean
  borderRadius?: number
  paddingHorizontal?: number
  paddingVertical?: number
  style?: any
  active?: boolean
}> = ({
  children,
  onClick,
  type = 'primary',
  round = false,
  size = 20,
  borderRadius,
  paddingHorizontal = 20,
  active = false,
  ...props
}) => {
    const [mouseOver, setMouseOver] = useState(false)
    const getButtonBackgroundColor = (type: ButtonType) => {
      switch (type) {
        case 'primary':
          return mouseOver ? style.colorPrimaryHover : style.colorPrimary
        case 'secondary':
          return mouseOver ? style.colorSecondaryHover : style.colorSecondary
        case 'danger':
          return mouseOver ? style.colorDangerHover : style.colorDanger
        case 'success':
          return mouseOver ? style.colorSuccessHover : style.colorSuccess
        case 'warning':
          return mouseOver ? style.colorWarningHover : style.colorWarning
        case 'info':
          return mouseOver ? style.colorInfoHover : style.colorInfo
        case 'light':
          return mouseOver ? style.colorLightHover : style.colorLight
        case 'danger-light':
          return 'transparent'
        case 'secondary-small':
          return mouseOver ? style.colorSecondaryHover : active ? style.colorSecondaryActive : style.colorSecondary
        default:
          return style.colorPrimary
      }
    }

    const getButtonTextColor = (type: ButtonType) => {
      switch (type) {
        case 'secondary':
          return style.textSecondaryColor
        case 'secondary-small':
          return style.textSecondaryColor
        case 'light':
          return style.colorTitle
        case 'danger-light':
          return style.textPrimaryColor
        default:
          return style.textPrimaryColor
      }
    }

    return (
      <div
        className={`${style.button}`}
        disabled={props.disabled}
        style={{
          backgroundColor: getButtonBackgroundColor(type),
          color: getButtonTextColor(type),
          borderRadius: round ? (borderRadius ? borderRadius : size) + "px" : '3px',
          fontSize: `${type.split("-")[1] === "small" ? 18 : 22}px`,
          paddingLeft: `${paddingHorizontal}px`,
          paddingRight: `${paddingHorizontal}px`,
          paddingTop: `${type.split("-")[1] === "small" ? 0 : 7}px`,
          paddingBottom: `${type.split("-")[1] === "small" ? 0 : 7}px`,
          ...style,
        }}
        onMouseOver={() => {
          setMouseOver(true)
        }}
        onMouseOut={() => {
          setMouseOver(false)
        }}
        onClick={() => onClick()}
        {...props}
      >
        {children}
      </div>
    )
  }
