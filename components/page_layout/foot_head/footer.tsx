import React from 'react'
import style from '@styles/NavFoot.module.scss'
import Link from 'next/link'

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
            margin: '50px',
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
        <div className={style.searchContainer}>
          <input type="text" placeholder="Search" className={style.search} />
          <div className={style.buttonContainer}>
            <div className={style.button}>Search</div>
          </div>
        </div>
      </div>
      <div className={style.footer}>
        <div className="container">
          <div className="row">
            <div className="col">
              <h2 className={style.h2}>FIND OUT MORE</h2>
              <li>About</li>
              <li>Sustainability</li>
              <li>Comunity hub</li>
              <li>Careers</li>
              <li>Reviews</li>
            </div>
            <div className="col">
              <h2 className={style.h2}>HELP & SUPPORT</h2>
              <li>Quality</li>
              <li>
                <Link href={'/support'}>FAQ</Link>
              </li>
              <li>Contact</li>
              <li>Press</li>
            </div>
          </div>
        </div>
      </div>
      <div className={style.footerFooter}></div>
    </div>
  )
}
