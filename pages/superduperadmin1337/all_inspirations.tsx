import Protected from '@admin-components/protected'
import { useState, useEffect } from 'react'
import { Button } from '@components/artsifai_design'
import styles from '@styles/Home.module.scss'
import useMediaQuery from '@hooks/mediaquery'
import { useRouter } from 'next/router'
import { GalleryItemComponent } from '@components/artsifai_design'
import { ROUTER_PATH } from '@constants/routes'
import axios from 'axios'
import { FIREBASE_PATH } from '@constants/routes'
import { collection, getDocs, query } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { deleteFinalInspiration } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks, ModalProviderType } from '@providers/modal_provider'
import { ADMIN_PATHS } from '@constants/admin'

function all_inspirations() {


  const router = useRouter()
  const modalHooks: ModalProviderType = useModalHooks()

  const onShowDeleteDialog = (item: any) => {
    const projectID = item.data.inspirationID;
    console.log("projectID: ", item)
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
    <Protected>
      <div style={{ display: "flex", flexDirection: "column", alignContent: "center", justifyContent: "center", width: "100vw" }}>

        <Button type='primary' onClick={() => router.push(ADMIN_PATHS.INSPIRATION_CREATOR)}>
          Create Inspiration
        </Button>
      </div>
      <PresentationGallery maxSize={300} inEditorText={"Delete"} inEditorCallback={onShowDeleteDialog} />
    </Protected>
  )
}

export const PresentationGallery: React.FC<{
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
}> = ({ maxSize, inEditorCallback, inEditorText }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const router = useRouter()
  const [firstRow, setFirstRow] = useState<any[]>([])

  useEffect(() => {
    const getInspirations = async () => {
      console.log('Get inspirations')
      const q = query(
        collection(getDB(), FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION)
      )
      const querySnapshot = await getDocs(q)
      querySnapshot.forEach((doc) => {
        // doc.data() is never undefined for query doc snapshots
        console.log(doc.id, ' => ', doc.data(), doc.id)
        setFirstRow((p: any) => [
          ...p,
          {
            src: doc.data().thumbnail,
            price: '59',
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

all_inspirations.auth = true
export default all_inspirations
