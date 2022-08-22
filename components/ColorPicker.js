import React, { useRef, useState } from 'react'
import { CirclePicker } from 'react-color';

import useClickOutside from '../hooks/useClickOutside'

export const ColorPicker = ({ color, onChange, onClose, show }) => {

  const close = () => {
    toggle(false)
    onClose(color)
  }

  const colors = ["#f44336", "#e91e63", "#9c27b0", "#673ab7", "#0057b7", "#2196f3", "#03a9f4", "#00bcd4", "#009688", "#4caf50", "#8bc34a", "#cddc39", "#ffeb3b", "#ffc107", "#ff9800", "#ff5722", "#5F9EA0", "#5F8575", "	#F08080", "#607d8b", "#E4D00A", "#ffffff", "#000000", "#f0f0f0"]

  return (
    <>
      {
        show === true &&
        <div className="picker">
          <CirclePicker
            width="100%"
            colors={colors}
            color={color}
            onChangeComplete={onChange}
          />
        </div>
      }
    </>
  )
}
