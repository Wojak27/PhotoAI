import { FC, useRef, useState } from 'react'
import style from '@styles/ArtsifaiDesign.module.scss'
import { Button } from './buttons'
import { ButtonType } from '@/types/componentTypes'
import { CSSProperties } from 'react'
import HoverImage from "react-hover-image"
import MyLoader from '@components/content_loaders/image_loader'
import aiStyle from '@styles/ArtsifaiDesign.module.scss'
import styles from '@styles/Home.module.scss'
import { event } from "nextjs-google-analytics";

export type GalleryItemType = {
  src: string, buttonText: string,
  data: {
    inspirationID: string,
    projectID?: string,
    title?: string,
    description?: string,
    id?: number | string,
    name: string,
    inspirationName?: string,
    price: PriceType
  },
}

export const ARTSIFAI_GalleryItemComponent: FC<{
  item: GalleryItemType
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  buttonType?: ButtonType
  dataTestid?: string
}> = ({
  item,
  maxSize,
  inEditorText,
  inEditorCallback,
  buttonType,
  dataTestid,
}) => {

    const [hasImageLoaded, setHasImageLoaded] = useState<boolean>(false)

    return (
      <div className={style.galleryItemContainer}>
        <div
          className={style.imageContainer}
          data-text={inEditorText ? inEditorText : 'Make your own'}
          data-testid={dataTestid}
          onClick={() => {
            event("inspiration_clicked", {
              category: "Engagement",
              label: "Clicked on inspiration: " + item.data.inspirationName + "with id: " + item.data.inspirationID,
              inspirationName: item.data.inspirationName,
              inspirationID: item.data.inspirationID
            });
            inEditorCallback && inEditorCallback(item)
          }
          }
        >
          {
            !hasImageLoaded &&
            <Skeleton width={170} height={250} />

          }

          <img
            src={item.src}
            onLoad={() => setHasImageLoaded(true)}
            style={{
              objectFit: 'contain',
              width: 'auto',
              maxHeight: `min(${maxSize + 'px' || '0px'},400px)`,
              height: '100%',
              maxWidth: `auto`,
            }}
            placeholder={'https://via.placeholder.com/350x150'}
            // onLoad={() => setIsCanvasLoading(false)}
            loading="lazy"
          />

        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'start',
            width: '100%',
          }}
        >
          <span
            style={{
              fontSize: '1.5rem',
              fontFamily: 'Arima',
            }}
          >
            {item.data.name || item.data.inspirationName || "No name"}
          </span>
          <span className={style.priceContainer}>From {item?.data?.price?.SEK}&nbsp;kr</span>
        </div>
      </div>
    )
  }

import React from 'react'
import Div from '@components/layout'
import useMediaQuery from '@hooks/mediaquery'
import { setIsCanvasLoading } from '@redux/helper_functions/editor.helper'
import { PriceType } from '@backend_types'
import Skeleton from 'react-loading-skeleton'

const artNames = [
  'Elated Anger',
  'Monstrous Compassion',
  'Passage',
  'Carefree Brother',
  'Leadership of Wonder',
  'Signs of Childhood',
  'Carefree Brother',
  'Clouds',
  'Picayune Shadows',
  'Entrance',
  'Love',
  'Despair of Flame',
  'Ecstatic Flower',
  'Discovery of Grace',
  'Servant of Disaster',
  'Overdue Audience',
  'Eminent Secret',
  'Divide of Dedication',
  'Mistake of Earth',
  'Thundering Winter',
  'Relief',
  'Dramatic Luck',
  'Chains',
  'Shame of Time',
  'Smile of Language',
]
export function GalleryRow({
  items,
  editFinalInspirationCallback,
}: {
  items: any
  editFinalInspirationCallback: any
}) {
  const [showShadows, setShowShadows] = useState<boolean>(false)
  const componentRef: any = useRef(null)
  const handleMouseExit = () => {
    setShowShadows(false)
    componentRef.current.scrollTo(0, 0)
  }
  const isDesktop = useMediaQuery('(min-width: 767px)')
  return (
    <div
      style={{
        overflowX: 'auto',
      }}
      className={`${styles.horizontalScrollContainer}`}
    >
      <div
        style={{
          overflowX: 'auto',
          maxWidth: '100%',
        }}
        className={`${styles.galleryRow}`}
      >
        <Div className={aiStyle.shadowLeft} show={showShadows}></Div>
        <div
          className={`col-xs-4 col-md-3 ${styles.galleryColumn} `}
          ref={componentRef}
          onMouseEnter={() => setShowShadows(true)}
          onMouseLeave={handleMouseExit}
        >
          {items.map((item: any, index: any) => {
            item.name = artNames.pop()
            return (
              <ARTSIFAI_GalleryItemComponent
                maxSize={!isDesktop ? 250 : 300}
                item={item}
                key={index}
                inEditorCallback={editFinalInspirationCallback}
                dataTestid="index_page_gallery_item"
              />
            )
          })}
        </div>
        <Div className={aiStyle.shadowRight} show={showShadows}></Div>
      </div>
    </div>
  )
}



export const ARTSIFAI_HoverGalleryItem: FC<{ src: string, hoverSrc: string, onClick?: React.MouseEventHandler<Element>, disabled?: boolean, style?: CSSProperties, className?: string, isPublic?: boolean }> =
  ({ src, hoverSrc, onClick, disabled, style, className, isPublic }) => {

    return (
      <div className='relative w-full hoverContainer  h-96  transition-all'>
        <div onClick={onClick} style={{ ...style }} className={`${className} hoverImages`}>
          <h2 className='absolute bottom-40 w-full text-center'>Oh Hai!</h2>
          <img src={src} className="hoverImage" />
          <img src={hoverSrc} className="hoverImage hoverSrcImage" />
        </div>
      </div>
    )
  }