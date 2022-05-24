import { useSignIn, useSignOut, useSession } from '@providers/auth_provider'
import { useRouter } from 'next/router'
import React, { FC, useState } from 'react'
import { AiOutlineMenu } from 'react-icons/ai'
import { Drawer } from 'antd'
import { CloseButton } from 'react-bootstrap'

// Local imports
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/admin'
import { MenuItem } from '@/types/componentTypes'

// Styles
import style1 from '@styles/NavFoot.module.scss'
import styles from './header.module.css'
import style from '@styles/Admin.module.scss'

// The approach used in this component shows how to build a sign in and sign out
// component that works on pages which support both client and server side
// rendering, and avoids any flash incorrect content on initial page load.
const Header: FC<{ drawerButton?: React.ReactNode }> = ({ drawerButton }) => {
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
      route: ADMIN_BASE_PATH,
    },
    {
      name: 'Inspiration Creator',
      route: ADMIN_PATHS.INSPIRATION_CREATOR,
    },
    {
      name: 'Public inspiration gallery',
      route: ADMIN_PATHS.PUBLIC_INSPIRATIONS_GALLERY,
    },
    {
      name: 'All inspirations',
      route: ADMIN_PATHS.ALL_INSPIRATIONS,
    },
    {
      name: 'Create style',
      route: ADMIN_PATHS.CREATE_STYLE,
    },
    {
      name: 'Style list',
      route: ADMIN_PATHS.STYLE_LIST,
    },
    {
      name: 'Landing page inspirations',
      route: ADMIN_PATHS.LANDING_PAGE_INSPIRATIONS,
    },
  ]

  const onDrawerListClick = (route: string) => {
    router.push(route)
    onClose()
  }

  const user = useSession()
  const signOut = useSignOut()
  console.log('user', user)

  return (
    <div className={style.pageContainer}>
      <noscript>
        <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
      </noscript>

      <div className={styles.signedInStatus}>
        <span className={`nojs-show ${!user ? styles.loading : styles.loaded}`}>
          {user && (
            <div style={{ position: 'relative' }}>
              <AiOutlineMenu
                onClick={showDrawer}
                style={{ cursor: 'pointer', float: 'left' }}
                size={30}
              />

              <span
                className={styles.signedInText}
                style={{ marginLeft: '40px' }}
              >
                <small>Signed in as</small>
                <br />
                <strong> {user.displayName}</strong>
              </span>
              <span
                className={styles.button}
                onClick={(e) => {
                  e.preventDefault()
                  signOut()
                }}
              >
                Sign out
              </span>
              {drawerButton}
            </div>
          )}
        </span>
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
                  className={`${style1.navTextColumn} ${
                    router.pathname === item.route ? style1.active : ''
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
      </div>
    </div>
  )
}

export default Header
