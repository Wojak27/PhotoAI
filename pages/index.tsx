import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC, useContext, useEffect,  useState } from 'react'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import { useRouter } from 'next/router'
import { useParallax } from "react-scroll-parallax"


import { VisibilityContext } from "react-horizontal-scrolling-menu";
import ParalaxCard from 'components/artsifai_design/paralax_card';
import { FormattedMessage} from 'react-intl';
import { BasePriceObjectType, DB_ProjectStateType, DB_StyleObjectType } from '../_backend/functions/src/constants/DB_TYPES';
import Image from 'next/image';
import { GalleryItemType } from '@backend_types';
import { PriceType } from '../_backend/functions/src/constants/types';
import { QuerySnapshot, collection, doc, getDoc, getDocs, query } from "firebase/firestore"



// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { ROUTER_PATH } from '@constants/routes'
import {
  MaxWidth1200px,
} from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import styles from '@styles/Home.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'

import { ARTSIFAI_GalleryItemComponent } from 'components/artsifai_design/gallery_components'
import {
  ArtAngleLeftIcon,
  ArtAngleRightIcon
} from 'components/artsifai_design/artsifai_icons'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { getProjectPriceFromState } from '_backend/functions/src/util/util';

export type LandingPageProps = {
  firstRow: GalleryItemType[]
}

export const Creation: NextPage<LandingPageProps> = (props) => {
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
            <HorizontalScrollGalleryIndexPage {...props} />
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
  const isHorizontal = useMediaQuery('((min-width: 767px) and (min-aspect-ratio: 1/1))')
  const router = useRouter();
  const parallax = useParallax({
    speed: isHorizontal ? -50 : 0,
  });
  return (
    <div style={{ height: isHorizontal ? "100vh" : "60vh", width: "100%", overflow: "hidden" }}>
      {/** @ts-ignore */}
      <div ref={parallax.ref} style={{ height: isHorizontal ? "100vh" : "100%", width: "100%", position: "relative" }}>
        <div className='paralax-child' style={{ height: "100%", width: "100%", backgroundSize: "cover", backgroundPosition: "center" }}>
          <Image src={"/Landing_slide.png"} layout="fill" objectFit='cover' priority={true} />
        </div>
        <div className='paralax-child' style={{ height: "100%", width: "100%", backgroundSize: "cover", backgroundPosition: "center" }}>
          <Image src={"/Landing_slide2.png"} layout="fill" objectFit='cover' />
        </div>
        <div className='paralax-child' style={{ height: "100%", width: "100%", backgroundSize: "cover", backgroundPosition: "center" }}>
          <Image src={"/Landing_slide3.png"} layout="fill" objectFit='cover' />
        </div>
      </div>
      <div style={{
        background: "white",
        padding: 20,
        position: isHorizontal ? "absolute" : "relative",
        top: isHorizontal ? "80%" : "-17%",
        left: isHorizontal ? "50%" : "auto",
        transform: isHorizontal ? "translate(-50%,-30%)" : "none",
        display: "grid",
        placeItems: "center",
        paddingRight: "50px",
        paddingLeft: "50px",
        borderRadius: isHorizontal ? "10px" : "0"
      }}>
        <span style={{ fontSize: "25px" }}>

          <FormattedMessage
            id="landing-2"
            defaultMessage="Find your inspirations!"
            description="Landing page presentation text"
          />
        </span>
        <br />
        <u className='cursor-pointer' onClick={() => router.push(ROUTER_PATH.GALLERY)}>
          <FormattedMessage
            id="landing-link-2"
            defaultMessage="Shop now!"
            description="Landing page presentation text"
          />
        </u>
      </div>
    </div>
  )
}


export const HorizontalScrollGalleryIndexPage: React.FC<{
  firstRow: GalleryItemType[]
}> = ({ firstRow }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const router = useRouter()
  const editFinalInspiration = (item: any) => {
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
        <h3>
          <FormattedMessage
            defaultMessage="Featured customisable art"
            description="Horizontal scroll header"
          /></h3>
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
            <div style={{ margin: "0 10px" }} key={index}>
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
          paddingTop: '10vh',
        }}
      >
        <span className='max-w-[765px] text-center px-4'>

          <span>
            <FormattedMessage
              defaultMessage="Have you ever browsed an online poster store, found a poster you like and wondered:"
              description="Inspiration text"
            />
          </span>
          <br />
          <i>,,<FormattedMessage
            defaultMessage="Can I make it look like my own"
            description="Inspiration text"
          />?´´</i>
          <br />
          <br />
          <b>
            <FormattedMessage
              id="landing-1"
              defaultMessage="We know that we have"
              description="Inspiration text"
            />

          </b>
          <br />
          <br />
          <span>
            <FormattedMessage
              defaultMessage="This is why we have created this website. Explore our website just
            like a regular store, but keep in mind, that you can edit almost any piece of the poster you like
            in a way that suits you and you can even"
              description="Inspiration text"
            />
            <br /> <u>
              <FormattedMessage
                defaultMessage="use you own images"
                description="Inspiration text"
              />
            </u>!
          </span>
        </span>

        {/* <Button
          type="primary"
          onClick={() => router.push(ROUTER_PATH.GALLERY)}
          paddingHorizontal={35}
          round={true}
          borderRadius={isDesktop ? 7 : undefined}
          size={25}
          id={'go-to-gallery-btn'}
        >
          Go to Gallery
        </Button> */}
      </div>
    </div>
  )
}

export const HorizontalScrollGallery: React.FC<{ firstRow: GalleryItemType[] }> = ({ firstRow }) => {
  const router = useRouter()
  const editFinalInspiration = (item: any) => {
    router.push(
      ROUTER_PATH.SAVED_CREATOR + '/projectID=' + item.data.inspirationID
    )
  }
  return <>
    {
      firstRow.length > 0 &&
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
          <div style={{ margin: "0 10px" }} key={index}>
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

    }
  </>
}


const MissionTexts: FC<{}> = () => {

  const router = useRouter();

  return (
    <div className='w-full' style={{ maxWidth: "100%" }}>
      <div className='h-96 md:h-[700px] mb-8 w-full' style={{ position: "relative", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
        <div className='h-full w-full top-0 bottom-0 left-0 right-0 absolute'>
          <Image src={'/20230106_Gallery Page_Header_People.png'} layout={"fill"} objectFit="cover" />
        </div>
        <div className='grid place-items-center' style={{ position: "absolute", bottom: "100px", left: "0", height: "10%", width: "100%" }}>
          <div className='bg-white rounded-xl px-8 py-2 grid place-items-center g-0' style={{ width: "fit-content" }}>
            <span style={{ fontSize: "20px" }}>
              <b>
                <FormattedMessage
                  defaultMessage="Make your own, truly customized art"
                  description="Inspiration text"
                />

              </b>
            </span>
            <br />
            <u onClick={() => router.push(ROUTER_PATH.GALLERY)} className="cursor-pointer">
              <FormattedMessage
                defaultMessage="Explore inspirations"
                description="Link to gallery"
              />
            </u>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-[100%] ">

        <ParalaxCard imagePath={'/pick3_a.png'} overlayingImagePath={'/pick3_a.png'} />
        <ParalaxCard imagePath={'/pick2_a.png'} overlayingImagePath={'/pick2_a.png'} reversed={true} />
        <ParalaxCard imagePath={'/pick1_a.png'} overlayingImagePath={'/pick1_a.png'} />

      </div>
      <hr className='my-24 mx-8' />
      <div className='grid place-items-center'>
        <div className='grid place-items-center' style={{ width: "100%", textAlign: "justify" }}>
          <h4>
            <FormattedMessage
              defaultMessage="About Artsifai"
              description="Landing page content"
            />

          </h4>
          <div style={{ maxWidth: "700px", padding: "0 20px" }}>
            <FormattedMessage
              defaultMessage="
            At Artsifai, we believe that everyone deserves to have personalized wall art that tells their unique story - whether it's the story of your family, your pets, your favorite travels or anything else.
"
              description="Landing page texts"
            />
            <br />
            <FormattedMessage
              defaultMessage="
                          That's why we've created an AI-powered tool that lets you turn your photos into stylish, personalized posters. All you have to do is choose a poster style, drop in your photo, tweak it if you like - and voila! You’ll have personalized wall art that looks great and tells your unique story.
"
              description="Landing page texts"
            />
            <br />
            <FormattedMessage
              defaultMessage="
                          Whether you're looking for a gift for someone special or want something stylish for your own home, Artsifai makes it fun and easy to bring truly personal and stylish wall art into your life.
"
              description="landing-1"
            />
            <br />
            <br />
            <FormattedMessage
              defaultMessage="
              If you would like to know more about us follow the link
"
              description="landing-1"
            />
            &nbsp;
            <a href="#" onClick={() => router.push(ROUTER_PATH.ABOUT)}> here</a>
          </div>
        </div>
      </div>
    </div>
  )
}

export const prepareLandingPageData = async (): Promise<GalleryItemType[]> => {
  createFirebaseApp()

  let basePriceRef: any = null

  basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)

  if (!basePriceRef) {
    return []
  }
  const basePriceSnap: QuerySnapshot<unknown> = await getDocs(basePriceRef)
  let basePriceObject: BasePriceObjectType = {}
  basePriceSnap.forEach((doc) => {
    const data = doc.data() as any
    basePriceObject[doc.id] = data
  })

  let styleRef: any = null

  styleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_ALL)

  if (!styleRef) {
    return []
  }
  const stylesObject: {
    [key: string]: DB_StyleObjectType
  } = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  styleSnap.forEach((doc) => {
    const data = doc.data() as any
    stylesObject[doc.id] = data
  })
  const firstRow = doc(
    getDB(),
    FIRESTORE_COLLECTION.TEMPLATES.PAGES.LANDING_PAGE_FINAL + '/firstCol'
  )

  const firstRowSnap = await getDoc(firstRow)
  const rows = [firstRowSnap]
  const firstRowData: GalleryItemType[] = []
  rows.forEach((row, index: any) => {
    if (row.exists()) {
      row.data().inspirations.forEach((inspiration: DB_ProjectStateType) => {
        const price: PriceType = getProjectPriceFromState(inspiration, stylesObject, {...basePriceObject},{size:"small"})
        if (inspiration) {
          if (index === 0) {
            firstRowData.push({
              // @ts-ignore
              src: inspiration.inspirationThumbnail ,
              buttonText: 'My button',
              data: {
                inspirationID: inspiration.inspirationID!,
                projectID: "",
                title: inspiration.inspirationName,
                description: inspiration.inspirationName,
                id: inspiration.inspirationID!,
                name: inspiration.inspirationName,
                inspirationName: inspiration.inspirationName,
                price: price,
                inspirationHoverImage: inspiration.inspirationHoverImage || null,
              }
            })
          }
        }
      })
    }
  })
  return firstRowData
}

export async function getStaticProps(context: GetStaticPropsContext) {


  const firstRowData = await prepareLandingPageData()

  return {
    props: {
      firstRow: firstRowData,
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}

export default Creation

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

