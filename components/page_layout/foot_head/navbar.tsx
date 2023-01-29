import { FC, ReactNode, useState } from 'react'
import { US, SE, EU, DE, PL, GB } from 'country-flag-icons/react/3x2'
import { useRouter } from 'next/router'
import { Drawer, Form, Modal, Select } from 'antd'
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
} from 'components/artsifai_design/artsifai_icons'
import { useAppSelector } from '@redux/store'
import Div from 'components/layout'
import { FiTruck } from 'react-icons/fi'
import { Button } from 'components/artsifai_design'
import { Currencies, Localizations, LocalizationType } from '@backend_types'
import { Currency } from 'firebase/analytics'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'
import { FormattedMessage } from 'react-intl'
import Link from 'next/link'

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
      name: <FormattedMessage
        defaultMessage="Home"
        description="Navigation link"
      />,
      route: ROUTER_PATH.HOME,
    },
    {
      name: <FormattedMessage
        defaultMessage="Posters"
        description="Navigation link"
      />,
      route: ROUTER_PATH.GALLERY,
    },
    {
      name: <FormattedMessage
        defaultMessage="About"
        description="Navigation link"
      />,
      route: ROUTER_PATH.ABOUT,
    },
  ]

  const onDrawerListClick = (route: string) => {
    router.push(route)
    onClose()
  }

  const words = [<><FormattedMessage
    defaultMessage="Truly personalized art"
    description="scroll text "
  /> <ArtMagicIcon /></>, <>
    <FormattedMessage
      defaultMessage="Delivery in 3-5 days"
      description="scroll text "
    /> <FiTruck /></>, <><FormattedMessage
      defaultMessage="Always free delivery 🥳🎉"
      description="scroll text "
    /></>];

  type LangCurrDialogType = {
    show: boolean
  }
  const [langCurrDialog, setLangCurrDialog] = useState<LangCurrDialogType>({
    show: false
  })
  const onOpenLanguageCurrencyDialog = () => {
    setLangCurrDialog(p => {
      let currentState = p
      currentState.show = true
      return { ...currentState }
    })
  }

  const localizationReduxState = useAppSelector(state => state.localization)

  function getTextForCurrency(curr: Currency, hideLogo?: boolean): ReactNode {
    switch (curr) {
      case "SEK":
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <SE style={{ height: "15px" }} />} SEK</span>
      default:
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>{hideLogo ? "" : <EU style={{ height: "15px" }} />} EUR</span>
    }
  }

  function getTextForLanguage(curr: LocalizationType, hideText?: boolean): ReactNode {
    switch (curr) {
      case "de":
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><DE style={{ height: "15px" }} />
          {hideText ? "" : <span>Deuch</span>}</span>
      case "sv":
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><SE style={{ height: "15px" }} /> {hideText ? "" : <span>Svenska</span>}</span>
      case "pl":
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><PL style={{ height: "15px" }} /> {hideText ? "" : <span>Polski</span>}</span>
      default:
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><GB style={{ height: "15px" }} /> {hideText ? "" : <span>English</span>}</span>
    }
  }



  return (
    <>
      <aside className='z-40 px-4 text-white bg-black w-content:h-10 relative flex justify-center py-1'>
        <span style={{ maxWidth: "1700px", width: "100%" }} className="flex">
          <span className='flex flex-1 justify-start'></span>
          <span className='scroller'>
            <span>
              {
                words.map((word, index) => {
                  return <span key={index}>{word}</span>
                })
              }
            </span>
            <div className='absolute shadow-[0_0_20px_35px_rgba(0,0,0,1)] bg-black' style={{ left: "0", height: "30px", width: "1px" }}></div>
            <div className='absolute shadow-[0_0_20px_35px_rgba(0,0,0,1)] bg-black' style={{ right: "0", height: "30px", width: "1px" }}></div>
          </span>
          <span
            onClick={onOpenLanguageCurrencyDialog}
            className='flex flex-1 justify-end items-center gap-1 cursor-pointer'>
            {
              getTextForLanguage(localizationReduxState.localization, !isDesktop)
            }
            |
            {
              getTextForCurrency(localizationReduxState.currency, true)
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
                <span onClick={() => router.push(ROUTER_PATH.HOME)} className="flex flex-row gap-2 cursor-pointer">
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
                </span> : ""
            }
          </div>

          <section className={`${style.navbarMiddle} flex flex-row align-middle`}>
            {isDesktop ? (
              <span className={`${'flex flex-row gap-4 items-center'}`} style={{
                fontFamily: "Arial"
              }}>
                {MENU_ITEMS.map((item: MenuItem, index: number) => {
                  return (
                    <span
                      key={index}
                      className={`${router.pathname === item.route ? 'underline' : ''
                        }  ${style.navText}`}
                      onClick={() => router.push(item.route)}
                    >
                      {item.name}
                    </span>
                  )
                })}
              </span>
            )
              : 
              <Link href="/">
                <img
                  src="/Artsifai_logo.svg"
                  width={70}
                  height={50}
                  style={{
                    backgroundColor: 'white',
                  }}
                />
              </Link>
            }


          </section>

          <Div className={`flex flex-1 justify-end`}>
            {!router.asPath.includes("checkout")
              ?
              <Cart
                itemCount={cartCount ? cartCount : 0}
                onClick={() => router.push(ROUTER_PATH.CART)}
              />
              : ""
            }
          </Div>
        </nav>
      </header>

      <Drawer
        placement="left"
        onClose={onClose}
        open={visible}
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
      <Modal open={langCurrDialog.show}
        footer={
          <span className='flex justify-end'>
            <Button onClick={() => setLangCurrDialog(p => {
              p.show = false
              return { ...p }
            })}>
              <FormattedMessage defaultMessage={'Cancel'} description={"Cancel button"} />

            </Button>
          </span>
        }
        style={{ width: "250px", maxWidth: "90%" }}
        centered onCancel={() => setLangCurrDialog(p => {
          p.show = false
          return { ...p }
        })} title={<div className='text-center w-full'>
          <FormattedMessage defaultMessage={'Localization settings'} description={"Localization settings"} />
        </div>}>
        <Form
          labelCol={{ span: 8 }}
          wrapperCol={{ offset: 3, span: 16 }}

          layout="horizontal"
          onValuesChange={() => { }}
        >
          <Form.Item label={
            <FormattedMessage defaultMessage={'Currency'} description={"Currency"} />
          }>
            <Select
              onChange={(value: any) => {
                ReduxSlice_Localization.setCurrency(value)
              }}
              value={localizationReduxState.currency}
              style={{ width: 130 }}
              options={Currencies.map(curr => {
                return {
                  value: curr,
                  label: getTextForCurrency(curr)
                }
              })}
            />
          </Form.Item>
          <Form.Item label={
            <FormattedMessage defaultMessage={'Language'} description={"Language"} />
          }>
            <Select
              onChange={(value: any) => {
                router.push(router.asPath, router.asPath, { locale: value })
                ReduxSlice_Localization.setLanguage(value)
              }}
              value={localizationReduxState.localization}
              style={{ width: 130 }}
              options={Localizations.map(curr => {
                return {
                  value: curr,
                  label: getTextForLanguage(curr)
                }
              })}
            />
          </Form.Item>
        </Form>

      </Modal>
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
