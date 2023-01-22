import React, { useRef, useState } from 'react'
import { CirclePicker } from 'react-color';

export const ColorPicker = ({ color, onChange, onClose, show }) => {

  const close = () => {
    toggle(false)
    onClose(color)
  }

  const colors = [
    "#000000",
    "#FFFFFF",
    "#737373",
    "#D3D2CE",
    "#A18C9E",
    "#DFDAE2",
    "#5C7997",
    "#1F5197",
    "#99A7AE",
    "#738398",
    "#C6D0DB",
    "#2D392E",
    "#5D6A5F",
    "#BCC0BA",
    "#C2C5B9",
    "#EBB86A",
    "#F8D59A",
    "#D2B99B",
    "#BB8A6B",
    "#582B2C",
    "#7F3235",
    "#D1C0BA",
    "#B5A58E",
    "#F1EBDE"]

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
