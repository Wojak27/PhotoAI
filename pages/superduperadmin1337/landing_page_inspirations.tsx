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
import { ACTION_INSPIRATIONS } from '@redux/types'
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

  const addInspirationToColumnHelper = (item: any, currentCol: any) => {
    console.log('Item', item)
    onHideDrawer()
    console.log('current column: ssdeasds', currentCol)
    let func = setFirstCol
    if (currentCol === 'secondCol') {
      func = setSecondCol
    } else if (currentCol === 'thirdCol') {
      func = setThirdCol
    } else if (currentCol === 'fourthCol') {
      func = setFourthCol
    }
    func((p: any) => [
      <GalleryItemComponent
        item={{
          src: item.src,
          price: '59',
          buttonText: 'My button',
        }}
        key={'s'}
        maxSize={maxImageSize}
        inEditorText={'Delete from list'}
        buttonType={'warning'}
      />,
      ...p,
    ])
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
  const [maxImageSize, setMaxImageSize] = useState<number>(300)

  const onSaveLandingPageTemplate = async () => {
    const headers = await getFirebaseToken()
    const formData = new FormData()
    formData.append('firstCol', JSON.stringify(firstCol))
    formData.append('secondCol', JSON.stringify(secondCol))
    formData.append('thirdCol', JSON.stringify(thirdCol))
    formData.append('fourthCol', JSON.stringify(fourthCol))
    axios.post(ADMIN_BACKEND_PATH.SAVE_LANDING_PAGE_DRAFT, formData, headers)
  }

  useEffect(() => {
    const getInspirations = async () => {
      console.log('Get inspirations')
      const firstRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/first_row'
      )
      const secondRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/second_row'
      )
      const thirdRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/third_row'
      )
      const fourthRow: DocumentReference<DocumentData> = doc(
        getDB(),
        FIREBASE_PATH.ADMIN_LANDING_PAGE_DRAFTS_COLLECTION + '/fourth_row'
      )
      const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
      const secondRowSnap: DocumentSnapshot = await getDoc(secondRow)
      const thirdRowSnap: DocumentSnapshot = await getDoc(thirdRow)
      const fourthRowSnap: DocumentSnapshot = await getDoc(fourthRow)
      const rows = [firstRowSnap, secondRowSnap, thirdRowSnap, fourthRowSnap]
      rows.forEach((row: DocumentSnapshot, colIndex: number) => {
        if (row.exists()) {
          row.data().forEach((item: any, index: number) => {
            let func = setFirstCol
            if (colIndex === 1) {
              func = setSecondCol
            } else if (colIndex === 2) {
              func = setThirdCol
            } else if (colIndex === 3) {
              func = setFourthCol
            }
            func((p: any) => [
              <GalleryItemComponent
                item={{
                  src: item.thumbnail,
                  price: '59',
                  buttonText: 'My button',
                }}
                key={index}
                maxSize={maxImageSize}
                inEditorText={'Delete from list'}
                buttonType={'warning'}
              />,
              ...p,
            ])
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
