import React from 'react'
import Protected from '@/admin-components/protected'

function landing_page_compositions() {
  return (
      <Protected>
          <div>landing_page_compositions</div>
      </Protected>
  )
}

landing_page_compositions.auth =true;
export default landing_page_compositions