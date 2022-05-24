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

function all_inspirations() {
  return (
    <Protected>
      <PresentationGallery />
    </Protected>
  )
}

export const PresentationGallery: React.FC<{}> = () => {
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
        console.log(doc.id, ' => ', doc.data())
        setFirstRow((p: any) => [
          ...p,
          { src: doc.data().thumbnail, price: '59', buttonText: 'Mybutton' },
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
      }}
    >
      {firstRow.map((item: any, index) => (
        <GalleryItemComponent item={item} key={index} />
      ))}
    </div>
  )
}

all_inspirations.auth = true
export default all_inspirations
