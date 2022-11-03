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
    title?: string
    value: number
}

export function Slider({ min, max, step, defaultValue, onChange, title, value }: SliderProps) {
    console.log("title: ", title, " default: ", defaultValue, " value: ", value, typeof defaultValue === "number" && defaultValue !== value)
    return (
        <div className='flex flex-col w-full'>
            <div className='flex w-full justify-start items-center gap-2'>
                {title}
                {
                    (typeof defaultValue === "number" && (defaultValue !== value)) &&
                    <span className='text-sm bg-red-900 text-white py-0.5 px-2 rounded-3xl cursor-pointer'
                        onClick={() => onChange(defaultValue)}
                    >
                        Reset
                    </span>
                }
            </div>
            <S
                defaultValue={defaultValue}
                value={value}
                onChange={(e: any) => onChange(e)}
                trackStyle={{
                    backgroundColor: css_consts.colorPrimary
                }}
                handleStyle={{
                    borderColor: "rgba(0,0,0,0.5)",
                    height: "25px",
                    width: "25px",
                    transform: "translate(-15px, -5px)",
                    boxShadow: "inset 1px 0px 6px 1px rgba(0,0,0,0.2)",
                }}
                min={min}
                max={max}
                step={step}
            />
        </div>
    )
}
