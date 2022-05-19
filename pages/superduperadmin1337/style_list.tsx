import React from 'react'
import Protected from '@/admin-components/protected'

function style_list() {
  return (
    <Protected>
      <div>style_list</div>
    </Protected>
  )
}

style_list.auth = true

export default style_list
