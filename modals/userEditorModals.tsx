import { useDispatch, useSelector } from "react-redux"
import { FC, useState, useEffect } from "react"
import { EditorStateType } from "@/types/componentTypes"
import { ACTIONS_EDITOR } from "@redux/types"
import style from '@styles/Editor.module.scss'
import { Modal } from 'antd'
import { onAddToCart, onSubmit } from '@redux/editor.thunk'
import { Spinner } from 'react-bootstrap'
import { Button } from '@components/artsifai_design'
import useCanvasUniformSize, { CanvasUnits } from '@hooks/useCanvasUniformSize'
import Div from '@components/layout'
import { AddToCartIcon } from '@components/editor_page/editor_component/properties_component'
import { ArtSaveIcon } from "@components/artsifai_design/artsifai_icons"

export const AddToCartModal: FC<{ showAddToCartModal: boolean, editorState: EditorStateType }> = ({ showAddToCartModal, editorState }) => {
    const originalImage: string = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE?.style?.options?.none?.value)
    const thumbnail: string = useSelector((state: any) => state.editor.editorState.FIREBASE_STATE?.thumbnail)
    const dispatch = useDispatch()
    const { canvasAspectRatio }: CanvasUnits = useCanvasUniformSize(editorState)

    useEffect(() => {
        if (showAddToCartModal === true) {
            onSubmit(canvasAspectRatio)
        }
    }, [showAddToCartModal])

    return (
        <Modal visible={showAddToCartModal} closable={false} onOk={
            () => {
                dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
            }
        }
            onCancel={
                () => {
                    dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                }
            }

            footer={
                <div className={style.addToCartModalFooter}>
                    <Button type="secondary" onClick={
                        () => {
                            dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                        }}>
                        Cancel
                    </Button>
                    <Button type="primary" onClick={
                        () => {
                            onAddToCart()
                            dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                        }}>
                        Add to cart
                        &nbsp;
                        <AddToCartIcon />
                    </Button>
                </div>
            }
        >
            <div className={style.addToCartModal}>
                <div className={style.modalHeader}>
                    <h4>Add to cart 🛒</h4>
                </div>
                <div className={style.modalBody}>
                    <div className={style.modalBodyImage}>
                        <Div className={`${style.modalBodyImageContainer}`} style={{
                            height: "50vh",
                            width: "100%",
                            display: "grid",
                            placeItems: "center",
                            // border: "12px solid linear-gradient(180deg, rgba(2,0,36,1) 0%, rgba(70,0,0,1) 67%, rgba(0,0,0,1) 67%, rgba(128,0,0,1) 100%);",
                        }}>
                            {
                                thumbnail &&
                                <img src={thumbnail} alt="project thumbnail"
                                    style={{ objectFit: "contain", verticalAlign: "middle", textAlign: "center", maxWidth: "100%", maxHeight: "100%" }} />
                            }
                            {
                                !thumbnail &&
                                <div style={{
                                    position: "relative", width: "100%", height: "100%", display: "grid",
                                    placeItems: "center",
                                }}>
                                    <img src={originalImage} alt="project thumbnail"
                                        style={{ objectFit: "contain", maxWidth: "100%", maxHeight: "100%", verticalAlign: "middle", textAlign: "center" }} />
                                    <div className={style.overlay}>
                                        <Spinner animation="border" variant="primary" />
                                    </div>
                                </div>
                            }

                        </Div>
                    </div>
                    <div className={style.modalBodyText}>
                        <p>
                            Add this project to your cart to purchase it.
                        </p>
                    </div>
                </div>
            </div>
        </Modal >
    )
}


export const EmailReminderModal: FC<{ showEmailReminderModal: boolean }> = ({ showEmailReminderModal }) => {
    const dispatch = useDispatch()

    return (
        <Modal visible={showEmailReminderModal} closable={false} onOk={
            () => {
                dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
            }
        }
            onCancel={
                () => {
                    dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                }
            }

            footer={
                <div className={style.addToCartModalFooter}>
                    <Button type="secondary" onClick={
                        () => {
                            dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                        }}>
                        Cancel
                    </Button>
                    <Button type="primary" onClick={
                        () => {
                            onAddToCart()
                            dispatch({ type: ACTIONS_EDITOR.SHOW_ADD_TO_CART_MODAL, payload: false })
                        }}>
                        Set reminder
                        &nbsp;
                        <AddToCartIcon />
                    </Button>
                </div>
            }
        >
            <div className={style.addToCartModal}>
                <div className={style.modalHeader}>
                    <h4>Save for later <ArtSaveIcon size={30} /></h4>
                </div>
                <div className={style.modalBody}>
                    <div className={style.modalBodyText}>
                        <p>
                            Add this project to your cart to purchase it.
                        </p>
                    </div>
                </div>
            </div>
        </Modal >
    )
}