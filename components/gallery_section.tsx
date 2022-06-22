import React, { FC, useCallback, useEffect, useState } from 'react'
import style from '@styles/Gallery.module.scss'
import { ModalProviderType, useModalHooks } from '@providers/modal_provider'
import { deleteFinalInspiration } from '@redux/reducers/admin/inspirations.slice'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { useRouter } from 'next/router'
import useMediaQuery from '@hooks/mediaquery'
import { collection, getDocs, query } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FIREBASE_PATH, ROUTER_PATH } from '@constants/routes'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { PresentationGallery as AllInspirationsGallery } from '@admin_pages/all_inspirations'
import { EditText } from 'react-edit-text';
import { AuthHooksType, useFirestoreHooks, useSession } from '@providers/auth_provider'
import { useDispatch, useSelector } from 'react-redux'
import { ACTIONS_INSPIRATIONS } from '@redux/types'

const GallerySection: FC<{ sectionID: string, isPublic?: boolean }> = ({ sectionID, isPublic = false }) => {
    const router = useRouter()
    const modalHooks: ModalProviderType = useModalHooks()
    const session = useSession()
    const dispatch = useDispatch()
    const sectionName: string = useSelector((state: any) => state.inspirations.templateGallery[sectionID]?.name)
    const sectionOrder: number = useSelector((state: any) => state.inspirations.templateGallery[sectionID]?.order)
    const galleryRedux = useSelector((state: any) => state.inspirations.templateGallery[sectionID]?.inspirations)

    const onShowDeleteDialog = (item: any) => {
        const inspirationID = item.data.inspirationID;
        modalHooks.onSetModalTitle('Delete Inspiration')
        modalHooks.onSetModalContent(
            <div>
                <p>Are you sure you want to delete this inspiration?</p>
                <p>This action cannot be undone.</p>
            </div>
        )
        modalHooks.onSetModalFooter(
            <>
                <Button
                    type='primary'
                    onClick={() => {
                        modalHooks.onHideModal();
                        dispatch({ type: ACTIONS_INSPIRATIONS.REMOVE_INSPIRATION_FROM_GALLERY, payload: { inspirationId: inspirationID, sectionId: sectionID } })
                    }}
                >
                    Yes
                </Button>
                <Button
                    type='secondary'
                    onClick={() => {
                        modalHooks.onHideModal();
                    }}
                >
                    No
                </Button>
            </>
        )
        modalHooks.onShowModal()
    }
    return (
        <>
            <div className={style.sectionHeader}>
                <EditText defaultValue={sectionName} readonly={isPublic} onSave={(e: any) => {
                    dispatch({ type: ACTIONS_INSPIRATIONS.CHANGE_SECTION_NAME, payload: { sectionId: sectionID, name: e.value } })
                }} />
                &nbsp;
                {
                    !isPublic &&
                    <>
                        <span style={{ fontFamily: "Arial", fontSize: "20px" }}>
                            Index:
                            &nbsp;
                        </span>
                        <EditText defaultValue={sectionOrder.toString()} style={{ fontFamily: "Arial", fontSize: "20px" }} onSave={(e: any) => {
                            dispatch({
                                type: ACTIONS_INSPIRATIONS.CHANGE_SECTION_ORDER,
                                payload: { sectionId: sectionID, order: parseInt(e.value) }
                            })
                        }} />
                        {
                            session &&
                            <Button type="danger" onClick={() => {
                                dispatch({
                                    type: ACTIONS_INSPIRATIONS.REMOVE_SUB_GALLERY, payload: {
                                        sectionId: sectionID
                                    }
                                })
                            }
                            }>
                                Delete
                            </Button>}
                    </>
                }

            </div>
            <PresentationGallery galleryRedux={galleryRedux} subGalleryID={sectionID} maxSize={300} inEditorText={"Delete"} inEditorCallback={onShowDeleteDialog} isPublic={isPublic} />
        </>
    )
}

export const FinalGallerySection: FC<{ data: any }> = ({ data }) => {
    const sectionName: string = data.name

    const router = useRouter()

    const editFinalInspiration = (item: any) => {
        console.log("Going to edit inspiration:", item.data.inspirationID)
        router.push(
            // (router.locale?"/"+router.locale : "")+
             ROUTER_PATH.SAVED_CREATOR + "/projectID=" + item.data.inspirationID)
    }

    return (
        <>
            <div className={style.sectionHeader}>
                <span>
                    {sectionName}
                </span>
            </div>
            <PresentationGallery galleryRedux={data.inspirations} isPublic={true} subGalleryID={data.id} maxSize={300} inEditorText={"Delete"} inEditorCallback={editFinalInspiration} />
        </>
    )
}


export const PresentationGallery: React.FC<{
    subGalleryID: string
    galleryRedux: any
    maxSize?: number
    inEditorText?: string
    inEditorCallback?: Function
    isPublic?: boolean
}> = ({ subGalleryID, maxSize, inEditorCallback, inEditorText, isPublic, galleryRedux }) => {

    const [row, setRow] = useState<any[]>([])
    const firestore: AuthHooksType = useFirestoreHooks()
    const [data, setData] = useState<any[]>([])
    const [subGallery, setSubGallery] = useState<any[]>([])
    const dispatch = useDispatch()
    const router = useRouter()
    const session = useSession()
    const pathIncludesAdmin = () => {
        return router.pathname.includes("superduperadmin1337")
    }

    const {
        onHideDrawer,
        onShowDrawer,
        onSetDrawerContent,
        onSetDrawerSize,
        onSetDrawerTitle,
    } = useDrawerHooks()


    const testDrawer = useCallback(() => {
        onSetDrawerTitle('All created inspirations')
        onSetDrawerContent(
            <AllInspirationsGallery
                maxSize={200}
                inEditorText="Add to gallery"
                inEditorCallback={session && pathIncludesAdmin() === true ?
                    (event: any) => addInspirationToColumnHelper(event, subGalleryID) :
                    ()=>console.log("You need to be an admin to add inspirations to the gallery")}
                deleteCallback={() => { }}
            />
        )
        onSetDrawerSize('100vw')
        onShowDrawer()
    }, [subGalleryID])


    useEffect(() => {
        setRow([])
        const getInspirations = async () => {

            galleryRedux?.forEach((doc: any) => {
                // doc.data() is never undefined for query doc snapshots
                setRow((p: any) => [
                    ...p,
                    {
                        src: doc.thumbnail,
                        price: ' ',
                        buttonText: 'Mybutton',
                        data: { ...doc, inspirationID: doc.id },
                    },
                ])
            })
        }
        getInspirations()

    }, [galleryRedux])


    const addInspirationToColumnHelper = (item: any, currentCol: any) => {
        onHideDrawer()
        item.data.id = item.data.inspirationID ? item.data.inspirationID : item.data.projectID
        setData((p: any) => {
            setSubGallery((p: any) => {
                return [
                    ...p.slice(0, p.length - 1),
                    <GalleryItemComponent
                        item={{
                            src: item.src,
                            price: '59',
                            buttonText: 'My button',
                            id: item.data.id,
                            data: item.data,
                        }}
                        key={p.length}
                        maxSize={maxSize}
                        inEditorText={'Delete from list'}
                        inEditorCallback={() => deleteFromList(currentCol, item.data.inspirationID ? item.data.inspirationID : item.data.projectID)}
                        buttonType={'warning'}
                    />,
                    p[p.length - 1],
                ]
            })

            return [...p, item.data]
        })
        dispatch({
            type: ACTIONS_INSPIRATIONS.ADD_INSPIRATION_TO_GALLERY,
            payload: {
                inspiration: item.data,
                sectionName: subGalleryID,
            },
        })
    }


    const deleteFromList = (column: string, id: string): void => {
        let foundIndex = 0
        setData((p: any) => {
            foundIndex = p.findIndex((e: any) => e.id === id)
            foundIndex === -1 ? 0 : foundIndex
            const sp = p.splice(foundIndex, 1)
            setSubGallery((p: any) => {
                const sp = p.splice(foundIndex, 1)
                return [...p]
            })
            return [...p]
        })
    }


    return (
        <div
            style={{
                display: 'flex',
                flexWrap: 'wrap',
                paddingRight: '2vw',
                paddingLeft: '2wv',
                gap: '20px',
                paddingTop: '100px',
            }}
        >
            {row.map((item: any, index) => (
                <GalleryItemComponent
                    item={item}
                    key={index}
                    maxSize={maxSize}
                    inEditorText={!isPublic ? inEditorText : "Make own"}
                    inEditorCallback={inEditorCallback}
                />
            ))}
            {
                !isPublic &&
                <GalleryItemComponent
                    item={{
                        src: "/plusImage.png",
                        price: ' ',
                        buttonText: 'Add new',
                        data: {
                            inspirationID: '',
                            title: '',
                            description: '',
                        },
                    }}
                    key={row.length}
                    maxSize={maxSize}
                    inEditorText={"Add new"}
                    inEditorCallback={testDrawer}
                />
            }
        </div>
    )
}

export default GallerySection
