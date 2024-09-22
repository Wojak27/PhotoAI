import React, { useState } from 'react'
import style from '@styles/NavFoot.module.scss'
import Link from 'next/link'
import { FormattedMessage } from 'react-intl'
import { Section } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

export default function Footer() {
  const [signupOpen, setSignupOpen] = useState(false)
  return (
    <div className={style.footerContainer} style={{ backgroundColor: 'rgb(51,51,51)' }}>
      <Section widthContainer={"900px"} styleContainer={{ backgroundColor: "transparent" }}>

        <div className='container pt-24'>
          <div className='flex flex-wrap md:flex-row flex-col items-center md:items-start justify-between gap-8'>
            <div className='col'>
              <div className="md:w-auto">
                <div className="row flex flex-row gap-16">
                  <div className="col">
                    <h2 className={style.h2}>
                      <FormattedMessage
                        defaultMessage="ARTSIFAI"
                        description="FIND OUT MORE link"
                      />
                    </h2>
                    <li>
                      <Link href='/' className='text-decoration-none hover:text-gray-700 text-white'>
                        <FormattedMessage
                          defaultMessage="Home"
                          description="Footer about link"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link href='/about' className='text-decoration-none hover:text-gray-700 text-white'>
                        <FormattedMessage
                          defaultMessage="About"
                          description="Footer about link"
                        />
                      </Link>
                    </li>


                    <li>
                      <a className='text-decoration-none ' href={'/sitemap.xml'} >
                        Sitemap
                      </a>
                    </li>
                  </div>
                  <div className="col">
                    <h2 className={style.h2}>
                      <FormattedMessage
                        defaultMessage="SUPPORT"
                        description="SUPPORT link"
                      /></h2>
                    <li>
                      <Link href={'/support'} className='text-white text-decoration-none text-decoration-none hover:text-gray-700' >
                        FAQ
                      </Link>
                    </li>

                    <li>
                      <Link href={'/support'} className='text-white text-decoration-none hover:text-gray-700'>
                        <FormattedMessage
                          defaultMessage="Contact Us"
                          description="Footer contact link"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link href='/gdpr_policy' className='text-white link text-decoration-none hover:text-gray-700'>
                        <FormattedMessage
                          defaultMessage="Privacy Policy"
                          description="Footer terms link"
                        />
                      </Link>
                    </li>
                    <li>
                      <Link href='/terms' className='text-white text-decoration-none hover:text-gray-700 link'>
                        <FormattedMessage
                          defaultMessage="Terms & Conditions"
                          description="Footer terms link"
                        />
                      </Link>
                    </li>
                  </div>
                </div>
              </div>
            </div>
            <div className='col'>
              <div
                style={{

                  width: '100%',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <span
                  style={{
                    width: '100%',
                    padding: '0 20px',
                    maxWidth: '1000px',
                    height: '1px',
                  }}
                ></span>
                <div
                  style={{
                    width: 'auto',
                    display: "inline-flex",
                  }}
                  className='md:gap-4 gap-1 flex-wrap mt-8 md:mt-0 justify-center md:justify-start'
                >
                  <img src="https://x.klarnacdn.net/payment-method/assets/badges/generic/klarna.svg" height={40} width={100} />
                  <img src="/Mastercard-logo.png" height={30} width={70} />
                  <img src="/visa_white_logo.png" height={20} width={100} style={{ objectFit: "contain" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`grid place-items-center p-20`}>
          Copyright (C) Artsifai AB 2024
        </div>
      </Section>
    </div>
  )
}
