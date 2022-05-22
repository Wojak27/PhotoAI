import Protected from '@admin-components/protected'

function landing_page_inspirations() {
  return (
    <Protected>
      <div>landing_page_inspirations</div>
    </Protected>
  )
}

landing_page_inspirations.auth = true
export default landing_page_inspirations
