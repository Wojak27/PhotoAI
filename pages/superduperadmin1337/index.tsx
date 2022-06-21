import Protected from '@admin-components/protected'
import { Button } from '@components/artsifai_design'
import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { helloWorld } from '@functions/functions'
import { useFirebaseToken } from '@providers/auth_provider'
import axios from 'axios'
import { useModalHooks } from '@providers/modal_provider'
import { useDrawerHooks } from '@providers/right_drawer_provider'
import { useEffect } from 'react'
// import { getSession } from 'next-auth/react'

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

  // const session = getSession()
  const getFToken = useFirebaseToken()
  const getToken = async () => {
    // console.log('Session: ', session)
    console.log('token:', await getFToken())
  }

  const getHelloWorld = async () => {
    const headers: any = await getFToken()
    console.log('token:', headers)
    axios.get(ADMIN_BACKEND_PATH.HELLO_WORLD, headers)
  }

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
    onSetDrawerSize('700px')
  }

  useEffect(() => {
    testModal()
    testDrawer()
  }, [])

  return (
    <Protected>
      This page is only accessible to authenticated users.{' '}
      <Button type="primary" onClick={() => getToken()}>
        Get token
      </Button>
      <Button type="primary" onClick={() => getHelloWorld()}>
        Say hi to firebase auth
      </Button>
      <Button type="primary" onClick={() => helloWorld()}>
        Hello world
      </Button>
      <Button type="primary" onClick={() => onShowModal()}>
        Show modal
      </Button>
      <Button type="primary" onClick={() => onShowDrawer()}>
        Show Drawer
      </Button>
      <span style={{ marginTop: "50px" }}>
        Buttons test
      </span>
      <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
        <Button type="primary" onClick={() => {}}>
          Primary
        </Button>
        <Button type="secondary" onClick={() => {}}>
          Secondary
        </Button>
        <Button type="success" onClick={() => {}}>
          Success
        </Button>
        <Button type="warning" onClick={() => {}}>
          Warning
        </Button>
        <Button type="danger" onClick={() => {}}>
          Danger
        </Button>
      </div>
    </Protected>
  )
}

Index.auth = true

export default Index
