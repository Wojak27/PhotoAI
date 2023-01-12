import React, { FC, useCallback, useEffect, useState } from 'react'
import style from '@styles/Gallery.module.scss'
import { ModalProviderType, useModalHooks } from '@providers/modal_provider'
import { Button, GalleryItemComponent } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { InspirationGallery as AllInspirationsGallery } from '@admin_pages/all_inspirations'
import { EditText } from 'react-edit-text';
import { useSession } from '@providers/auth_provider'
import { ACTIONS_INSPIRATIONS } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { ARTSIFAI_GalleryItemComponent, ARTSIFAI_HoverGalleryItem, GalleryItemType } from './artsifai_design/gallery_components'
import useMediaQuery from '@hooks/mediaquery'
import { DB_ProjectStateType } from '../_backend/functions/src/constants/DB_TYPES';

const AdminGalleryPageSection: FC<{ sectionID: string, isPublic?: boolean }> = ({ sectionID, isPublic = false }) => {
    const modalHooks: ModalProviderType = useModalHooks()
    const session = useSession()
    const dispatch = useAppDispatch()
    const sectionName: string = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.name)
    const sectionOrder: number = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.order)
    const galleryInspirations = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.inspirations)
    const hoverImages = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.hoverImages)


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
                        <EditText defaultValue={sectionOrder?.toString() ||"0"} style={{ fontFamily: "Arial", fontSize: "20px" }} onSave={(e: any) => {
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
            <PresentationGallery galleryRedux={galleryInspirations} subGalleryID={sectionID} maxSize={300} inEditorText={"Delete"} inEditorCallback={onShowDeleteDialog} isPublic={isPublic} hoverImages={hoverImages} />
        </>
    )
}

export const PublicGalleryPageSection: FC<{ data: any }> = ({ data }) => {
    const sectionName: string = data.name

    const router = useRouter()

    const editFinalInspiration = (item: any) => {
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
            <PresentationGallery galleryRedux={data.inspirations} hoverImages={data.hoverImages} isPublic={true} subGalleryID={data.id} maxSize={300} inEditorText={"Delete"} inEditorCallback={editFinalInspiration} />
        </>
    )
}


export const PresentationGallery: React.FC<{
    subGalleryID: string
    galleryRedux: any
    maxSize?: number
    hoverImages?: { src: string, hoverSrc: string }
    inEditorText?: string
    inEditorCallback?: Function
    isPublic?: boolean
}> = ({ subGalleryID, maxSize, inEditorCallback, hoverImages, inEditorText, isPublic, galleryRedux }) => {

    const [row, setRow] = useState<GalleryItemType[]>([])
    const isDesktop = useMediaQuery('(min-width: 767px)')
    const [data, setData] = useState<any[]>([])
    const [subGallery, setSubGallery] = useState<any[]>([])
    const dispatch = useAppDispatch()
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
                    () => console.log("You need to be an admin to add inspirations to the gallery")}
                deleteCallback={() => { }}
            />
        )
        onSetDrawerSize('100vw')
        onShowDrawer()
    }, [subGalleryID])


    useEffect(() => {
        setRow([])
        const getInspirations = async () => {

            galleryRedux?.forEach((doc: DB_ProjectStateType) => {
                // doc.data() is never undefined for query doc snapshots
                if(!doc) return
                setRow((p: any) => [
                    ...p,
                    {
                        src: doc.thumbnail,
                        price: ' ',
                        buttonText: 'Mybutton',
                        data: { ...doc, inspirationID: doc.inspirationID, inspirationHoverImage:doc.inspirationHoverImage ||undefined },
                    },
                ])
            })
        }
        getInspirations()

    }, [galleryRedux])


    const addInspirationToColumnHelper = (item: GalleryItemType, currentCol: any) => {
        onHideDrawer()
        item.data.id = item.data.inspirationID ? item.data.inspirationID : item.data.projectID
        setData((p: any) => {
            setSubGallery((p: any) => {
                return [
                    ...p.slice(0, p.length - 1),
                    <GalleryItemComponent
                        item={{
                            src: item.src,
                            buttonText: 'My button',
                            data: item.data,
                        }}
                        key={p.length}
                        maxSize={maxSize}
                        inEditorText={'Delete from list'}
                        inEditorCallback={() => deleteFromList(currentCol, item.data.inspirationID ? item.data.inspirationID : item.data.projectID || "")}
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

    const updateHoverImages = (imageUrl: string, isHover: boolean) => {
        if (isHover) {
            dispatch({
                type: ACTIONS_INSPIRATIONS.SET_GALLERY_HOVER_IMAGE_1,
                payload: {
                    imageName: imageUrl,
                    sectionName: subGalleryID,
                },
            })
        } else {
            dispatch({
                type: ACTIONS_INSPIRATIONS.SET_GALLERY_HOVER_IMAGE_2,
                payload: {
                    imageName: imageUrl,
                    sectionName: subGalleryID,
                },
            })
        }
    }


    return (
        <div style={{ width: isDesktop ? "auto" : "100%" }}>

            <ARTSIFAI_HoverGalleryItem src={hoverImages?.src ? hoverImages.src : '/landing_mobile.jpg'} hoverSrc={hoverImages?.hoverSrc ? hoverImages.hoverSrc : '/Landing_slide.png'} className='max-h-96 object-cover w-full' isPublic={isPublic} updateImagesCallback={updateHoverImages}  />
            <div
                className='grid lg:grid-cols-5 gap md:grid-cols-3 grid-cols-2 my-12'
            >
                {row.map((item: GalleryItemType, index) => (
                    <ARTSIFAI_GalleryItemComponent
                        item={item}
                        key={index}
                        maxSize={maxSize}
                        inEditorText={!isPublic ? inEditorText : "Make own"}
                        inEditorCallback={inEditorCallback}
                        showHoverImage={!!item.data.inspirationHoverImage || undefined}
                    />
                ))}
                {
                    !isPublic &&
                    <ARTSIFAI_GalleryItemComponent
                        item={{
                            src: "/plusImage.png",
                            buttonText: 'Add new',
                            data: {
                                inspirationID: '',
                                title: '',
                                description: '',
                                name: "Add new",
                                price: {},
                            },
                        }}
                        key={row.length}
                        maxSize={maxSize}
                        inEditorText={"Add new"}
                        inEditorCallback={testDrawer}
                    />
                }
            </div>
        </div>
    )
}

export default AdminGalleryPageSection
