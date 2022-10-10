import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/router'
import ReactCompareImage from 'react-compare-image'

// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { BACKEND_PATH, ROUTER_PATH } from '@constants/routes'
import {
  MaxWidth1000px,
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
        }}
      >
        {/* <Button type='primary' onClick={() => {
          axios.get(BACKEND_PATH.SEND_TEST_EMAIL)
        }}>Send mail</Button> */}
        <MaxWidth1000px backgroundImage={true}>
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
        </MaxWidth1000px>
        <MaxWidth1000px>
          <PresentationGallery {...props} />
        </MaxWidth1000px>
        <MaxWidth1000px>
          <MissionTexts />
        </MaxWidth1000px>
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
      className={styles.headerContainer}
    >
      <div
        style={{
          position: 'absolute',
          top: 'auto',
          bottom: isDesktop ? '0px' : '-50px',
          zIndex: '10',
          width: '100vw',
          height: '280px',
          WebkitAlignContent: 'center',
          WebkitJustifyContent: 'center',
          placeItems: 'center',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
        className={styles.headerContainerItem}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'start',
            fontSize: '30px',
            alignItems: 'center',
            height: '70%',
            gap: '30px',
            backgroundColor: 'rgba(255,255,255,0.7)',
            padding: '20px',
            backdropFilter: 'blur(5px)',
            zIndex: '10',
            // borderRadius: '7px',
            // filter: "blur(4px)"
            // border: "10px solid rgba(100,0,0,1)",
          }}
        >
          <span className={styles.boxText}>Your photos, your art</span>
          <Button
            type="primary"
            onClick={() => router.push(ROUTER_PATH.GALLERY)}
            id={'explore-inspirations-btn'}
          >
            Explore Inspirations
          </Button>
        </div>
        {/* {!isDesktop && (
          <Button
            type="primary"
            onClick={() => router.push(ROUTER_PATH.GALLERY)}
            round={true}
            borderRadius={isDesktop ? 7 : undefined}
          >
            Create your own art
          </Button>
        )} */}
      </div>
      <div
        style={{
          color: 'white',
          paddingTop: '0px',
          overflow: 'hidden',
        }}
        className={styles.headerContainerItem}
      >
        <SliderElementContainer
          imageURL={
            isDesktop ? '/proper_background.png' : '/landing_mobile.jpg'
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
        fontSize: '50px',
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
      style={{ paddingRight: '2vw', paddingLeft: '2wv' }}
    >
      <div
        style={{
          paddingTop: '200px',
          textAlign: 'left',
          width: '100%',
        }}
        className={styles.headerGallery}
      >
        <h3>Featured customisable art</h3>
      </div>

      <GalleryRow
        items={firstRow}
        editFinalInspirationCallback={editFinalInspiration}
      />
      <GalleryRow
        items={secondRow}
        editFinalInspirationCallback={editFinalInspiration}
      />
      {/* {
            isDesktop &&
            <div className={`col-xs-4 col-md-3 ${styles.galleryColumn} `}>
              {thirdRow.map((item: any, index: any) => {
                item.name = artNames.pop()
                return <GalleryItemComponent
                maxSize={!isDesktop ? 200: 300}
                item={item} key={index} inEditorCallback={editFinalInspiration}
                  dataTestid="index_page_gallery_item"
                />
              })}
            </div>}
          {isDesktop && (
            <div className={`col-xs-4 col-md-3 ${styles.galleryColumn} ${true && 'hidden-xs hidden-sm'}`}>
              {fourthRow.map((item: any, index: any) => {
                item.name = artNames.pop()
                return <GalleryItemComponent
                maxSize={!isDesktop ? 200: 300}
                 item={item} key={index} inEditorCallback={editFinalInspiration}
                  dataTestid="index_page_gallery_item"
                />
              })}
            </div>
          )} */}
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
        priority={true}
        className={styles.slideImage}
      ></Image>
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
