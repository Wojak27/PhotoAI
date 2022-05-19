import React from 'react'
import Protected from '@/admin-components/protected'

function public_compositions() {
  return (
      <Protected>
          <div>public_compositions</div>
      </Protected>
  )
}

public_compositions.auth =true;

export default public_compositions