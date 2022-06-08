import AccessDenied from '@admin-components/access_denied'
import Layout from '@admin-components/layout'
import { useSession } from '@providers/auth_provider'

const Protected: React.FC<{
  children: any
  drawerButton?: React.ReactNode
}> = ({ children, drawerButton }) => {
  const user = useSession()


  // If no session exists, display access denied message
  if (!user) {
    return <AccessDenied />
  }

  // If session exists, display content
  return <Layout drawerButton={drawerButton}>{children}</Layout>
}

export default Protected
