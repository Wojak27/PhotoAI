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
import { ACTIONS_INSPIRATIONS } from '@redux/types'
import { updateCurrentCol } from '@redux/reducers/admin/inspirations.slice'

function landing_page_inspirations() {
  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerExtra,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const dispatchRedux = useDispatch()
  const currentCol = useSelector(
    (state: any) => state.inspirations.currentLandingColumn
  )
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

  const deleteFromList = (column: string, index: number): void => {
    console.log('Delete')
    const [func, funcData] = getColumnUpdateFunctions(column)
    func((p: any) => {
      const sp = p.splice(index, 1)
      return [...p]
    })
    funcData((p: any) => {
      const sp = p.splice(index, 1)
      return [...p]
    })
  }

  const getColumnUpdateFunctions = (col: string): Function[] => {
    let func = setFirstCol
    let funcData = setDataFirst
    if (col === 'secondCol') {
      func = setSecondCol
      funcData = setDataSecond
    } else if (col === 'thirdCol') {
      func = setThirdCol
      funcData = setDataThird
    } else if (col === 'fourthCol') {
      func = setFourthCol
      funcData = setDataFourth
    }
    return [func, funcData]
  }

  const addInspirationToColumnHelper = (item: any, currentCol: any) => {
    onHideDrawer()
    const [func, funcData] = getColumnUpdateFunctions(currentCol)
    func((p: any) => {
      console.log('slice: ', p, p.slice(1, p.length))
      return [
        ...p.slice(0, p.length - 1),
        <GalleryItemComponent
          item={{
            src: item.src,
            price: '59',
            buttonText: 'My button',
            data: item.data,
          }}
          key={p.length}
          maxSize={maxImageSize}
          inEditorText={'Delete from list'}
          inEditorCallback={() => deleteFromList(currentCol, p.length)}
          buttonType={'warning'}
        />,
        p[p.length - 1],
      ]
    })
    funcData((p: any) => [...p, item.data])
  }

  const [firstCol, setFirstCol] = useState<any[]>([
    <AddMoreButton onClick={() => onShowAllInspirationsDrawer('firstCol')} />,
  ])
  const [secondCol, setSecondCol] = useState<any[]>([
    <AddMoreButton onClick={() => onShowAllInspirationsDrawer('secondCol')} />,
  ])
  const [thirdCol, setThirdCol] = useState<any[]>([
    <AddMoreButton onClick={() => onShowAllInspirationsDrawer('thirdCol')} />,
  ])
  const [fourthCol, setFourthCol] = useState<any[]>([
    <AddMoreButton onClick={() => onShowAllInspirationsDrawer('fourthCol')} />,
  ])

  const [dataFirst, setDataFirst] = useState<any[]>([])
  const [dataSecond, setDataSecond] = useState<any[]>([])
  const [dataThird, setDataThird] = useState<any[]>([])
  const [dataFourth, setDataFourth] = useState<any[]>([])
  const [maxImageSize, setMaxImageSize] = useState<number>(300)

  const onSaveLandingPageTemplate = async () => {
    const headers = await getFirebaseToken()
    const formData = new FormData()
    formData.append('firstCol', JSON.stringify(dataFirst))
    formData.append('secondCol', JSON.stringify(dataSecond))
    formData.append('thirdCol', JSON.stringify(dataThird))
    formData.append('fourthCol', JSON.stringify(dataFourth))
    axios.post(ADMIN_BACKEND_PATH.SAVE_LANDING_PAGE_DRAFT, formData, headers)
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
        if (row.exists()) {
          console.log('Row: ', row.data().inspirations)
          Object.values(row.data().inspirations)
            .reverse()
            .forEach((item: any, index: number) => {
              console.log('item: ', item)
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
              func((p: any) => [
                <GalleryItemComponent
                  item={{
                    src: item.thumbnail,
                    price: '59',
                    buttonText: 'My button',
                    data: item,
                  }}
                  key={p.length}
                  maxSize={maxImageSize}
                  inEditorText={'Delete from list'}
                  inEditorCallback={() =>
                    deleteFromList(
                      JSON.parse(JSON.stringify(currentCol)),
                      p.length
                    )
                  }
                  buttonType={'warning'}
                />,
                ...p,
              ])
              funcData((p: any) => [...p, item])
            })
        }
      })
    }
    getInspirations()
  }, [])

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
            className={`col-xs-4 col-md-3 ${true && 'hidden-xs hidden-sm'} ${
              styles.galleryColumn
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
