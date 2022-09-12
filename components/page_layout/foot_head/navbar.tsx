import { FC, useState } from 'react'
import { useSelector } from 'react-redux'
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
  ArtOutlineMenuIcon,
} from '@components/artsifai_design/artsifai_icons'

export default function Navbar() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const cartCount = useSelector((state: any) => state.cart.count)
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
      name: 'Gallery',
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

  return (
    <div
      style={{
        // position: 'fixed',
        zIndex: '100',
        width: '100vw',
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e5e5',
      }}
    >
      <klarna-placement
        data-key="top-strip-promotion-auto-size"
        data-locale="en-IE"
        data-theme="dark"
      ></klarna-placement>
      <div
        style={{
          paddingLeft: router.pathname.includes('edit') ? '20px' : '0',
          paddingRight: router.pathname.includes('edit') ? '20px' : '0',
          maxWidth: router.pathname.includes('edit') ? '100%' : '1000px',
          margin: '0 auto',
          transition: 'all 0.2s ease-in-out 0s',
        }}
      >
        <div className={style.navbarContainer}>
          <div className={style.navbarLeft}>
            {isDesktop && (
              <span className={`${'flex-row'} ${style.navText}`}>
                {MENU_ITEMS.map((item: MenuItem, index: number) => {
                  return (
                    <span
                      key={index}
                      className={`${'flex-row'} ${style.navText} ${
                        router.pathname === item.route ? style.active : ''
                      }`}
                      onClick={() => router.push(item.route)}
                    >
                      {item.name}
                    </span>
                  )
                })}
              </span>
            )}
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
          </div>
          <div
            className={style.navbarMiddle}
            style={{
              cursor: 'pointer',
              display: 'flex',
              gap: '20px',
              alignContent: 'center',
            }}
            onClick={() => router.push(ROUTER_PATH.HOME)}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img src="/Artsifai_logo.svg" height={45} width={60} />
            </div>
            <span
              style={{
                fontFamily: 'SendFlowers',
                color: 'rgb(151 151 151)',
                fontSize: '40px',
              }}
            >
              Artsifai
            </span>
          </div>
          <div className={style.navbarRight}>
            <Cart
              itemCount={cartCount ? cartCount : 0}
              onClick={() => router.push(ROUTER_PATH.CART)}
            />
          </div>
        </div>
      </div>

      <Drawer
        placement="left"
        onClose={onClose}
        visible={visible}
        closable={false}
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
                className={`${style.navTextColumn} ${
                  router.pathname === item.route ? style.active : ''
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
      {process.env.NEXT_PUBLIC_ENV !== 'DEV' && (
        <div className={style.error}>
          <b>!!! Website under construction !!!</b>
        </div>
      )}
    </div>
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
