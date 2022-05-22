import Protected from '@admin-components/protected'

function all_inspirations() {
  return (
    <Protected>
      <div>all_inspirations</div>
    </Protected>
  )
}

all_inspirations.auth = true

export default all_inspirations
