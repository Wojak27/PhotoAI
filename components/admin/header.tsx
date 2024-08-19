import { useSignIn, useSignOut, useSession } from '@providers/auth_provider'
import { useRouter } from 'next/router'
import React, { FC, useState } from 'react'
import { Drawer } from 'antd'
import { CiDiscount1 } from 'react-icons/ci'
import { CloseButton } from 'react-bootstrap'
import Image from 'next/image'

// Local imports
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/admin'
import { MenuItem } from '@/types/componentTypes'

// Styles
import style1 from '@styles/NavFoot.module.scss'
import styles from './header.module.css'
import style from '@styles/Admin.module.scss'
import { Button } from 'components/artsifai_design'
import { ArtOutlineMenuIcon, ArtSignOutIcon } from 'components/artsifai_design/artsifai_icons'
import { BiHomeAlt } from 'react-icons/bi'
import { BsCartCheck, BsGrid3X3Gap, BsGrid3X3GapFill, BsImages } from 'react-icons/bs'
import { RiPagesFill, RiPagesLine } from 'react-icons/ri'
import { FaRegImages } from 'react-icons/fa'
import { MdOutlineSpaceDashboard } from 'react-icons/md'
import { IoCreateOutline, IoSettingsOutline } from 'react-icons/io5'
import { GrMoney } from 'react-icons/gr'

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
      name: <span className='flex items-baseline'><MdOutlineSpaceDashboard /> &nbsp; Dashboard</span>,
      route: ADMIN_BASE_PATH,
    },
    {
      name: <span className='flex items-baseline'><IoCreateOutline /> &nbsp; Template Creator</span>,
      route: ADMIN_PATHS.INSPIRATION_CREATOR,
    },
    {
      name: <span className='flex items-baseline'><BsGrid3X3Gap /> &nbsp; Public Templates Gallery</span>,
      route: ADMIN_PATHS.PUBLIC_INSPIRATIONS_GALLERY,
    },
    {
      name: <span className='flex items-baseline'><BsImages /> &nbsp; All Templates</span>,
      route: ADMIN_PATHS.ALL_INSPIRATIONS,
    },
    {
      name: <span className='flex items-baseline'><RiPagesFill /> &nbsp; Style List</span>,
      route: ADMIN_PATHS.STYLE_LIST,
    },
    // {
    //   name: <span className='flex items-baseline'><RiPagesLine /> &nbsp; Landing page</span>,
    //   route: ADMIN_PATHS.LANDING_PAGE_INSPIRATIONS,
    // }, 
    {
      name: <span className='flex items-baseline'><BsCartCheck /> &nbsp; Orders</span>,
      route: ADMIN_PATHS.ORDERS,
    },
    {
      name: <span className='flex items-baseline'><FaRegImages /> &nbsp; Backgrounds</span>,
      route: ADMIN_PATHS.BACKGROUND,
    },
    {
      name: <span className='flex items-baseline'><CiDiscount1 /> &nbsp; Discounts</span>,
      route: ADMIN_PATHS.DISCOUNTS,
    },
    {
      name: <span className='flex items-baseline'><GrMoney /> &nbsp; Prices</span>,
      route: ADMIN_PATHS.PRICES,
    },
    {
      name: <span className='flex items-baseline'><IoSettingsOutline /> &nbsp; Settings</span>,
      route: ADMIN_PATHS.SETTINGS,
    },
  ]

  const onDrawerListClick = (route: string) => {
    router.push(route)
    onClose()
  }

  const user = useSession()
  const signOut = useSignOut()

  return (
    <div className={style.pageContainer}>
      <noscript>
        <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
      </noscript>

      <div className={styles.signedInStatus}>
        <span className={`nojs-show ${!user ? styles.loading : styles.loaded}`}>
          {user && (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <ArtOutlineMenuIcon
                onClick={showDrawer}
                style={{ cursor: 'pointer', marginRight: '20px' }}
                size={30}
              />

              {user.photoURL && (
                <div style={{ marginRight: '10px' }}>
                  <Image
                    src={user.photoURL}
                    alt="User profile"
                    width={40}
                    height={40}
                    style={{ borderRadius: '50%' }}
                  />
                </div>
              )}

              <span className={styles.signedInText}>
                <strong>{user.displayName}</strong>
              </span>

              <div style={{ marginLeft: 'auto' }}>
                <Button
                  type="success"
                  onClick={signOut}
                >
                  Sign out &nbsp;
                  <ArtSignOutIcon size={20} />
                </Button>
              </div>

              {drawerButton}
            </div>
          )}
        </span>
        <Drawer
          placement="left"
          onClose={onClose}
          open={visible}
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
                  className={`${style1.navTextColumn} ${router.pathname === item.route ? style1.active : ''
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
