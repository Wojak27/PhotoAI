import { useSession } from 'next-auth/react'
import AccessDenied from '@/admin-components/access_denied'
import Layout from "@/admin-components/layout"

const Protected:React.FC<{children:any}> = ({children}) => {
  const { data: session, status } = useSession()
  const loading = status === 'loading'

  console.log('session', session)

  // When rendering client side don't display anything until loading is complete
  if (typeof window !== 'undefined' && loading) return null

  // If no session exists, display access denied message
  if (!session) {
    return <AccessDenied />
  }

  // If session exists, display content
  return (
    <Layout>
      {children}
    </Layout>
  )
}

export default Protected

