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
import { FIREBASE_PATH } from '@constants/routes'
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
import { AiOutlinePlus } from 'react-icons/ai'
import { useDispatch, useSelector } from 'react-redux'
import { ACTIONS_INSPIRATIONS, ModalHooksType } from '@redux/types'
import { updateCurrentCol } from '@redux/reducers/admin/inspirations.slice'
import { useModalHooks } from '@providers/modal_provider'

function landing_page_inspirations() {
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
  useEffect(() => {
    console.log('currentCol changed value to: ', currentCol)
  }, [currentCol])
  const onShowAllInspirationsDrawer = (column: string) => {
    console.log('column', column)
    dispatchRedux(updateCurrentCol(column))
    onShowDrawer()
  }

  const addInspirationToColumn = useCallback(
    (event: any) => {
      console.log('Current target: ', event, currentCol)
      addInspirationToColumnHelper(event, currentCol)
    },
    [currentCol]
  )

  const deleteFromList = (column: string, id: string): void => {
    console.log('Delete')
    const [func, funcData, dataState] = getColumnUpdateFunctions(column)
    let foundIndex = 0
    funcData((p: any) => {
      foundIndex = p.findIndex((e: any) => e.id === id)
      foundIndex === -1 ? 0 : foundIndex
      console.log('Found index: ', foundIndex, p)
      const sp = p.splice(foundIndex, 1)
      func((p: any) => {
        console.log('func index: ', foundIndex)
        const sp = p.splice(foundIndex, 1)
        return [...p]
      })
      return [...p]
    })
  }

  const onShowAlreadyExistsModal = (column: string) => {
    console.log('onShowAlreadyExistsModal')
    modalHooks.onSetModalTitle('Already exists')
    modalHooks.onSetModalContent(
      <div>
        <p>
          This inspiration already exists in the {column} column.
        </p>
      </div>
    )
    modalHooks.onSetModalFooter(
      <Button
        onClick={() => modalHooks.onHideModal()
          /*onShowAlreadyExistsModal*/}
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
    if (col === 'secondCol') {
      console.log("Second col")
      func = setSecondCol
      funcData = setDataSecond
      dataState = dataSecond
    } else if (col === 'thirdCol') {
      console.log("Third col")
      func = setThirdCol
      funcData = setDataThird
      dataState = dataThird
    } else if (col === 'fourthCol') {
      console.log("Fourth col")
      func = setFourthCol
      funcData = setDataFourth
      dataState = dataFourth
    }
    return [func, funcData, dataState]
  }

  const addInspirationToColumnHelper = (item: any, currentCol: any) => {
    onHideDrawer()
    const [func, funcData] = getColumnUpdateFunctions(currentCol)
    item.data.id = item.data.inspirationID ? item.data.inspirationID : item.data.projectID
    console.log('item.data.id', item)
    funcData((p: any) => {
      let foundIndex = p.findIndex((e: any) => {
        console.log('e.id', e)
        return (e.id === item.data.id || e.id === item.id || e.id === item.data.projectID || e.inspirationID === item.data.id)
      })
      if (foundIndex !== -1) {
        onShowAlreadyExistsModal(currentCol)
        return p
      }
      func((p: any) => {
        console.log('slice: ', p, p.slice(1, p.length))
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
            maxSize={maxImageSize}
            inEditorText={'Delete from list'}
            inEditorCallback={() => deleteFromList(currentCol, item.data.inspirationID ? item.data.inspirationID : item.data.projectID)}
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

  const [dataFirst, setDataFirst] = useState<any[]>([])
  const [dataSecond, setDataSecond] = useState<any[]>([])
  const [dataThird, setDataThird] = useState<any[]>([])
  const [dataFourth, setDataFourth] = useState<any[]>([])
  const [maxImageSize, setMaxImageSize] = useState<number>(300)

  const onSaveLandingPageTemplate = async (): Promise<any> => {
    const promise = new Promise(async (resolve: any, reject: any) => {
      const headers = await getFirebaseToken()
      const formData = new FormData()
      formData.append('firstCol', JSON.stringify(dataFirst))
      formData.append('secondCol', JSON.stringify(dataSecond))
      formData.append('thirdCol', JSON.stringify(dataThird))
      formData.append('fourthCol', JSON.stringify(dataFourth))
      await axios.post(ADMIN_BACKEND_PATH.SAVE_LANDING_PAGE_DRAFT, formData, headers)
      resolve()
    })
    return promise
  }

  useEffect(() => {
    const getInspirations = async () => {
      console.log('Get inspirations')
      const firstRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/firstCol'
      )
      const secondRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/secondCol'
      )
      const thirdRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/thirdCol'
      )
      const fourthRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/fourthCol'
      )
      const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
      const secondRowSnap: DocumentSnapshot = await getDoc(secondRow)
      const thirdRowSnap: DocumentSnapshot = await getDoc(thirdRow)
      const fourthRowSnap: DocumentSnapshot = await getDoc(fourthRow)
      const rows = [firstRowSnap, secondRowSnap, thirdRowSnap, fourthRowSnap]
      console.log('Rows: ', rows)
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
          console.log('Row: ', row.data().inspirations)
          Object.keys(row.data().inspirations)
            .forEach((key: any, index: number) => {
              const item = row.data().inspirations[key]
              func((p: any) => [
                ...p,
                <GalleryItemComponent
                  item={{
                    src: item.thumbnail,
                    price: '59',
                    buttonText: 'My button',
                    id: key,
                    data: item,
                  }}
                  key={p.length}
                  maxSize={maxImageSize}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList(
                      colIndex === 0 ? 'firstCol' : colIndex === 1 ? 'secondCol' : colIndex === 2 ? 'thirdCol' : 'fourthCol',
                      key
                    )
                  }
                  buttonType={'warning'}
                />,
              ])
              funcData((p: any) => [...p, { ...item, id: key }])
            })
          func((p: any) => [...p, <AddMoreButton onClick={() => onShowAllInspirationsDrawer(colIndex === 0 ? 'firstCol' : colIndex === 1 ? 'secondCol' : colIndex === 2 ? 'thirdCol' : 'fourthCol',)} />,])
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
      />
    )
    onSetDrawerSize('100vw')
  }

  useEffect(() => {
    testDrawer()
  }, [currentCol])

  return (
    <Protected>
      <PresentationGallery
        firstCol={firstCol}
        secondCol={secondCol}
        thirdCol={thirdCol}
        fourthCol={fourthCol}
        onSaveLandingPageTemplate={onSaveLandingPageTemplate}
      />
    </Protected>
  )
}

export const PresentationGallery: React.FC<{
  onSaveLandingPageTemplate: Function
  firstCol: any[]
  secondCol: any[]
  thirdCol: any[]
  fourthCol: any[]
}> = ({
  onSaveLandingPageTemplate,
  firstCol,
  secondCol,
  thirdCol,
  fourthCol,
}) => {
    const isDesktop = useMediaQuery('(min-width: 768px)')
    const router = useRouter()

    return (
      <div
        className={styles.galleryContainer}
        style={{ paddingRight: '2vw', paddingLeft: '2wv' }}
      >
        <div
          style={{
            height: '300px',
            fontSize: '3rem',
          }}
          className={styles.headerGallery}
        >
          Landing page inspirations{' '}
          <Button type="warning" onClick={onSaveLandingPageTemplate}>
            {' '}
            Save draft
          </Button>
        </div>
        <div className={styles.galleryRow}>
          <div className={`col-xs-4 col-md-3 ${styles.galleryColumn}`}>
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
      </div>
    )
  }

const AddMoreButton: FC<{ onClick: Function }> = ({ onClick }) => {
  return (
    <Button onClick={onClick} type="success">
      Add another &nbsp; <AiOutlinePlus size={20} />
    </Button>
  )
}

landing_page_inspirations.auth = true

export default landing_page_inspirations
