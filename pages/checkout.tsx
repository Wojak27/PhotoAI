import { NextPage } from 'next'
import { FC, useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { useRouter } from 'next/router'
import { Modal } from 'antd'
import Image from "next/image";

// Local imports
import { ListItem, Button } from '@artsifai'
import { removeItemFromCart, placeOrder, fetchCartItems, calculateItemsPrices } from '@redux/reducers/cart.slice'

// Styles
import styles from '@styles/Cart.module.scss'
import { ROUTER_PATH } from '@constants/routes'
import Link from 'next/link'
import { FlexRow } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import { ArtAngleRightIcon, ArtDuplicate, ArtEditIcon, ArtMinusIcon, ArtNavigateNextIcon, ArtPlusIcon, ArtTrashIcon } from '@components/artsifai_design/artsifai_icons'
import Div from '@components/layout'
import { RemoveItem } from '@components/artsifai_design/buttons'
import Adder from '@components/artsifai_design/adder'
import useMediaQuery from '@hooks/mediaquery'
import axios from 'axios'

const Cart: NextPage = () => {
  const cartItems = useSelector((state: any) => state.cart.items)
  const cartCount = useSelector((state: any) => state.cart.count)
  const [showModal, setShowModal] = useState(false)
  const [currentItem, setCurrentItem] = useState('')
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [totalPrice, setTotalPrice] = useState(null)

  useEffect(() => {
    const initCart = async () => {
      await calculateItemsPrices(cartItems)
      const data = JSON.stringify({
        "purchase_country": "SE",
        "purchase_currency": "SEK",
        "locale": "sv",
        "order_amount": 50000,
        "order_tax_amount": 4545,
        "order_lines": [
          {
            "type": "physical",
            "reference": "19-402-USA",
            "name": "Red T-Shirt",
            "quantity": 5,
            "quantity_unit": "pcs",
            "unit_price": 10000,
            "tax_rate": 1000,
            "total_amount": 50000,
            "total_discount_amount": 0,
            "total_tax_amount": 4545
          }
        ],
        "merchant_urls": {
          "terms": "https://www.example.com/terms.html",
          "checkout": "https://www.example.com/checkout.html",
          "confirmation": "https://www.example.com/confirmation.html",
          "push": "https://www.example.com/api/push"
        }
      })
      axios({
        method: "post",
        url: "/orders",
        data: data,
        auth: {
          username: "PK52042_b380d3113f27",
          password: "whRNqi9PGht08Zti"
        },
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json;charset=UTF-8'
        }
      }).then((res: any) => {
        var checkoutContainer = document.getElementById('my-checkout-container')
        if (!checkoutContainer) return

        // @ts-ignore
        const innerHTML = res.data.html_snippet
        checkoutContainer.innerHTML = innerHTML.replace(/\\"/g, "\"").replace(/\\n/g, "");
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
      })
    }
    initCart()
  }, [totalPrice])

  const listData = []
  for (let i = 0; i < 23; i++) {
    listData.push({
      href: 'https://ant.design',
      title: `ant design part ${i}`,
      avatar: 'https://joeschmoe.io/api/v1/random',
      description:
        'Ant Design, a design language for background applications, is refined by Ant UED Team.',
      content:
        'We supply a series of design principles, practical patterns and high quality design resources (Sketch and Axure), to help people create their product prototypes beautifully and efficiently.',
    })
  }

  const handleDeleteItem = () => {
    setConfirmLoading(true)
    removeItemFromCart(currentItem)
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

  useEffect(() => {
    console.log(cartItems)
  }, [cartItems])

  return (
    <div className={styles.container}>
      <Div
        className={styles.cartContainer}
        show={cartItems?.length}
      >
        <Div
          show={cartItems?.length && cartItems.length !== 0}
          className={styles.cartPageHeader}
        >
          <h4>Checkout</h4>
        </Div>

        {
          cartItems.length &&
          cartItems.map((item: any, index: number) => {
            return (
              <ItemHolder
                {...item}
                index={index}
                deleteItemModal={() => deleteItemModal(item.description)}
                item={item}
              />
            )
          })}
      </Div>
      <Modal
        visible={showModal}
        aria-labelledby="contained-modal-title-vcenter"
        title={'Delete item'}
        onCancel={handleCancel}
        footer={
          <FlexRow>
            <Button onClick={handleCancel} type="secondary">
              Close
            </Button>
            <Button onClick={handleDeleteItem} type="danger-light">
              <ArtTrashIcon /> Delete
            </Button>
          </FlexRow>
        }
      >
        <p>
          Are you sure you want to delete this item? This action is not
          reversible.
          <br />
          Your project will be lost forever.
        </p>
      </Modal>
      <Div className={styles.cartContainer}
        show={!cartItems?.length}
      >
        <h4>Your cart is empty</h4>
        <span>
          <Link href={ROUTER_PATH.HOME}>
            <a>
              &nbsp;
              <span>Back to home</span>
            </a>
          </Link>
        </span>
      </Div>
      <Div
        className={styles.cartTotalPriceContainer}
        show={cartItems?.length}
      >
        <div
          className='flex flex-col'
        >
          <span className='text-xl'>
            <span>
              Total:
            </span>
            &nbsp;
            <span className='font-semibold'>
              150kr
            </span>
          </span>

        </div>
      </Div>
      <Div
        className={styles.cartTotalPriceContainer}
        show={cartItems?.length}
      >
        <div id="my-checkout-container" style={{ width: "100%" }}></div>
      </Div>
    </div>
  )
}

const ItemHolder: FC<
  { index: number; deleteItemModal: any; item: any } & CartItemType
> = ({ title, description, image, deleteItemModal, item, index }) => {
  console.log(index, title, description, image)

  const router = useRouter()
  const editorStateProjectID = useSelector(
    (state: any) => state.editor.editorState.projectID
  )

  const isDesktop = useMediaQuery("(min-width: 768px)")

  return (
    <div key={index} className={styles.cartItemContainer}>
      <div className={styles.image}>
        <Image
          src={image}
          objectFit="contain"
          alt={title}
          height={500}
          width={500}
        />
      </div>
      <div className={styles.content}>
        <div className={styles.contentHeader}>
          <h4>{title}</h4>
          <RemoveItem onClick={() => deleteItemModal(item)} show={isDesktop} />
        </div>
        <div className={styles.description}>

          <div
            className={styles.imageSizeContainer}
          >
            <div className="flex flex-col space-y-5 md:w-5/12 w-full justify-center md:justify-start" style={{
              gap: "10px"
            }}>
              <div className='flex w-full justify-center md:justify-start'>
                <b>Size: </b>
                <span> &nbsp; 30 x 40 cm</span>
              </div>
              <div className="flex w-full justify-center md:justify-start">
                Amount:&nbsp; <Adder />
              </div>

            </div>
            <div className='flex flex-col  md:w-4/12 w-full items-center'>
              <Button
                type="secondary"
                style={{ width: "400px", maxWidth: "100%" }}
                onClick={() =>
                  router.push('edit/projectID=' + editorStateProjectID)
                }
              >
                <ArtEditIcon /> &nbsp; Edit
              </Button>
              <Button
                type="secondary"
                style={{ width: "400px", maxWidth: "100%" }}
                onClick={() =>
                  router.push('edit/projectID=' + editorStateProjectID)
                }
              >
                <ArtDuplicate /> &nbsp; Duplicate
              </Button>
              <Button
                type="danger-light"
                style={{ width: "400px", maxWidth: "100%" }}
                show={!isDesktop}
                onClick={() =>
                  router.push('edit/projectID=' + editorStateProjectID)
                }
              >
                <ArtTrashIcon /> &nbsp; Remove from cart
              </Button>

            </div>
            <div className='flex md:w-2/12 w-full md:justify-end justify-center text-xl antialiased font-semibold uppercase'>
              <span>
                150 kr
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



export type CartItemType = {
  title: string
  description: string
  image: string
}

export default Cart
