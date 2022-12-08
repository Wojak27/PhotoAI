import { FC, useState } from 'react'
import { US, SE, EU } from 'country-flag-icons/react/3x2'
import { useRouter } from 'next/router'
import { Drawer } from 'antd'
import { CloseButton } from 'react-bootstrap'

import { MenuItem } from '@/types/componentTypes'
import useMediaQuery from '@hooks/mediaquery'
import { ROUTER_PATH } from '@constants/routes'

// Styles
import style from '@styles/NavFoot.module.scss'
import {
  ArtBagIcon,
  ArtMagicIcon,
  ArtOutlineMenuIcon,
} from '@components/artsifai_design/artsifai_icons'
import { useAppSelector } from '@redux/store'
import Div from '@components/layout'
import { FiTruck } from 'react-icons/fi'
import { FaGrinStars, FaTruck } from 'react-icons/fa'
import { GiPartyPopper } from "react-icons/gi"

export default function Navbar() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const cartCount = useAppSelector(state => state.cart.count)
  const router = useRouter()
  const [visible, setVisible] = useState(false)

  const showDrawer = () => {
    setVisible(true)
  }
  const onClose = () => {
    setVisible(false)
  }

  const MENU_ITEMS: Array<MenuItem> = [
    {
      name: 'Home',
      route: ROUTER_PATH.HOME,
    },
    {
      name: 'Posters',
      route: ROUTER_PATH.GALLERY,
    },
    {
      name: 'About',
      route: ROUTER_PATH.ABOUT,
    },
  ]

  const onDrawerListClick = (route: string) => {
    router.push(route)
    onClose()
  }

  const [words, setWords] = useState([<>Truly personalized art <ArtMagicIcon /></>, <>Delivery in 3-5 days <FiTruck /></>, <>Allways free delivery 🥳🎉</>]);

  return (
    <>
      <aside className='z-40 px-4 text-white bg-black w-content:h-10 relative z-40 flex justify-center py-1'>
        <span style={{ maxWidth: "1700px", width: "100%" }} className="flex">
          <span className='flex flex-1 justify-start'></span>
          <span className='scroller'>
            <span>
              {
                words.map((word) => {
                  return <span>{word}</span>
                })
              }
            </span>
            <div className='absolute shadow-[0_0_20px_35px_rgba(0,0,0,1)] bg-black' style={{ left: "0", height: "30px", width: "1px" }}></div>
            <div className='absolute shadow-[0_0_20px_35px_rgba(0,0,0,1)] bg-black' style={{ right: "0", height: "30px", width: "1px" }}></div>
          </span>
          <span className='flex flex-1 justify-end items-center gap-1 cursor-pointer'>
            <SE style={{ height: "15px" }} />
            {
              isDesktop ?
                <>
                  <b>SWE</b>
                  <b>| &nbsp;SEK</b>
                </> : ""
            }
          </span>
        </span>
      </aside>
      <header className={`${style.navbarContainer} sticky z-30 px-2 bg-white border-b border-opacity-50 border-brand-500 -top-0 w-content:px-4`}>
        <nav style={{ maxWidth: "1700px", width: "100%" }} className="flex flex-row justify-between">

          <div
            className={style.navbarLeft}
            style={{
              cursor: 'pointer',
              display: 'flex',
              gap: '20px',
              alignContent: 'center',
            }}
            onClick={() => router.push(ROUTER_PATH.HOME)}
          >
            {!isDesktop && (
              <ArtOutlineMenuIcon
                onClick={showDrawer}
                style={{
                  cursor: 'pointer',
                  paddingLeft: '10px',
                  fontSize: '40px',
                }}
              />
            )}
            {
              isDesktop ?
                <>
                  <img
                    src="/Artsifai_logo.svg"
                    width={70}
                    height={50}
                    style={{
                      backgroundColor: 'white',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: 'SendFlowers',
                      fontSize: '35px',
                    }}
                  >
                    Artsifai
                  </span>
                </> : ""
            }
          </div>

          <section className={`${style.navbarMiddle} flex flex-row align-middle`}>
            {isDesktop ? (
              <span className={`${'flex flex-row gap-4 items-center'} ${style.navText}`} style={{
                fontFamily: "Arial"
              }}>
                {MENU_ITEMS.map((item: MenuItem, index: number) => {
                  return (
                    <span
                      key={index}
                      className={`${router.pathname === item.route ? 'underline' : ''
                        }`}
                      onClick={() => router.push(item.route)}
                    >
                      {item.name}
                    </span>
                  )
                })}
              </span>
            )
              : <img
                src="/Artsifai_logo.svg"
                width={70}
                height={50}
                style={{
                  backgroundColor: 'white',
                }}
              />
            }


          </section>

          <Div className={`flex flex-1 justify-end`} show={!router.asPath.includes("checkout")}>
            <Cart
              itemCount={cartCount ? cartCount : 0}
              onClick={() => router.push(ROUTER_PATH.CART)}
            />
          </Div>
        </nav>
      </header>

      <Drawer
        placement="left"
        onClose={onClose}
        visible={visible}
        closable={false}
        width={200}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
          onClick={onClose}
        >
          <CloseButton />
        </div>
        {MENU_ITEMS.map((item: MenuItem, index: number) => {
          return (
            <span key={index}>
              <span
                className={`${style.navTextColumn} ${router.pathname === item.route ? style.active : ''
                  }`}
                onClick={() => onDrawerListClick(item.route)}
              >
                {item.name}
              </span>
              <hr />
            </span>
          )
        })}
      </Drawer>
      {/* {process.env.NEXT_PUBLIC_ENV !== 'DEV' && (
        <div className={style.error}>
          <b>!!! Website under construction !!!</b>
        </div>
      )} */}
    </>
  )
}

const Cart: FC<{ itemCount: number; onClick: Function }> = ({
  itemCount,
  onClick,
}) => {
  return (
    <div className={style.cartContainer} onClick={() => onClick()}>
      <ArtBagIcon />
      {itemCount > 0 && (
        <span className={style.cartCount}>
          <b>{itemCount}</b>
        </span>
      )}
    </div>
  )
}
