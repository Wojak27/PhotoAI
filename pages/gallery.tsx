import { GetStaticPropsContext, NextPage } from 'next'
import { useCollapse } from 'react-collapsed';

import { FIRESTORE_COLLECTION } from '@backend_constants'
import { TfiAngleDown } from 'react-icons/tfi'

// Styles
import styles from '@styles/Gallery.module.scss'
import { PublicGalleryPageSection } from 'components/gallery_section'
import { getGalleryPageData } from '@functions/gallery'
import { FormattedMessage } from 'react-intl'
import { Section } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import { useEffect, useState } from 'react';
import useMediaQuery from '@hooks/mediaquery';
import { DB_Translation } from '@db_types';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { getDB } from '@lib/firebase/firebaseConfig';
import { ReduxTranslationsType } from '@backend_types';
import { useDispatch } from 'react-redux';
import { ACTIONS_LOCALIZATION } from '@redux/actions';
import { useAppSelector } from '@redux/store';

const GalleryPage_Public: NextPage<{ galleryData: any, translations: ReduxTranslationsType }> = ({ galleryData, translations: loc }) => {

  const [collapsed, setCollapsed] = useState(true);
  const mediaquery = useMediaQuery({ query: '(max-width: 768px)' })
  const locale = useAppSelector(state => state.localization.localization)
  const translations = useAppSelector(state => state.localization.translations)

  // update the translations
  const dispatch = useDispatch()
  useEffect(() => {
    if (!loc) return
    console.log("Incoming translations", loc)
    dispatch({ type: ACTIONS_LOCALIZATION.SET_TRANSLATIONS, payload: loc })
  }, [loc])

  return (
    <div className={`${styles.container}`} id='public-page-container'>
      <section className="relative mx-auto max-w-[1700px] h-[20vh] w-full overflow-hidden" style={{ fontFamily: "NunitoSans" }}>
        <div
          className="absolute inset-0 h-full w-full bg-cover bg-center z-0  flex flex-col p-8 blur-sm md:blur-none"
          style={{
            backgroundColor: 'rgb(249,241,245)',
            // backgroundImage: 'url("/20230106_Gallery_Page_Header_People1.jpg")', 
            // maskPosition: "0 0", maskImage: "gradient(linear, left top, left bottom, color-stop(0%, rgba(30, 87, 153, 0)), color-stop(19%, rgba(30, 87, 153, 0.66)), color-stop(29%, rgba(45, 70, 237, 1)), color-stop(100%, rgba(45, 70, 237, 0)))"
          }}
        />
        <div className="relative h-full z-10  flex flex-col px-8 py-8 md:py-24  justify-center items-center">
          <div className='flex-1 flex flex-col justify-center md:items-center'>
            {/* <h1 className="font-medium mb-4 text-gray-800  max-w-xxl  text-2xl md:text-3xl">
              <FormattedMessage
                id="gallery.intro.heading"
                description="Heading for the gallery introduction"
                defaultMessage="Welcome to Our World of"
              />
            </h1> */}
            <h1 className="mb-2 md:mb-4 md:text-gray-800  max-w-xxl leading-tight text-4xl md:text-6xl text-center font-bold"
              style={{
                fontSize: mediaquery ? 40 : 30,
                fontFamily: "Raleway"
                // fontWeight: 800,
              }}
            >
              <FormattedMessage
                description="Heading for the gallery introduction"
                defaultMessage="PERSONALIZED POSTERS"
              />
            </h1>
            {/* <h2 className="text-xl font-normal mb-4 text-gray-800 md:text-gray-400 max-w-xl text-left">
              <FormattedMessage
                id="gallery.intro.subheading"
                description="Subheading for the gallery introduction"
                defaultMessage="Discover templates that you love and customize it to your liking."
              />
            </h2> */}
          </div>

          {/* <span className='w-full flex justify-center' style={{ transform: "translateY(-100%)" }}>
            <TfiAngleDown className="text-4xl text-gray-400 animate-bounce" />
          </span> */}
          {/* <h4 className="text-xl font-medium mb-4 text-white max-w-xl">
            <FormattedMessage
              id="gallery.intro.subheading"
              description="Subheading for the gallery introduction"
              defaultMessage="We at Artsifai believe that art should be more than just a decorative piece. It is supposed to represent you and your personality, your interests and remind you of your favorite memories.
              This is why we offer a wide range of customizable art pieces that you can freely customize to your liking."
            />
          </h4> */}

        </div>
      </section>
      <div className='relative'>
        <div className=' top-0  ' style={{
          height: collapsed ? '20vh' : 'auto', overflow: 'hidden',
          maxWidth: '1000px',
          borderBottom: !collapsed ? 'none' : '1px solid #e5e5e5',
          // backgroundPositionY: collapsed ? '0%' : '100%',
          background: "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0.8828125) 35%, rgba(255,255,255,0) 100%);",
        }}>
          <section className="relative mx-auto max-w-[700px] p-8 text-center" style={{ fontFamily: "NunitoSans" }}>
            <p className="text-lg mb-4">
              <FormattedMessage
                id="gallery.intro.paragraph-1"
                description="First paragraph for the gallery introduction"
                defaultMessage="We at"
              />
              &nbsp;
              <b>
                <FormattedMessage
                  id="gallery.intro.paragraph-2"
                  description="First paragraph for the gallery introduction"
                  defaultMessage="Artsifai"
                />
              </b>
              &nbsp;
              <FormattedMessage
                id="gallery.intro.paragraph1"
                description="First paragraph for the gallery introduction"
                defaultMessage="believe that art should be more than just a decorative piece. It is supposed to represent you and your personality, your interests and remind you of your favorite memories. This is why we offer a wide range of customizable art pieces that you can freely adjust to your liking."
              />
            </p>
            <p className="text-lg mb-4">
              <FormattedMessage
                id="gallery.intro.paragraph2"
                description="Second paragraph for the gallery introduction"
                defaultMessage="Our collection includes a wide range of styles, from abstract and contemporary to classic and traditional, so you can find the perfect piece to complement your home or office. "
              />
              &nbsp;
              <FormattedMessage
                id="gallery.intro.paragraph3"
                description="Third paragraph for the gallery introduction"
                defaultMessage="With our customization options, you can make it"
              />
              &nbsp;
              <b>
                <FormattedMessage
                  id="gallery.intro.paragraph4"
                  description="Fourth paragraph for the gallery introduction"
                  defaultMessage=" truly your own."
                />
              </b>
            </p>
          </section>
          <Section classNameContainer='flex flex-col items-center justify-center' styleContainer={{ fontFamily: "NunitoSans" }}>
            <h3>
              <b>
                <FormattedMessage
                  defaultMessage='Create your art in 5 easy steps'
                  description='Gallery page header' />
              </b>
            </h3>
            <ol className='list-none pl-8 mx-auto max-w-md space-y-2 text-sm sm:text-base'>
              <li className='text-black list-decimal'><FormattedMessage defaultMessage="Explore the poster template gallery and choose a template you like." /></li>
              <li className='text-black list-decimal'><FormattedMessage defaultMessage="Upload your own image to create your poster." /></li>
              <li className='text-black list-decimal'><FormattedMessage defaultMessage="Adjust the image using the built-in editor (crop, resize, apply filters, etc.)." /></li>
              <li className='text-black list-decimal'><FormattedMessage defaultMessage="Select your preferred poster size and complete the process." /></li>
              <li className='text-black list-decimal'><b><FormattedMessage defaultMessage="If you want to, try a different template with the same image!" /></b></li>
            </ol>

          </Section>
        </div>
        <span className='w-full flex justify-center mt-8 cursor-pointer' style={{
          transform: collapsed ? "translateY(-100%)" : "translateY(-50%)",
          fontWeight: 600,
          transition: "transform 0.5s ease-in-out",
          background: "linear-gradient(0deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.8828125) 55%, rgba(255,255,255,0) 100%)",

        }}
          onClick={() => setCollapsed(!collapsed)}
        >
          {
            collapsed ?
              <FormattedMessage defaultMessage='Read more' description='Gallery page header' />
              :
              <FormattedMessage defaultMessage='Read less' description='Gallery page header' />
          }
        </span>
      </div>


      <Section widthContainer={1000}>
        {Object.entries(galleryData)
          .sort((a: any, b: any) => a[1].order - b[1].order)
          .map(([key, value]: any, index: number) => {
            const gallery = galleryData[key]
            if (gallery.name === "main-section") return null
            let translation: any = undefined
            try {
              console.log("Translations", translations, "Locale", locale, "Gallery", gallery.id)
              translation = translations[locale][gallery.id]
            } catch (e) {
              console.error("No translation found for gallery", gallery.id)
            }
            return <PublicGalleryPageSection description={translation} key={gallery.id} data={gallery} id={'gallery-' + index} />
          })}

      </Section>
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  let arr: any = await getGalleryPageData(FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION)
  if (!arr) arr = {}
  const { locale } = context

  // load translations from the database for the current locale
  const translationsRef = query(collection(getDB(), FIRESTORE_COLLECTION.TRANSLATIONS._), where("localityId", "==", locale))
  const translationsSnap = await getDocs(translationsRef)
  let translations = {}
  translationsSnap.forEach((doc) => {
    const data = doc.data() as DB_Translation
    data.date = null
    translations = {
      ...translations,
      [data.objectID]: data
    }
  })

  return {
    props: {
      galleryData: arr,
      translations: { [locale as string]: translations || null }
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}



export default GalleryPage_Public
