import Protected from '@/admin-components/protected'

function Index(): JSX.Element {
  return (
      <Protected>
        This page is only accessible to authenticated users.
      </Protected>
  )
}

Index.auth = true

export default Index
