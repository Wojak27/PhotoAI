import { FC, useState } from 'react'
import style from '@styles/ArtsifaiDesign.module.scss'
import { Button } from './buttons'
import { ButtonType } from '@/types/componentTypes'
import MyLoader from '@components/content_loaders/image_loader'
import { setIsLoading } from '@redux/editor.thunk'
import { min } from 'lodash'

const GalleryItemComponent: FC<{
  item: any
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  buttonType?: ButtonType
  dataTestid?: string
}> = ({ item, maxSize, inEditorText, inEditorCallback, buttonType, dataTestid }) => {
  return (
    <div className={style.galleryItemContainer}>
      <div
        className={style.imageContainer}
        data-text={inEditorText ? inEditorText : 'Make your own'}
        data-testid={dataTestid}
        onClick={() =>
          inEditorCallback ? inEditorCallback(item) : console.log('Make own!')
        }
      >
        {
          <img
            src={item.src}
            style={{
              objectFit: 'contain',
              width: 'auto',
              maxHeight: `min(${maxSize + "px" || "0px"},400px)`,
              height: "100%",
              maxWidth: `auto`,

            }}
            placeholder={"https://via.placeholder.com/350x150"}
            onLoad={() => setIsLoading(false)}
            loading="lazy"
          />
        }
      </div>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px'
      }}>
        <span style={{
          fontSize: '1.5rem',
          fontFamily: 'Arima',
        }}
        >{item.name}</span>
        <span className={style.priceContainer}>{item.price}&nbsp;kr</span>

      </div>
      <div className={style.active}>
        <Button
          type={buttonType ? buttonType : 'primary'}
          onClick={() =>
            inEditorCallback ? inEditorCallback(item) : console.log('Make own!')
          }
          round={true}
          size={10}
        >
          {'Make own'}
        </Button>
      </div>
    </div>
  )
}
export { GalleryItemComponent }
