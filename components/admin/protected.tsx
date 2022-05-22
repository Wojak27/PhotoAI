import AccessDenied from '@admin-components/access_denied'
import Layout from '@admin-components/layout'
import { useAuth, isLoading } from '@providers/auth_provider'

const Protected: React.FC<{ children: any }> = ({ children }) => {
  const auth = useAuth()

  console.log('session', auth)

  // When rendering client side don't display anything until loading is complete
  if (typeof window !== 'undefined' && isLoading()) return null

  // If no session exists, display access denied message
  if (!auth) {
    return <AccessDenied />
  }

  // If session exists, display content
  return <Layout>{children}</Layout>
}

export default Protected
