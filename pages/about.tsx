import { NextPage } from 'next'
// Local imports
import { Section } from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import style from '@styles/About.module.scss'
import Image from 'next/legacy/image'
import { FormattedMessage } from 'react-intl'
import { FiInstagram, FiTruck } from 'react-icons/fi'
import { TiLeaf } from 'react-icons/ti'
import { SiGumtree } from 'react-icons/si'
import Link from 'next/link'
import LandingFeatures from '@components/page_sections/Landing_Features'
import { ROUTER_PATH } from '@constants/routes'

const About: NextPage = () => {
  return (
    <div className={style.container}>
      <Section classNameBackground='bg-[#E5E5E5] '>
        <div className='h-[auto] flex'>
          <Image
            src="/20240915_About Us_Header.jpg"
            alt="About us header"
            style={{ objectFit: 'cover' }}
            width={1200}
            height={650}
          />
        </div>
      </Section>
      <Section>
        <div className={`${style.gridHeader} about-us-header`} style={{
          height: "150px",
        }}>
          <h2 style={{
            padding: "50px",
            textAlign: "center",
          }} className='text-3xl font-semibold'>
            <FormattedMessage
              defaultMessage="About Artsifai"
              description="About us header"
            />
          </h2>
        </div>
      </Section>
      <Section styleContainer={{ display: "flex", flexDirection: "column", alignItems: "center", width: "1000px" }} >
        <div className='about-us-description'>
          <FormattedMessage
            defaultMessage="At Artsifai, we believe that every photo tells a story, and every story deserves to be beautifully displayed. We've made it our mission to transform your cherished memories into stunning, personalized wall art."
            description="About us description 1" />
        </div>
        <br />
        <br />
        <h2 style={{
          padding: "30px",
          textAlign: "center",
        }} className='text-3xl font-semibold'>
          <FormattedMessage
            defaultMessage="Our Journey"
            description="About us header"
          />
        </h2>
        <div className='about-us-description'>
          <FormattedMessage
            defaultMessage="Artsifai was born from a simple love: creating heartfelt, personalized gifts for our loved ones. We spent countless hours perfecting designs, determined to capture the essence of special moments shared with family and friends. But we knew there had to be a better way—a way to make this creative process faster, simpler, and accessible to everyone."
            description="About us description 2" />
        </div>
        <div className='about-us-description'>
          <FormattedMessage
            defaultMessage="That's when Artsifai came to life. We've developed a platform that empowers you to turn your photos into unique, stylish wall art effortlessly. No design experience? No problem. Our intuitive system guides you from concept to print in just minutes, ensuring that your memories are showcased in the most beautiful way possible."
            description="About us description 2" />
        </div>
        <br />
        <h2 style={{
          padding: "50px",
          textAlign: "center",
        }} className='text-3xl font-semibold'>
          <FormattedMessage
            defaultMessage="Our Styles"
            description="About us header"
          />
        </h2>
        <div className='about-us-description'>
          <FormattedMessage
            defaultMessage="Our poster styles are inspired by a blend of Scandinavian elegance, natural beauty, and global adventures. We offer a carefully curated collection that breathes life into your memories and complements your unique visual story."
            description="About us description 2" />
        </div>
        <div className='about-us-description'>
          <FormattedMessage
            defaultMessage="Each style is crafted to be a gentle frame for your visual narrative, enhancing without overshadowing. They're designed to elevate your photos, whether you're showcasing the quiet grandeur of a landscape or the intimate joy of a family gathering."
            description="About us description 2" />
        </div>
        <br />
        <div className='about-us-description flex justify-center'>
          <FormattedMessage
            defaultMessage="At Artsifai, we provide the canvas; your photos paint the masterpiece."
            description="About us description 2" />
        </div>
        <h2 style={{
          padding: "50px",
          textAlign: "center",
        }} className='text-3xl font-semibold'>
          <FormattedMessage
            defaultMessage="Ready to create your own art piece?"
            description="About us header"
          />
        </h2>
        <div className='artsifai-primary-bg rounded-lg  py-4 px-8 max-w-sm text-xl' style={{ textAlign: "center" }}>
          <Link href={ROUTER_PATH.GALLERY} passHref className='text-white'>
            <FormattedMessage
              defaultMessage='Get Started!'
              description="About us gallery link" />
          </Link>
        </div>
        <br />
        <br />
        <div className='about-us-description' style={{ textAlign: "center" }}>
          <FormattedMessage
            defaultMessage='We’re so happy you found us - Let’s keep in touch on Instagram!'
            description="About us description 3" />
        </div>
        <br />
        <div style={{ display: "inline-flex", alignItems: "center", gap: "1em" }}>
          <FiInstagram size={40} />
          <a href="https://instagram.com/artsifai?igshid=YmMyMTA2M2Y=" target="_blank" rel="noreferrer">
            <FormattedMessage
              defaultMessage='@artsifai'
              description="About us description 4" />
          </a>
        </div>
        <br />
        <br />

      </Section >
      <Section classNameBackground='bg-[#E5E5E5]'>
        <LandingFeatures />
      </Section>
      <Section >
        <h2 style={{
          paddingBottom: "30px",
          paddingTop: "50px",
          textAlign: "center",
        }} className='text-3xl font-semibold'>
          <FormattedMessage
            defaultMessage='Company information'
            description="About us description 5" />
        </h2>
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
              defaultMessage='Do you have any feedback or questions?'
              description="About us description 6" />
            <br />
            <FormattedMessage
              defaultMessage=' Let us know '
              description="About us description 7" />

            &nbsp;
            <span className='underline'>
              <Link href='/support' passHref legacyBehavior>
                <a>
                  <FormattedMessage
                    defaultMessage='here'
                    description="About us description 8" />
                </a>
              </Link>
            </span>
            , <FormattedMessage
              defaultMessage='we love to hear from you!'
              description="About us description 9" />

          </div>
        </div>
        <br />
        <br />
      </Section>
    </div >
  )
}

export default About
