import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/router'

// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { FIREBASE_PATH, ROUTER_PATH } from '@constants/routes'
import { MaxWidth1500px } from '@components/helper_components'

// Styles
import styles from '@styles/Home.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import { doc, DocumentData, DocumentReference, DocumentSnapshot, getDoc } from 'firebase/firestore'

export type LandingPageProps = {
  firstRow: any
  secondRow: any
  thirdRow: any
  fourthRow: any
}

const Creation: NextPage<LandingPageProps> = (props) => {
  return (
    <div className={styles.container}>
      <Head>
        <title>Artsifai.com</title>
        <meta name="description" content="Your photos, your art" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main
        style={{
          paddingTop: '80px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <MaxWidth1500px>
          <Midsection />
          <TextSection
            text={
              'Truly customized wall art in trendy styles, find your favorites!'
            }
            backgroundColor={'blue'}
            color={'white'}
          />
        </MaxWidth1500px>
        <PresentationGallery {...props} />
        <MaxWidth1500px>
          <MissionTexts />
        </MaxWidth1500px>
      </main>
    </div>
  )
}

const Midsection: React.FC<{}> = () => {
  const router = useRouter()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignContent: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: isDesktop ? '0px' : 'auto',
          bottom: !isDesktop ? '-20px' : 'auto',
          left: '0px',
          zIndex: '10',
          width: isDesktop ? '50%' : '100%',
          height: isDesktop ? '80%' : '100%',
          WebkitAlignContent: 'center',
          WebkitJustifyContent: 'center',
          alignContent: 'center',
          justifyContent: 'center',
          display: 'grid',
          placeItems: isDesktop ? 'center' : 'end center',
        }}
      >
        {isDesktop && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'start',
              fontSize: '30px',
              alignItems: 'center',
              gap: '30px',
              backgroundColor: 'rgba(255,255,255,0.8)',
              padding: '20px',
              backdropFilter: 'blur(10)',
              borderRadius: '7px',
              // border: "10px solid rgba(100,0,0,1)",
            }}
          >
            <span className={styles.boxText}>Your photos, your art</span>
            <Button
              type="primary"
              onClick={() => router.push(ROUTER_PATH.CREATOR)}
              round={true}
              borderRadius={7}
            >
              Create your own
            </Button>
          </div>
        )}
        {!isDesktop && (
          <Button
            type="primary"
            onClick={() => router.push(ROUTER_PATH.GALLERY)}
            round={true}
            borderRadius={isDesktop ? 7 : undefined}
          >
            Create your own art
          </Button>
        )}
      </div>
      <div
        style={{
          color: 'white',
          paddingTop: '0px',
          overflow: 'hidden',
        }}
      >
        <SliderElementContainer
          imageURL={
            'https://wallup.net/wp-content/uploads/2019/09/335422-architecture-room-living-room.jpg'
          }
        />
      </div>
    </div>
  )
}

const TextSection: React.FC<{
  text: string
  backgroundColor?: string
  color?: string
}> = ({ text, backgroundColor, color }) => {
  const router = useRouter()
  return (
    <div
      className={styles.textSection}
      style={{
        // backgroundColor: backgroundColor ? backgroundColor : 'brown',
        color: color ? color : 'white',
        fontSize: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '100px',
      }}
    >
      <div className={styles.sectionText}>{text}</div>
    </div>
  )
}

export const PresentationGallery: React.FC<{
  firstRow: any,
  secondRow: any,
  thirdRow: any,
  fourthRow: any,
}> = ({
  firstRow,
  secondRow,
  thirdRow,
  fourthRow,
}) => {
    const isDesktop = useMediaQuery('(min-width: 768px)')
    const router = useRouter()
    const editFinalInspiration = (item: any) => {
      console.log("Going to edit inspiration:", item.data.inspirationID)
      router.push(
        // (router.locale ? "/"+router.locale : "") +
        ROUTER_PATH.SAVED_CREATOR + "/projectID=" + item.data.inspirationID)
    }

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
            {firstRow.map((item: any, index: any) => (
              <GalleryItemComponent item={item} key={index} inEditorCallback={editFinalInspiration} />
            ))}
          </div>
          <div className="col-xs-4 col-md-3">
            {secondRow.map((item: any, index: any) => (
              <GalleryItemComponent item={item} key={index} inEditorCallback={editFinalInspiration} />
            ))}
          </div>
          <div className="col-xs-4 col-md-3">
            {thirdRow.map((item: any, index: any) => (
              <GalleryItemComponent item={item} key={index} inEditorCallback={editFinalInspiration} />
            ))}
          </div>
          {isDesktop && (
            <div className={`col-xs-4 col-md-3 ${true && 'hidden-xs hidden-sm'}`}>
              {fourthRow.map((item: any, index: any) => (
                <GalleryItemComponent item={item} key={index} inEditorCallback={editFinalInspiration} />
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

const SliderElementContainer: React.FC<{ imageURL: string; text?: string }> = ({
  imageURL,
  text,
}) => {
  return (
    <div style={{ position: 'relative' }}>
      <span
        style={{
          position: 'absolute',
          width: '50%',
          height: '20vh',
          minHeight: '200px',
          zIndex: '3',
          top: '0px',
          textAlign: 'center',
          display: 'grid',
          placeContent: 'center',
          fontSize: '2rem',
          color: 'white',
        }}
      >
        {text}
      </span>
      <Image
        src={imageURL}
        width={'100vw'}
        height={'75vh'}
        layout="responsive"
        objectPosition="0% 50%"
        priority={true}
        className={styles.slideImage}
      ></Image>
    </div>
  )
}

const MissionTexts: FC<{}> = () => {
  return (
    <div className={styles.missionContainer}>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div
        className={`${styles.missionItem} ${styles.blue} ${styles.text} ${styles.wide}`}
      >
        oasijkndf
      </div>
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  createFirebaseApp()
  const firstRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIREBASE_PATH.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/firstCol'
  )
  const secondRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIREBASE_PATH.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/secondCol'
  )
  const thirdRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIREBASE_PATH.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/thirdCol'
  )
  const fourthRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIREBASE_PATH.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/fourthCol'
  )
  const firstRowSnap: DocumentSnapshot = await getDoc(firstRow)
  const secondRowSnap: DocumentSnapshot = await getDoc(secondRow)
  const thirdRowSnap: DocumentSnapshot = await getDoc(thirdRow)
  const fourthRowSnap: DocumentSnapshot = await getDoc(fourthRow)
  const rows = [firstRowSnap, secondRowSnap, thirdRowSnap, fourthRowSnap]
  const firstRowData: any = []
  const secondRowData: any = []
  const thirdRowData: any = []
  const fourthRowData: any = []
  rows.forEach((row: DocumentSnapshot, index: any) => {
    if (row.exists()) {
      row.data().inspirations.forEach((inspiration: any) => {
        const data = inspiration
        if (data) {
          if (index === 0) {
            firstRowData.push({
              src: data.thumbnail,
              price: '59',
              buttonText: 'My button',
              id: data.id,
              data: data,
            })
          }
          if (index === 1) {
            secondRowData.push({
              src: data.thumbnail,
              price: '59',
              buttonText: 'My button',
              id: data.id,
              data: data,
            })
          }
          if (index === 2) {
            thirdRowData.push({
              src: data.thumbnail,
              price: '59',
              buttonText: 'My button',
              id: data.id,
              data: data,
            })
          }
          if (index === 3) {
            fourthRowData.push({
              src: data.thumbnail,
              price: '59',
              buttonText: 'My button',
              id: data.id,
              data: data,
            })
          }
        }
      })
    }
  }
  )

  return {
    props: {
      firstRow: firstRowData,
      secondRow: secondRowData,
      thirdRow: thirdRowData,
      fourthRow: fourthRowData,
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}

export default Creation
