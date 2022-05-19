import React from 'react'
import Protected from '@/admin-components/protected'

function create_style() {
  return (
      <Protected>
          <div>create_style</div>
      </Protected>
  )
}

create_style.auth =true;

export default create_style