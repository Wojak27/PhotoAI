import { useSignOut, useSession } from '@providers/auth_provider'
import { useRouter } from 'next/router'
import React, { FC, useState } from 'react'

// Styles
import style1 from '@styles/NavFoot.module.scss'
import styles from './header.module.css'
import style from '@styles/Admin.module.scss'
import { Button } from 'components/artsifai_design'
import {  ArtSignOutIcon } from 'components/artsifai_design/artsifai_icons'

// The approach used in this component shows how to build a sign in and sign out
// component that works on pages which support both client and server side
// rendering, and avoids any flash incorrect content on initial page load.
const Header: FC<{ drawerButton?: React.ReactNode }> = ({ drawerButton }) => {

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
            <div style={{ position: 'relative' }}>

              <span
                className={styles.signedInText}
                style={{ marginLeft: '40px' }}
              >
                <small>Signed in as</small>
                <br />
                <strong> {user.displayName}</strong>
              </span>
              <Button
                type="success"
                onClick={signOut}
                style={{ float: 'right' }}
              >
                Sign out &nbsp;
                <ArtSignOutIcon size={20} />
              </Button>
              {drawerButton}
            </div>
          )}
        </span>
      </div>
    </div>
  )
}

export default Header
