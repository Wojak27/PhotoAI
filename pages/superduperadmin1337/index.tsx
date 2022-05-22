import Protected from '@admin-components/protected'
import { Button } from '@components/artsifai_design'
import { ADMIN_BACKEND_PATH } from '@constants/routes'
import { helloWorld } from '@functions/functions'
import { useFirebaseToken } from '@providers/auth_provider'
import axios from 'axios'
// import { getSession } from 'next-auth/react'

function Index(): JSX.Element {
  console.log('helloWorld admin')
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

  console.log('Superduperadmin1337')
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
    </Protected>
  )
}

Index.auth = true

export default Index
