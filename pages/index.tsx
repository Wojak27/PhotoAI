import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC, useContext, useEffect, useRef, useState } from 'react'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import { useRouter } from 'next/router'
import { useParallax } from "react-scroll-parallax"
import {
  motion,
  useViewportScroll,
  useTransform,
  useElementScroll,
  useScroll
} from "framer-motion";

// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { Button } from '@components/artsifai_design'
import { ROUTER_PATH } from '@constants/routes'
import {
  MaxWidth1200px,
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
import { ARTSIFAI_GalleryItemComponent } from '@components/artsifai_design/gallery_components'
import {
  ArtAngleLeftIcon,
  ArtAngleRightIcon,
  ArtArrorBackIcon,
  ArtGlobeIcon,
  ArtPlantIcon,
  ArtTruckIcon,
} from '@components/artsifai_design/artsifai_icons'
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
          overflow: "hidden"
        }}
      >
        <div style={{ width: "1700px", maxWidth: "100%" }}>
          <Header />
          <MaxWidth1200px classNameBackground='bg-white' >
            <HorizontalScrollGallery {...props} />
          </MaxWidth1200px>
          <MaxWidth1200px classNameBackground='bg-white'>
            <MissionTexts />
          </MaxWidth1200px>
        </div>
      </main>
    </div>
  )
}

const Header: React.FC<{}> = () => {
  const isDesktop = useMediaQuery('(min-width: 767px)')
  const parallax = useParallax({
    speed: isDesktop ? -50 : 0,
  });
  return (
    <div style={{ height: isDesktop ? "100vh" : "70vh", width: "100%", overflow: "hidden" }}>
      {/** @ts-ignore */}
      <div ref={parallax.ref} style={{ height: isDesktop ? "100vh" : "50vh", width: "100%", backgroundSize: "cover", backgroundPosition: "center", backgroundImage: `url(${"/landing_mobile.jpg"})` }}>
      </div>
      <div style={{
        background: "white",
        padding: 20,
        position: isDesktop ? "absolute" : "relative",
        top: isDesktop ? "80%" : "auto",
        left: isDesktop ? "50%" : "auto",
        transform: isDesktop ? "translate(-50%,-30%)" : "none",
        display: "grid",
        placeItems: "center",
        paddingRight: "50px",
        paddingLeft: "50px",
        borderRadius: "10px"
      }}>
        <span style={{ fontSize: "25px" }}>
          Find your inspirations!
        </span>
        <br />
        <u>Shop now</u>
      </div>
    </div>
  )
}


export const HorizontalScrollGallery: React.FC<{
  firstRow: any
}> = ({ firstRow }) => {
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
      <div
        style={{ width: "100%" }}
      >
        <ScrollMenu
          LeftArrow={LeftArrow}
          RightArrow={RightArrow}
          options={{
            ratio: 0.9,
            rootMargin: "5px",
            threshold: [0.01, 0.05, 0.5, 0.75, 0.95, 1]
          }}
        >
          {firstRow.map((item: any, index: number) => (
            <div style={{ margin: "0 10px" }}>
              <ARTSIFAI_GalleryItemComponent
                maxSize={400}
                item={item}
                key={index}
                inEditorCallback={editFinalInspiration}
                dataTestid="index_page_gallery_item"
              />
            </div>
          ))}
        </ScrollMenu>
      </div>
      <div
        style={{
          width: '100vw',
          display: 'grid',
          placeItems: 'center',
          paddingBottom: '5vh',
          paddingTop: '5vh',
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

  const r = useRef<any>();
  const [progress, setProgress] = useState(0);
  const { scrollYProgress } = useScroll({container:r});
  scrollYProgress.onChange(setProgress);
  return (
    <div className='w-full' style={{ maxWidth: "100%" }}>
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
      <div className=" h-[500px] overflow-auto relative" ref={r}>
        <div className='h-[1000px] absolute w-[100px]'></div>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4 h-[500px] w-[100%] sticky' style={{top:"0"}}>
          

        <motion.div className='flex flex-column justify-content-end relative  h-[500px]' style={{ backgroundImage: `url(/pick1_b.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
            <div className='grid place-items-center w-full  bg-white p-2 overflow-hidden relative ' style={{zIndex:"1", bottom:"0"}}>
              <h5>
                Landscapes
              </h5>
              <u>Explore</u>
            </div>
          <motion.div
            className="itemFramerUp overflow-hidden absolute"
            style={{
              top: 0,
              bottom:0,
              width:"100%",
              height: progress*100+"%",
              
            }}
            >
            <div className="itemFramerUp absolute"
            style={{
              top: 0,
              bottom:0,
              height:"500px",
              backgroundImage: `url(/pic1_a.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover",

            }}/>
            </motion.div>
        </motion.div>

        <motion.div className='flex flex-column justify-content-end relative  h-[500px]' style={{ backgroundImage: `url(/pick2_a.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
            <div className='grid place-items-center w-full  bg-white p-2 overflow-hidden relative ' style={{zIndex:"1", bottom:"0"}}>
              <h5>
                Landscapes
              </h5>
              <u>Explore</u>
            </div>
          <motion.div
            className="itemFramerDown overflow-hidden absolute"
            style={{
              bottom:0,
              width:"100%",
              height: progress*100+"%",
              
            }}
            >
            <div className="itemFramerDown absolute"
            style={{
              bottom: 0,
              height:"500px",
              backgroundImage: `url(/pick2_b.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover",

            }}/>
            </motion.div>
        </motion.div>
        
        <motion.div className='flex flex-column justify-content-end relative  h-[500px]' style={{ backgroundImage: `url(/pick3_a.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
            <div className='grid place-items-center w-full  bg-white p-2 overflow-hidden relative ' style={{zIndex:"1", bottom:"0"}}>
              <h5>
                Landscapes
              </h5>
              <u>Explore</u>
            </div>
          <motion.div
            className="itemFramerUp overflow-hidden absolute"
            style={{
              top: 0,
              bottom:0,
              width:"100%",
              height: progress*100+"%",
              
            }}
            >
            <motion.div className="itemFramerUp"
            style={{
              top: 0,
              bottom:0,
              height:"500px",
              backgroundImage: `url(/pick3_b.png)`, backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover",

            }}/>
            </motion.div>
        </motion.div>

        </div>
      </div>
      <hr className='my-24 mx-8' />
      <div className='grid place-items-center'>
        <div className='grid place-items-center' style={{ width: "100%", textAlign: "justify" }}>
          <h4>
            About Artsifai
          </h4>
          <div style={{ maxWidth: "700px", padding: "0 20px" }}>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Pariatur, minima et. Eaque nihil culpa quasi mollitia modi. Unde velit fuga blanditiis minus ipsum ex. Quo, laborum assumenda. Quae repellendus recusandae animi amet, adipisci provident quibusdam architecto ut sequi similique numquam asperiores aut sunt iusto autem. Vitae perferendis facilis iure ullam fuga, eligendi non aliquam velit accusantium cumque, similique facere illum enim fugit sequi, et consectetur. Repellat aliquid necessitatibus, ducimus, inventore unde veniam est voluptates libero, iusto earum distinctio numquam maxime. Accusantium, amet. Vitae ut nihil sapiente. Eligendi deleniti iusto nostrum consequatur facere, dolorum officiis quod voluptas sunt, accusantium consequuntur nemo aut praesentium soluta earum natus dicta dolorem voluptates atque fuga molestiae maxime corrupti eius voluptatibus. Possimus repellendus officia ullam aliquid blanditiis. Architecto obcaecati assumenda nobis unde accusamus doloribus aspernatur perspiciatis ipsum doloremque vitae error sapiente, ratione officiis necessitatibus enim eius quaerat recusandae adipisci inventore iure! Quae quasi aliquam asperiores possimus ex numquam quam totam iste. Vero eaque illum iure facilis itaque provident. Blanditiis, vitae neque ducimus sunt aliquid ut laudantium obcaecati sapiente temporibus, distinctio eos quaerat tempore dolorem explicabo ipsum nostrum exercitationem odio animi? Quae, molestias soluta! Sint excepturi tempore saepe quo dignissimos. Fugiat dolorem iusto tempore consequatur quisquam illum.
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


import { VisibilityContext } from "react-horizontal-scrolling-menu";

function Arrow({
  children,
  disabled,
  onClick
}: {
  children: React.ReactNode;
  disabled: boolean;
  onClick: VoidFunction;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        right: "1%",
        opacity: disabled ? "0" : "1",
        userSelect: "none",
        width: "fit-content",
        backgroundColor: "transparent",
        boxShadow: "0px 0px 20px 20px white",
        zIndex: "1"
      }}
    >
      {children}
    </button>
  );
}

export function LeftArrow() {
  const { getPrevItem,
    isFirstItemVisible,
    scrollToItem,
    visibleElements,
    initComplete
  } = useContext(VisibilityContext);

  const [disabled, setDisabled] = useState(
    !initComplete || (initComplete && isFirstItemVisible)
  );
  useEffect(() => {
    // NOTE: detect if whole component visible
    if (visibleElements.length) {
      setDisabled(isFirstItemVisible);
    }
  }, [isFirstItemVisible, visibleElements]);

  // NOTE: for scroll 1 item
  const clickHandler = () => scrollToItem(getPrevItem(), "smooth", "start");
  return (
    <Arrow disabled={disabled} onClick={clickHandler}>
      <div className='w-6 grid place-items-center h-full bg-transparent'>
        <ArtAngleLeftIcon />
      </div>
    </Arrow>
  );
}

export function RightArrow() {
  const { getNextItem,
    isLastItemVisible,
    scrollToItem,
    visibleElements,
  } = useContext(VisibilityContext);

  const [disabled, setDisabled] = useState(
    !visibleElements.length && isLastItemVisible
  );
  useEffect(() => {
    if (visibleElements.length) {
      setDisabled(isLastItemVisible);
    }
  }, [isLastItemVisible, visibleElements]);

  // NOTE: for scroll 1 item
  const clickHandler = () => scrollToItem(getNextItem(), "smooth", "end");
  return (
    <Arrow disabled={disabled} onClick={clickHandler}>
      <div className='w-6 grid place-items-center h-full bg-transparent'>
        <ArtAngleRightIcon />
      </div>
    </Arrow>
  );
}
