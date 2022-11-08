import Protected from '@admin-components/protected'
import { useState, useEffect } from 'react'
import { Button } from '@components/artsifai_design'
import { useRouter } from 'next/router'
import { ROUTER_PATH } from '@constants/routes'
import axios from 'axios'
import { collection, getDocs, query } from 'firebase/firestore'
import { getDB } from '@lib/firebase/firebaseConfig'
import { API_DeleteFinalInspiration_FromID } from '@redux/reducers/admin/inspirations.slice'
import { DB_ProjectStateType } from '@backend_types'
import { FIRESTORE_COLLECTION } from '@backend_constants'
import { InspirationTableItemType } from '@components/admin/all_inspirations_table'
import { ARTSIFAI_GalleryItemComponent } from '@components/artsifai_design/gallery_components'
import AllBackgroundTable from '@components/admin/all_backgrounds_table'

function BackgroundPage() {


  return (
    <Protected>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          justifyContent: 'center',
          width: '100vw',
          marginBottom: "30px"
        }}
      >
        <label htmlFor="svg">Upload an svg file here:</label>

        <input type="file"
          id="avatar" name="svg"
          accept="image/svg+xml"></input>
      </div>
      <AllBackgroundTable deleteDialog={() => { }} viewProject={() => { }} />
    </Protected>
  )
}

BackgroundPage.auth = true
export default BackgroundPage
