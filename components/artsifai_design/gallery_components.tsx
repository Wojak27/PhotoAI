import { FC } from 'react'
import style from '@styles/ArtsifaiDesign.module.scss'
import { Button } from './buttons'
import { ButtonType } from '@/types/componentTypes'

const GalleryItemComponent: FC<{
  item: any
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  buttonType?: ButtonType
}> = ({ item, maxSize, inEditorText, inEditorCallback, buttonType }) => {
  return (
    <div className={style.galleryItemContainer}>
      <div
        className={style.imageContainer}
        data-text={inEditorText ? inEditorText : 'Make your own'}
        onClick={() =>
          inEditorCallback ? inEditorCallback(item) : console.log('Make own!')
        }
      >
        <img
          src={item.src}
          style={{
            objectFit: 'contain',
            width: 'auto',
            maxHeight:"400px",
            maxWidth: '100%'
            
          }}
          loading="lazy"
        />
      </div>
      <span className={style.priceContainer}>{item.price}</span>
      <div className={style.active}>
        <Button
          type={buttonType ? buttonType : 'primary'}
          onClick={() =>
            inEditorCallback ? inEditorCallback(item) : console.log('Make own!')
          }
          round={true}
          size={10}
        >
          {item.buttonText ? item.buttonText : 'Make own'}
        </Button>
      </div>
    </div>
  )
}
export { GalleryItemComponent }
