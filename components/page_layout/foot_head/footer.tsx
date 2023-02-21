import React from 'react'
import style from '@styles/NavFoot.module.scss'
import Link from 'next/link'
import { FormattedMessage } from 'react-intl'

export default function Footer() {
  return (
    <div className={style.footerContainer}>
      <div
        style={{
          backgroundColor: 'white',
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
            borderTop: '1px solid #ccc',
          }}
        ></span>
        <div
          style={{
            border: '1px solid #dedad7',
            width: 'auto',
            padding: '10px 30px',
            margin: '50px',
          }}
        >
          <klarna-placement
            data-key="footer-promotion-auto-size"
            data-locale="en-SE"
          ></klarna-placement>
        </div>
      </div>
      <div className={style.headerFooter}>
        <div className={style.footerLeft}>
          <img
            src="/Artsifai_logo.svg"
            width={80}
            height={60}
            style={{
              backgroundColor: 'white',
            }}
          />
          <h1 style={{ fontFamily: 'SendFlowers' }}>Artsifai</h1>
        </div>
      </div>
      <div className={style.footer}>
        <div className="container">
          <div className="row">
            <div className="col">
              <h2 className={style.h2}>
                <FormattedMessage
                  defaultMessage="FIND OUT MORE"
                  description="FIND OUT MORE link"
                />
              </h2>
              <li>
                <Link href='/about' className='text-white' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="About"
                      description="Footer about link"
                    />
                  </a>
                </Link>
              </li>
              <li>
                <Link href='/gdpr_policy' className='text-white link' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="GDPR"
                      description="Footer terms link"
                    />
                  </a>
                </Link>
              </li>
              <li>
                <Link href='/terms' className='text-white link' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="Terms and Conditions"
                      description="Footer terms link"
                    />
                  </a>
                </Link>
              </li>
              <li>
                <a className='text-decoration-none hover:text-gray-700' href={'/sitemap.xml'} >
                  Sitemap
                </a>
              </li>
              {/* <li>Sustainability</li>
              <li>Comunity hub</li>
              <li>Careers</li>
              <li>Reviews</li> */}
            </div>
            <div className="col">
              <h2 className={style.h2}>
                <FormattedMessage
                  defaultMessage="HELP & SUPPORT"
                  description="HELP & SUPPORT link"
                /></h2>
              <li>
                <Link href={'/support'} className='text-white' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="Quality"
                      description="Footer quality link"
                    />
                  </a>
                </Link>
              </li>
              <li>
                <Link href={'/support'} className='text-white text-decoration-none' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    FAQ
                  </a>
                </Link>
              </li>
              <li>
                <Link href={'/support'} className='text-white' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="Contact"
                      description="Footer contact link"
                    />
                  </a>
                </Link>
              </li>
              <li>
                <Link href={'/support'} className='text-white' passHref legacyBehavior>
                  <a className='text-decoration-none hover:text-gray-700'>
                    <FormattedMessage
                      defaultMessage="Press"
                      description="Footer press link"
                    />
                  </a>
                </Link>
              </li>
            </div>
          </div>
        </div>
      </div>
      <div className={style.footerFooter}></div>
    </div>
  )
}
