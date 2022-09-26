import React, { FC, useState } from 'react'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { ButtonType } from '@/types/componentTypes'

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
}> = ({
  children,
  onClick,
  type = 'primary',
  round = false,
  size = 20,
  borderRadius,
  paddingHorizontal = 20,
  active = false,
  fontSize,
  style,
  id,
  ...props
}) => {
    const [mouseOver, setMouseOver] = useState(false)
    const getButtonBackgroundColor = (type: ButtonType) => {
      switch (type) {
        case 'primary':
          return mouseOver ? styles.colorPrimaryHover : styles.colorPrimary
        case 'secondary':
          return styles.colorLight
        case 'danger':
          return mouseOver ? styles.colorDangerHover : styles.colorDanger
        case 'success':
          return mouseOver ? styles.colorSuccessHover : styles.colorSuccess
        case 'warning':
          return mouseOver ? styles.colorWarningHover : styles.colorWarning
        case 'info':
          return mouseOver ? styles.colorInfoHover : styles.colorInfo
        case 'light':
          return mouseOver ? styles.colorLightHover : styles.colorLight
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
        case 'danger-light':
          return styles.textPrimaryColor
        case 'secondary-small':
          return styles.textPrimaryColor
        default:
          return styles.textPrimaryColor
      }
    }

    return (
      <div
        className={`${styles.button}`}
        disabled={props.disabled}
        id={id}
        tabIndex={0}
        style={{
          backgroundColor: getButtonBackgroundColor(type),
          color: getButtonTextColor(type),
          borderRadius: round
            ? (borderRadius ? borderRadius : size) + 'px'
            : '3px',
          fontSize: `${fontSize ? fontSize : type.split('-')[1] === 'small' ? 18 : 22
            }px`,
          paddingLeft: `${paddingHorizontal}px`,
          paddingRight: `${paddingHorizontal}px`,
          paddingTop: `${type.split('-')[1] === 'small' ? 0 : 7}px`,
          paddingBottom: `${type.split('-')[1] === 'small' ? 0 : 7}px`,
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
      </div>
    )
  }
