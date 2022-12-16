import { GetStaticPropsContext, NextPage } from 'next'

import { FIRESTORE_COLLECTION } from '@backend_constants'

// Styles
import styles from '@styles/Gallery.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { collection, getDocs, query } from 'firebase/firestore'
import { PublicGalleryPageSection } from 'components/gallery_section'

const GalleryPage_Public: NextPage<{ galleryData: any }> = ({ galleryData }) => {
  return (
    <div className={styles.container}>
      {Object.entries(galleryData)
        .sort((a: any, b: any) => a[1].order - b[1].order)
        .map(([key, value]: any) => {
          const gallery = galleryData[key]
          return <PublicGalleryPageSection key={gallery.id} data={gallery} />
        })}
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  createFirebaseApp()
  const q = query(collection(getDB(), FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION))
  const querySnapshot = await getDocs(q)
  let arr: any = []
  arr = querySnapshot.docs.map((doc: any) => {
    return [doc.id, doc.data()]
  })
  arr = Object.fromEntries(arr)
  return {
    props: {
      galleryData: arr,
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}



export default GalleryPage_Public
