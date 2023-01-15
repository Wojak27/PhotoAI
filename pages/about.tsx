import { NextPage } from 'next'
import styles from '@styles/Home.module.scss'

// Local imports
import { MaxWidth1200px } from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import style from '@styles/About.module.scss'
import Image from 'next/image'
import { Button } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { ArtGlobeIcon, ArtPlantIcon, ArtTruckIcon } from 'components/artsifai_design/artsifai_icons'
import { FormattedMessage } from 'react-intl'
import { FiInstagram, FiTruck } from 'react-icons/fi'
import { FaLeaf, FaTruck } from 'react-icons/fa'
import { TiLeaf } from 'react-icons/ti'
import { SiGumtree } from 'react-icons/si'

const About: NextPage = () => {
  const router = useRouter()
  return (
    <div className={style.container}>
      <MaxWidth1200px color='#E5E5E5'>
        <div className='h-[auto] flex'>
          <Image
            src="/about_us_image.png"
            objectFit='cover'
            width={1200}
            height={650}
          />
        </div>
      </MaxWidth1200px>
      <MaxWidth1200px>
        <div className={`${style.gridHeader} about-us-header`} style={{
          height: "150px",
        }}>
          <h3 style={{
            fontSize: "40px",
            padding: "50px",
            textAlign: "center",
          }}>
            <FormattedMessage
              id="about_us_header"
              defaultMessage="About Artsifai"
              description="About us header"
            />
          </h3>
        </div>
      </MaxWidth1200px>
      <MaxWidth1200px styleContainer={{ display: "flex", flexDirection: "column", alignItems: "center", width: "1000px" }} >

        <br />
        <div className='about-us-description'>
          <FormattedMessage
            id="about_us_description_1"
            defaultMessage="We’re a small company based in beautiful Norrköping, Sweden. Artsifai began with our love for creating personalized gifts for family and friends from photos of special moments together. Many times, we would spend hours designing our creations in design programs or put them together manually (yep, good old arts and crafts projects 😉). "
            description="About us description 1" />
        </div>
        <br />
        <br />
        <div className='about-us-description'>
          <FormattedMessage
            id='about_us_description_2'
            defaultMessage="When we moved into our first home, we wanted to make our wall art personal, but also be able to choose from styles we truly liked. In the process, Artsifai was born. With Artsifai, we want to give everyone the creative freedom to easily and quickly turn their memories of special moments into truly personalized, beautiful wall art."
            description="About us description 2" />
        </div>
        <br />
        <div className='about-us-description' style={{ textAlign: "center" }}>
          <a href='/gallery' style={{color:"black"}}>
          <FormattedMessage
            id='about_us_gallery_link'
            defaultMessage='See our gallery of inspiration here!'
            description="About us gallery link" />
          </a>
        </div>
        <br />
        <br />
        <div className='about-us-description' style={{ textAlign: "center" }}>
          <FormattedMessage
            id='about_us_description_3'
            defaultMessage='We’re so happy you found us - Let’s keep in touch on Instagram!'
            description="About us description 3" />
        </div>
        <br />
        <div style={{ display: "inline-flex", alignItems: "center", gap: "1em" }}>
          <FiInstagram size={40} />
          <a href="https://instagram.com/artsifai?igshid=YmMyMTA2M2Y=" target="_blank" rel="noreferrer">
            <FormattedMessage
              id='about_us_description_4'
              defaultMessage='@artsifai'
              description="About us description 4" />
          </a>
        </div>
        <br />
        <br />
        <hr style={{ color: "grey", width: "100%", maxWidth: "1000px" }} />
        <h3>
          <FormattedMessage
            id='about_us_description_5'
            defaultMessage='Company information'
            description="About us description 5" />
        </h3>
        <br />
        <div className='text-center'>
          <h4>
            Artsifai AB
          </h4>
          <div>
            Org. nr: 559375-7577
          </div>
          <br />
          <br />
          <div>
            <FormattedMessage
              id='about_us_description_6'
              defaultMessage='Do you have any feedback or questions?'
              description="About us description 6" />
            <br />
            <FormattedMessage
              id='about_us_description_7'
              defaultMessage=' Let us know '
              description="About us description 7" />

            &nbsp;
            <span>
              <a href="/support">
                <FormattedMessage
                  id='about_us_description_8'
                  defaultMessage='here'
                  description="About us description 8" />
              </a>
            </span>
            , <FormattedMessage
              id='about_us_description_9'
              defaultMessage='we love to hear from you!'
              description="About us description 9" />

          </div>
        </div>
        <br />
        <br />
        <div className="grid grid-cols-1 md:grid-cols-3 h-56 mb-10 gap-2 w-full">
          <div className='about-us-footer flex flex-col items-center justify-center gap-5 p-3'>
            <SiGumtree size={70} />
            <FormattedMessage
              id='about_us_footer_1'
              defaultMessage='FSC certified premium paper'
              description="About us footer 1" />
          </div>
          <div className='about-us-footer flex flex-col items-center justify-center gap-5 p-3'>
            <FiTruck size={70} />
            <FormattedMessage
              id='about_us_footer_2'
              defaultMessage='Always free shipping'
              description="About us footer 2" />
          </div>
          <div className='about-us-footer flex flex-col items-center  justify-center gap-3 p-3'>
            <TiLeaf size={70} />
            <span className='px-10 text-center'>
              <FormattedMessage
                id='about_us_footer_3'
                defaultMessage='Printed close to you to minimize transport emissions'
                description="About us footer 3" />
            </span>
          </div>
        </div>
      </MaxWidth1200px >
    </div >
  )
}

export default About
