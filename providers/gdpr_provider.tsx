import {
  GDPRQuestion,
  GDPRQuestionsObject,
  setAcceptGDPR,
} from '@redux/reducers/GDPR.slice'
import React, { FC, useEffect, useState } from 'react'
import styles from '@styles/ArtsifaiDesign.module.scss'
import { Button } from 'components/artsifai_design'
import { useRouter } from 'next/router'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { MaxWidth1200px } from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import { ArtOutlineCheckCircle } from 'components/artsifai_design/artsifai_icons'
import { ACTIONS_GDPR } from '@redux/actions'
import Div from 'components/layout'
import { FormattedMessage } from 'react-intl'
import { setAcceptNecessaryGDPR } from '../redux/reducers/GDPR.slice'
import { event as ev } from 'nextjs-google-analytics'
import store from '@redux/store'

const GDPRProvider = ({ children }: { children: any }) => {
  const hasAccepted = useAppSelector((state) => state.gdpr.accepted)
  const [showModal, setShowModal] = useState<boolean>(false)

  const onAccept = () => {
    setTimeout(() => {
      setShowModal(false)
    }, 300)
    setAcceptGDPR()
  }
  const onAcceptNecessary = () => {
    setShowModal(false)
    setAcceptNecessaryGDPR()
  }

  const router = useRouter()

  useEffect(() => {
    console.log("has accepted: ", hasAccepted)
    if (typeof hasAccepted !== 'boolean') return
    if (hasAccepted === true) return
    if (router.pathname.includes('print')) return
    if (hasAccepted === false) {
      setTimeout(() => {
        setShowModal(true)
      }, 1000)
    }
  }, [hasAccepted])

  function isPageExcluded() {
    const excludedPages = ['/gdpr_policy', '/print']
    for (let i = 0; i < excludedPages.length; i++) {
      if (router.pathname.includes(excludedPages[i])) {
        return true
      }
    }
    return false
  }

  return (
    <>
      {children}
      {
        <GDPRComponent
          onAcceptNecessary={onAcceptNecessary}
          onAccept={onAccept}
          show={isPageExcluded() ? false : showModal}
        />
      }
    </>
  )
}

const GDPRComponent: FC<{
  onAcceptNecessary: () => void
  onAccept: () => void
  show: boolean
}> = ({ onAcceptNecessary, onAccept, show }) => {
  // const [learnMorePressed, setLearnMorePressed] = useState<boolean>(false)
  // const dispatch = useAppDispatch()
  // const gdprQuestions: GDPRQuestionsObject = useAppSelector(state => state.gdpr.questions)

  // const [someChecked, setSomeChecked] = useState<boolean>(false)
  // const handleChecked = (id: number, value: boolean) => {

  //   dispatch({
  //     type: ACTIONS_GDPR.QUESTION_CHANGED,
  //     payload: {
  //       id: id,
  //       newValue: !value
  //     }
  //   })
  // }

  // useEffect(() => {
  //   if (!gdprQuestions) return
  //   let l = false;
  //   const list = Object.values(gdprQuestions)
  //   for (let i = 0; i < list.length; i++) {
  //     if (list[i].checked) {
  //       l = true
  //       break
  //     }
  //   }
  //   setSomeChecked(l)

  // }, [gdprQuestions])

  return (
    (
      <Div
        show={show}
        className={`${styles.gdprBackdrop} ${styles.bgactive} transition-all`}
      >
        <div
          className={`${styles.gdprContainer} ${
            show ? styles.active : ''
          } transition-all`}
        >
          <div className={`${styles.gdprShadow} transition-all`} />
          <div className={`${styles.gdprShadow2} transition-all`} />
          <div
            className={`relative h-full grid place-items-center ${styles.gdprContentContainer} transition-all`}
          >
            <MaxWidth1200px
              classNameBackground={`${styles.hoverComponent}`}
              classNameContainer={`${styles.hoverComponentContainer} transition-all`}
            >
              <div className={`${styles.gdprHeader}`}>
                <div className={`${styles.gdprText}`} style={{ flex: '3' }}>
                  <span>
                    <FormattedMessage
                      defaultMessage="This website uses cookies to deliver the best possible experience to you. Some cookies are necessary for the functionality of our service. When you allow all cookies, you help us improve our website through statistics. You can read more in our"
                      description={'GDPR text'}
                      id={'gdpr.text'}
                    />
                    &nbsp;
                    <b>
                      <a href={'/gdpr_policy'} style={{ color: '#ffffff' }}>
                        <FormattedMessage
                          defaultMessage=" Privacy Policy."
                          description={'GDPR text'}
                          id={'gdpr.text2'}
                        />
                      </a>
                    </b>
                  </span>
                </div>
                <div className={`${styles.gdprButtons}`} style={{ flex: '2' }}>
                  <Button
                    type="light-outline"
                    onClick={onAcceptNecessary}
                    fontSize={16}
                    style={{
                      padding: '13px 22px',
                      fontWeight: '800',
                    }}
                  >
                    <FormattedMessage
                      defaultMessage="Accept necessary"
                      description={'GDPR accept selected'}
                      id={'gdpr.accept.selected'}
                    />
                  </Button>
                  <Button
                    type="light"
                    onClick={onAccept}
                    fontSize={16}
                    style={{
                      padding: '13px 22px',
                      fontWeight: '800',
                    }}
                  >
                    <FormattedMessage
                      defaultMessage="Accept all"
                      description={'GDPR accept all'}
                      id={'gdpr.accept.all'}
                    />
                  </Button>
                </div>
              </div>
              {/* <div style={{ fontSize: "18px", color: "white" }} className={`${styles.gdprTextContainer}`}>
              {
                gdprQuestions &&
                Object.values<GDPRQuestion>(gdprQuestions).map((question) => {
                  return (
                    <span
                      key={question.id}
                      id={question.id.toString()}
                      onClick={() => handleChecked(question.id, question.checked)}
                      className='flex flex-row w-full justify-start' style={{ height: "50px", cursor: "pointer" }}>
                      <ArtOutlineCheckCircle style={{ height: "30px", width: "10%" }} color={question.checked ? "green" : "white"} /> &nbsp;
                      <span style={{ width: "70%" }}>
                        {question.text}
                      </span>
                    </span>
                  )
                })
              }
            </div> */}
            </MaxWidth1200px>
          </div>
        </div>
      </Div>
    ) || <></>
  )
}

export type EventOptions = Record<string, any> & {
  category?: string
  label?: string
  value?: number
  nonInteraction?: boolean
  userId?: string
}

export function event(
  action: string,
  eventOptions?: EventOptions | undefined,
  gaMeasurementId?: string | undefined
): void {
  const state = store.getState()
  const { accepted } = state.gdpr
  if (accepted !== true) return

  ev(action, { ...eventOptions }, gaMeasurementId)
}

export default GDPRProvider
