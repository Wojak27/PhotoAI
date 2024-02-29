import Protected from 'components/admin/protected'
import React, {
  useState,
  useEffect,
  FC,
  ReactChildren,
  ReactChild,
  useCallback,
} from 'react'
import { Button } from 'components/artsifai_design'
import styles from '@styles/Home.module.scss'
import useMediaQuery from '@hooks/mediaquery'
import { useRouter } from 'next/router'
import { GalleryItemComponent } from 'components/artsifai_design'
import { ADMIN_BACKEND_PATHS, ROUTER_PATH } from '@constants/routes'
import axios from 'axios'
import {
  collection,
  getDoc,
  query,
  doc,
  DocumentReference,
  DocumentData,
  DocumentSnapshot,
} from 'firebase/firestore'
import { getDB, getFirebaseToken } from '@lib/firebase/firebaseConfig'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { InspirationGallery as AllInspirationsGallery } from './all_inspirations'
import { updateCurrentCol } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks } from '@providers/modal_provider'
import { Tabs } from 'antd'
import { ArtPlusIcon } from 'components/artsifai_design/artsifai_icons'
import { ModalHooksType } from '@/types/componentTypes'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { useAppDispatch, useAppSelector } from '@redux/store'
import LandingPage from 'pages'
import { DB_ProjectStateType } from '../../_backend/functions/src/constants/DB_TYPES';
import { toaster } from '@functions/functions'
import { GalleryItemType } from '@backend_types'

const { TabPane } = Tabs

function LandingPageInspirations() {
  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerExtra,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()
  const modalHooks: ModalHooksType = useModalHooks()

  const dispatchRedux = useAppDispatch()
  const currentCol = useAppSelector(
    state => state.inspirations.currentLandingColumn
  )

  const [reload, setReload] = useState(true)
  useEffect(() => { }, [currentCol])
  const onShowAllInspirationsDrawer = (column: string) => {
    updateCurrentCol(column)
    onShowDrawer()
  }

  const addInspirationToColumn = useCallback(
    (event: any) => {
      addInspirationToColumnHelper(event, currentCol)
    },
    [currentCol]
  )

  const deleteFromList = (column: string, id: string): void => {
    const [func, funcData, dataState] = getColumnUpdateFunctions(column)
    let foundIndex = 0
    funcData((p: any) => {
      foundIndex = p.findIndex((e: any) => e.id === id)
      foundIndex === -1 ? 0 : foundIndex
      const sp = p.splice(foundIndex, 1)
      func((p: any) => {
        const sp = p.splice(foundIndex, 1)
        return [...p]
      })
      return [...p]
    })
  }

  const onShowAlreadyExistsModal = (column: string) => {
    modalHooks.onSetModalTitle('Already exists')
    modalHooks.onSetModalContent(
      <div>
        <p>This inspiration already exists in the {column} column.</p>
      </div>
    )
    modalHooks.onSetModalFooter(
      <Button
        onClick={
          () => modalHooks.onHideModal()
          /*onShowAlreadyExistsModal*/
        }
        type="primary"
        size={10}
      >
        OK
      </Button>
    )
    modalHooks.onShowModal()
  }

  const getColumnUpdateFunctions = (col: string): any[] => {
    let func = setFirstCol
    let funcData = setDataFirst
    let dataState = dataFirst
    let funcPublic = setFirstColPublic
    return [func, funcData, funcPublic, dataState]
  }
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const addInspirationToColumnHelper = (item: any, currentCol: any) => {
    onHideDrawer()
    const [func, funcData] = getColumnUpdateFunctions(currentCol)
    item.data.id = item.data.inspirationID
      ? item.data.inspirationID
      : item.data.projectID
    funcData((p: any) => {
      let foundIndex = p.findIndex((e: any) => {
        return (
          e.id === item.data.id ||
          e.id === item.id ||
          e.id === item.data.projectID ||
          e.inspirationID === item.data.id
        )
      })
      if (foundIndex !== -1) {
        onShowAlreadyExistsModal(currentCol)
        return p
      }
      func((p: any) => {
        return [
          ...p.slice(0, p.length - 1),
          <GalleryItemComponent
            item={{
              src: item.src,
              buttonText: 'My button',
              data: item.data,
            }}
            key={p.length}
            maxSize={!!isDesktop ? 300 : 250}
            inEditorText={'Delete from list'}
            inEditorCallback={() =>
              deleteFromList(
                currentCol,
                item.data.inspirationID
                  ? item.data.inspirationID
                  : item.data.projectID
              )
            }
            buttonType={'warning'}
          />,
          p[p.length - 1],
        ]
      })

      return [...p, item.data]
    })
  }

  const [firstCol, setFirstCol] = useState<GalleryItemType[]>([])

  const [firstColPublic, setFirstColPublic] = useState<any[]>([])

  const [dataFirst, setDataFirst] = useState<any[]>([])
  const [maxImageSize, setMaxImageSize] = useState<number>(300)

  const onSaveLandingPage = async (savePublic?: any): Promise<any> => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const headers = await getFirebaseToken()
      const formData = new FormData()
      formData.append('firstCol', JSON.stringify(dataFirst))
      await axios.post(
        ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_DRAFT,
        formData,
        headers
      )
      if (savePublic) {
        try {
          await axios.post(
            ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_DRAFT,
            formData,
            headers
          )
        } catch (e) {
          toaster.error("Could not save draft")
        }
        try {
          await axios.post(
            ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_PUBLIC,
            formData,
            headers
          )
          toaster.success("Landing page inspirations are public")
        } catch (e) {
          toaster.error("Could not save the landing page inspirations")
        }
      } else {
        toaster.success("Saved draft")
      }
      resolve()
    })
    return promise
  }

  useEffect(() => {
    const getInspirations = async () => {
      const firstRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_TABLES.PAGES.LANDING_PAGE_DRAFT + '/firstCol'
      )
      const firstRowPublic: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.TEMPLATES.PAGES.LANDING_PAGE_FINAL + '/firstCol'
      )
      const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
      const firstRowPublicSnap: DocumentSnapshot = await getDoc(firstRowPublic)

      const rows = [firstRowSnap]
      rows.forEach((row: DocumentSnapshot, colIndex: number) => {
        let func = setFirstCol
        let funcData = setDataFirst
        if (row.exists()) {
          Object.keys(row.data().inspirations).forEach(
            (key: any, index: number) => {
              const item = row.data().inspirations[key]
              func((p: any) => [
                ...p,
                <GalleryItemComponent
                  item={{
                    src: item.thumbnail,
                    buttonText: 'My button',
                    data: item,
                  }}
                  key={p.length}
                  maxSize={!!isDesktop ? 300 : 250}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList('firstCol', key)
                  }
                  buttonType={'warning'}
                />,
              ])
              funcData((p: any) => [...p, { ...item, id: key }])
            }
          )
        }
      })
      setFirstCol((p: any) => [
        ...p,
        <AddMoreButton
        key={p.length}
          onClick={() =>
            onShowAllInspirationsDrawer('firstCol')
          }
        />,
      ])
      const rowsPublic = [
        firstRowPublicSnap
      ]
      rowsPublic.forEach((row: DocumentSnapshot, colIndex: number) => {
        let func = setFirstColPublic
        if (row.exists()) {
          Object.keys(row.data().inspirations).forEach(
            (key: any, index: number) => {
              const item = row.data().inspirations[key]
              func((p: any) => [
                ...p,
                <GalleryItemComponent
                  item={{
                    src: item.thumbnail,
                    buttonText: 'My button',
                    data: item,
                  }}
                  key={p.length}
                  maxSize={!!isDesktop ? 300 : 250}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList('firstCol', key)
                  }
                  buttonType={'warning'}
                />,
              ])
            }
          )
          func((p: any) => [
            ...p,
            <AddMoreButton
            key={p.length}
              onClick={() =>
                onShowAllInspirationsDrawer('firstCol')
              }
            />,
          ])
        }
      })
      setReload(false)
    }
    if (reload) {
      setFirstCol([])
      getInspirations()
    }
  }, [reload])

  const testDrawer = () => {
    onSetDrawerTitle('All created inspirations')
    onSetDrawerContent(
      <AllInspirationsGallery
        maxSize={200}
        inEditorText="Add to landing"
        inEditorCallback={addInspirationToColumn}
        deleteCallback={() => { }}
      />
    )
    onSetDrawerSize('100vw')
  }

  useEffect(() => {
    testDrawer()
  }, [currentCol])

  return (
    <Protected>
      <Tabs defaultActiveKey="1" onChange={() => { }}>
        <TabPane tab="Landing Page Draft" key="1">
          <PresentationGallery
            firstCol={firstCol}
            onSaveLandingPageTemplate={onSaveLandingPage}
            onSaveLandingPagePublic={() => {
              onSaveLandingPage(true)
            }}
          />
        </TabPane>
        <TabPane tab="Landing Page Preview" key="2">

          <LandingPage firstRow={dataFirst.map((value: DB_ProjectStateType): GalleryItemType => {
            let currItem: GalleryItemType = {
              src: value.inspirationThumbnail as string,
              buttonText: "Make own",
              data: {
                inspirationID: value.inspirationID as string,
                projectID: undefined,
                title: value.inspirationName,
                description: undefined,
                id: value.inspirationID as string,
                name: value.inspirationName,
                inspirationName: value.inspirationName,
                price: value.price!
              }
            }
            return currItem
          })} />

        </TabPane>
        <TabPane tab="Landing Page Public" key="3">
          <PresentationGallery
            firstCol={firstColPublic}
            isPublic={true}
          />
        </TabPane>
      </Tabs>
    </Protected>
  )
}

export const PresentationGallery: React.FC<{
  onSaveLandingPageTemplate?: Function
  onSaveLandingPagePublic?: Function
  firstCol: any[]
  isPublic?: boolean
}> = ({
  onSaveLandingPageTemplate,
  onSaveLandingPagePublic,
  firstCol,
  isPublic
}) => {

    return (
      <div
        className={styles.galleryContainer}
        style={{ paddingRight: '5vw', paddingLeft: '5vw', width: "100%" }}
      >
        {
          !isPublic &&
          <div
            style={{
              height: '300px',
              fontSize: '3rem',
            }}
            className={`${styles.headerGallery} flex flex-col`}
          >
            Landing page inspirations{' '}
            <br />
            <span style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '1rem',
            }}>
              <Button type="warning" onClick={!isPublic ? onSaveLandingPageTemplate! : () => { }}>
                {' '}
                Save draft
              </Button>
              <Button type="danger" onClick={!isPublic ? onSaveLandingPagePublic! : () => { }}>
                {' '}
                Save and publish
              </Button>
            </span>
          </div>}
        <LandingPageGallery firstCol={firstCol} />
      </div>
    )
  }

export const LandingPageGallery: React.FC<{
  firstCol: any[]
}> = ({
  firstCol,
}) => {

    return (
      <>
        <div className={styles.galleryRow}>
          <div className={`col-xs-4 ${styles.galleryColumn}`}
          >
            {firstCol.map((item: React.ReactNode, index) => item)}
          </div>
        </div>
        <div
          style={{
            width: '100vw',
            display: 'grid',
            placeItems: 'center',
            paddingBottom: '10vh',
            paddingTop: '1vh',
          }}
        ></div>
      </>
    )
  }

const AddMoreButton: FC<{ onClick: Function }> = ({ onClick }) => {
  return (
    <Button onClick={onClick} type="success">
      Add another &nbsp; <ArtPlusIcon size={20} />
    </Button>
  )
}

LandingPageInspirations.auth = true

export default LandingPageInspirations
