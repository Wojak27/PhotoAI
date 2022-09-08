import { setAcceptGDPR, setDenyGDPR } from '@redux/reducers/GDPR.slice'
import { Modal } from 'antd'
import React, { FC, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { Button } from '@components/artsifai_design'
import Link from 'next/link'
import { useRouter } from 'next/router'

const GDPRProvider = ({ children }: { children: any }) => {
  const hasAccepted = useSelector((state: any) => state.gdpr.accept)
  const [showModal, setShowModal] = useState<boolean>(false)

  const onAccept = () => {
    setShowModal(false)
    setAcceptGDPR()
  }
  const onDeny = () => {
    setShowModal(false)
    setDenyGDPR()
  }

  const router = useRouter()

  useEffect(() => {
    if (!!hasAccepted) return
    if (router.pathname.includes("print")) return
    setTimeout(() => {
      setShowModal(true)
    }, 3000)

  }, [hasAccepted])

  return (
    <>
      {children}
      <GDPRComponent onDeny={onDeny} onAccept={onAccept} show={showModal} />
    </>
  )
}

const GDPRComponent: FC<{
  onDeny: () => void
  onAccept: () => void
  show: boolean
}> = ({ onDeny, onAccept, show }) => {
  return (
    <div className={`${styles.gdprContainer} ${show ? styles.active : ''}`}>
      <span className={`${styles.gdprText}`}>
        This site uses cookies to improve the user experience. By your continued use of this site you accept such use.

      </span>
      <div className={`${styles.gdprButtons}`}>
        <a href={'/gdpr_policy'} style={{ color: "#ffffff" }}>Learn more</a>
        <Button type="light" onClick={onAccept} fontSize={16} style={{
          padding: "13px 22px",
          fontWeight: "800",
        }}>
          Okay
        </Button>
      </div>
    </div>
  )
}

export default GDPRProvider
