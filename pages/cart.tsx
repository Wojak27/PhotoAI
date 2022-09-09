import { NextPage } from 'next'
import { FC, useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { useRouter } from 'next/router'
import { Modal } from 'antd'
import Image from "next/image";

// Local imports
import { ListItem, Button } from '@artsifai'
import { removeItemFromCart, placeOrder, fetchCartItems } from '@redux/reducers/cart.slice'

// Styles
import styles from '@styles/Cart.module.scss'
import { ROUTER_PATH } from '@constants/routes'
import Link from 'next/link'
import { FlexRow } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'
import { ArtAngleRightIcon, ArtEditIcon, ArtMinusIcon, ArtNavigateNextIcon, ArtPlusIcon, ArtTrashIcon } from '@components/artsifai_design/artsifai_icons'

const Cart: NextPage = () => {
  const cartItems = useSelector((state: any) => state.cart.items)
  const cartCount = useSelector((state: any) => state.cart.count)
  const dispatch = useDispatch()
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [currentItem, setCurrentItem] = useState('')
  const [confirmLoading, setConfirmLoading] = useState(false)
  const paginationLimit = 20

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

  const goToEdit = (editorID: string) => {
    router.push(
      `${
        // router.locale ? "/"+ router.locale :
        ''
      }${ROUTER_PATH.SAVED_CREATOR}/projectID=${editorID}`
    )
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

  const goToCheckout = () => {
    placeOrder()
    // router.push(ROUTER_PATH.CHECKOUT);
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
      {cartItems?.length && (
        <>
          <div
            className={styles.cartContainer}
            style={{
              marginTop: '150px',
            }}
          >
            <div
              style={{
                display: 'flex',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px',
              }}
            >
              <h2>Din varukorg</h2>
              <h3>Totalt: 150$</h3>
            </div>

            {cartItems?.length &&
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
            <div
              className={styles.flexRight}
              style={{
                marginTop: '40px',
                marginBottom: '100px',
              }}
            >
              <div
                className={`${styles.btn} ${styles.btnDefault} ${styles.widthFitContent}`}
              >
                <h5
                  style={{
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  Go to checkout &nbsp;
                  <ArtNavigateNextIcon size={30} />
                </h5>
              </div>
            </div>
          </div>
          <Modal
            visible={showModal}
            aria-labelledby="contained-modal-title-vcenter"
            title={'Delete item'}
            onCancel={handleCancel}
            footer={
              <FlexRow>
                <Button onClick={handleCancel} type="success">
                  Close
                </Button>
                <Button onClick={handleDeleteItem} type="danger">
                  <ArtTrashIcon /> Delete
                </Button>
              </FlexRow>
            }
          >
            <p>
              Are you sure you want to delete this item? This action is not
              reversible.
              <br />
              Your styles will be lost forever.
            </p>
          </Modal>
        </>
      )}
      {!cartItems?.length && (
        <div className={styles.emptyCart}>
          <h2>Your cart is empty</h2>
          <h3>
            <Link href={ROUTER_PATH.HOME}>
              <a>
                <ArtAngleRightIcon />
                &nbsp;
                <span>Back to home</span>
              </a>
            </Link>
          </h3>
        </div>
      )}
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

  return (
    <div key={index} className={styles.item}>
      <div className={styles.image}>
        {image ? (
          <Image
            src={image}
            objectFit={'contain'}
            alt={title}
            width={500}
            height={500}
          />
        ) : (
          <Image
            src={'/loading.svg'}
            objectFit={'contain'}
            alt={title}
            width={500}
            height={500}
          />
        )}
      </div>
      <div className={styles.content}>
        <h4>{title}</h4>
        <div className={styles.description}>
          <span>{description}</span>
          <div
            className={styles.imageSizeContainer}
            style={{
              marginBottom: '20px',
            }}
          >
            <div className={`${styles.imageSizeColumn} ${styles.flex2}`}>
              <span>50x70 cm: </span>
              <span>70x100 cm: </span>
              <span>40x60 cm: </span>
            </div>
            <div
              className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex1}`}
            >
              <Adder />
              <Adder />
              <Adder />
            </div>
            <div
              className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex2}`}
              style={{
                borderLeft: '1px solid rgba(120,120,120,0.25)',
                alignItems: 'flex-start',
              }}
            >
              <h3>150$</h3>
            </div>
          </div>
        </div>
        <div className={styles.buttons}>
          <Button type="danger" onClick={() => deleteItemModal(item)}>
            <ArtTrashIcon /> Delete
          </Button>
          <Button
            type="primary"
            onClick={() =>
              router.push('edit/projectID=' + editorStateProjectID)
            }
            style={{
              width: '100%',
            }}
          >
            <ArtEditIcon /> Edit
          </Button>
        </div>
      </div>
    </div>
  )
}

const Adder: FC<{ onUpdate?: () => void }> = ({ onUpdate }) => {
  return (
    <span className={styles.adderContainer}>
      <span className={styles.adderBtn}>
        <ArtMinusIcon />
      </span>
      0
      <span className={styles.adderBtn}>
        <ArtPlusIcon />
      </span>
    </span>
  )
}

export type CartItemType = {
  title: string
  description: string
  image: string
}

export default Cart
