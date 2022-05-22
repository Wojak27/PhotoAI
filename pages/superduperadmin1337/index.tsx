import Protected from '@admin-components/protected'
import { Button } from '@components/artsifai_design'
import { getBearerToken, helloWorld } from '@functions/functions'
// import { getSession } from 'next-auth/react'

function Index(): JSX.Element {
  // const session = getSession()
  const getToken = async () => {
    // console.log('Session: ', session)
    const token = await getBearerToken()
    console.log('token:', token)
  }
  return (
    <Protected>
      This page is only accessible to authenticated users.{' '}
      <Button type="primary" onClick={() => getToken()}>
        Get token
      </Button>
      <Button type="primary" onClick={() => helloWorld()}>
        Hello world
      </Button>
    </Protected>
  )
}

Index.auth = true

export default Index
