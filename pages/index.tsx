import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC, useContext, useEffect, useState } from 'react'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import { useRouter } from 'next/router'
import { FiTruck } from 'react-icons/fi';


import { VisibilityContext } from "react-horizontal-scrolling-menu";
import ParalaxCard from 'components/artsifai_design/paralax_card';
import { FormattedMessage } from 'react-intl';
import { BasePriceObjectType, DB_ProjectStateType, DB_StyleObjectType } from '../_backend/functions/src/constants/DB_TYPES';
import Image from 'next/image';
import { GalleryItemType } from '@backend_types';
import { PriceType } from '../_backend/functions/src/constants/types';
import { QuerySnapshot, collection, doc, getDoc, getDocs, query } from "firebase/firestore"



// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { ROUTER_PATH } from '@constants/routes'
import {
  Section,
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
import { MdOutlineAddPhotoAlternate, MdOutlineStyle, MdPhotoSizeSelectLarge } from 'react-icons/md';
import { RiImageEditLine } from 'react-icons/ri';
import Link from 'next/link';
import { TiLeaf } from 'react-icons/ti';
import { SiGumtree, SiKlarna } from 'react-icons/si';
import LandingFeatures from '@components/page_sections/Landing_Features';
import ImageGrid from '@components/page_sections/ImageGrid';
import HowItWorks from '@components/page_sections/HowItWorks';
import { svSEO } from 'seo/sv';
import { enSEO } from 'seo/en';
import { NextSeo } from 'next-seo';

export type LandingPageProps = {
  firstRow: GalleryItemType[]
}

export const getSEOConfig = (language: string) => {
  switch (language) {
    case 'sv':
      return svSEO;
    default:
      return enSEO; // Default to English if no match
  }
};

export const LandingPage: NextPage<LandingPageProps> = (props) => {

  const language = useRouter().locale || 'en';
  const seoConfig = getSEOConfig(language);

  return (
    <>
      <NextSeo {...seoConfig} />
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
          <div style={{ width: "100%", maxWidth: "100%" }}>
            <Header />
            <Section className_Background='bg-transparent'>
              <LandingFeatures />
            </Section>
            <Section className_Background='transparent' className_Container="pb-2">
              <ImageGrid imageUrls={["/Before_after_Dog.jpg", "/Before_after_Outline.jpg"]} alts={["a transformation photos of a dog laying on a couch", ""]} />
            </Section>
            <Section className_Background='bg-white pt-8' >
              <HorizontalScrollGalleryIndexPage {...props} />
            </Section>
            <Section className_Background='bg-white my-16'>
              <HowItWorks />
            </Section>
            <Section className_Background='bg-white pt-8'>
              <MissionTexts />
            </Section>
            <Section>
              <div
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  paddingBottom: '5vh',
                  paddingTop: '10vh',
                }}
              >
                <span className='max-w-[765px] text-center px-4'>
                  <h3 className='pb-8'>
                    <FormattedMessage
                      defaultMessage="Our Story"
                    />
                  </h3>
                  <span>
                    <FormattedMessage
                      defaultMessage="Have you ever been looking for beautiful posters, found a style you like and wondered:"
                      description="Inspiration text"
                    />
                  </span>
                  <br />
                  <i>,,<FormattedMessage
                    defaultMessage="What if I could apply this style to my own photos and make the poster truly personal?"
                    description="Inspiration text"
                  />?´´</i>
                  <br />
                  <br />
                  <b>
                    <FormattedMessage
                      defaultMessage="We know that we have"
                      description="Inspiration text"
                    />

                  </b>
                  <br />
                  <br />
                  <span>
                    <FormattedMessage
                      defaultMessage="This is why we created this website. It lets you choose from many different styles to apply to your images, tweak them super easily, and print them as a high-quality poster - all in one place. Cherish your memories of special moments and turn them into"
                      description="Inspiration text"
                    />
                    <br /> <u>
                      <FormattedMessage
                        defaultMessage="truly personalized art!"
                        description="Inspiration text"
                      />
                    </u>!
                  </span>
                </span>

              </div>
            </Section>


            <Section className_Background='artsifai-primary-bg h-96'>
              <div className='flex flex-wrap justify-evenly h-full w-full flex-col md:flex-row p-8 md:p-0'>
                <div className='grid items-center md:justify-right justify-center text-white flex-1'>
                  <h3 className='sm:text-center md:text-right '>
                    <FormattedMessage
                      defaultMessage="Are you ready to see how Artsifai can transform your photos?"
                    />
                  </h3>
                </div>
                <div className='grid place-items-center flex-1'>
                  <Link href={ROUTER_PATH.GALLERY}>
                    <a className='artsifai-primary-bg border-2 hover:bg-black transition-all border-white p-4 cursor-pointer text-white text-center no-underline  max-w-sm text-lg rounded-sm'>
                      <FormattedMessage
                        defaultMessage="Browse our gallery"
                        description="Landing page presentation text"
                      />
                    </a>
                  </Link>
                </div>
              </div>
            </Section>
            <hr className='m-0'></hr>

          </div>
        </main>
      </div>
    </>
  )
}

const Header: React.FC<{}> = () => {
  const isHorizontal = useMediaQuery('(min-width: 767px) and (min-aspect-ratio: 1/1)')

  const textContainerHeight = 50
  return (
    <div style={{ height: isHorizontal ? "100vh" : "90vh" }} className='w-full relative overflow-hidden flex md:block flex-col'>
      <div className='relative md:static h-[65vh] md:h-auto'>
        <Image src={"/Header_Mia_and_Elise.jpg"} layout="fill" objectFit='cover' priority={true} quality={95} />
      </div>

      <div className='md:absolute relative h-full md:h-auto top-0 left-0 right-0 bottom-0 flex-[0_0_0%] flex'
        style={{
          padding: isHorizontal ? "10%" : "0",
          alignItems: isHorizontal ? "center" : "flex-end"
        }}
      >

        <div style={{
          display: "flex",
          flexDirection: "column",
          paddingTop: isHorizontal ? "0" : "2vh",
          justifyContent: "center",
          alignItems: isHorizontal ? "flex-start" : "center",
          borderRadius: isHorizontal ? `${textContainerHeight / 2}vh` : "0",
          height: isHorizontal ? `${textContainerHeight}vh` : "100%",
          width: isHorizontal ? `${textContainerHeight}vh` : "100%",
        }}
          className='md:rounded-2xl bg-[#eee2e2] md:bg-transparent pb-4 md:pb-[10vh]'
        >
          <span style={{ color: isHorizontal ? "black" : "black" }}
            className='font-semibold md:font-bold mt-2 leading-normal text-2xl md:text-4xl'>

            <FormattedMessage
              defaultMessage="Turn your photos into art!"
              description="Landing page presentation text"
            />
          </span>
          <span style={{
            fontSize: "20px", color: isHorizontal ? "black" : "black",
            padding: isHorizontal ? "0 0" : "0 5vw"
          }}
            className='mt-2 leading-normal text-justify'>

            <FormattedMessage
              defaultMessage="Artsifai makes it fast and easy to create unique posters from your photos. Explore our gallery with styles and get inspired!"
              description="Landing page presentation description"
            />
          </span>
          <br />
          <Link href={ROUTER_PATH.GALLERY}>
            <a className='artsifai-primary-bg p-4 cursor-pointer hover:bg-[#A85932] text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-sm'>
              <FormattedMessage
                defaultMessage="Craft your own poster!"
                description="Landing page presentation text"
              />
            </a>
          </Link>
        </div>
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
            defaultMessage="Popular Poster Templates"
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
                maxSize={!!isDesktop ? 300 : 250}
                item={item}
                key={index}
                inEditorCallback={editFinalInspiration}
                dataTestid="index_page_gallery_item"
                showHoverImage={!!item?.data?.inspirationHoverImage || undefined}
              />
            </div>
          ))}
        </ScrollMenu>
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

  const isDesktop = useMediaQuery('(min-width: 768px)')
  useEffect(() => {
    console.log("isDesktop", isDesktop)
  }, [isDesktop])
  return <>
    {
      firstRow.length > 0 ?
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
                maxSize={!!isDesktop ? 300 : 250}
                item={item}
                key={index}
                inEditorCallback={editFinalInspiration}
                dataTestid="index_page_gallery_item"
                showHoverImage={!!item?.data?.inspirationHoverImage || undefined}
              />
            </div>
          ))}
        </ScrollMenu>
        : ""

    }
  </>
}


const MissionTexts: FC<{}> = () => {

  return (
    <div className='w-full' style={{ maxWidth: "100%" }}>
      {/* <div className='h-[400px] md:h-[700px] mb-8 w-full relative' style={{ backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "cover" }}>
        <div className='h-full w-full top-0 bottom-0 left-0 right-0 absolute'>
          <Image src={'/20230106_Gallery_Page_Header_People.jpg'} priority={true} layout={"fill"} objectFit="cover" />
        </div>
        <div className='grid place-items-center absolute bottom-[50px] left-[0px] h-[10%] w-[100%]'>
          <div className='bg-white md:rounded-xl px-8 py-2 grid place-items-center g-0 w-full md:w-fit'>
            <span style={{ fontSize: "20px", textAlign: "center" }}>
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
                defaultMessage="Explore templates"
                description="Link to gallery"
              />
            </u>
          </div>
        </div>
      </div> */}
      <div className='grid place-items-center'>
        <div className='max-w-[765px] text-center px-4'>
          <h3>
            <FormattedMessage defaultMessage="Some of our categories" description="Landing categories" />
          </h3>
          <br />
          <br />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-[100%] ">

        <ParalaxCard imagePath={'/pick3_a.jpg'} overlayingImagePath={'/pick3_a.jpg'} text={
          <FormattedMessage
            defaultMessage="Nature"
            description="Landing category Nature"
          />
        }
          link={"/gallery/#gallery-2"}
        />
        <ParalaxCard imagePath={'/pick2_a.jpg'} overlayingImagePath={'/pick2_a.jpg'} reversed={true} text={
          <FormattedMessage
            defaultMessage="Animals"
            description="Landing category Animals"
          />
        }
          link={"/gallery/#gallery-1"}
        />
        <ParalaxCard imagePath={'/pick1_a.jpg'} overlayingImagePath={'/pick1_a.jpg'} text={
          <FormattedMessage
            defaultMessage="People"
            description="Landing category People"
          />
        }
          link={"/gallery/#gallery-0"}
        />

      </div>






    </div>
  )
}

export const prepareLandingPageData = async (): Promise<{ items: GalleryItemType[], promo?: number }> => {
  createFirebaseApp()

  let basePriceRef: any = null

  basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)

  if (!basePriceRef) {
    return { items: [] }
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
    return { items: [] }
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
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index]
    if (row.exists()) {
      for (let i = 0; i < row.data().inspirations.length; i++) {
        const inspiration = row.data().inspirations[i]
        const q = doc(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.INSPIRATIONS.INSPIRATION + "/" + inspiration.inspirationID)
        const insp: DB_ProjectStateType = (await getDoc(q)).data() as any
        inspiration.inspirationHoverImage = insp.inspirationHoverImage
        const price: PriceType = getProjectPriceFromState(inspiration, stylesObject, { ...basePriceObject }, { size: "small" })
        if (inspiration) {
          console.log("inspiration", inspiration.inspirationHoverImage)
          if (index === 0) {
            firstRowData.push({
              // @ts-ignore
              src: inspiration.inspirationThumbnail,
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
      }
    }
  }
  return { items: firstRowData, promo: basePriceObject.PROMO && typeof basePriceObject.PROMO === "number" ? basePriceObject.PROMO : undefined }
}

export async function getStaticProps(context: GetStaticPropsContext) {


  const { items, promo } = await prepareLandingPageData()

  return {
    props: {
      firstRow: items,
      promo: promo || null
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}

export default LandingPage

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

