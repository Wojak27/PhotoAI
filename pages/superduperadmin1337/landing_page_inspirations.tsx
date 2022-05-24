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
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { PresentationGallery as AllInspirationsGallery } from './all_inspirations'

function landing_page_inspirations() {
  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerExtra,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const testDrawer = () => {
    onSetDrawerTitle('All created inspirations')
    onSetDrawerContent(<AllInspirationsGallery />)
    onSetDrawerExtra(
      <Button
        onClick={() => {
          onHideDrawer()
        }}
      >
        Close
      </Button>
    )
    onSetDrawerSize('100vw')
  }

  useEffect(() => {
    testDrawer()
  }, [])

  return (
    <Protected
      drawerButton={<Button onClick={onShowDrawer}>Open drawer</Button>}
    >
      <div>all_inspirations</div>
      <PresentationGallery />
    </Protected>
  )
}

export const PresentationGallery: React.FC<{}> = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const router = useRouter()
  const [firstRow, setFirstRow] = useState<any[]>([])
  const [secondRow, setSecondRow] = useState<any[]>([])
  const [thirdRow, setThirsRow] = useState<any[]>([])
  const [fourthRow, setFourthRow] = useState<any[]>([])

  useEffect(() => {
    const getInspirations = async () => {
      console.log('Get inspirations')
      const q = query(
        collection(getDB(), FIREBASE_PATH.ADMIN_FINAL_INSPIRATIONS_COLLECTION)
      )
      const querySnapshot = await getDocs(q)
      querySnapshot.forEach((doc) => {
        // doc.data() is never undefined for query doc snapshots
        console.log(doc.id, ' => ', doc.data())
        setFirstRow((p: any) => [
          ...p,
          { src: doc.data().thumbnail, price: '59', buttonText: 'My button' },
        ])
      })
    }
    getInspirations()
  }, [])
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
        Explore our inspirations
      </div>
      <div className={styles.galleryRow}>
        <div className="col-xs-4 col-md-3">
          {firstRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        <div className="col-xs-4 col-md-3">
          {secondRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        <div className="col-xs-4 col-md-3">
          {thirdRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        {isDesktop && (
          <div className={`col-xs-4 col-md-3 ${true && 'hidden-xs hidden-sm'}`}>
            {fourthRow.map((item: any, index) => (
              <GalleryItemComponent item={item} key={index} />
            ))}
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
      >
        <Button
          type="primary"
          onClick={() => router.push(ROUTER_PATH.GALLERY)}
          paddingHorizontal={35}
          round={true}
          borderRadius={isDesktop ? 7 : undefined}
          size={25}
        >
          Explore gallery
        </Button>
      </div>
    </div>
  )
}

landing_page_inspirations.auth = true

export default landing_page_inspirations
