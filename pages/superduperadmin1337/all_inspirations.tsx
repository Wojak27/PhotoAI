import Protected from 'components/admin/protected'
import { useState, useEffect } from 'react'
import { Button } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import axios from 'axios'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { API_DeleteFinalInspiration_FromID } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks, ModalProviderType } from '@providers/modal_provider'
import { ADMIN_PATHS } from '@constants/admin'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import AllInspirationsTable, { InspirationTableItemType } from 'components/admin/all_inspirations_table'
import { Select } from 'antd'
import { ARTSIFAI_GalleryItemComponent } from 'components/artsifai_design/gallery_components'
import { DB_Gallery_Subsection, DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import useMediaQuery from '@hooks/mediaquery'
import { set } from 'lodash'
const { Option } = Select;

function AllInspirationsPage() {
  const router = useRouter()
  const modalHooks: ModalProviderType = useModalHooks()

  const onShowDeleteDialog = (inspirationID: string) => {
    const projectID = inspirationID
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
          type="primary"
          onClick={() => {
            modalHooks.onHideModal()
            API_DeleteFinalInspiration_FromID(projectID).then(() => {
            })
          }}
        >
          Yes
        </Button>
        <Button
          type="secondary"
          onClick={() => {
            modalHooks.onHideModal()
          }}
        >
          No
        </Button>
      </>
    )
    modalHooks.onShowModal()
  }

  const editFinalInspiration = (item: any) => {
    router.push(
      ROUTER_PATH.CREATE_INSPIRATION + '/e?projectID=' + item.data.inspirationID
    )
  }

  const viewProject = (inspirationID: string) => {
    router.push(
      ROUTER_PATH.CREATE_INSPIRATION + "/e?projectID=" + inspirationID
    )
  }

  return (
    <Protected>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          marginBottom: "30px"
        }}
      >
      </div>
      <AllInspirationsTable deleteDialog={onShowDeleteDialog} viewProject={viewProject} />
    </Protected>
  )
}

export const InspirationGallery: React.FC<{
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  deleteCallback: Function
  showAllTemplates?: boolean
  reloadToken?: string
}> = ({ maxSize, inEditorCallback, inEditorText, deleteCallback, showAllTemplates, reloadToken }) => {
  const [firstRow, setFirstRow] = useState<InspirationTableItemType[]>([])

  useEffect(() => {
    setFirstRow([])
    const getInspirations = async () => {
      let q = null
      if (!showAllTemplates) {
        console.log("showAllTemplates false")
        const mainGallery = query(collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT), where("name", "==", "main-section"))
        let d = await getDocs(mainGallery)
        let data: [string, DB_Gallery_Subsection][] = []
        data = d.docs.map((doc) => {
          return doc.data()
        }) as any
        console.log("data", data)
        // @ts-ignore
        const allowedInspirations = data[0].inspirations
        q = query(
          collection(
            getDB(),
            FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
          ),
          where('inspirationID', 'in', allowedInspirations)
        )
      }
      else {
        console.log("showAllTemplates")
        q = query(
          collection(
            getDB(),
            FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION
          )
        )
      }

      const querySnapshot = await getDocs(q)
      const templates: any = []
      querySnapshot.forEach((doc) => {
        // doc.data() is never undefined for query doc snapshots
        const data: DB_ProjectStateType = doc.data() as DB_ProjectStateType
        if (data.isFinal) {

          templates.push({
            src: data.thumbnail,
            buttonText: 'Mybutton',
            data: { ...data, inspirationID: doc.id },
          },
          )
        }
      })
      setFirstRow(templates)
    }
    getInspirations()
  }, [showAllTemplates, reloadToken])

  const isDesktop = useMediaQuery('(min-width: 768px)')

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        paddingRight: '2vw',
        paddingLeft: '2wv',
        gap: '20px',
        // paddingTop: '100px',
      }}

    >
      {firstRow.map((item: any, index) => (
        <div style={{ display: 'flex', flexDirection: 'column' }} key={index}>
          <ARTSIFAI_GalleryItemComponent
            item={item}
            key={index}
            maxSize={!!isDesktop ? 300 : 250}
            inEditorText={inEditorText}
            inEditorCallback={inEditorCallback}
          />
          <Button onClick={() => deleteCallback(item)} type="danger">
            Delete Inspiration
          </Button>
        </div>
      ))}
      {firstRow.length < 1 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            width: '100%',
          }}
        >
          <p>No Inspirations yet</p>
        </div>
      )}
    </div>
  )
}

AllInspirationsPage.auth = true
export default AllInspirationsPage
