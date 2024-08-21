import { NextPage } from 'next'
import { FC, useEffect, useState } from 'react'

import { Router, useRouter } from 'next/router'
import { Modal } from 'antd'
import Image from 'next/legacy/image'

// Local imports
import { Button } from 'components/artsifai_design'

// Styles
import styles from '@styles/Cart.module.scss'
import styles_editor from '@styles/Editor.module.scss'
import { BACKEND_PATH, ROUTER_PATH } from '@constants/routes'
import Link from 'next/link'
import { FlexRow } from 'components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import {
  ArtDuplicate,
  ArtEditIcon,
  ArtTrashIcon,
} from 'components/artsifai_design/artsifai_icons'
import Div from 'components/layout'
import { RemoveItem } from 'components/artsifai_design/buttons'
import useMediaQuery from '@hooks/mediaquery'
import axios_ from '@functions/axios'
import { RootReducerType } from '@redux/reducers/RootReducer'
import {
  CartItemContainerType,
  LocalizationReducerType,
  PriceType,
} from '@backend_types'
import { API_Cart_GetCartItems, API_Cart_RemoveItemFromCart } from '@redux/api_endpoints/cart.api.endpoint'
import { useAppSelector } from '@redux/store'
import { CanvasRenderComponent } from 'components/editor_page/editor_component/editor_component'
import { API_Editor_GetUserProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import Skeleton from 'react-loading-skeleton'
import { toaster } from '@functions/functions'
import { FormattedMessage } from 'react-intl'
import { DB_CartItemsObjectType, DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import axios from 'axios'
import { BsEmojiHeartEyes } from 'react-icons/bs'
import { get } from 'lodash'
import { doc, getDoc } from 'firebase/firestore'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { getDB } from '@lib/firebase/firebaseConfig'
import { use } from 'chai'
import { getCurrencySymbol } from 'util/currencies'
import { ScaleLoader as Spinner } from 'react-spinners'

const Cart: NextPage = () => {
  const currency = useAppSelector((state: RootReducerType) => state.localization.currency)
  const cartItems: DB_CartItemsObjectType | undefined = useAppSelector(state => state.cart.items)
  const cartItemsPrice: PriceType | null = useAppSelector((state: RootReducerType) => state.cart.totPrice)
  const [cartTotPrice, setCartTotPrice] = useState<PriceType | null>(null)
  const cartCount = useAppSelector(state => state.cart.count)
  const cartID = useAppSelector((state: RootReducerType) => state.cart.cartID)
  const [discount, setDiscount] = useState("")
  const [discountApplied, setDiscountApplied] = useState(false)
  const [shippingPrice, setShippingPrice] = useState<PriceType | null>(null)
  const localizationRedux: LocalizationReducerType = useAppSelector(
    (state: RootReducerType) => state.localization
  )
  const freeShippingThreshold = useAppSelector(
    (state: RootReducerType) => state.localization.freeShippingThreshold
  )


  const [requestMade, setRequestMade] = useState<{
    iframe: boolean,
  }>({
    iframe: false,
  })
  const [showModal, setShowModal] = useState(false)
  const [currentItem, setCurrentItem] = useState('')
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)


  const getKlarnaCheckout = async () => {
    setIsGettingKlarna(true)
    try {
      const klarna_response = await axios_.get(
        discount ?
          BACKEND_PATH.GET_KLARNA_IFRAME +
          `/${cartID}?locale=${localizationRedux.localization}&currency=${localizationRedux.currency}&country=${"SE"}&discountCode=${discount}`
          :
          BACKEND_PATH.GET_KLARNA_IFRAME +
          `/${cartID}?locale=${localizationRedux.localization}&currency=${localizationRedux.currency}&country=${"SE"}`
      )
      var checkoutContainer = document.getElementById('my-checkout-container')
      if (!checkoutContainer) return
      if (!klarna_response || klarna_response.data === '') return
      // @ts-ignore
      const innerHTML = klarna_response.data.iframe
      const discountStatus = klarna_response.data.discount
      if (discountStatus === "error") {
        toaster.error(<FormattedMessage defaultMessage="Discount code is invalid" />)
        setDiscount("")
      } else if (discountStatus === "success") {
        toaster.success(<FormattedMessage defaultMessage="Discount applied successfully" />)
        setDiscountApplied(true)
      }
      checkoutContainer.innerHTML = innerHTML
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '')
      var scriptsTags = checkoutContainer.getElementsByTagName('script')
      for (var i = 0; i < scriptsTags.length; i++) {
        var parentNode = scriptsTags[i].parentNode
        if (!parentNode) return
        var newScriptTag = document.createElement('script')
        newScriptTag.type = 'text/javascript'
        newScriptTag.text = scriptsTags[i].text
        parentNode.removeChild(scriptsTags[i])
        parentNode.appendChild(newScriptTag)
      }
      setIsCheckoutOpen(true)

    } catch (e) {
      toaster.error("Could not get Klarna checkout")
    }
    setIsGettingKlarna(false)
  }
  // TODO: Will need to combine these two functions, not now though



  useEffect(() => {
    if (!cartItems) {
      let checkoutContainer = document.getElementById('my-checkout-container')
      if (!checkoutContainer) return
      checkoutContainer.innerHTML = ""
      return
    }
    if (requestMade.iframe) return
    // if (cartReduxObject.KlarnaOrderID === null) {
    //   let checkoutContainer = document.getElementById('my-checkout-container')
    //   if (!checkoutContainer) return
    //   checkoutContainer.innerHTML = ""
    //   return
    // }
    setRequestMade((p) => ({ ...p, iframe: true }))
    API_Cart_GetCartItems()
    // TODO: Recalculate the price when (ex: ) the user adds a frame to the cart
    // TODO: Fix the issues with the cart id creation
    // TODO: Fix the state of the cart
    // if (cartItems && Object.keys(cartItems).length > 0) {
    //   getKlarnaCheckout()
    // }
  }, [])
  // useEffect(() => {
  //   if (cartReduxObject.KlarnaOrderID === null) {
  //     let checkoutContainer = document.getElementById('my-checkout-container')
  //     if (!checkoutContainer) return
  //     checkoutContainer.innerHTML = ""
  //     return
  //   }

  // }, [cartReduxObject.KlarnaOrderID])

  const [isGettingKlarna, setIsGettingKlarna] = useState(false)

  const getShippingPrice = async () => {
    console.log("Getting free shipping threshold");

    const shippingPriceRef = doc(getDB(), FIRESTORE_COLLECTION.BASE_PRICES._, "SHIPPING");

    try {
      const docSnapshot = await getDoc(shippingPriceRef);

      if (docSnapshot.exists()) {
        const shippingPriceData = docSnapshot.data() as PriceType;
        console.log("Free shipping thresholds: ", shippingPriceData);

        // Check if the threshold data is not empty
        if (Object.keys(shippingPriceData).length > 0) {
          return shippingPriceData;
        } else {
          console.log("Free shipping threshold document is empty");
          return undefined;
        }
      } else {
        console.log("No free shipping threshold document found");
        return undefined;
      }
    } catch (error) {
      console.error("Error fetching free shipping threshold:", error);
      return undefined;
    }
  }

  useEffect(() => {
    getShippingPrice().then((data) => {
      if (data) {
        console.log("Free shipping threshold data: ", data);
        setShippingPrice(data);
      }
    });
  }, []);

  useEffect(() => {
    if (cartItemsPrice && cartItemsPrice !== null && shippingPrice) {
      if (cartItemsPrice[currency] >= freeShippingThreshold[currency]) {
        setCartTotPrice(cartItemsPrice)
      } else {
        const newPrice = { ...cartItemsPrice }
        for (const currency in newPrice) {
          newPrice[currency] += shippingPrice[currency]
        }
        setCartTotPrice(newPrice)
      }

    }

  }, [cartItemsPrice])


  const handleDeleteItem = async () => {
    setConfirmLoading(true)
    try {
      await API_Cart_RemoveItemFromCart(currentItem)
      getKlarnaCheckout()
    } catch (e) {
      toaster.error("Could not remove item from cart")
    }
    setShowModal(false)
  }

  const handleCancel = () => {
    setShowModal(false)
  }

  const deleteItemModal = (editorID: string) => {
    setCurrentItem(editorID)
    setShowModal(true)
  }

  useEffect(() => {
    setConfirmLoading(false)
    setTimeout(() => {
      setShowModal(false)
    }, 1000)
  }, [cartCount])

  return (
    <>{
      (cartCount && cartCount > 0 && Object.keys(cartItems).length > 0) ?
        (<Div className={`${styles.container} relative pb-32`} show={cartCount !== 0 && cartCount > 0 && Object.keys(cartItems).length > 0}>
          <Div className={styles.cartContainer}>
            <Div className={styles.cartPageHeader}>
              <h2>
                <FormattedMessage
                  defaultMessage={"Checkout"}
                  description={"Checkout page header"}
                />
              </h2>
            </Div>

            {!!cartItems && Object.keys(cartItems).length && Object.keys(cartItems).length > 0 ?
              (Object.values(cartItems) as CartItemContainerType[]).sort().map((item: CartItemContainerType, index: number) => {
                return (
                  <ItemHolder
                    {...item}
                    key={item.product_id}
                    index={item.product_id}
                    deleteItemModal={() => deleteItemModal(item.product_id)}
                    item={item}
                  />
                )
              }) : ""}
          </Div>
          <Modal
            open={showModal}
            aria-labelledby="contained-modal-title-vcenter"
            title={
              <FormattedMessage
                defaultMessage={"Delete item"}
                description={"Delete item modal title"}
              />
            }
            onCancel={handleCancel}
            footer={
              <FlexRow>
                <Button onClick={handleCancel} type="secondary">
                  <FormattedMessage
                    defaultMessage={"Cancel"}
                    description={"Cancel button text"}
                  />
                </Button>
                <Button onClick={handleDeleteItem} type="danger-light">
                  <ArtTrashIcon />
                  <FormattedMessage
                    defaultMessage={"Delete"}
                    description={"Delete button text"}
                  />
                </Button>
              </FlexRow>
            }
          >
            <p>
              <FormattedMessage
                defaultMessage={"Are you sure you want to delete this item? This action is not reversible."}
                description={"Delete item modal text"}
              />
              <br />
              <FormattedMessage
                defaultMessage={"Your project will be lost forever."}
                description={"Delete item modal text"}
              />

            </p>
          </Modal>
          <Div className={`w-[1000px] max-w-full flex flex-row mb-0 bg-white items-center justify-end p-[20px] overflow-hidden`}>
            {
              shippingPrice && cartTotPrice && cartItemsPrice && cartItemsPrice[currency] >= freeShippingThreshold[currency] ?
                <div>
                  <FormattedMessage
                    defaultMessage="Free shipping"
                    description="Free shipping text"
                  />
                </div>
                :
                shippingPrice ?
                  <div>
                    <FormattedMessage
                      defaultMessage="Shipping"
                      description="Shipping text"
                    />: &nbsp;
                    {shippingPrice[currency]} {getCurrencySymbol(currency)}
                  </div>
                  :
                  <Skeleton height={30} width={100} />
            }
          </Div>

          <Div className={`${styles.cartTotalPriceContainer} overflow-hidden`}>
            {cartTotPrice ?
              <div className="flex flex-row justify-end items-end">
                <span className='text-gray-300'>
                  <span>
                    <FormattedMessage
                      defaultMessage="Tax"
                      description="Tax text" />
                  </span>
                  &nbsp;
                  <span>
                    {
                      // For correct rounding of 0.005 use Epsilon
                      // https://stackoverflow.com/questions/11832914/how-to-round-to-at-most-2-decimal-places-if-necessary
                      cartTotPrice &&
                      (Math.round(cartTotPrice[localizationRedux.currency] * 0.2 * 100) / 100).toFixed(2)
                    } {getCurrencySymbol(currency)}
                  </span>
                </span>
                &nbsp;
                <span className="text-xl">
                  <span>
                    <FormattedMessage
                      defaultMessage={"Total:"
                      }
                      description="Total text"
                    />
                  </span>
                  &nbsp;
                  <span className="font-semibold">
                    {cartTotPrice[currency]?.toFixed(2)} {getCurrencySymbol(currency)}
                  </span>
                </span>
              </div>
              :
              <Skeleton height={30} width={100} />
            }

          </Div>

          <Div className={styles.cartTotalPriceContainer} style={{ flexDirection: "column" }}>
            <div className='flex md:flex-row flex-col justify-start w-full relative items-end mb-4 gap-2 max-w-[640px] p-[15px]'>
              <div className='w-full md:w-auto'>
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="discount-input">
                  <FormattedMessage id="discount.reference" defaultMessage="Discount Code:" />
                </label>
                <input className="appearance-none border rounded-md w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-10" id="discount-input" type="text" placeholder=""
                  value={discount}
                  onChange={(event) => setDiscount(event.target.value)}
                  disabled={discountApplied}
                />
              </div>
              <button onClick={() => getKlarnaCheckout()} className=' hover:bg-green-400 disabled:bg-slate-200 disabled:hover:text-gray-400 hover:text-white transition-all border-green-400 border-[1px] text-gray-400 font-bold px-4 py-0 rounded-md focus:outline-none focus:shadow-outline block h-10' disabled={(discount === "" || discountApplied) ? true : false}>
                <FormattedMessage id="discount.apply" defaultMessage="Apply" />
              </button>
            </div>

            <div id="my-checkout-container" style={{ width: '100%' }}></div>


          </Div>
          {
            isCheckoutOpen ?
              <></>
              :
              <div style={{ width: "100%", textAlign: "center" }} className='flex flex-col items-center bottom-4 px-4'>
                <button className={`flex flex-row py-2 px-4 max-w-[640px] w-full
                  rounded-md text-white text-xl font-semibold
                  justify-center items-center bg-green-600 hover:bg-green-700 transition-all ${isGettingKlarna ? "cursor-not-allowed" : "cursor-pointer"} ${styles_editor.listFooter} ${styles_editor.sticky}`} onClick={() => {
                    getKlarnaCheckout()
                  }} disabled={isGettingKlarna} >
                  {isGettingKlarna ? <Spinner height={20} color="#ffffff" /> : ""}
                  <FormattedMessage
                    defaultMessage="Place Order"
                    description="Button for order placement with Klarna"
                  />
                  &nbsp;
                  <BsEmojiHeartEyes size={25} />
                </button>
              </div>
          }
        </Div>) : ""}
      {
        (!cartCount || cartCount <= 0 || Object.keys(cartItems).length === 0) &&
        <Div className={styles.container}>
          <div className={styles.cartContainer} style={{ height: '50vh' }}>
            <h2>
              <FormattedMessage
                defaultMessage="Your cart is empty"
                description="Cart is empty text"
              />
            </h2>
            <span>
              <Link href={ROUTER_PATH.HOME}>
                <span><FormattedMessage
                  defaultMessage="Explore templates"
                  description="Link to gallery from the cart page"
                /></span>
              </Link>
            </span>
          </div>
        </Div>
      }
    </>
  )
}

export const ItemHolder: FC<
  { index: number | string; deleteItemModal: any; item: CartItemContainerType; hideRemoveItem?: boolean } & CartItemContainerType
> = ({
  product_id: projectID,
  amount,
  title,
  size,
  type,
  price,
  deleteItemModal,
  item,
  index,
  thumbnailURL,
  hideRemoveItem
}) => {
    const router = useRouter()

    const mediaQueryResult = useMediaQuery('(min-width: 768px)');
    const isDesktop = hideRemoveItem ? false : mediaQueryResult;

    const currency = useAppSelector(
      (state: RootReducerType) => state.localization.currency
    )
    const [itemAmount, setItemAmount] = useState<number>(amount)

    const handleItemAmountUpdate = (newValue: number) => {
      // Update the value in the cart
      setItemAmount(newValue)
    }

    const [project, setProject] = useState<DB_ProjectStateType | null>(null)

    useEffect(() => {
      const getProject = async () => {
        setProject(await API_Editor_GetUserProjectFromID(projectID))
      }
      if (type === "project" && !project) {
        getProject()
      }
    }, [])

    async function duplicateProject(projectID: string) {
      const newProjectID = await API_Editor_CloneProject_FromID(projectID)
      if (!newProjectID) return toaster.error('Could not duplicate project')
      return router.push('/edit/projectID=' + newProjectID + "?duplicate=true")
    }

    return (
      <Div key={index} className={styles.cartItemContainer} style={
        !!hideRemoveItem ?
          {
            flexDirection: "column",
            alignItems: "center",
            paddingTop: "0"
          } : {}
      }>

        <div className={`${styles.image} relative`} style={{ height: isDesktop ? "auto" : "300px" }}>
          <div className='absolute' style={{ top: 0, right: 0 }}>
            {
              !hideRemoveItem &&
              <RemoveItem
                onClick={() => deleteItemModal(item)}
                show={!isDesktop}
              />

            }
          </div>
          <div
            style={{ height: "250px", width: "188px" }}
            className="grid place-items-center"
          >
            {
              project === null && type === "project" &&
              <Skeleton height={250} width={188} />
            }
            {
              !!project && type === "project" &&
              <CanvasRenderComponent maxCanvasSize={isDesktop ? 250 : 300} editorPrintSettings={project} passRef={true} />
            }
          </div>
        </div>
        {
          <div className={styles.content} style={
            !isDesktop ? {
              alignContent: "center"
            } : {}}>
            {
              project === null && type === "project" &&
              <Skeleton count={5} height={20} style={{ marginBottom: "20px" }} />
            }
            {
              !!project && type === "project" &&
              <>
                <div className={styles.contentHeader} style={
                  hideRemoveItem ? {
                    justifyContent: "space-between"
                  } :
                    !isDesktop ? {
                      justifyContent: "center"
                    } : {}}>
                  <h4>
                    {title}
                  </h4>
                  <h4>
                    {
                      hideRemoveItem &&
                      <span>
                        {!!price && Object.keys(price).length > 0 ? price[currency].toFixed(2) : ''}
                        &nbsp;
                        {!!price && Object.keys(price).length > 0 ? getCurrencySymbol(currency) : ''}
                      </span>
                    }
                  </h4>
                  <RemoveItem
                    onClick={() => deleteItemModal(item)}
                    show={isDesktop}
                  />
                </div>
                <div className={`${styles.description}`}
                  style={
                    !isDesktop ? {
                      paddingTop: "50px",
                      alignContent: "center"
                    } : {}
                  }
                >
                  <div className={`${styles.imageSizeContainer}  `} style={
                    !isDesktop ? {
                      flexDirection: "column",
                    } : {}
                  }>
                    {
                      !hideRemoveItem &&
                      <div
                        className={`flex flex-col space-y-5 ${isDesktop ? "md:w-5/12 md:justify-start" : ""} w-full justify-center `}
                        style={{
                          gap: '10px',
                        }}
                      >
                        <div className={`flex w-full justify-center ${isDesktop ? "md:justify-start" : ""}`}>
                          <b>
                            <FormattedMessage
                              defaultMessage="Size"
                              description="Cart item size"
                            />:
                          </b>&nbsp;<span style={{ textTransform: "capitalize" }}> {size.type} {size.text}</span>
                        </div>
                        <div className={`flex w-full justify-center ${isDesktop ? "md:justify-start" : ""}`}>
                          <b><FormattedMessage
                            defaultMessage="Foreground"
                            description="Cart item foreground"
                          />:
                            {/** @ts-ignore */}
                          </b>&nbsp;<span style={{ textTransform: "capitalize" }}> {project.style.selected !== "color" ? project.style.selected !== "none" ? project.style.options[project.style.selected].styleName : "Original" : project.style.options[project.style.selected].value}</span>
                        </div>
                        <div className="flex w-full justify-center md:justify-start">
                          <b><FormattedMessage
                            defaultMessage="ID:"
                            description="Cart item ID"
                          /></b>
                          &nbsp;
                          {/** @ts-ignore */}
                          <span className='text-ellipsis overflow-hidden'>
                            {projectID.split('-')[projectID.split('-').length - 1]}
                          </span>
                        </div>
                      </div>}
                    <div className={`flex flex-col ${isDesktop ? "md:w-4/12" : ""}   w-full items-center`}>
                      <Button
                        type="secondary"
                        style={{ width: '400px', maxWidth: '100%' }}
                        onClick={() => router.push('/edit/projectID=' + projectID)}
                      >
                        <ArtEditIcon /> &nbsp;
                        <FormattedMessage
                          defaultMessage="Edit"
                          description="Cart item edit button"
                        />
                      </Button>
                      <Button
                        type="secondary"
                        style={{ width: '400px', maxWidth: '100%' }}
                        onClick={() => duplicateProject(projectID)}
                      >
                        <ArtDuplicate /> &nbsp;
                        <FormattedMessage
                          defaultMessage="Duplicate"
                          description="Cart item duplicate button"
                        />
                      </Button>
                    </div>
                    {
                      !hideRemoveItem &&
                      <div className="flex md:w-2/12 w-full md:justify-end justify-center text-xl antialiased font-semibold uppercase">
                        <span>
                          {!!price ? price[currency].toFixed(2) : 'Not set'}
                          &nbsp;
                          {getCurrencySymbol(currency)}
                        </span>
                      </div>}
                  </div>
                </div>
              </>
            }
          </div>
        }
      </Div >
    )
  }

export default Cart


export async function API_Editor_CloneProject_FromID(projectID: string): Promise<string | false> {
  try {
    const newProjectID = await axios.get(BACKEND_PATH.CLONE_USER_PROJECT + "/" + projectID)
    return newProjectID.data
  } catch (e) {
    return false
  }
}