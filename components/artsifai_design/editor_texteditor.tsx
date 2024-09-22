import styles from '@styles/Editor.module.scss'
import { ColorPicker } from "@components/ColorPicker"
import Div from "components/layout"
import { onChangeTextActive, onRequiredChanged, onSet_Current_Local_EditorState } from "@redux/helper_functions/editor.helper"
import { useAppDispatch, useAppSelector } from "@redux/store"
import { Input, Select } from "antd"
import { FC, ReactNode, useEffect, useState } from "react"
import { MdSubdirectoryArrowRight } from "react-icons/md"
import { AVAILABLE_FONTS, EDITOR_MODES } from "@constants/projectConstants"
import { DB_TEXT_TYPE } from "_backend/functions/src/constants/DB_TYPES"

const { Option } = Select

export const EditorTextInput: FC<{
    textsMenuObject: DB_TEXT_TYPE
    textsMenuItemKey: string
    textsMenuItemTitle?: ReactNode
    textsMenuItem: any
    menuID: string,
    defaultFontSize?: number,
    helperButtons?: ReactNode[],
    allDisabled?: boolean,
    isSubcomponent?: boolean
}> = ({ textsMenuObject, defaultFontSize, textsMenuItemTitle, textsMenuItemKey, textsMenuItem, menuID, helperButtons, allDisabled, isSubcomponent }) => {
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

    const mode = useAppSelector((state) => state.editor.pageState.mode)
    const [isAdmin, setIsAdmin] = useState<boolean>(false)

    useEffect(() => {
        const isAdmin = mode === EDITOR_MODES.INSPIRATION_CREATOR
        setIsAdmin(isAdmin)
    }, [mode])

    const [showColorPicker, setShowColorPicker] = useState<boolean>(false);




    return (
        <div
            className={styles.textsContainer}
            style={{
                // fontFamily: textsMenuObject ? textsMenuObject.font_type : 'inherit',
                flexDirection: 'row',
                marginBottom: '10px',
            }}
        >
            {
                isSubcomponent ?
                    <span style={{ fontSize: "16px", paddingLeft: "30px", flex: "1" }} className='text-base font-semibold' >{textsMenuItemTitle ? textsMenuItemTitle : textsMenuItemKey}</span>
                    :
                    <span style={{ flex: "1", alignContent: "center" }} className='text-base font-semibold'>{textsMenuItemTitle ? textsMenuItemTitle : textsMenuItemKey}</span>
            }
            <div
                style={{
                    display: 'flex',
                    flexDirection: !!helperButtons ? "column" : "row",
                    width: '100%',
                    alignItems: 'center',
                    gap: '1px',
                    flex: '2',
                }}
            >
                <Div style={popover} show={showColorPicker}>
                    {/* @ts-ignore */}
                    <div style={cover} onClick={() => setShowColorPicker(false)} />
                    <ColorPicker
                        color={textsMenuItem.color}
                        onChange={(e: any) => {
                            onSet_Current_Local_EditorState(menuID, {
                                option1: textsMenuItemKey,
                                data: e.hex,
                                value: 'color',
                            })
                            setShowColorPicker(false)
                        }}
                        onClose={allDisabled ? () => { } : () => setShowColorPicker(false)}
                        show={true}
                    />
                </Div>
                {
                    <span style={{ display: "flex", width: "100%" }}>
                        {isSubcomponent ? <MdSubdirectoryArrowRight size={30} /> : ""}
                        <Input
                            allowClear
                            defaultValue=""
                            addonBefore={
                                <div style={{ display: "flex" }}>

                                    <div
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            display: "block",
                                            padding: 0,
                                            borderRadius: "7px",
                                            border: '1px solid transparent',
                                            background: `${textsMenuItem.color || 'black'}`,
                                            color: `${textsMenuItem.color || 'black'}`,
                                            cursor: 'pointer',
                                        }}
                                        onClick={() => {
                                            setShowColorPicker(true)
                                        }}
                                    >
                                    </div>
                                    {
                                        !isAdmin ? "" :
                                            <SelectFontSize bigFonts={isSubcomponent ? false : true} currentValue={textsMenuItem.fontSize || defaultFontSize}

                                                onSelect={(e: any) => {
                                                    onSet_Current_Local_EditorState(menuID, {
                                                        option1: textsMenuItemKey,
                                                        data: e,
                                                        value: 'fontSize',
                                                    })
                                                }}
                                                allDisabled={allDisabled || false}
                                            />

                                    }
                                </div>
                            }
                            addonAfter={

                                (false && <div style={{ display: "flex", paddingLeft: "5px", paddingRight: "5px" }}>
                                    <Input
                                        type="checkbox"
                                        // disabled={allDisabled}
                                        title="active"
                                        style={{ height: "20px", width: "20px", accentColor: "grey" }}
                                        onChange={(e: any) => {
                                            if (textsMenuItem.is_active) {
                                                onChangeTextActive(
                                                    menuID,
                                                    textsMenuItemKey,
                                                    textsMenuItem.is_active
                                                )
                                            } else {
                                                onRequiredChanged(
                                                    menuID,
                                                    textsMenuItemKey,
                                                    textsMenuItem.required
                                                )
                                            }
                                        }}
                                        checked={
                                            textsMenuItem.is_active === true
                                                ? textsMenuItem.is_active
                                                : textsMenuItem.required
                                        }
                                    />
                                </div>)

                            }
                            className={`${textsMenuItem.type === 'short' ? styles.textShort : styles.textLong
                                }`}
                            disabled={
                                allDisabled
                            }
                            type="text"
                            style={{
                                width: '100%',
                                fontFamily:
                                    AVAILABLE_FONTS[
                                        textsMenuObject?.options.fontfamily.selected || "standard"
                                    ].value,
                            }}
                            value={textsMenuItem?.text || ""}
                            onChange={(e: any) => {
                                onSet_Current_Local_EditorState(menuID, {
                                    option1: textsMenuItemKey,
                                    data: e.target.value,
                                    value: 'text',
                                })
                                onChangeTextActive(
                                    menuID,
                                    textsMenuItemKey,
                                    e.target.value !== "" ? false : true
                                )
                                onRequiredChanged(
                                    menuID,
                                    textsMenuItemKey,
                                    e.target.value !== "" ? false : true
                                )
                            }}
                        />
                    </span>}
                {
                    isAdmin ?
                        <Div
                            className='flex flex-row'
                            style={{
                                width: "100%", paddingLeft: isSubcomponent ? "30px" : "0", paddingTop: "20px",
                                paddingBottom: isSubcomponent ? "20px" : "auto"
                            }}
                            show={!!helperButtons}
                        >
                            {
                                helperButtons && (typeof textsMenuItem.is_active === 'boolean'
                                    ? textsMenuItem.is_active
                                    : textsMenuItem.required) ?
                                    <div style={{ width: "100%", display: "flex", justifyContent: "space-evenly", border: "1px solid grey", borderRadius: "7px", marginBottom: "7px" }}>
                                        {
                                            helperButtons.map((item: any) => item)
                                        }
                                    </div>
                                    : ""
                            }
                        </Div> : ""}

            </div>

        </div>
    )
}


const fontsBig = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14
]
const fontsSmall = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10
]


export function SelectFontSize({ bigFonts, currentValue, onSelect, allDisabled }: { bigFonts: boolean, currentValue: number, onSelect: (e: any) => void, allDisabled: boolean }) {
    const sizes = bigFonts ? fontsBig : fontsSmall
    return (
        <Select onSelect={onSelect} value={currentValue ? currentValue : bigFonts ? 8 : 3} defaultValue={bigFonts ? 8 : 3} style={{ border: "none", fontFamily: 'Arial', width: "50px" }} disabled={allDisabled}>
            {
                sizes.map((size, index) => {
                    return (
                        <Option key={index} value={size}>{size}</Option>
                    )
                })
            }
        </Select>
    )
}

