import React, { FC, ReactNode } from 'react'
import style from '../../styles/ArtsifaiDesign.module.scss'
import { Button } from './buttons'

const GalleryItemComponent: FC<{
  item: any
}> = ({ item }) => {
  return (
    <div className={style.galleryItemContainer}>
      <div className={style.imageContainer} data-text="Make your own">
        <img
          src={item.src}
          style={{
            objectFit: 'contain',
            width: '100%',
            height: 'auto',
          }}
          loading="lazy"
        />
      </div>
      <span className={style.priceContainer}>{item.price}</span>
      <div className={style.active}>
        <Button
          type="primary"
          onClick={() => console.log('clicked')}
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
