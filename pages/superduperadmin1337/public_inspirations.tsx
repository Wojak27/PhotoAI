import Protected from 'components/admin/protected'
import { Button } from 'components/artsifai_design/buttons'
import AdminGalleryPageSection from 'components/gallery_section'
import { makeGalleryPublic, saveGalleryDraft } from '@redux/reducers/admin/inspirations.slice'
import style from "@styles/Gallery.module.scss"
import { v4 as uuidv4 } from 'uuid';
import { Tabs } from 'antd';
import { useEffect } from 'react'
import { AuthType, useFirestoreHooks } from '@providers/auth_provider'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { ACTIONS_INSPIRATIONS } from '@redux/actions'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { DB_Gallery_Subsection, DB_ProjectStateType } from '../../_backend/functions/src/constants/DB_TYPES';
import { Gallery_SubsectionComponent } from '../../_backend/functions/src/constants/types';
import { getGalleryPageData } from '@functions/gallery'

const { TabPane } = Tabs

export default function PublicInspirationsPage_ADMIN() {
  const subGalleries = useAppSelector(
    state => state.inspirations.templateGallery
  )
  const subGalleriesFinal = useAppSelector(
    state => state.inspirations.finalGallery
  )
  const dispatch = useAppDispatch()

  useEffect(() => {
    const getGalleryData = async () => {
      
      dispatch({
        type: ACTIONS_INSPIRATIONS.SET_DRAFT_GALLERY,
        payload: { gallery: await getGalleryPageData(FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.PUBLIC_COLLECTION_DRAFT) },
      })
      dispatch({
        type: ACTIONS_INSPIRATIONS.SET_GALLERY,
        payload: { gallery: await getGalleryPageData(FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION) },
      })
    }
    getGalleryData()
  }, [])

  return (
    <Protected>
      <Tabs
        defaultActiveKey="1"
        onChange={() => {
          console.log('on tab change')
        }}
      >
        <TabPane tab="Draft" key="1">
          <div className={style.container}>
            <span
              style={{ display: 'flex', gap: '50px', paddingBottom: '50px' }}
            >
              <Button
                type="warning"
                onClick={() => {
                  saveGalleryDraft()
                }}
              >
                Save gallery draft
              </Button>
              <Button
                type="danger"
                onClick={() => {
                  saveGalleryDraft()
                  makeGalleryPublic()
                }}
              >
                Save and make PUBLIC
              </Button>
            </span>
            {
              Object.entries(subGalleries)
                .sort((a: any, b: any) => a[1].order - b[1].order)
                .map(([key, value]: any) => {
                  const gallery = subGalleries[key]
                  return (
                    <AdminGalleryPageSection key={gallery.id} sectionID={gallery.id} />
                  )
                })
            }
            <Button
              type="primary"
              onClick={() => {
                const id = uuidv4()
                dispatch({
                  type: ACTIONS_INSPIRATIONS.ADD_SUB_GALLERY,
                  payload: {
                    sectionName: id,
                    id: id,
                    name: id,
                    order: Object.keys(subGalleries).length,
                  },
                })
              }}
            >
              Create section
            </Button>
          </div>
        </TabPane>
        <TabPane tab="Public" key="2">
          <div className={style.container}>
            {Object.entries(subGalleriesFinal)
              .sort((a: any, b: any) => a[1].order - b[1].order)
              .map(([key, value]: any) => {
                const gallery = subGalleriesFinal[key]
                return (
                  <AdminGalleryPageSection
                    key={gallery.id}
                    sectionID={gallery.id}
                    isPublic={true}
                  />
                )
              })}
          </div>
        </TabPane>
      </Tabs>
    </Protected>
  )
}

PublicInspirationsPage_ADMIN.auth = true

