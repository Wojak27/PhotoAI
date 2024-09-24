import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC, useCallback, useContext, useEffect, useState } from 'react'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import router, { useRouter } from 'next/router'


import { VisibilityContext } from "react-horizontal-scrolling-menu";
import ParalaxCard from 'components/artsifai_design/paralax_card';
import { FormattedMessage } from 'react-intl';
import { BasePriceObjectType, DB_Discount, DB_Gallery_Subsection, DB_ProjectStateType, } from '../_backend/functions/src/constants/DB_TYPES';
import Image from 'next/legacy/image';
import { GalleryItemType } from '@backend_types';
import { QuerySnapshot, collection, getDocs, query, where } from "firebase/firestore"



// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { ROUTER_PATH } from '@constants/routes'
import {
  Section,
} from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import styles from '@styles/Home.module.scss'
import editorStyles from '@styles/Editor.module.scss'
import { createFirebaseApp, getDB } from '@lib/firebase/firebaseConfig'

import { ARTSIFAI_GalleryItemComponent } from 'components/artsifai_design/gallery_components'
import {
  ArtAngleLeftIcon,
  ArtAngleRightIcon
} from 'components/artsifai_design/artsifai_icons'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import Link from 'next/link';
import LandingFeatures from '@components/page_sections/Landing_Features';
import { svSEO } from 'seo/sv';
import { enSEO } from 'seo/en';
import { NextSeo } from 'next-seo';
import { TfiAngleDown } from 'react-icons/tfi';
import { CanvasRenderComponent } from '@components/editor_page/editor_component/editor_component';
import { getTemplatePreview, onHandleFilterChange, recalculateProjectPrice } from '@redux/helper_functions/editor.helper';
import { ACTIONS_EDITOR } from '@redux/actions';
import { useDispatch } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@redux/store';
import Skeleton from 'react-loading-skeleton';

export type LandingPageProps = {
  firstTemplate: string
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
            alignItems: 'center'
          }}
        >
          <div style={{ width: "100%", maxWidth: "100%" }}>

            <Header goToLink={"/edit/projectID=" + props.firstTemplate} />
            <Section classNameBackground='bg-transparent'>
              <LandingFeatures />
            </Section>
            <Section widthContainer={1000}>
              <h2 className='text-center text-3xl mb-2 mt-10 font-semibold'>
                <FormattedMessage
                  defaultMessage="Featured Filters"
                  description="Landing page presentation text"
                />
              </h2>
              <div className='flex sm:flex-row gap-20 text-center flex-col p-4'>
                <FeaturedStyle imagePath='/20240811_Ladning Page_Featured Styles_Scandinavian Summer_cropped.jpg'>
                  <h2 className='text-center text-xl mb-8 mt-8 font-semibold'>
                    <FormattedMessage
                      defaultMessage="Scandinavian Summer"
                      description="Landing page presentation text"
                    />
                  </h2>
                  <span className='text-justify'>
                    <FormattedMessage
                      defaultMessage="This filter is the perfect way create a time capsule from your favourite summer memories. It is inspired by the magic of Scandinavian summers, where the days are long and everything in nature is vibrant and alive. It is inspired by hikes in the midnight sun, dips in Artic water, road trips, cozy evenings with friends on the balcony and occasionally, summer rainstorms to take a break from adventures with some coffee and cinnamon buns."
                      description="Landing page presentation text"
                    />
                  </span>
                </FeaturedStyle>
                <FeaturedStyle imagePath='/20240909_Ladning Page_Featured Styles_Soft Sketch_cropped.jpg'>
                  <h2 className='text-center text-xl mb-8 mt-8 font-semibold'>
                    <FormattedMessage
                      defaultMessage="Soft Sketch"
                      description="Landing page presentation text"
                    />
                  </h2>
                  <span className='text-justify'>
                    <FormattedMessage
                      defaultMessage="Our Soft Sketch filter is a true allrounder for creating classy wall art from your photos. It's inspired by the timeless beauty of black and white photos, combined with the nostalgia of a favorite place or person captured by the skillful sketching of a charming street artist in a little vacation town. This unique filter transforms your memories into elegant, hand-drawn-like pieces that evoke emotion and add sophistication to any space."
                      description="Landing page presentation text"
                    />
                  </span>

                </FeaturedStyle>

              </div>
              <div className='text-center my-16'>
                <Link className={`artsifai-primary-bg  p-4 cursor-pointer hover:bg-[#A85932] transition-all  text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-lg`} href={"/edit/projectID=" + props.firstTemplate}>

                  <FormattedMessage
                    defaultMessage="Create Your Poster"
                    description="Landing page presentation text"
                  />
                </Link>
              </div>
            </Section>

            <Section classNameBackground={`bg-[#e0e0e0]  mt-8`} classNameContainer={`p-8`}>
              <h2 className='pb-8 pt-4 text-center text-3xl font-semibold'>
                <FormattedMessage
                  defaultMessage="How it works"
                  description="Landing page presentation text"
                />
              </h2>
              <div className='flex justify-around  sm:flex-row flex-col items-center'>
                <FeaturedStyle imagePath='/upload.gif' maxWidthImage={150} maxWidthText={270}>
                  <h3 className='text-center font-bold'>
                    <FormattedMessage
                      defaultMessage="Upload"
                      description="Landing page presentation text"
                    />
                  </h3>
                  <span className='text-center'>
                    <FormattedMessage
                      defaultMessage="Upload any photo from your camera roll or computer"
                      description="Landing page presentation text"
                    />
                  </span>
                </FeaturedStyle>
                <FeaturedStyle imagePath='/Edit V2.gif' maxWidthImage={150} maxWidthText={270}>
                  <h3 className='text-center font-bold'>
                    <FormattedMessage
                      defaultMessage="Design"
                      description="Landing page presentation text"
                    />
                  </h3>
                  <span className='text-center'>
                    <FormattedMessage
                      defaultMessage="Choose a style and size and add borders and text"
                      description="Landing page presentation text"
                    />
                  </span>
                </FeaturedStyle>
                <FeaturedStyle imagePath='/shopping.gif' maxWidthImage={150} maxWidthText={280} >
                  <h3 className='text-center font-bold'>
                    <FormattedMessage
                      defaultMessage="Order"
                      description="Landing page presentation text"
                    />
                  </h3>
                  <span className='text-center'>
                    <FormattedMessage
                      defaultMessage="Once you place your order, we will ship it within 3-5 business days"
                      description="Landing page presentation text"
                    />
                  </span>
                </FeaturedStyle>
              </div>
            </Section>

            <Section classNameContainer={"pt-16"}>
              <ResponsiveImageGrid images={["/20240811_Landing page_Get inspired_Child.jpg", "/20240811_Landing page_Get inspired_City.jpg", "/20240811_Landing page_Get inspired_Couple_Water.jpg", "/20240811_Landing page_Get inspired_Couple_Wedding.jpg", "/20240811_Landing page_Get inspired_Dog.jpg", "/20240811_Landing page_Get inspired_Landscape.jpg"]} />
            </Section>
            <Section>
              <OurStorySection
                imageSrc="/20240909_Landing page_About_us.jpg"
                aboutUsLink="/about"
                onGetStarted={() => {
                  router.push("/edit/projectID=" + props.firstTemplate)
                }}
              />
            </Section>

          </div>
        </main>
      </div>
    </>
  )
}

const Header: React.FC<{ goToLink?: string | undefined }> = ({ goToLink }) => {
  const isHorizontal = useMediaQuery('(min-width: 767px) and (min-aspect-ratio: 1/1)')
  const isPhone = useMediaQuery('(max-width: 600px)')
  const textContainerHeight = 50
  return (
    <div style={{ height: isHorizontal ? "100vh" : "90vh" }} className='w-full relative flex md:block flex-col'>
      <div className='relative md:static h-[65vh] md:h-auto'>
        <Image src={"/Landing Page Header_Scandinavian Summer_Beach_expanded_large.jpg"} layout="fill" objectFit='cover' priority={true} quality={95} alt="Poster of two women looking at the camera" />
      </div>

      <div className='md:absolute sticky h-full md:h-auto top-0 left-0 right-0 bottom-0 flex-[0_0_0%] flex'
        style={{
          padding: isHorizontal ? "12%" : "0",
          alignItems: isHorizontal ? "center" : "flex-end"
        }}
      >

        <div style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: isHorizontal ? "flex-start" : "center",
          borderRadius: isHorizontal ? `${textContainerHeight / 2}vh` : "0",
          height: isHorizontal ? `${textContainerHeight}vh` : "100%",
          width: isHorizontal ? `${textContainerHeight}vh` : "100%",
        }}
          className='md:rounded-2xl bg-[#eee2e2] md:bg-transparent pb-2 md:pb-[10vh] py-1'
        >
          <span style={{ color: isHorizontal ? "black" : "black" }}
            className={`font-semibold md:font-bold mt-2 leading-normal text-2xl md:text-4xl ${isPhone ? "text-center p-2" : "text-left"}`}>

            <FormattedMessage
              defaultMessage="Personal Posters from your photos"
              description="Landing page presentation text"
            />
          </span>
          {!isPhone &&
            <span style={{
              fontSize: "20px", color: isHorizontal ? "black" : "black",
              padding: isHorizontal ? "0 0" : "0 5vw"
            }}
              className='mt-2 leading-normal text-justify'>

              <FormattedMessage
                defaultMessage="Artsifai makes it easy to turn your photos into personal posters – a beautiful way to cherish your memories in your home and create unique gifts for loved ones."
                description="Landing page presentation description"
              />
            </span>}
          <Link className={`artsifai-primary-bg ${editorStyles.buttonPulsate} p-4 cursor-pointer hover:bg-[#A85932] flex flex-row transition-all  text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-lg`} href={goToLink ? goToLink : ROUTER_PATH.GALLERY}>

            <FormattedMessage
              defaultMessage="Create Your Poster"
              description="Landing page presentation text"
            />
          </Link>

        </div>
      </div>
      {/* <span className='absolute top-0 bottom-0 right-0 left-0 hidden md:block' style={{
        pointerEvents: "none",
      }}>
        <span className='relative h-full w-full flex items-start'>
          <span className='flex items-center justify-end w-full sticky self-end '
            style={{
              bottom: "-5px",
              // background: "linear-gradient(0deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.8828125) 55%, rgba(255,255,255,0) 100%)",
              color: "rgb(33, 37, 41)"
            }}
          >
            <span className='flex justify-end align-top  p-4 bg-white m-4 rounded-sm font-medium'>
              <FormattedMessage
                defaultMessage="Explore Templates"
                description="Landing page presentation text"
              />
              &nbsp;
              <span className='flex justify-center h-[20px]  animate-bounce' style={{ transform: "translateY(-90%)" }}>
                <TfiAngleDown className="text-4xl text-gray-400" size={20} />
              </span>
            </span>
          </span>
        </span>
      </span> */}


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
            defaultMessage="Suggested Poster Templates"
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

export const HorizontalTemplateGallery: React.FC<{ firstRow: DB_ProjectStateType[], currentCanvasState: DB_ProjectStateType }> = ({ firstRow, currentCanvasState }) => {

  const [templatesArray, setTemplatesArray] = useState<DB_ProjectStateType[]>(firstRow)
  const dispatch = useDispatch()
  const EDITOR_STATE = useAppSelector(state => state.editor.editorState)

  useEffect(() => {
    setTemplatesArray(firstRow)
  }, [firstRow])

  // onClick useCallBack
  const onClick = useCallback((chosenEditorState: DB_ProjectStateType) => {
    console.log("chosenEditorState", chosenEditorState, "currentCanvasState", currentCanvasState)
    const previousEditorState = { ...currentCanvasState }!.dropdown!.selected
    if (!chosenEditorState) return

    const tmp = chosenEditorState
    tmp.dropdown.selected = previousEditorState
    console.log("Setting template ...", chosenEditorState)
    onHandleFilterChange(currentCanvasState, tmp)
    recalculateProjectPrice()
    console.log("Setting template as active", chosenEditorState)
    dispatch({
      type: ACTIONS_EDITOR.SET_CURRENT_EDITOR_TEMPLATE,
      payload: chosenEditorState
    })
  }, [currentCanvasState])

  const [computedTemplatesArray, setComputedTemplatesArray] = useState<[DB_ProjectStateType, boolean][]>([])
  useEffect(() => {
    const tmp: [DB_ProjectStateType, boolean][] = []
    if (!templatesArray) return
    for (let i = 0; i < templatesArray?.length; i++) {
      const template = { ...templatesArray[i] }
      console.log("currentCanvasState", currentCanvasState.style, "template", template.style)
      tmp.push(getTemplatePreview({ ...currentCanvasState }, template))
    }
    setComputedTemplatesArray(tmp)
  }, [currentCanvasState.inspirationID, currentCanvasState.projectID, currentCanvasState.style, currentCanvasState.background])
  return <>
    {
      computedTemplatesArray && computedTemplatesArray.length > 0 ?
        <div className='overflow-hidden'>
          <ScrollMenu
            // LeftArrow={LeftArrow}
            // RightArrow={RightArrow}
            options={{
              ratio: 0.9,
              rootMargin: "5px",
              threshold: [0.1, 0.2, 0.5, 0.75, 0.95, 1]
            }}
          >
            {computedTemplatesArray.map((templateObj: any, index: number) => (
              <div key={index} style={(templatesArray && (EDITOR_STATE.EDITOR_TEMPLATE?.origStorageID === templatesArray[index]?.inspirationID)) ? { backgroundColor: "rgba(0,0,0,0.1)", cursor: "pointer", display: "grid", placeItems: "center", borderRadius: "5px", marginBottom: "0.25rem" } : { cursor: "pointer", display: "grid", placeItems: "center", marginBottom: "0.25rem" }}>
                <div
                  onClick={() => onClick(firstRow[index])}
                  style={{ height: "140px", width: "110px", padding: "5px" }}
                  className="grid place-items-center" key={index}>
                  {
                    templateObj[1] ?
                      <Skeleton width={110} height={140} />
                      :
                      <CanvasRenderComponent maxCanvasSize={50} editorPrintSettings={{ ...templateObj[0] }} />
                  }
                </div>
                <div style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", textAlign: "center", width: "120px" }}>
                  <span style={{ fontSize: "14px", overflow: "hidden", whiteSpace: "nowrap", textAlign: "center" }}>
                    {{ ...templateObj[0] }.inspirationName}
                  </span>
                </div>
              </div>
            ))}
          </ScrollMenu>
        </div>
        : ""

    }
  </>
}




const MissionTexts: FC<{}> = () => {

  return (
    <div className='w-full' style={{ maxWidth: "100%" }}>

      <div className='grid place-items-center'>
        <div className='max-w-[765px] text-center px-4'>
          <h3>
            <FormattedMessage defaultMessage="Here is what you can Create with Artsifai" description="Landing categories" />
          </h3>
          <br />
          <br />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-[100%] ">

        <ParalaxCard imagePath={'/pick1_a.jpg'} overlayingImagePath={'/pick1_a.jpg'} text={
          <FormattedMessage
            defaultMessage="Paintings"
            description="Landing category Nature"
          />
        }
          link={"/gallery/#gallery-2"}
        />
        <ParalaxCard imagePath={'/pick2_a.jpg'} overlayingImagePath={'/pick2_a.jpg'} reversed={true} text={
          <FormattedMessage
            defaultMessage="Drawings"
            description="Landing category Animals"
          />
        }
          link={"/gallery/#gallery-1"}
        />
        {/* <ParalaxCard imagePath={'/pick1_a.jpg'} overlayingImagePath={'/pick1_a.jpg'} text={
          <FormattedMessage
            defaultMessage="People"
            description="Landing category People"
          />
        }
          link={"/gallery/#gallery-0"}
        /> */}

      </div>
    </div>
  )
}

export const prepareLandingPageData = async (): Promise<{ items: string, promo?: number }> => {
  createFirebaseApp()

  // Fetch base prices
  const basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)
  const basePriceSnap: QuerySnapshot<unknown> = await getDocs(basePriceRef)
  let basePriceObject: BasePriceObjectType = {}
  basePriceSnap?.forEach((doc) => {
    const data = doc.data() as any
    basePriceObject[doc.id] = data
  })

  // Query the public gallery collection for main-section
  const publicGalleryRef = collection(getDB(), FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION)
  const mainSectionQuery = query(publicGalleryRef, where("name", "==", "main-section"))
  const mainSectionSnap = await getDocs(mainSectionQuery)

  let firstInspirationID = ""

  if (!mainSectionSnap.empty) {
    const mainSectionDoc = mainSectionSnap.docs[0]
    const mainSectionData = mainSectionDoc.data() as DB_Gallery_Subsection

    if (mainSectionData.inspirations && mainSectionData.inspirations.length > 0) {
      firstInspirationID = mainSectionData.inspirations[0]
    }
  }

  return {
    items: firstInspirationID,
    promo: basePriceObject.PROMO && typeof basePriceObject.PROMO === "number" ? basePriceObject.PROMO : undefined
  }
}

export async function getStaticProps(context: GetStaticPropsContext) {

  const { items, promo } = await prepareLandingPageData()

  return {
    props: {
      firstTemplate: items,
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

export const FeaturedStyle: FC<{ imagePath: string, children: any, maxWidthImage?: number, maxWidthText?: number }> = ({ imagePath, children, maxWidthImage, maxWidthText }) => {
  return (
    <div className='flex flex-col w-full flex-1 items-center' style={{ maxWidth: maxWidthText ? maxWidthText : maxWidthImage }}>
      <img src={imagePath} alt="Featured Style" style={{ maxWidth: maxWidthImage }} />
      {children}
    </div>
  )
}


interface ResponsiveImageGridProps {
  images: string[];
  title?: string;
}

export const ResponsiveImageGrid: React.FC<ResponsiveImageGridProps> = ({ images, title = "Get inspired" }) => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl text-center mb-8 font-semibold">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {images.map((src, index) => (
          <div key={index} className="aspect-w-1 aspect-h-1 overflow-hidden rounded-lg shadow-lg">
            <img
              src={src}
              alt={`Inspiration ${index + 1}`}
              className="object-cover w-full h-full transition-transform duration-300 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
};


interface OurStorySectionProps {
  imageSrc: string;
  aboutUsLink: string;
  onGetStarted: () => void;
}

export const OurStorySection: React.FC<OurStorySectionProps> = ({
  imageSrc,
  aboutUsLink,
  onGetStarted
}) => {
  const isPhone = useMediaQuery('(max-width: 600px)')
  return (
    <div className="max-w-4xl mx-auto py-12">
      <h2 className="text-3xl font-semibold text-center mb-12 mt-4">Our story</h2>

      <div className={`flex flex-col md:flex-row gap-12 mb-12  ${isPhone ? "p-4" : ""}`}>
        <div className="w-full md:w-1/2">
          <img
            src={imageSrc}
            alt="Our story"
            className="w-full h-auto object-cover rounded-lg shadow-lg"
          />
        </div>
        <div className="w-full md:w-1/2 space-y-4 text-justify">
          <p>
            <FormattedMessage
              defaultMessage="Artsifai was born out of our passion for crafting personalized 
            gifts for family and friends, using photos of special moments 
            together. We often spent countless hours meticulously 
            designing our creations in various programs or assembling 
            them manually, to ensure they were both stylish and 
            one-of-a-kind."
              description="Our story"
            />
          </p>
          <p>
            <FormattedMessage
              defaultMessage="Over time, we realized there was a better way—a way to make 
              this creative process faster, simpler, and accessible to 
              everyone. And so, Artsifai came to life. We want to give 
              everyone the ability to transform their photos into unique, 
              stylish wall art effortlessly, guiding them from concept to print 
              in just minutes, without the need for any design know-how."
              description="Our story"
            />
          </p>
          <p>
            <FormattedMessage
              defaultMessage="Read more about us here:"
              description="Our story"
            /> &nbsp;
            <a href={aboutUsLink} className="text-blue-600 hover:underline">

              <FormattedMessage
                defaultMessage="About us"
                description="Our story"
              />
            </a>
          </p>
        </div>
      </div>

      <div className="text-center  mt-16">
        <h3 className="text-2xl font-semibold mb-4">
          <FormattedMessage
            defaultMessage="Ready to create your own art piece?"
            description="Our story"
          />

        </h3>
        <button
          onClick={onGetStarted}
          className="artsifai-primary-bg p-4 cursor-pointer hover:bg-[#A85932] transition-all  text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-lg"
        >
          <FormattedMessage
            defaultMessage="Get started!"
            description="Our story"
          />
        </button>
      </div>
    </div>
  );
};