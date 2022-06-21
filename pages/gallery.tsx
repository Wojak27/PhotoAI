import { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'

// Local imports
import { GalleryItemComponent } from '@components/artsifai_design'

// Styles
import styles from '@styles/Gallery.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { collection, getDocs, query } from 'firebase/firestore'
import { FIREBASE_PATH } from '@constants/routes'
import { FinalGallerySection } from '@components/gallery_section'

const Gallery: NextPage<{ galleryData: any }> = ({ galleryData }) => {
  console.log(galleryData)
  return (
    <div className={styles.container}>
      {
        Object.entries(galleryData).sort((a: any, b: any) => a[1].order - b[1].order).map(([key, value]: any) => {
          const gallery = galleryData[key]
          return (
            <FinalGallerySection key={gallery.id} data={gallery} />
          )
        }
        )
      }
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  createFirebaseApp()
  const q = query(
    collection(getDB(), FIREBASE_PATH.PAGE_GALLERY_FINAL)
  )
  const querySnapshot = await getDocs(q)
  let arr: any = []
  arr = querySnapshot.docs.map((doc: any) => {
    return [
      doc.id,
      doc.data(),
    ]
  }
  )
  arr = Object.fromEntries(arr)
  console.log("arr:", arr)
  return {
    props: {
      galleryData: arr,
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}



export default Gallery
