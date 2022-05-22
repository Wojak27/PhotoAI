import Protected from '@admin-components/protected'

function public_inspirations() {
  return (
    <Protected>
      <div>public_inspirations</div>
    </Protected>
  )
}

public_inspirations.auth = true

export default public_inspirations
