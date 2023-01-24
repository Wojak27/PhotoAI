import AccessDenied from 'components/admin/access_denied'
import AdminLayout from 'components/admin/layout'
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
  return <AdminLayout drawerButton={drawerButton}>{children}</AdminLayout>
}

export default Protected
