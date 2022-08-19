import { NextPage } from 'next'
import { FC, useEffect, useState } from 'react'
import { List } from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import { FaTrashAlt, FaEdit, FaAngleRight, FaRegEdit } from 'react-icons/fa'
import { useRouter } from 'next/router'
import { Modal } from 'react-bootstrap'
import Image from "next/image";

// Local imports
import { ListItem, Button } from '@artsifai'
import { removeItemFromCart, placeOrder, fetchCartItems } from '@redux/reducers/cart.slice'

// Styles
import styles from '@styles/Cart.module.scss'
import { ROUTER_PATH } from '@constants/routes'
import { MdNavigateNext } from 'react-icons/md'
import { BiMinus } from 'react-icons/bi'
import { BsPlusLg, BsTrashFill } from 'react-icons/bs'
import Link from 'next/link'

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
    router.push(`${
      // router.locale ? "/"+ router.locale : 
      ""
      }${ROUTER_PATH.SAVED_CREATOR}/projectID=${editorID}`)
  }

  const handleDeleteItem = () => {
    setConfirmLoading(true)
    removeItemFromCart(currentItem)
    fetchCartItems()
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
    console.log(Object.values(cartItems))

  }, []);

  useEffect(() => {
    console.log(cartItems)
  }, [cartItems])

  return (
    <div className={styles.container}>
      {
        cartItems?.length &&
        <>
          <div className={styles.cartContainer}>
            <div className={styles.flexRight} style={{
              marginBottom: "40px",
            }}>
              <div className={`${styles.btn} ${styles.btnDefault} ${styles.widthFitContent}`}>
                <h5 style={{
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                }}>
                  Go to checkout &nbsp;<MdNavigateNext size={30} />
                </h5>
              </div>
            </div>
            <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
              <h2>Din varukorg</h2>
              <h3>Totalt: 150$</h3>
            </div>

            {
              cartItems?.length &&
              cartItems.map((item: any, index: number) => {
                return (
                  <ItemHolder {...item} index={index} deleteItemModal={() => deleteItemModal(item.description)} item={item} />
                )
              })
            }
            <div className={styles.flexRight} style={{
              marginTop: "40px",
            }}>
              <div className={`${styles.btn} ${styles.btnDefault} ${styles.widthFitContent}`}>
                <h3 style={{
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                }}>
                  Go to checkout &nbsp;<MdNavigateNext size={30} />
                </h3>
              </div>
            </div>
          </div>
          <Modal
            show={showModal}
            size="lg"
            aria-labelledby="contained-modal-title-vcenter"
            centered
          >
            <Modal.Header closeButton>
              <Modal.Title id="contained-modal-title-vcenter">
                Delete item
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p>
                Are you sure you want to delete this item? This action is not
                reversible.
                <br />
                Your styles will be lost forever.
              </p>
            </Modal.Body>
            <Modal.Footer>
              <Button onClick={() => handleCancel()} type="success">
                Close
              </Button>
              <Button onClick={() => handleDeleteItem()} type="danger-light">
                <FaTrashAlt /> Delete
              </Button>
            </Modal.Footer>
          </Modal>
        </>
      }
      {
        !cartItems?.length &&
        <div className={styles.emptyCart}>
          <h2>Your cart is empty</h2>
          <h3>
            <Link href={ROUTER_PATH.HOME}>
              <a>
                <FaAngleRight />
                &nbsp;
                <span>Back to home</span>
              </a>
            </Link>
          </h3>
        </div>
      }
    </div>
    // <div
    //   style={{
    //     display: 'grid',
    //     placeItems: 'center',
    //     marginBottom: '50px',
    //     minHeight: '100vh',
    //     paddingTop: '80px',
    //   }}
    // >
    //   <div style={{ maxWidth: '1000px', minWidth: '200px' }}>
    //     {cartCount > 0 && (
    //       <div className={style.header}>
    //         <span className={style.title}>Din kundvagn</span>
    //         <Button type="success" onClick={() => goToCheckout()}>
    //           Till kassan <FaAngleRight size={20} />
    //         </Button>
    //       </div>
    //     )}
    //     {cartCount === 0 && (
    //       <div className={style.empty}>
    //         <span className={style.emptyText}>
    //           Din kundvagn är tom{' '}
    //           <Button
    //             id="empty-cart-button"
    //             type="light"
    //             onClick={() => router.push(ROUTER_PATH.HOME)}
    //           >
    //             <u>Till huvudsidan</u>
    //           </Button>
    //         </span>
    //       </div>
    //     )}
    //     {cartCount > 0 && (
    //       <List
    //         itemLayout="vertical"
    //         size="large"
    //         pagination={
    //           cartCount > paginationLimit
    //             ? {
    //               onChange: (page: any) => { },
    //               pageSize: paginationLimit,
    //             }
    //             : false
    //         }
    //         dataSource={Object.keys(cartItems)}
    //         footer={
    //           <div className={style.footer}>
    //             <span className={style.price}>
    //               <b>Totalt: </b> 2599kr
    //             </span>
    //             <Button type="success" onClick={() => goToCheckout()}>
    //               Till kassan <FaAngleRight size={20} />
    //             </Button>
    //           </div>
    //         }
    //         renderItem={(item: any) => {
    //           return (
    //             <ListItem
    //               key={item}
    //               extra={
    //                 <img
    //                   width={272}
    //                   alt="logo"
    //                   src={
    //                     'https://images.unsplash.com/photo-1651648814980-55936f67f9f7?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1171&q=80'
    //                   }
    //                 />
    //               }
    //               title={item}
    //               actions={[
    //                 <Button
    //                   onClick={() => goToEdit(item)}
    //                   type={'primary'}
    //                   key={1}
    //                 >
    //                   <FaEdit /> &nbsp; Edit
    //                 </Button>,
    //                 <Button
    //                   onClick={() => deleteItemModal(item)}
    //                   type={'danger'}
    //                   key={2}
    //                 >
    //                   <FaTrashAlt /> &nbsp; Delete
    //                 </Button>,
    //               ]}
    //             >
    //               {item}
    //             </ListItem>)
    //         }
    //         }
    //       />
    //     )}
    //   
    //   </div>
    // </div>
  )
}



const ItemHolder: FC<{ index: number, deleteItemModal: any, item: any } & CartItemType> = ({ title, description, image, deleteItemModal, item, index }) => {
  console.log(index, title, description, image)
  return (
    <div key={index} className={styles.item}>
      <div className={styles.image}>
        <Image src={image} objectFit={"contain"} alt={title} width={500} height={500} />
      </div>
      <div className={styles.content}>
        <h4>{title}</h4>
        <div className={styles.description}>
          <span>
            {description}
          </span>
          <div className={styles.imageSizeContainer} style={{
            marginBottom: "20px",
          }}>
            <div className={`${styles.imageSizeColumn} ${styles.flex2}`}  >
              <span>50x70 cm: </span>
              <span>70x100 cm: </span>
              <span>40x60 cm: </span>
            </div>
            <div className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex1}`}>
              <Adder />
              <Adder />
              <Adder />
            </div>
            <div className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex2}`}
              style={{
                borderLeft: "1px solid rgba(120,120,120,0.25)",
                alignItems: "flex-start"
              }}
            >
              <h3>150$</h3>
            </div>
          </div>
        </div>
        <div className={styles.buttons}>
          <div onClick={() => deleteItemModal(item)} className={`${styles.btnDanger}  ${styles.btn}`}><BsTrashFill /> Delete</div>
          <div onClick={() => { }} className={`${styles.btnInfo} ${styles.btn}`}><FaRegEdit /> Edit</div>
        </div>
      </div>
    </div>
  )
}


const Adder: FC<{ onUpdate?: () => void }> = ({ onUpdate }) => {
  return (
    <span className={styles.adderContainer}>
      <span className={styles.adderBtn}>
        <BiMinus />
      </span>
      0
      <span className={styles.adderBtn}>
        <BsPlusLg />
      </span>
    </span>
  )
}

export type CartItemType = {
  title: string,
  description: string,
  image: string
}

const items: CartItemType[] = [
  {
    title: "Tilte 1",
    description: "Reference: 023490432_bg",
    image: "/1.jpg"
  },
  {
    title: "Tilte 2",
    description: "Reference: 023490432_bg",
    image: "/2.jpg"
  },
  {
    title: "Tilte 3",
    description: "Reference: 023490432_bg",
    image: "/3.jpg"
  },
  {
    title: "Tilte 4",
    description: "Reference: 023490432_bg",
    image: "/4.jpg"
  },
]

export default Cart
