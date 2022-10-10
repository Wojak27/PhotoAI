import Protected from '@admin-components/protected'
import React, {
  useState,
  useEffect,
  FC,
  ReactChildren,
  ReactChild,
  useCallback,
} from 'react'
import { Button } from '@components/artsifai_design'
import styles from '@styles/Home.module.scss'
import useMediaQuery from '@hooks/mediaquery'
import { useRouter } from 'next/router'
import { GalleryItemComponent } from '@components/artsifai_design'
import { ADMIN_BACKEND_PATH, ROUTER_PATH } from '@constants/routes'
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
import { PresentationGallery as AllInspirationsGallery } from './all_inspirations'
import { useDispatch, useSelector } from 'react-redux'
import { ACTIONS_INSPIRATIONS } from '@redux/types'
import { updateCurrentCol } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks } from '@providers/modal_provider'
import { Tabs } from 'antd'
import { ArtPlusIcon } from '@components/artsifai_design/artsifai_icons'
import { ModalHooksType } from '@/types/componentTypes'
import { FIRESTORE_COLLECTION } from '@backend_constants'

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

  const dispatchRedux = useDispatch()
  const currentCol = useSelector(
    (state: any) => state.inspirations.currentLandingColumn
  )

  const [reload, setReload] = useState(true)
  useEffect(() => {}, [currentCol])
  const onShowAllInspirationsDrawer = (column: string) => {
    dispatchRedux(updateCurrentCol(column))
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
    if (col === 'secondCol') {
      func = setSecondCol
      funcData = setDataSecond
      dataState = dataSecond
      funcPublic = setSecondColPublic
    } else if (col === 'thirdCol') {
      func = setThirdCol
      funcData = setDataThird
      dataState = dataThird
      funcPublic = setThirdColPublic
    } else if (col === 'fourthCol') {
      func = setFourthCol
      funcData = setDataFourth
      dataState = dataFourth
      funcPublic = setFourthColPublic
    }
    return [func, funcData, funcPublic, dataState]
  }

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
            maxSize={maxImageSize}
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

  const [firstCol, setFirstCol] = useState<any[]>([])
  const [secondCol, setSecondCol] = useState<any[]>([])
  const [thirdCol, setThirdCol] = useState<any[]>([])
  const [fourthCol, setFourthCol] = useState<any[]>([])

  const [firstColPublic, setFirstColPublic] = useState<any[]>([])
  const [secondColPublic, setSecondColPublic] = useState<any[]>([])
  const [thirdColPublic, setThirdColPublic] = useState<any[]>([])
  const [fourthColPublic, setFourthColPublic] = useState<any[]>([])

  const [dataFirst, setDataFirst] = useState<any[]>([])
  const [dataSecond, setDataSecond] = useState<any[]>([])
  const [dataThird, setDataThird] = useState<any[]>([])
  const [dataFourth, setDataFourth] = useState<any[]>([])
  const [maxImageSize, setMaxImageSize] = useState<number>(300)

  const onSaveLandingPage = async (savePublic?: any): Promise<any> => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const headers = await getFirebaseToken()
      const formData = new FormData()
      formData.append('firstCol', JSON.stringify(dataFirst))
      formData.append('secondCol', JSON.stringify(dataSecond))
      formData.append('thirdCol', JSON.stringify(dataThird))
      formData.append('fourthCol', JSON.stringify(dataFourth))
      await axios.post(
        ADMIN_BACKEND_PATH.SAVE_LANDING_PAGE_DRAFT,
        formData,
        headers
      )
      if (savePublic) {
        await axios.post(
          ADMIN_BACKEND_PATH.SAVE_LANDING_PAGE_PUBLIC,
          formData,
          headers
        )
      }
      resolve()
    })
    return promise
  }

  useEffect(() => {
    const getInspirations = async () => {
      const firstRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/firstCol'
      )
      const secondRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/secondCol'
      )
      const thirdRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/thirdCol'
      )
      const fourthRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/fourthCol'
      )
      const firstRowPublic: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/firstCol'
      )
      const secondRowPublic: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/secondCol'
      )
      const thirdRowPublic: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/thirdCol'
      )
      const fourthRowPublic: DocumentReference<DocumentData> = doc(
        getDB(),
        FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/fourthCol'
      )
      const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
      const secondRowSnap: DocumentSnapshot = await getDoc(secondRow)
      const thirdRowSnap: DocumentSnapshot = await getDoc(thirdRow)
      const fourthRowSnap: DocumentSnapshot = await getDoc(fourthRow)
      const firstRowPublicSnap: DocumentSnapshot = await getDoc(firstRowPublic)
      const secondRowPublicSnap: DocumentSnapshot = await getDoc(
        secondRowPublic
      )
      const thirdRowPublicSnap: DocumentSnapshot = await getDoc(thirdRowPublic)
      const fourthRowPublicSnap: DocumentSnapshot = await getDoc(
        fourthRowPublic
      )

      const rows = [firstRowSnap, secondRowSnap, thirdRowSnap, fourthRowSnap]
      rows.forEach((row: DocumentSnapshot, colIndex: number) => {
        let func = setFirstCol
        let funcData = setDataFirst
        if (colIndex === 1) {
          func = setSecondCol
          funcData = setDataSecond
        } else if (colIndex === 2) {
          func = setThirdCol
          funcData = setDataThird
        } else if (colIndex === 3) {
          func = setFourthCol
          funcData = setDataFourth
        }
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
                  maxSize={maxImageSize}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList(
                      colIndex === 0
                        ? 'firstCol'
                        : colIndex === 1
                        ? 'secondCol'
                        : colIndex === 2
                        ? 'thirdCol'
                        : 'fourthCol',
                      key
                    )
                  }
                  buttonType={'warning'}
                />,
              ])
              funcData((p: any) => [...p, { ...item, id: key }])
            }
          )
          func((p: any) => [
            ...p,
            <AddMoreButton
              onClick={() =>
                onShowAllInspirationsDrawer(
                  colIndex === 0
                    ? 'firstCol'
                    : colIndex === 1
                    ? 'secondCol'
                    : colIndex === 2
                    ? 'thirdCol'
                    : 'fourthCol'
                )
              }
            />,
          ])
        }
      })
      const rowsPublic = [
        firstRowPublicSnap,
        secondRowPublicSnap,
        thirdRowPublicSnap,
        fourthRowPublicSnap,
      ]
      rowsPublic.forEach((row: DocumentSnapshot, colIndex: number) => {
        let func = setFirstColPublic
        if (colIndex === 1) {
          func = setSecondColPublic
        } else if (colIndex === 2) {
          func = setThirdColPublic
        } else if (colIndex === 3) {
          func = setFourthColPublic
        }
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
                  maxSize={maxImageSize}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList(
                      colIndex === 0
                        ? 'firstCol'
                        : colIndex === 1
                        ? 'secondCol'
                        : colIndex === 2
                        ? 'thirdCol'
                        : 'fourthCol',
                      key
                    )
                  }
                  buttonType={'warning'}
                />,
              ])
            }
          )
          func((p: any) => [
            ...p,
            <AddMoreButton
              onClick={() =>
                onShowAllInspirationsDrawer(
                  colIndex === 0
                    ? 'firstCol'
                    : colIndex === 1
                    ? 'secondCol'
                    : colIndex === 2
                    ? 'thirdCol'
                    : 'fourthCol'
                )
              }
            />,
          ])
        }
      })
      setReload(false)
    }
    if (reload) {
      setFirstCol([])
      setSecondCol([])
      setThirdCol([])
      setFourthCol([])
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
        deleteCallback={() => {}}
      />
    )
    onSetDrawerSize('100vw')
  }

  useEffect(() => {
    testDrawer()
  }, [currentCol])

  return (
    <Protected>
      <Tabs defaultActiveKey="1" onChange={() => {}}>
        <TabPane tab="Landing Page Draft" key="1">
          <PresentationGallery
            firstCol={firstCol}
            secondCol={secondCol}
            thirdCol={thirdCol}
            fourthCol={fourthCol}
            onSaveLandingPageTemplate={onSaveLandingPage}
            onSaveLandingPagePublic={() => {
              onSaveLandingPage(true)
            }}
          />
        </TabPane>
        <TabPane tab="Landing Page Public" key="2">
          <PresentationGallery
            firstCol={firstColPublic}
            secondCol={secondColPublic}
            thirdCol={thirdColPublic}
            fourthCol={fourthColPublic}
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
  secondCol: any[]
  thirdCol: any[]
  fourthCol: any[]
  isPublic?: boolean
}> = ({
  onSaveLandingPageTemplate,
  onSaveLandingPagePublic,
  firstCol,
  secondCol,
  thirdCol,
  fourthCol,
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
            className={styles.headerGallery}
          >
            Landing page inspirations{' '}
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
        <LandingPageGallery firstCol={firstCol} secondCol={secondCol} thirdCol={thirdCol} fourthCol={fourthCol} />
      </div>
    )
  }

export const LandingPageGallery: React.FC<{
  firstCol: any[]
  secondCol: any[]
  thirdCol: any[]
  fourthCol: any[]
}> = ({
  firstCol,
  secondCol,
  thirdCol,
  fourthCol,
}) => {

    const isDesktop = useMediaQuery('(min-width: 768px)')
    return (
      <>
        <div className={styles.galleryRow}>
          <div className={`col-xs-4 col-md-3 ${styles.galleryColumn}`}
          >
            {firstCol.map((item: React.ReactNode, index) => item)}
          </div>
          <div className={`col-xs-4 col-md-3 ${styles.galleryColumn}`}>
            {secondCol.map((item: any, index) => item)}
          </div>
          <div className={`col-xs-4 col-md-3 ${styles.galleryColumn}`}>
            {thirdCol.map((item: any, index) => item)}
          </div>
          {isDesktop && (
            <div
              className={`col-xs-4 col-md-3 ${true && 'hidden-xs hidden-sm'} ${styles.galleryColumn
                }`}
            >
              {fourthCol.map((item: React.ReactNode, index) => item)}
            </div>
          )}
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
