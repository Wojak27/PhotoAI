import { setAcceptGDPR, setDenyGDPR } from '@redux/reducers/GDPR.slice'
import { Modal } from 'antd'
import React, { FC, useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { Button } from '@components/artsifai_design'
import Link from 'next/link'

const GDPRProvider = ({ children }: { children: any }) => {
  const hasAccepted = useSelector((state: any) => state.gdpr.accepted)
  const [showModal, setShowModal] = useState<boolean>(false)

  const onAccept = () => {
    setShowModal(false)
    setAcceptGDPR()
  }
  const onDeny = () => {
    setShowModal(false)
    setDenyGDPR()
  }

  useEffect(() => {
    if (!hasAccepted) {
      setTimeout(() => {
        setShowModal(true)
      }, 3000)
    }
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
        Please accept our coockies policy. Read more &nbsp;
        <Link href={'/gdpr_policy'}>here</Link>
      </span>
      <div className={`${styles.gdprButtons}`}>
        <Button type="primary" onClick={onDeny}>
          Deny
        </Button>
        <Button type="light" onClick={onAccept}>
          Accept
        </Button>
      </div>
    </div>
  )
}

export default GDPRProvider
