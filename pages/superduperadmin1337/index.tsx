import Protected from 'components/admin/protected'
import { Button } from 'components/artsifai_design'
import { ADMIN_BACKEND_PATHS } from '@constants/routes'
import { useFirebaseToken, useSession } from '@providers/auth_provider'
import axios from 'axios'
import { useModalHooks } from '@providers/modal_provider'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { useEffect } from 'react'
import { useAppDispatch } from '@redux/store'
// import { getSession } from 'next-auth/react'
import { getDB } from '../../lib/firebase/firebaseConfig';
import { FIRESTORE_COLLECTION } from '../../_backend/functions/src/constants/routes_firestore';
import { collection, query } from '@firebase/firestore'
import { useCollection } from 'react-firebase-hooks/firestore'
import { useState } from 'react';
import { Card } from 'antd'
import { BiHomeAlt } from 'react-icons/bi'
import { MdOutlineSpaceDashboard } from 'react-icons/md'
import { where } from 'firebase/firestore'

function Index(): JSX.Element {
  const {
    onHideModal,
    onShowModal,
    onSetModalContent,
    onSetModalTitle,
    onSetModalFooter,
    onSetModalSize,
    onSetBackdrop,
  } = useModalHooks()

  const {
    onHideDrawer,
    onShowDrawer,
    onSetDrawerContent,
    onSetDrawerExtra,
    onSetDrawerSize,
    onSetDrawerTitle,
  } = useDrawerHooks()

  const getFToken = useFirebaseToken()
  const getHelloWorld = async () => {
    const headers: any = await getFToken()
    console.log('token:', headers)
    axios.get(ADMIN_BACKEND_PATHS.HELLO_WORLD, headers)
  }
  const dispatch = useAppDispatch()


  const testModal = () => {
    onSetModalTitle('Modal Title')
    onSetModalContent('Modal Content')
    onSetBackdrop('static')
    onSetModalFooter(
      <Button
        onClick={() => {
          onHideModal()
        }}
      >
        Close
      </Button>
    )
  }

  const testDrawer = () => {
    onSetDrawerTitle('Drawer Title')
    onSetDrawerContent('Drawer Content')
    onSetDrawerExtra(
      <Button
        onClick={() => {
          onHideDrawer()
        }}
      >
        Close
      </Button>
    )
  }

  useEffect(() => {
    testModal()
    testDrawer()
  }, [])

  const [orderCountRaw, loading, error] = useCollection(query(collection(getDB(), FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS)))
  const [orderCount, setOrderCount] = useState<number | null>(null)
  useEffect(() => {

    if (orderCountRaw) {
      setOrderCount(orderCountRaw.size)
    }

  }, [orderCountRaw])

  return (
    <Protected>
      <h3 className='flex'><MdOutlineSpaceDashboard /> &nbsp;Dashboard</h3>
      <Card title="Number of orders" bordered={false} style={{ width: 300 }}>
        {
          orderCount
        }

      </Card>

    </Protected>
  )
}

Index.auth = true

export default Index
