import React from 'react'
import { Slider as S } from 'antd'
import css_consts from '@styles/ArtsifaiDesign.module.scss'

export type DefaultComponentType = {
    children?: React.ReactNode
    show?: boolean
    className?: string
    style?: any
    id?: any
    tabIndex?: number
    onClick?: () => void
}

export default function Div({ show, className, style, children, onClick, id, tabIndex }: DefaultComponentType) {
    return (
        <>
            {
                (show !== false) ? (
                    <div id={id} className={className || ""} style={{ ...style }} onClick={onClick}>
                        {children}
                    </div>
                ) : ""
            }
        </>
    )
}


export type SliderProps = {
    min: number
    max: number
    step: number
    defaultValue?: number
    onChange: (value: number) => void
    style?: any
}

export function Slider({ min, max, step, defaultValue, onChange }: SliderProps) {
    return (
        <S
            defaultValue={defaultValue}
            onChange={(e: any) => onChange(e)}
            trackStyle={{
                backgroundColor: css_consts.colorPrimary
            }}
            handleStyle={{
                borderColor: "black",
                height: "30px",
                width: "30px",
                transform: "translate(-7px, -7px)",
                boxShadow: "inset 1px 0px 6px 1px gray",
            }}
            min={min}
            max={max}
            step={step}
        />
    )
}
