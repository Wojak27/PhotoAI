import { NextPage } from 'next'
import { useEffect, useState } from 'react'
import { List } from 'antd'
import { useSelector, useDispatch } from 'react-redux'
import { FaTrashAlt, FaEdit, FaAngleRight } from 'react-icons/fa'
import { useRouter } from 'next/router'
import { Modal } from 'react-bootstrap'

// Local imports
import { ListItem, Button } from '@artsifai'
import { removeItemFromCart, placeOrder } from '@redux/reducers/cart.slice'

// Styles
import style from '@styles/Cart.module.scss'
import { ROUTER_PATH } from '@constants/routes'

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

  return (
    <div
      style={{
        display: 'grid',
        placeItems: 'center',
        marginBottom: '50px',
        minHeight: '100vh',
        paddingTop: '80px',
      }}
    >
      <div style={{ maxWidth: '1000px', minWidth: '200px' }}>
        {cartCount > 0 && (
          <div className={style.header}>
            <span className={style.title}>Din kundvagn</span>
            <Button type="success" onClick={() => goToCheckout()}>
              Till kassan <FaAngleRight size={20} />
            </Button>
          </div>
        )}
        {cartCount === 0 && (
          <div className={style.empty}>
            <span className={style.emptyText}>
              Din kundvagn är tom{' '}
              <Button
                id="empty-cart-button"
                type="light"
                onClick={() => router.push(ROUTER_PATH.HOME)}
              >
                <u>Till huvudsidan</u>
              </Button>
            </span>
          </div>
        )}
        {cartCount > 0 && (
          <List
            itemLayout="vertical"
            size="large"
            pagination={
              cartCount > paginationLimit
                ? {
                  onChange: (page: any) => { },
                  pageSize: paginationLimit,
                }
                : false
            }
            dataSource={Object.keys(cartItems)}
            footer={
              <div className={style.footer}>
                <span className={style.price}>
                  <b>Totalt: </b> 2599kr
                </span>
                <Button type="success" onClick={() => goToCheckout()}>
                  Till kassan <FaAngleRight size={20} />
                </Button>
              </div>
            }
            renderItem={(item: any) => {
              console.log("item", item)
              return (
                <ListItem
                  key={item}
                  extra={
                    <img
                      width={272}
                      alt="logo"
                      src={
                        'https://images.unsplash.com/photo-1651648814980-55936f67f9f7?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1171&q=80'
                      }
                    />
                  }
                  title={item}
                  actions={[
                    <Button
                      onClick={() => goToEdit(item)}
                      type={'primary'}
                      key={1}
                    >
                      <FaEdit /> &nbsp; Edit
                    </Button>,
                    <Button
                      onClick={() => deleteItemModal(item)}
                      type={'danger'}
                      key={2}
                    >
                      <FaTrashAlt /> &nbsp; Delete
                    </Button>,
                  ]}
                >
                  {item}
                </ListItem>)
            }
            }
          />
        )}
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
      </div>
    </div>
  )
}

export default Cart
