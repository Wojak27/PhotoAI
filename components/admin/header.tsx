import Link from 'next/link'
import { signIn, signOut, useSession } from 'next-auth/react'
import styles from './header.module.css'
import style from '@styles/Admin.module.scss'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { MenuItem } from 'types/componentTypes'
import { AiOutlineMenu } from 'react-icons/ai'
import { Drawer } from 'antd'
import { CloseButton } from 'react-bootstrap'
import { ADMIN_CONSTANTS } from '@/constants/admin'
import style1 from '@styles/NavFoot.module.scss'

// The approach used in this component shows how to build a sign in and sign out
// component that works on pages which support both client and server side
// rendering, and avoids any flash incorrect content on initial page load.
export default function Header() {
  const { data: session, status } = useSession()
  const loading = status === 'loading'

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
      route: ADMIN_CONSTANTS.adminPath,
    },
    {
      name: 'Composition Creator',
      route: ADMIN_CONSTANTS.adminPath +"/composition_creator",
    },
    {
      name: 'Public composition gallery',
      route: ADMIN_CONSTANTS.adminPath+'/public_compositions',
    },
    {
      name: 'All compositions',
      route: ADMIN_CONSTANTS.adminPath+'/all_compositions',
    },
    {
      name: 'Create style',
      route: ADMIN_CONSTANTS.adminPath+'/create_style',
    },
    {
      name: 'Style list',
      route: ADMIN_CONSTANTS.adminPath+'/style_list',
    },
    {
      name: 'Landing page compositions',
      route: ADMIN_CONSTANTS.adminPath+'/landing_page_compositions',
    },
  ]

  const onDrawerListClick = (route: string) => {
    router.push(route)
    onClose()
  }

  return (
    <div className={style.pageContainer}>
      <noscript>
        <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
      </noscript>

      <div className={styles.signedInStatus}>
        <p
          className={`nojs-show ${
            !session && loading ? styles.loading : styles.loaded
          }`}
        >
          {!session && (
            <>
              <span className={styles.notSignedInText}>
                You are not signed in
              </span>
              <a
                href={`/api/auth/signin`}
                className={styles.buttonPrimary}
                onClick={(e) => {
                  e.preventDefault()
                  signIn()
                }}
              >
                Sign in
              </a>
            </>
          )}
          {session?.user && (
            <div>
              <AiOutlineMenu
                onClick={showDrawer}
                style={{ cursor: 'pointer', float: 'left' }}
                size={30}
              />
              {session.user.image && (
                <span
                  style={{
                    backgroundImage: `url('${session.user.image}')`,
                    marginLeft: '20px',
                  }}
                  className={styles.avatar}
                />
              )}
              <span
                className={styles.signedInText}
                style={{ marginLeft: '40px' }}
              >
                <small>Signed in as</small>
                <br />
                <strong>{session.user.email ?? session.user.name}</strong>
              </span>
              <a
                href={`/api/auth/signout`}
                className={styles.button}
                onClick={(e) => {
                  e.preventDefault()
                  signOut()
                }}
              >
                Sign out
              </a>
            </div>
          )}
        </p>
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
