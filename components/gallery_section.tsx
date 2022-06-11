import React, { FC, useCallback, useEffect, useState } from 'react'
import style from '@styles/Gallery.module.scss'
import { ModalProviderType, useModalHooks } from '@providers/modal_provider'
import { deleteFinalInspiration } from '@redux/reducers/admin/inspirations.slice'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { useRouter } from 'next/router'
import useMediaQuery from '@hooks/mediaquery'
import { collection, getDocs, query } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FIREBASE_PATH } from '@constants/routes'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { PresentationGallery as AllInspirationsGallery } from '@admin_pages/all_inspirations'
import { EditText } from 'react-edit-text';

const GallerySection: FC<{ sectionID: string }> = ({ sectionID }) => {
    const router = useRouter()
    const modalHooks: ModalProviderType = useModalHooks()
    const {
        onHideDrawer,
        onShowDrawer,
        onSetDrawerContent,
        onSetDrawerExtra,
        onSetDrawerSize,
        onSetDrawerTitle,
    } = useDrawerHooks()


    useEffect(() => {
        testDrawer()
    }, [])

    const addInspirationToColumn = useCallback(
        (event: any) => {
            addInspirationToColumnHelper(event, "")
        },
        [""]
    )

    const testDrawer = () => {
        onSetDrawerTitle('All created inspirations')
        onSetDrawerContent(
            <AllInspirationsGallery
                maxSize={200}
                inEditorText="Add to landing"
                inEditorCallback={addInspirationToColumn}
            />
        )
        onSetDrawerSize('100vw')
    }

    const onShowDeleteDialog = (item: any) => {
        const projectID = item.data.inspirationID;
        modalHooks.onSetModalTitle('Delete Inspiration')
        modalHooks.onSetModalContent(
            <div>
                <p>Are you sure you want to delete this inspiration?</p>
                <p>This action cannot be undone.</p>
            </div>
        )
        modalHooks.onSetModalFooter(
            <div>
                <Button
                    type='primary'
                    onClick={() => {
                        modalHooks.onHideModal();
                        deleteFinalInspiration(projectID)
                        router.reload()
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
            </div>
        )
        modalHooks.onShowModal()
    }
    return (
        <>
            <div className={style.sectionHeader}>
                <EditText defaultValue='mytext' onSave={() => { console.log("on save") }} />
                &nbsp;
                <span style={{ fontFamily: "Arial", fontSize: "20px" }}>
                    Index:
                    &nbsp;
                </span>
                <EditText defaultValue="0" style={{ fontFamily: "Arial", fontSize: "20px" }} onSave={() => { console.log("on save") }} />

            </div>
            <PresentationGallery maxSize={300} inEditorText={"Delete"} inEditorCallback={onShowDeleteDialog} showDrawer={onShowDrawer} />
        </>
    )
}


export const PresentationGallery: React.FC<{
    maxSize?: number
    inEditorText?: string
    inEditorCallback?: Function
    showDrawer?: Function
}> = ({ maxSize, inEditorCallback, inEditorText, showDrawer }) => {
    const isDesktop = useMediaQuery('(min-width: 768px)')
    const router = useRouter()
    const [firstRow, setFirstRow] = useState<any[]>([])



    useEffect(() => {
        const getInspirations = async () => {
            const q = query(
                collection(getDB(), FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION)
            )
            const querySnapshot = await getDocs(q)
            querySnapshot.forEach((doc) => {
                // doc.data() is never undefined for query doc snapshots
                setFirstRow((p: any) => [
                    ...p,
                    {
                        src: doc.data().thumbnail,
                        price: ' ',
                        buttonText: 'Mybutton',
                        data: { ...doc.data(), inspirationID: doc.id },
                    },
                ])
            })
        }
        getInspirations()
    }, [])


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
            {firstRow.map((item: any, index) => (
                <GalleryItemComponent
                    item={item}
                    key={index}
                    maxSize={maxSize}
                    inEditorText={inEditorText}
                    inEditorCallback={inEditorCallback}
                />
            ))}
            {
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
                    key={firstRow.length}
                    maxSize={maxSize}
                    inEditorText={"Add new"}
                    inEditorCallback={showDrawer ? showDrawer : undefined}
                />
            }
            {
                firstRow.length < 1 &&
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100vh',
                    width: '100%',
                }}>
                    <p>No Inspirations yet</p>
                </div>

            }
        </div>
    )
}

function addInspirationToColumnHelper(event: any, currentCol: any) {
    throw new Error('Function not implemented.')
}

export default GallerySection
