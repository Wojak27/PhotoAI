import type { GetStaticPropsContext, NextPage } from 'next'
import Head from 'next/head'
import { FC, useCallback, useContext, useEffect, useState } from 'react'
import { ScrollMenu } from "react-horizontal-scrolling-menu";
import { useRouter } from 'next/router'
import { FaImages, FaMagic } from 'react-icons/fa'


import { VisibilityContext } from "react-horizontal-scrolling-menu";
import ParalaxCard from 'components/artsifai_design/paralax_card';
import { FormattedMessage } from 'react-intl';
import { BasePriceObjectType, DB_Discount, DB_ProjectStateType, DB_StyleObjectType } from '../_backend/functions/src/constants/DB_TYPES';
import Image from 'next/legacy/image';
import { CurrencyType, GalleryItemType } from '@backend_types';
import { PriceType } from '../_backend/functions/src/constants/types';
import { QuerySnapshot, collection, doc, getDoc, getDocs, query, where } from "firebase/firestore"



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
import { getProjectPriceFromState } from '_backend/functions/src/util/util';
import Link from 'next/link';
import LandingFeatures from '@components/page_sections/Landing_Features';
import ImageGrid from '@components/page_sections/ImageGrid';
import HowItWorks from '@components/page_sections/HowItWorks';
import { svSEO } from 'seo/sv';
import { enSEO } from 'seo/en';
import { NextSeo } from 'next-seo';
import { TfiAngleDown } from 'react-icons/tfi';
import { CanvasRenderComponent } from '@components/editor_page/editor_component/editor_component';
import { getTemplatePreview, onHandleFilterChange, onHandleTemplateChange, recalculateProjectPrice } from '@redux/helper_functions/editor.helper';
import { ACTIONS_EDITOR } from '@redux/actions';
import { useDispatch } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@redux/store';
import { EDITOR_MODES } from '@constants/projectConstants';
import { useAuth } from '@providers/auth_provider';
import { use } from 'chai';
import Skeleton from 'react-loading-skeleton';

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
            alignItems: 'center'
          }}
        >
          <div style={{ width: "100%", maxWidth: "100%" }}>

            <Header goToLink={props.firstRow.length > 0 ? "/edit/projectID=" + props.firstRow[0].data.inspirationID : undefined} />
            <Section classNameBackground='bg-transparent'>
              <LandingFeatures />
            </Section>
            <Section classNameBackground='transparent' classNameContainer="pb-2">
              <ImageGrid imageUrls={["/Comparison_images2.jpg", "/Comparison_images_building.jpg"]} alts={["a transformation photos of a dog laying on a couch", ""]} />
            </Section>
            <Section classNameBackground='bg-white pt-8' >
              <HorizontalScrollGalleryIndexPage {...props} />
            </Section>
            <Section classNameBackground='bg-white pt-8' classNameContainer="flex justify-center" >
              <Link className={`artsifai-primary-bg ${editorStyles.buttonPulsate} p-4 cursor-pointer hover:bg-[#A85932] flex flex-row transition-all  text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-lg`} href={ROUTER_PATH.GALLERY}>

                <FaImages size={27} className='mr-2' />
                <FormattedMessage
                  defaultMessage="Go to Template Gallery"
                  description="Landing page presentation text"
                />
              </Link>
            </Section>
            <Section classNameBackground='my-16 bg-gray-700'>
              <HowItWorks />
            </Section>
            <Section classNameBackground='bg-white pt-8' widthContainer={"1000px"}>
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


            <Section classNameBackground='artsifai-primary-bg h-96'>
              <div className='flex flex-wrap justify-evenly h-full w-full flex-col md:flex-row p-8 md:p-0'>
                <div className='grid items-center md:justify-right justify-center text-white flex-1'>
                  <h3 className='sm:text-center md:text-right '>
                    <FormattedMessage
                      defaultMessage="Are you ready to see how Artsifai can transform your photos?"
                    />
                  </h3>
                </div>
                <div className='grid place-items-center flex-1'>
                  <Link href={ROUTER_PATH.GALLERY} className={`artsifai-primary-bg border-2 hover:bg-[#A85932] transition-all border-white p-4 cursor-pointer rounded-lg text-white text-center no-underline  max-w-sm text-lg ${editorStyles.buttonPulsate}`}>
                    <FormattedMessage
                      defaultMessage="Browse our gallery"
                      description="Landing page presentation text"
                    />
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

const Header: React.FC<{ goToLink?: string | undefined }> = ({ goToLink }) => {
  const isHorizontal = useMediaQuery('(min-width: 767px) and (min-aspect-ratio: 1/1)')
  const textContainerHeight = 50
  return (
    <div style={{ height: isHorizontal ? "100vh" : "90vh" }} className='w-full relative flex md:block flex-col'>
      <div className='relative md:static h-[65vh] md:h-auto'>
        <Image src={"/Header_Mia_and_Elise.jpg"} layout="fill" objectFit='cover' priority={true} quality={95} alt="Poster of two women looking at the camera" />
      </div>

      <div className='md:absolute sticky h-full md:h-auto top-0 left-0 right-0 bottom-0 flex-[0_0_0%] flex'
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
              defaultMessage="Personal Posters from your photos"
              description="Landing page presentation text"
            />
          </span>
          <span style={{
            fontSize: "20px", color: isHorizontal ? "black" : "black",
            padding: isHorizontal ? "0 0" : "0 5vw"
          }}
            className='mt-2 leading-normal text-justify'>

            <FormattedMessage
              defaultMessage="Artsifai makes it fast and easy to create unique posters from your photos. Explore our Gallery of Poster Templates or just..."
              description="Landing page presentation description"
            />
          </span>
          <br />
          <Link className={`artsifai-primary-bg ${editorStyles.buttonPulsate} p-4 cursor-pointer hover:bg-[#A85932] flex flex-row transition-all  text-white text-center no-underline bg-[#7b3d1e]  max-w-sm text-xl rounded-lg`} href={goToLink ? goToLink : ROUTER_PATH.GALLERY}>

            <FaMagic size={27} className='mr-2' />
            <FormattedMessage
              defaultMessage="Create Your Poster"
              description="Landing page presentation text"
            />
          </Link>

        </div>
      </div>
      <span className='absolute top-0 bottom-0 right-0 left-0 hidden md:block' style={{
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
      </span>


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
  const [selectedFilter, setSelectedFilter] = useState<string>("")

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
              <div key={index} style={(templatesArray && (EDITOR_STATE.EDITOR_TEMPLATE?.inspirationID === templatesArray[index]?.inspirationID)) ? { backgroundColor: "rgba(0,0,0,0.1)", cursor: "pointer", display: "grid", placeItems: "center", borderRadius: "5px", marginBottom: "0.25rem" } : { cursor: "pointer", display: "grid", placeItems: "center", marginBottom: "0.25rem" }}>
                <div
                  onClick={() => onClick(firstRow[index])}
                  style={{ height: "140px", width: "110px", padding: "5px" }}
                  className="grid place-items-center" key={index}>
                  {
                    templateObj[1] ?
                      <Skeleton width={110} height={140} /> :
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

export const prepareLandingPageData = async (): Promise<{ items: GalleryItemType[], promo?: number }> => {
  createFirebaseApp()

  let basePriceRef: any = null

  basePriceRef = collection(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._)

  if (!basePriceRef) {
    return { items: [] }
  }
  const basePriceSnap: QuerySnapshot<unknown> = await getDocs(basePriceRef)
  let basePriceObject: BasePriceObjectType = {}
  basePriceSnap?.forEach((doc) => {
    const data = doc.data() as any
    basePriceObject[doc.id] = data
  })

  let styleRef: any = null

  styleRef = collection(getDB(), FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY)

  if (!styleRef) {
    return { items: [] }
  }
  const stylesObject: {
    [key: string]: DB_StyleObjectType
  } = {}
  const styleSnap: QuerySnapshot<unknown> = await getDocs(styleRef)
  styleSnap?.forEach((doc) => {
    const data = doc.data() as any
    stylesObject[doc.id] = data
  })
  const firstRow = doc(
    getDB(),
    FIRESTORE_COLLECTION.TEMPLATES.PAGES.LANDING_PAGE_FINAL + '/firstCol'
  )

  const exchangeRates = collection(getDB(), FIRESTORE_COLLECTION.EXCHANGE_RATES._)
  const exchangeRatesSnap = await getDocs(exchangeRates)
  const exchangeRatesData = exchangeRatesSnap.docs.reduce((obj, item) => ({ ...obj, [item.id]: item.data() }), {})

  const availableCurrencies = collection(getDB(), FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._)
  const availableCurrenciesSnap = await getDocs(availableCurrencies)
  const availableCurrenciesData = [...availableCurrenciesSnap.docs.map((item) => item.id), "SEK"] as CurrencyType[]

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

        const price: PriceType = getProjectPriceFromState(inspiration, stylesObject, { ...basePriceObject }, exchangeRatesData, availableCurrenciesData, { size: "small" })
        if (inspiration) {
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

