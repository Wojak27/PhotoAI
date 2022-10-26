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
        <MaxWidth1200px classNameBackground='bg-white'>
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
  return (
    <span>
      <div className='h-96 mb-8 w-full' style={{ position: "relative", backgroundImage: `url(/pick9.jpg)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
        <div className='grid place-items-center' style={{ position: "absolute", bottom: "100px", left: "0", height: "10%", width: "100%" }}>
          <div className='bg-white rounded-xl px-8 py-2 grid place-items-center g-0' style={{ width: "fit-content" }}>
            <span style={{ fontSize: "20px" }}>
              <b>
                Make your own, truly customized art
              </b>
            </span>
            <br />
            <u>Explore inspiration</u>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className='h-96' style={{ backgroundImage: `url(/pick10.jpg)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}></div>
        <div className='h-96' style={{ backgroundImage: `url(/pick5.jpg)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}></div>
        <div className='h-96' style={{ backgroundImage: `url(/pick7.jpg)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}></div>
      </div>
      <div className="grid grid-cols-3 gap-4 py-2">
        <div className='grid place-items-center' >
          <h5>
            Family
          </h5>
          <u>Explore</u>
        </div>
        <div className='grid place-items-center' >
          <h5>
            Pets
          </h5>
          <u>Explore</u>
        </div>
        <div className='grid place-items-center' >
          <h5>
            Landscapes
          </h5>
          <u>Explore</u>
        </div>
      </div>
      <hr className='my-24 mx-8' />
      <span className='grid place-items-center'>
        <span className='grid place-items-center' style={{ width: "700px", textAlign: "justify" }}>
          <h4>
            About Artsifai
          </h4>
          <span>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Pariatur, minima et. Eaque nihil culpa quasi mollitia modi. Unde velit fuga blanditiis minus ipsum ex. Quo, laborum assumenda. Quae repellendus recusandae animi amet, adipisci provident quibusdam architecto ut sequi similique numquam asperiores aut sunt iusto autem. Vitae perferendis facilis iure ullam fuga, eligendi non aliquam velit accusantium cumque, similique facere illum enim fugit sequi, et consectetur. Repellat aliquid necessitatibus, ducimus, inventore unde veniam est voluptates libero, iusto earum distinctio numquam maxime. Accusantium, amet. Vitae ut nihil sapiente. Eligendi deleniti iusto nostrum consequatur facere, dolorum officiis quod voluptas sunt, accusantium consequuntur nemo aut praesentium soluta earum natus dicta dolorem voluptates atque fuga molestiae maxime corrupti eius voluptatibus. Possimus repellendus officia ullam aliquid blanditiis. Architecto obcaecati assumenda nobis unde accusamus doloribus aspernatur perspiciatis ipsum doloremque vitae error sapiente, ratione officiis necessitatibus enim eius quaerat recusandae adipisci inventore iure! Quae quasi aliquam asperiores possimus ex numquam quam totam iste. Vero eaque illum iure facilis itaque provident. Blanditiis, vitae neque ducimus sunt aliquid ut laudantium obcaecati sapiente temporibus, distinctio eos quaerat tempore dolorem explicabo ipsum nostrum exercitationem odio animi? Quae, molestias soluta! Sint excepturi tempore saepe quo dignissimos. Fugiat dolorem iusto tempore consequatur quisquam illum.
          </span>
        </span>
      </span>
    </span>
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
