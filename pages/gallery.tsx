import { GetStaticPropsContext, NextPage } from 'next'

import { FIRESTORE_COLLECTION } from '@backend_constants'
import { TfiAngleDown } from 'react-icons/tfi'

// Styles
import styles from '@styles/Gallery.module.scss'
import { PublicGalleryPageSection } from 'components/gallery_section'
import { getGalleryPageData } from '@functions/gallery'
import { FormattedMessage } from 'react-intl'
import { Section } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

const GalleryPage_Public: NextPage<{ galleryData: any }> = ({ galleryData }) => {
  return (
    <div className={`${styles.container}`} id='public-page-container'>
      <section className="relative mx-auto max-w-[1700px] h-[100vh] w-full overflow-hidden" style={{ fontFamily: "NunitoSans" }}>
        <div
          className="absolute inset-0 h-full w-full bg-cover bg-center z-0  bg-gradient-to-l from-transparent to-white flex flex-col p-8 blur-sm md:blur-none"
          style={{ backgroundImage: 'url("/20230106_Gallery_Page_Header_People1.jpg")', maskPosition: "0 0", maskImage: "gradient(linear, left top, left bottom, color-stop(0%, rgba(30, 87, 153, 0)), color-stop(19%, rgba(30, 87, 153, 0.66)), color-stop(29%, rgba(45, 70, 237, 1)), color-stop(100%, rgba(45, 70, 237, 0)))" }}
        />
        <div className="relative h-full z-10 bg-gradient-to-b from-transparent to-white via flex flex-col px-8 py-24 justify-center items-start">
          <div className='flex-1 flex flex-col justify-center md:items-start'>
            <h1 className="font-medium mb-4 text-gray-800  max-w-xxl  text-2xl md:text-3xl">
              <FormattedMessage
                id="gallery.intro.heading"
                description="Heading for the gallery introduction"
                defaultMessage="Welcome to Our World of"
              />
            </h1>
            <h1 className="font-medium mb-4 md:text-gray-800  max-w-xxl leading-tight text-4xl md:text-6xl text-left">
              <FormattedMessage
                id="gallery.intro.heading1"
                description="Heading for the gallery introduction"
                defaultMessage="Poster Templates"
              />
            </h1>
            <h2 className="text-xl font-normal mb-4 text-gray-800 md:text-gray-400 max-w-xl text-left">
              <FormattedMessage
                id="gallery.intro.subheading"
                description="Subheading for the gallery introduction"
                defaultMessage="Discover templates that you love and customize it to your liking."
              />
            </h2>
          </div>

          <span className='w-full flex justify-center' style={{ transform: "translateY(-100%)" }}>
            <TfiAngleDown className="text-4xl text-gray-400 animate-bounce" />
          </span>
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
      <Section className_Container='flex flex-col items-center justify-center' style_Container={{ fontFamily: "NunitoSans" }}>
        <h3>
          <b>
            <FormattedMessage
              defaultMessage='Create your art in 5 easy steps'
              description='Gallery page header' />
          </b>
        </h3>
        <ol className='list-decimal'>
          <li className='text-black list-decimal'><FormattedMessage defaultMessage="Explore the poster template gallery and choose a template you like." /></li>
          <li className='text-black list-decimal'><FormattedMessage defaultMessage="Upload your own image to create your poster." /></li>
          <li className='text-black list-decimal'><FormattedMessage defaultMessage="Adjust the image using the built-in editor (crop, resize, apply filters, etc.)." /></li>
          <li className='text-black list-decimal'><FormattedMessage defaultMessage="Select your preferred poster size and complete the process." /></li>
          <li className='text-black list-decimal'><u><b><FormattedMessage defaultMessage="If you want to, try a different template with the same image!" /></b></u></li>
        </ol>

      </Section>

      {Object.entries(galleryData)
        .sort((a: any, b: any) => a[1].order - b[1].order)
        .map(([key, value]: any, index: number) => {
          const gallery = galleryData[key]
          return <PublicGalleryPageSection key={gallery.id} data={gallery} id={'gallery-' + index} />
        })}
    </div>
  )
}

export async function getStaticProps(context: GetStaticPropsContext) {
  let arr: any = await getGalleryPageData(FIRESTORE_COLLECTION.TEMPLATES.PAGES.PUBLIC_COLLECTION)
  if (!arr) arr = {}
  // console.log('arr', arr)

  return {
    props: {
      galleryData: arr,
    }, // will be passed to the page component as props
    revalidate: 60,
  }
}



export default GalleryPage_Public
