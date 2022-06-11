import Protected from '@admin-components/protected'
import { Button } from '@components/artsifai_design/buttons'
import GallerySection from '@components/gallery_section'
import style from "@styles/Gallery.module.scss"

function public_inspirations() {
  return (
    <Protected>
      <div className={style.container}>
        <GallerySection sectionID='1' />
        <Button type="primary" onClick={() => { }}>
          Create section
        </Button>
      </div>
    </Protected>
  )
}

public_inspirations.auth = true

export default public_inspirations
