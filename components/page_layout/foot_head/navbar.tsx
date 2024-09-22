import { FC, ReactNode, useEffect, useState } from 'react'
import { US, SE, EU, DE, PL, GB } from 'country-flag-icons/react/3x2'
import { useRouter } from 'next/router'
import { Drawer, Form, Modal, Select } from 'antd'
import { CloseButton } from 'react-bootstrap'
import { HiOutlineSparkles } from 'react-icons/hi'

import { MenuItem } from '@/types/componentTypes'
import useMediaQuery from '@hooks/mediaquery'
import { ROUTER_PATH } from '@constants/routes'
import { QuerySnapshot, collection, doc, getDoc, getDocs, query, where } from "firebase/firestore"

// Styles
import style from '@styles/NavFoot.module.scss'
import styles from '@styles/Cart.module.scss'
import {
  ArtBagIcon,
  ArtMagicIcon,
  ArtOutlineMenuIcon,
} from 'components/artsifai_design/artsifai_icons'
import { useAppDispatch, useAppSelector } from '@redux/store'
import Div from 'components/layout'
import { FiTruck } from 'react-icons/fi'
import { Button } from 'components/artsifai_design'
import { CartItemContainerType, CurrencyType, DefaultCurrencies, Localizations, LocalizationType, PriceType, ThresholdType } from '@backend_types'
import { Currency } from 'firebase/analytics'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'
import { FormattedMessage, FormattedNumber } from 'react-intl'
import Link from 'next/link'
import { onSetCartDrawerState } from '@redux/reducers/cart.slice'
import { RootReducerType } from '@redux/reducers/RootReducer'
import { DB_CartItemsObjectType, DB_Discount } from '@db_types'
import { ItemHolder } from 'pages/checkout'
import { BsBagCheck, BsEmojiHeartEyes, BsFillSuitHeartFill } from 'react-icons/bs'
import { GrClose } from 'react-icons/gr'
import { SiKlarna } from 'react-icons/si'
import { fetchActiveCurrencies, fetchExchangeRates } from '@admin_pages/base_prices'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { getDB } from '@lib/firebase/firebaseConfig'
import { FaPercent, FaRegStar, FaStar, FaTags } from 'react-icons/fa'
import { ACTIONS_LOCALIZATION } from '@redux/actions'
import { getCurrencySymbol } from 'util/currencies'

export default function Navbar() {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const cartCount = useAppSelector(state => state.cart.count)
  const cartDrawerOpen = useAppSelector(state => state.cart.isCartDrawerOpen)
  const cartItems: DB_CartItemsObjectType | undefined = useAppSelector(state => state.cart.items)
  const cartTotPrice: PriceType | null = useAppSelector((state: RootReducerType) => state.cart.totPrice)
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  const currency = useAppSelector((state: RootReducerType) => state.localization.currency)
  const globalDiscount = useAppSelector((state: RootReducerType) => state.localization.globalDiscount)
  const freeShippingThreshold = useAppSelector((state: RootReducerType) => state.localization.freeShippingThreshold)

  const showDrawer = () => {
    setVisible(true)
  }
  const onClose = () => {
    setVisible(false)
  }

  const MENU_ITEMS: Array<MenuItem> = [
    {
      name: <FormattedMessage
        defaultMessage="Create Custom Art"
        description="Navigation link"
      />,
      route: ROUTER_PATH.CREATE_CUSTOM_ART,
    },
    {
      name: <FormattedMessage
        defaultMessage="Templates"
        description="Navigation link"
      />,
      route: ROUTER_PATH.GALLERY,
    },
    {
      name: <FormattedMessage
        defaultMessage="FAQ"
        description="FAQ link"
      />,
      route: ROUTER_PATH.FAQ,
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

  const words = [<>
    <FormattedMessage
      defaultMessage="Delivery in 3-5 days"
      description="scroll text "
    /> <FiTruck /></>, <><FormattedMessage
      defaultMessage="Free shipping over {threshold}"
      description="scroll text with free shipping threshold"
      values={{
        threshold: (
          <>
            <FormattedNumber
              value={freeShippingThreshold[currency]}
              style="decimal"
              minimumFractionDigits={0}
              maximumFractionDigits={0}
            />
            {' '}
            {getCurrencySymbol(currency)}
          </>
        ),
      }}
    /></>, <><SiKlarna /><FormattedMessage
      defaultMessage="Klarna checkout"
      description="scroll text "
    /> </>];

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
        return (<span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <SE style={{ height: "15px" }} />} SEK</span>)
      case "USD":
        return (<span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <US style={{ height: "15px" }} />} USD</span>)
      case "PLN":
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <PL style={{ height: "15px" }} />} PLN</span>
      case "DKK":
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <GB style={{ height: "15px" }} />} DKK</span>
      case "NOK":
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <GB style={{ height: "15px" }} />} NOK</span>
      case "GBP":
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>
          {hideLogo ? "" : <GB style={{ height: "15px" }} />} GBP</span>
      default:
        return <span className={`flex ${hideLogo ? "" : 'gap-1 px-2'} items-center`}>{hideLogo ? "" : <EU style={{ height: "15px" }} />} EUR</span>
    }
  }

  function getTextForLanguage(curr: LocalizationType, hideText?: boolean): ReactNode {
    switch (curr) {
      // case "de":
      //   return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><DE style={{ height: "15px" }} />
      //     {hideText ? "" : <span>Deuch</span>}</span>
      //   case "pl":
      //     return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><PL style={{ height: "15px" }} /> {hideText ? "" : <span>Polski</span>}</span>
      case "sv":
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><SE style={{ height: "15px" }} /> {hideText ? "" : <span>Svenska</span>}</span>
      default:
        return <span className={`flex ${hideText ? "" : 'gap-1 px-2'} items-center`}><GB style={{ height: "15px" }} /> {hideText ? "" : <span>English</span>}</span>
    }
  }

  const dispatch = useAppDispatch()

  async function fetchDiscount(callback: (discount: DB_Discount | undefined) => void) {
    // get discount codes
    console.log("Gettings discounts")
    const discountsRef = query(collection(getDB(), FIRESTORE_COLLECTION.DISCOUNTS._), where("main", "==", true))
    const querySnapshot = await getDocs(discountsRef);
    let discounts: DB_Discount | null = null
    if (querySnapshot.docs.length > 0) {
      console.log("Discounts: ", querySnapshot.docs.map(doc => doc.data()))
      discounts = querySnapshot.docs[0].data() as DB_Discount
      return callback(discounts)
    }
    return callback(undefined)
  }

  async function fetchFreeShippingThreshold(callback: (threshold: ThresholdType | undefined) => void) {
    console.log("Getting free shipping threshold");

    const thresholdRef = doc(getDB(), FIRESTORE_COLLECTION.SETTINGS.FREE_SHIPPING_THRESHOLD);

    try {
      const docSnapshot = await getDoc(thresholdRef);

      if (docSnapshot.exists()) {
        const thresholdData = docSnapshot.data() as ThresholdType;
        console.log("Free shipping thresholds: ", thresholdData);

        // Check if the threshold data is not empty
        if (Object.keys(thresholdData).length > 0) {
          return callback(thresholdData);
        } else {
          console.log("Free shipping threshold document is empty");
          return callback(undefined);
        }
      } else {
        console.log("No free shipping threshold document found");
        return callback(undefined);
      }
    } catch (error) {
      console.error("Error fetching free shipping threshold:", error);
      return callback(undefined);
    }
  }

  const activeCurrencies = useAppSelector(state => state.localization.activeCurrencies)
  useEffect(() => {
    fetchActiveCurrencies((currencies) => ReduxSlice_Localization.setActiveCurrencies(currencies))
    fetchExchangeRates((rates) => ReduxSlice_Localization.setExchangeRates(rates))
    fetchDiscount((discount) => dispatch({ type: ACTIONS_LOCALIZATION.SET_GLOBAL_DISCOUNT, payload: discount }))
    fetchFreeShippingThreshold((threshold) => dispatch({ type: ACTIONS_LOCALIZATION.UPDATE_FREE_SHIPPING_THRESHOLD, payload: threshold }))
  }, [])

  useEffect(() => {
    if (router.query.curr) {
      const curr = router.query.curr as CurrencyType
      if (activeCurrencies.includes(curr)) {
        ReduxSlice_Localization.setCurrency(curr)
      }
    }
  }, [activeCurrencies])

  useEffect(() => {
    const handleRouteChange = (url: string) => {
      console.log("handleRouteChange", url)
      const urlObj = new URL(url, window.location.origin);
      if (!urlObj.searchParams.has('curr') || !urlObj.searchParams.get('curr')?.includes(currency)) {
        // if (!router.query.curr) {
        try {
          console.log("No currency in url", urlObj.searchParams.get('curr'), currency)
          urlObj.searchParams.set('curr', currency as string);
          router.replace(urlObj.href);
        } catch (e) {
          console.log("Error setting currency in url", e)
        }
      }
    };

    router.events.on('routeChangeComplete', handleRouteChange);

    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [currency]);

  return (
    <>
      <aside className='z-40 px-4 text-white bg-[rgb(51,51,51)] w-content h-[5%] flex justify-center py-1 sticky top-0'>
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
            <div className='absolute shadow-[0_0_20px_35px_rgba(51,51,51,1)] bg-[rgb(51,51,51)]' style={{ left: "0", height: "30px", width: "1px" }}></div>
            <div className='absolute shadow-[0_0_20px_35px_rgba(51,51,51,1)] bg-[rgb(51,51,51)]' style={{ right: "0", height: "30px", width: "1px" }}></div>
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

      <header className={`${style.navbarContainer} sticky z-30 px-2 border-b border-opacity-50 border-brand-500 top-7 w-content:px-4 shadow-md`}>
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
                  let routeSelected = false
                  if (router.pathname.split("/").length > 1 && item.route.split("/").length > 1) {
                    routeSelected = router.pathname.split("/")[1] === item.route.split("/")[1]
                  }
                  return (
                    <span
                      key={index}
                      className={`${routeSelected ? 'underline' : ''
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
              <span onClick={() => router.push(ROUTER_PATH.HOME)} className="flex flex-row gap-2 cursor-pointer">
                <img
                  src="/Artsifai_logo.svg"
                  width={70}
                  height={50}
                />
                <span
                  style={{
                    fontFamily: 'SendFlowers',
                    fontSize: '35px',
                  }}
                >
                  Artsifai
                </span>
              </span>
            }


          </section>

          <Div className={`flex flex-1 justify-end`}>
            {!router.asPath.includes("checkout")
              ?
              <Cart
                itemCount={cartCount ? cartCount : 0}
                onClick={() => onSetCartDrawerState(true)}
              />
              : ""
            }
          </Div>
        </nav>
      </header>
      {globalDiscount &&
        <aside className='z-39 px-4 text-white bg-[#BF9892] w-full  relative flex flex-col justify-center items-center py-2'>
          {globalDiscount.text &&
            <span style={{ maxWidth: "1700px", width: "100%" }} className="flex justify-center w-full min-h-3">
              <span className='text-sm font-medium flex flex-wrap justify-center' style={{ fontFamily: "Montserrat" }}>
                <b>
                  {globalDiscount.text.toLocaleUpperCase()}
                </b>
              </span>
            </span>}
          <span style={{ maxWidth: "1700px", width: "100%" }} className="flex justify-center w-full min-h-3">
            <span className='text-sm font-extralight flex flex-wrap justify-center' style={{ fontFamily: "Montserrat" }}>
              &nbsp;
              <FormattedMessage
                defaultMessage={"Use code "}
                description={"scroll text "}
              />
              &nbsp;
              {globalDiscount.code}
              &nbsp;
              <FormattedMessage
                defaultMessage={"for"}
              />
              &nbsp;
              {globalDiscount.value}
              <FormattedMessage
                defaultMessage={"% off!"}
              />
            </span>
          </span>
        </aside>}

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

      <Drawer
        placement="right"
        onClose={() => onSetCartDrawerState(false)}
        closeIcon={<GrClose size={25} color={"lightgrey"} />}
        open={cartDrawerOpen}
        closable={true}
        style={{ maxWidth: "500px", minWidth: "300px", backgroundColor: "white", padding: "0px" }}
        bodyStyle={{ padding: "0px" }}
        footer={
          !!cartTotPrice && !!cartCount && cartCount > 0 ?
            <div className=' cursor-pointer w-full bg-green-600 hover:bg-green-700 transition-all text-center text-white align-middle flex flex-row justify-center py-2 text-lg rounded-md' onClick={() => {
              router.push(ROUTER_PATH.CHECKOUT)
            }} >
              <FormattedMessage
                defaultMessage="Go to Checkout"
                description="Button for order placement with Klarna"
              />
              &nbsp;
              <BsBagCheck size={25} />
            </div> : ""
        }
        title={
          <span className='flex flex-row-reverse justify-between'>

            <span className="text-xl">
              {!!cartTotPrice && !!cartCount && cartCount > 0 ? (
                <span>
                  <FormattedMessage
                    defaultMessage={"Total:"
                    }
                    description="Total text"
                  />
                </span>) : ''}

              &nbsp;
              <span className="font-semibold">
                {!!cartTotPrice ? cartTotPrice[currency] : ''}
                &nbsp;
                {!!cartTotPrice && !!cartCount && cartCount > 0 ? getCurrencySymbol(currency) : ''}
              </span>
            </span>
          </span>
        }
      >
        {
          (cartCount && cartCount > 0 && Object.keys(cartItems).length > 0) ?
            (<Div className={`${styles.container} mt-0 justify-start bg-white`} style={{ backgroundColor: "white !important", padding: "0", margin: "0" }} show={cartCount !== 0 && cartCount > 0 && Object.keys(cartItems).length > 0}>

              <div className='w-full bg-green-900 text-white px-4 py-1 flex justify-center gap-0 items-center shadow-sm sticky top-0 z-10'>
                <HiOutlineSparkles size={30} />
                <span className="text-md text-center w-full text">
                  <FormattedMessage
                    defaultMessage="Our posters are printed on premium quality papper"
                    description="Cart title"
                  />
                  &nbsp;
                  <b>
                    <FormattedMessage
                      defaultMessage={'(200 g/m2)'}
                      description="quality paper"
                    />
                  </b>

                </span>
              </div>
              <Div className={`${styles.cartContainer} px-4 my-0`}>
                {!!cartItems && Object.keys(cartItems).length && Object.keys(cartItems).length > 0 ?
                  (Object.values(cartItems) as CartItemContainerType[]).sort().map((item: CartItemContainerType, index: number) => {
                    return (
                      <ItemHolder
                        {...item}
                        key={item.product_id}
                        index={item.product_id}
                        hideRemoveItem={true}
                        deleteItemModal={() => { }}
                        item={item}
                      />
                    )
                  }) : ""}
              </Div>
            </Div>) : ""}
        {
          (!cartCount || cartCount <= 0 || Object.values(cartItems).length === 0) &&
          <Div className={styles.container}>
            <div className={`${styles.cartContainer} p-0`} style={{ height: '50vh' }}>
              <h4>
                <FormattedMessage
                  defaultMessage="Your cart is empty"
                  description="Cart is empty text"
                />
              </h4>
              <span>
                <Link href={ROUTER_PATH.HOME} onClick={() => onSetCartDrawerState(false)}>
                  <span><FormattedMessage
                    defaultMessage="Explore templates"
                    description="Link to gallery from the cart page"
                  /></span>
                </Link>
              </span>
            </div>
          </Div>
        }
      </Drawer>

      {/* // TODO: Check if the new setting works */}

      <Modal open={langCurrDialog.show}
        footer={
          <span className='flex justify-end'>
            <Button onClick={() => setLangCurrDialog(p => {
              p.show = false
              return { ...p }
            })}>
              <FormattedMessage defaultMessage={'Close'} description={"Close button localization modal"} />

            </Button>
          </span>
        }
        transitionName=''
        style={{ width: "250px", maxWidth: "90%", transformOrigin: "center center" }}
        centered
        onCancel={() => setLangCurrDialog(p => {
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
              options={activeCurrencies.map(curr => {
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
      <span className={style.cartCount}>
        <b>{itemCount}</b>
      </span>
    </div>
  )
}
