import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC } from 'react'
import Image from 'next/image'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import { useRouter } from 'next/router'
import ReactCompareImage from 'react-compare-image'
import { useParallax } from "react-scroll-parallax"

// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { BACKEND_PATH, ROUTER_PATH } from '@constants/routes'
import {
  MaxWidth1200px,
  MaxWidth1500px,
} from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import styles from '@styles/Home.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'
import {
  doc,
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  getDoc,
} from 'firebase/firestore'
import Div from '@components/layout'
import { GalleryRow } from '@components/artsifai_design/gallery_components'
import {
  ArtAngleLeftIcon,
  ArtAngleRightIcon,
  ArtArrorBackIcon,
  ArtGlobeIcon,
  ArtPlantIcon,
  ArtTruckIcon,
} from '@components/artsifai_design/artsifai_icons'
import axios from 'axios'
import { FIRESTORE_COLLECTION } from '@backend_constants'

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
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: "1700px",
        }}
      >
        {/* <Button type='primary' onClick={() => {
          axios.get(BACKEND_PATH.SEND_TEST_EMAIL)
        }}>Send mail</Button> */}
        {/* <MaxWidth1000px backgroundImage={true}>
          <Midsection />
        </MaxWidth1000px>
        <MaxWidth1000px color={'#E5E5E5'}>
          <TextSection
            text={
              'Truly customized wall art in trendy styles, find your favorites!'
            }
            backgroundColor={'blue'}
            color={'#000'}
          />
        </MaxWidth1000px> */}
        <Header />
        <MaxWidth1200px classNameBackground='bg-white' >
          <PresentationGallery {...props} />
        </MaxWidth1200px>
        <MaxWidth1200px>
          <MissionTexts />
        </MaxWidth1200px>
      </main>
    </div>
  )
}

const Header: React.FC<{}> = () => {
  const parallax = useParallax({
    speed: -50,
  });
  return (
    <span style={{ zIndex: "-1", height: "100vh", width: "100%", }}>
      {/** @ts-ignore */}
      <div ref={parallax.ref} style={{ zIndex: "-1", height: "100vh", width: "100%", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url(${"/landing_mobile.jpg"})` }}>
      </div>
      <div style={{
        background: "white",
        padding: 20,
        position: "absolute",
        top: "80%",
        left: "50%",
        transform: "translate(-50%,-30%)",
        display: "grid",
        placeItems: "center",
        paddingRight: "50px",
        paddingLeft: "50px",
        borderRadius: "30px"
      }}>
        <span style={{ fontSize: "25px" }}>
          Find your inspirations!
        </span>
        <br />
        <u>Shop now</u>
      </div>
    </span>
  )
}


export const PresentationGallery: React.FC<{
  firstRow: any
  secondRow: any
  thirdRow: any
  fourthRow: any
}> = ({ firstRow, secondRow, thirdRow, fourthRow }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const router = useRouter()
  const editFinalInspiration = (item: any) => {
    console.log('Going to edit inspiration:', item.data.inspirationID)
    router.push(
      // (router.locale ? "/"+router.locale : "") +
      ROUTER_PATH.SAVED_CREATOR + '/projectID=' + item.data.inspirationID
    )
  }

  return (
    <div
      className={styles.galleryContainer}
      style={{ paddingRight: '2vw', paddingLeft: '2wv', marginBottom: "50px" }}
    >
      <div
        style={{
          paddingTop: '50px',
          textAlign: 'center',
          width: '100%',
          display: "grid",
          placeItems: "center"
        }}
        className={styles.headerGallery}
      >
        <h3>Featured customisable art</h3>
      </div>
      <ScrollMenu
        LeftArrow={<div style={{ height: "100%", display: "grid", placeItems: "center" }}><ArtAngleLeftIcon /></div>}
        RightArrow={<div style={{ height: "100%", display: "grid", placeItems: "center" }}><ArtAngleRightIcon /></div>}
        options={{
          ratio: 0.9,
          rootMargin: "5px",
          threshold: [0.01, 0.05, 0.5, 0.75, 0.95, 1]
        }}
      >
        {firstRow.map((item: any, index: number) => (
          <div style={{ margin: "0 10px" }}>
            <GalleryItemComponent
              maxSize={!isDesktop ? 400 : 300}
              item={item}
              key={index}
              inEditorCallback={editFinalInspiration}
              dataTestid="index_page_gallery_item"
            />
          </div>
        ))}
      </ScrollMenu>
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
          id={'go-to-gallery-btn'}
        >
          Go to Gallery
        </Button>
      </div>
    </div>
  )
}

const MissionTexts: FC<{}> = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  return (
    <div className={styles.missionContainer}>
      <div className={styles.missionItem}>
        <img
          src={'/pic1.png'}
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <Div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        <h2>Our Story</h2>
        <br />
        <br />
        <span>
          We love to turn photos of special moments into art – as gifts for
          loved ones and to cherish them in our own home. We built Artsifai to
          give everyone an easy tool to create truly personal wall art from your
          photos – for yourself or as a thoughtful gift to someone special.
        </span>
      </Div>
      <Div
        show={isDesktop}
        className={`${styles.missionItem} ${styles.brown} ${styles.text}`}
      >
        <h2>How it works</h2>
        <br />
        <br />
        <span>
          Our tool uses the power of AI to create unique art pieces from your
          photos in your favorite style and let’s you print them with the click
          of a button. The best memories are often captured in imperfect
          snapshots – but don’t worry, our tool is here to help you make the
          absolute best of them.
        </span>
      </Div>
      <div className={styles.missionItem}>
        <ReactCompareImage leftImage="compare2.jpg" rightImage="compare1.jpg" />
      </div>
      <Div
        show={!isDesktop}
        className={`${styles.missionItem} ${styles.brown} ${styles.text}`}
      >
        <h2>How it works</h2>
        <br />
        <br />
        <span>
          Our tool uses the power of AI to create unique art pieces from your
          photos in your favorite style and let’s you print them with the click
          of a button. The best memories are often captured in imperfect
          snapshots – but don’t worry, our tool is here to help you make the
          absolute best of them.
        </span>
      </Div>
      <div className={styles.missionItem}>
        <img
          src={'/pic3.png'}
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        <h2>Sustainability</h2>
        <br />
        <br />
        <span>
          Our mission is to bring joy and connect people through truly personal
          art. We strongly believe this joy should be shared with everyone,
          which is why 10% of every sale go directly to [social project]. We
          work hard to minimize the footprint of our products as much as
          possible and offset the remainder through conservation projects of the
          highest possible certification quality. Read more on our
          sustainability page.
        </span>
      </div>
      <div
        className={`${styles.missionItem} ${styles.blue} ${styles.text} ${styles.wide}`}
        style={{ placeContent: 'center', width: '100%' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-evenly',
            gap: '120px',
            width: '100%',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '35px',
            }}
          >
            <ArtPlantIcon size={50} />
            <i style={{ maxWidth: '200px', textAlign: 'center' }}>
              Fully climate compensated production and shipping, read more here
            </i>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '35px',
            }}
          >
            <ArtTruckIcon size={50} />
            <i style={{ maxWidth: '200px', textAlign: 'center' }}>
              Always free shipping
            </i>
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '35px',
            }}
          >
            <ArtGlobeIcon size={50} />
            <i style={{ maxWidth: '200px', textAlign: 'center' }}>
              Designed in Sweden, printed by one of our partners closes to you
            </i>
          </div>
        </div>
      </div>
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  createFirebaseApp()
  const firstRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/firstCol'
  )
  const secondRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/secondCol'
  )
  const thirdRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/thirdCol'
  )
  const fourthRow: DocumentReference<DocumentData> = doc(
    getDB(),
    FIRESTORE_COLLECTION.ADMIN_LANDING_PAGE_FINAL_DOCUMENT + '/fourthCol'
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
  })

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
