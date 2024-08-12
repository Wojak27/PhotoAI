import React, { FC, ReactNode, useCallback, useEffect, useState } from 'react'
import style from '@styles/Gallery.module.scss'
import { ModalProviderType, useModalHooks } from '@providers/modal_provider'
import { Button, GalleryItemComponent } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { v4 as uuidv4 } from 'uuid';
import { ROUTER_PATH } from '@constants/routes'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { InspirationGallery as AllInspirationsGallery } from '@admin_pages/all_inspirations'
import { EditText } from 'react-edit-text';
import { useSession } from '@providers/auth_provider'
import { ACTIONS_INSPIRATIONS } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { ARTSIFAI_GalleryItemComponent, ARTSIFAI_HoverGalleryItem } from './artsifai_design/gallery_components'
import useMediaQuery from '@hooks/mediaquery'
import { DB_ProjectStateType } from '../_backend/functions/src/constants/DB_TYPES';
import { GalleryItemType } from '@backend_types'
import { FormattedMessage } from 'react-intl'
import { message } from 'antd'

const AdminGalleryPageSection: FC<{ sectionID: string, isPublic?: boolean }> = ({ sectionID, isPublic = false }) => {
    const modalHooks: ModalProviderType = useModalHooks()
    const session = useSession()
    const dispatch = useAppDispatch()
    const sectionName: string = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.name)
    const sectionOrder: number = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.order)
    const galleryInspirations = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.inspirations)
    const hoverImages = useAppSelector(state => state.inspirations[isPublic ? "finalGallery" : "templateGallery"][sectionID]?.hoverImages)

    useEffect(() => {
        console.log("AdminGalleryPageSection", sectionID, sectionName, sectionOrder, galleryInspirations, hoverImages)
    }, [sectionID, sectionName, sectionOrder, galleryInspirations, hoverImages])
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
    const isDesktop = useMediaQuery('(min-width: 768px)')
    return (
        <>

            <PresentationGallery
                titleComponent={
                    <div className={style.sectionHeader} style={{ color: "black" }}>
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
                                <EditText defaultValue={sectionOrder?.toString() || "0"} style={{ fontFamily: "Arial", fontSize: "20px" }} onSave={(e: any) => {
                                    // check if the input is a number between 1 and the number of sections
                                    if (isNaN(e.value) || parseInt(e.value) < 1 || parseInt(e.value) >= Object.keys(galleryInspirations).length) {
                                        message.error("Numbering must be a number between 1 and " + Object.keys(galleryInspirations).length)
                                        return
                                    }
                                    dispatch({
                                        type: ACTIONS_INSPIRATIONS.CHANGE_SECTION_ORDER,
                                        payload: { sectionId: sectionID, order: parseInt(e.value) }
                                    })
                                }}
                                />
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
                }
                galleryRedux={galleryInspirations} subGalleryID={sectionID} maxSize={isDesktop ? 300 : 200} inEditorText={"Delete"} inEditorCallback={onShowDeleteDialog} isPublic={isPublic} hoverImages={hoverImages} />
        </>
    )
}

export const PublicGalleryPageSection: FC<{ data: any; id?: string }> = ({ data, id }) => {
    const sectionName: string = data.name

    const router = useRouter()

    const editFinalInspiration = (item: any) => {
        router.push(
            // (router.locale?"/"+router.locale : "")+
            ROUTER_PATH.SAVED_CREATOR + "/projectID=" + item.data.inspirationID)
    }

    return (
        <span id={id} className='md:w-auto w-full'>

            <PresentationGallery titleComponent={
                <div>
                    {/* <div  className={`${style.sectionHeader} h-2  w-full bg-stone-500 p-0`}/> */}
                    {/* <div  className={`${style.sectionHeader} h-4  w-full bg-stone-700 p-0`}/> */}
                    <div className={`${style.sectionHeader} text-gray-700 p-0`}

                        style={{
                            borderTop: "1px solid #e5e5e5",
                            fontFamily: "NunitoSans",
                            fontSize: "20px",
                        }}
                    >
                        <span className='p-2'>
                            {sectionName}
                            &nbsp;
                            <FormattedMessage
                                id="gallery.intro.heading1"
                                description="Heading for the gallery introduction"
                                defaultMessage=" Collection" />
                        </span>
                    </div>
                </div>
            } galleryRedux={data.inspirations} hoverImages={data.hoverImages} isPublic={true} subGalleryID={data.id} maxSize={300} inEditorText={"Delete"} inEditorCallback={editFinalInspiration} />
        </span>
    )
}


export const PresentationGallery: React.FC<{
    subGalleryID: string
    titleComponent: ReactNode
    galleryRedux: any
    maxSize: number
    hoverImages?: { src: string, hoverSrc: string }
    inEditorText?: string
    inEditorCallback?: Function
    isPublic?: boolean
}> = ({ subGalleryID, maxSize, inEditorCallback, hoverImages, inEditorText, isPublic, galleryRedux, titleComponent }) => {

    const [row, setRow] = useState<GalleryItemType[]>([])
    const isDesktop = useMediaQuery('(min-width: 767px)')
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


    const testDrawer = () => {
        onSetDrawerTitle('All created inspirations')
        onSetDrawerContent(
            <AllInspirationsGallery
                maxSize={200}
                reloadToken={uuidv4()}
                inEditorText="Add to gallery"
                inEditorCallback={session && pathIncludesAdmin() === true ?
                    (event: any) => addInspirationToColumnHelper(event, subGalleryID, onHideDrawer, dispatch) :
                    () => console.log("You need to be an admin to add inspirations to the gallery")}
                deleteCallback={() => { }}
            />
        )
        onSetDrawerSize('100vw')
        onShowDrawer()
    }


    useEffect(() => {
        setRow([])
        const getInspirations = async () => {

            galleryRedux?.forEach((doc: GalleryItemType) => {
                // doc.data() is never undefined for query doc snapshots
                if (!doc) return
                setRow((p: any) => [
                    ...p,
                    doc
                ])
            })
        }
        getInspirations()

    }, [galleryRedux])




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
        <div style={{ width: isDesktop ? "auto" : "100%" }} className="mb-24">

            {/* <div className="relative">
                <ARTSIFAI_HoverGalleryItem src={hoverImages?.src ? hoverImages.src : '/landing_mobile.jpg'} hoverSrc={hoverImages?.hoverSrc ? hoverImages.hoverSrc : '/Landing_slide.png'} className='max-h-96 object-cover w-full' isPublic={isPublic} updateImagesCallback={updateHoverImages} />
                <div className='absolute bottom-0 left-0 right-0'>
                </div>
            </div> */}
            {titleComponent}
            <div
                className='grid lg:grid-cols-4 md:gap-4 md:grid-cols-3 grid-cols-2'
            >
                {row.map((item: GalleryItemType, index) => (
                    <ARTSIFAI_GalleryItemComponent
                        item={item}
                        key={index}
                        maxSize={isDesktop ? 300 : 250}
                        inEditorText={!isPublic ? inEditorText : "Make own"}
                        inEditorCallback={inEditorCallback}
                        showHoverImage={!!item?.data?.inspirationHoverImage || undefined}
                        showHoverFirst={index % 2 === 1}
                    />
                ))}
                {
                    !isPublic &&
                    <ARTSIFAI_GalleryItemComponent
                        item={{
                            src: "/plus_icon.png",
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
                        maxSize={isDesktop ? 300 : 250}
                        inEditorText={"Add new"}
                        inEditorCallback={testDrawer}
                    />
                }
            </div>
        </div>
    )
}

export const addInspirationToColumnHelper = (inspirationData: { src: string, buttonText: string, data: DB_ProjectStateType }, subGalleryID: any, callback: Function, dispatch: any) => {
    const inspiration = inspirationData.data
    console.log("addInspirationToColumnHelper", inspiration, subGalleryID)
    const item: GalleryItemType = {
        src: inspiration.inspirationThumbnail || "",
        buttonText: "Make own",
        data: {
            inspirationID: inspiration.inspirationID || "",
            projectID: "",
            title: inspiration.inspirationName || "",
            description: "",
            id: inspiration.inspirationID || "",
            name: inspiration.inspirationName || "",
            inspirationName: inspiration.inspirationName || "",
            price: inspiration.price || {
                "SEK": 200
            },
            inspirationHoverImage: inspiration.inspirationHoverImage || null
        }
    }

    callback()
    dispatch({
        type: ACTIONS_INSPIRATIONS.ADD_INSPIRATION_TO_GALLERY,
        payload: {
            inspiration: item,
            sectionName: subGalleryID,
        },
    })
}

export default AdminGalleryPageSection
