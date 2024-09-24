import { CanvasRenderComponent } from "@components/editor_page/editor_component/editor_component"
import { DB_ProjectStateType } from "@db_types"
import { ACTIONS_EDITOR } from "@redux/actions"
import { getTemplatePreview, onHandleFilterChange, recalculateProjectPrice } from "@redux/helper_functions/editor.helper"
import { useAppSelector } from "@redux/store"
import { useCallback, useEffect, useState } from "react"
import { useDispatch } from "react-redux"
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import Skeleton from 'react-loading-skeleton';

export const HorizontalTemplateGallery: React.FC<{ firstRow: DB_ProjectStateType[], currentCanvasState: DB_ProjectStateType }> = ({ firstRow, currentCanvasState }) => {
    const [templatesArray, setTemplatesArray] = useState<DB_ProjectStateType[]>(firstRow)
    const dispatch = useDispatch()
    const EDITOR_STATE = useAppSelector(state => state.editor.editorState)

    useEffect(() => {
        setTemplatesArray(firstRow)
    }, [firstRow])

    // onClick useCallBack
    const onClick = useCallback((chosenEditorState: DB_ProjectStateType) => {
        const previousEditorState = { ...currentCanvasState }!.dropdown!.selected
        if (!chosenEditorState) return

        const tmp = chosenEditorState
        tmp.dropdown.selected = previousEditorState
        onHandleFilterChange(currentCanvasState, tmp)
        recalculateProjectPrice()
        dispatch({
            type: ACTIONS_EDITOR.SET_CURRENT_EDITOR_TEMPLATE,
            payload: chosenEditorState
        })
    }, [currentCanvasState])

    const [computedTemplatesArray, setComputedTemplatesArray] = useState<[DB_ProjectStateType, boolean][]>([])
    useEffect(() => {
        const tmp: [DB_ProjectStateType, boolean][] = []
        if (!templatesArray || !currentCanvasState) return
        for (let i = 0; i < templatesArray?.length; i++) {
            const template = { ...templatesArray[i] }
            tmp.push(getTemplatePreview({ ...currentCanvasState }, template))
        }
        setComputedTemplatesArray(tmp)
    }, [currentCanvasState.inspirationID, currentCanvasState.projectID, currentCanvasState.style, currentCanvasState.background, templatesArray])

    if (!computedTemplatesArray || computedTemplatesArray.length === 0) return <></>
    return <>
        <div className='overflow-hidden'>
            <ScrollMenu
                options={{
                    ratio: 0.9,
                    rootMargin: "5px",
                    threshold: [0.1, 0.2, 0.5, 0.75, 0.95, 1]
                }}
            >
                {computedTemplatesArray.map((templateObj: any, index: number) => (
                    <div key={index} style={(templatesArray && (EDITOR_STATE.EDITOR_TEMPLATE?.origStorageID === templatesArray[index]?.inspirationID)) ? { backgroundColor: "rgba(0,0,0,0.1)", cursor: "pointer", display: "grid", placeItems: "center", borderRadius: "5px", marginBottom: "0.25rem" } : { cursor: "pointer", display: "grid", placeItems: "center", marginBottom: "0.25rem" }}>
                        <div
                            onClick={() => onClick(firstRow[index])}
                            style={{ height: "140px", width: "110px", padding: "5px" }}
                            className="grid place-items-center" key={index}>
                            {
                                templateObj[1] ?
                                    <Skeleton width={110} height={140} />
                                    :
                                    <CanvasRenderComponent maxCanvasSize={50} editorPrintSettings={{ ...templateObj[0] }} />
                            }
                        </div>
                        <div style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", textAlign: "center", width: "120px" }}>
                            <span style={{ fontSize: "14px", overflow: "hidden", whiteSpace: "nowrap", textAlign: "center" }}>
                                {{ ...templateObj[0] }.inspirationName}
                            </span>
                        </div>
                    </div>
                ))}
            </ScrollMenu>
        </div>
    </>
}


