import React from 'react'
import Protected from '@/admin-components/protected'

function all_compositions() {
  return (
    <Protected>
      <div>all_compositions</div>
    </Protected>
  )
}

all_compositions.auth = true

export default all_compositions
