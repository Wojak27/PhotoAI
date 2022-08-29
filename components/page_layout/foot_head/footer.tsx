import React from 'react'
import style from '@styles/NavFoot.module.scss'

export default function Footer() {
  return (
    <div className={style.footerContainer}>
      <div className={style.headerFooter}>
        <div className={style.footerLeft}>
          <img
            src="/Artsifai_logo.svg"
            width={80}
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
              <li>FAQ</li>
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
