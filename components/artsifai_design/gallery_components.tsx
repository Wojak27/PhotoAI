import style from '@styles/ArtsifaiDesign.module.scss'
import { ButtonType } from '@/types/componentTypes'
import { CSSProperties, FC, useRef, useState } from 'react'
import aiStyle from '@styles/ArtsifaiDesign.module.scss'
import styles from '@styles/Home.module.scss'
import { event } from "nextjs-google-analytics";
import React from 'react'
import Div from 'components/layout'
import useMediaQuery from '@hooks/mediaquery'
import { PriceType } from '@backend_types'
import Skeleton from 'react-loading-skeleton'
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Button } from './buttons'
import axios_ from '@functions/axios'
import { ADMIN_BACKEND_PATHS } from '@constants/routes'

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
    inspirationHoverImage?: string
  },
}

export const ARTSIFAI_GalleryItemComponent: FC<{
  item: GalleryItemType
  maxSize?: number
  inEditorText?: string
  inEditorCallback?: Function
  buttonType?: ButtonType
  dataTestid?: string
  showHoverImage?: boolean
}> = ({
  item,
  maxSize,
  inEditorText,
  inEditorCallback,
  buttonType,
  dataTestid,
  showHoverImage = false
}) => {

    const [hasImageLoaded, setHasImageLoaded] = useState<boolean>(false)
    const [isHover, setIsHover] = useState<boolean>(false)
    useEffect(() => {
      console.log("isHover", isHover)
    }, [isHover])

    const router = useRouter()

    return (
      <div className='grid place-items-center w-full px-4'>
        <div className={style.galleryItemContainer} onMouseEnter={() => setIsHover(true)} onMouseLeave={() => setIsHover(false)}>

          <div className={`${style.imageContainerWrapper}`}>
            <div
              className={`${style.imageContainer} h-full ${showHoverImage && !router.asPath.includes("superduperadmin1337") ? "" : style.hoverActive}`}
              data-text={!showHoverImage || router.asPath.includes("superduperadmin1337") ? inEditorText ? inEditorText : 'Make your own' : null}
              data-testid={dataTestid}
              onClick={() => {
                event("inspiration_clicked", {
                  category: "Engagement",
                  label: "Clicked on inspiration: " + item.data?.inspirationName + "with id: " + item.data.inspirationID,
                  inspirationName: item.data?.inspirationName,
                  inspirationID: item.data?.inspirationID
                });
                inEditorCallback && inEditorCallback(item)
              }
              }
            >

              {
                !hasImageLoaded &&
                <Skeleton width={170} height={Math.min(200, maxSize || 200) + "px"} />
              }
              <div className={`relative flex flex-row justify-center items-center opacity-100 ${showHoverImage && !!item.data.inspirationHoverImage && isHover ? "opacity-0" : ""} transition-opacity duration-500`} style={{
                boxShadow: "0px 1px 7px 0px rgba(53, 5, 5, 0.2)"
              }} >

                <img
                  src={item.src}
                  onLoad={() => setHasImageLoaded(true)}
                  style={{
                    objectFit: 'contain',
                    width: 'auto',
                    maxHeight: `min(${maxSize + 'px' || '0px'},400px)`,
                    maxWidth: `auto`,
                  }}
                  placeholder={'https://via.placeholder.com/350x150'}
                  loading="lazy"
                />
              </div>
              {
                showHoverImage && !!item.data.inspirationHoverImage &&
                <div className={`absolute top-0 left-0 right-0 bottom-0 grid items-center cursor-pointer overflow-hidden  opacity-0 ${isHover ? "opacity-100" : ""} transition-opacity duration-500`}>
                  <img src={item.data.inspirationHoverImage} height={"100%"} width={"100%"} style={{ objectFit: "cover", height: "100%", width: "100%" }} />
                </div>
              }

            </div>

          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'start',
              width: '100%',
              cursor: "pointer",
            }}
          >
            <span className={style.itemNameContainer}>
              {item.data?.name || item.data?.inspirationName || "No name"}
            </span>
            <span className={style.priceContainer}>From {item?.data?.price?.SEK}&nbsp;kr</span>
          </div>

        </div>
      </div>
    )
  }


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



export const ARTSIFAI_HoverGalleryItem: FC<{ src: string, hoverSrc: string, onClick?: React.MouseEventHandler<Element>, disabled?: boolean, style?: CSSProperties, className?: string, isPublic?: boolean, updateImagesCallback: (imageUrl: string, isHover: boolean) => void }> =
  ({ src, hoverSrc, onClick, disabled, style, className, isPublic, updateImagesCallback }) => {

    const fileInputTopRef = useRef(null)
    const fileInputBottomRef = useRef(null)

    const handleButtonTopClick = (e: any) => {
      // @ts-ignore
      fileInputTopRef.current?.click()
    }

    const handleButtonBottomClick = (e: any) => {
      // @ts-ignore
      fileInputBottomRef.current?.click()
    }

    const handleChangeTop = async (event: any) => {
      const fileUploaded = event.target.files[0];
      console.log("file uploaded")
      const imgUrl = await API_ADMIN_Upload_ImageFile(fileUploaded)
      updateImagesCallback(imgUrl, false);
    };

    const handleChangeBottom = async (event: any) => {
      const fileUploaded = event.target.files[0];
      console.log("file uploaded")
      const imgUrl = await API_ADMIN_Upload_ImageFile(fileUploaded);
      updateImagesCallback(imgUrl, true)
    };

    const API_ADMIN_Upload_ImageFile = async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const fileURL = await axios_.post(ADMIN_BACKEND_PATHS.UPLOAD_FILE, formData)
        return fileURL.data
      } catch (e: any) {
        return ""
      }
    }


    return (
      <div className='relative w-full hoverContainer  h-96  transition-all'>
        <div onClick={onClick} style={{ ...style }} className={`${className} hoverImages`}>
          <h2 className='absolute bottom-40 w-full text-center'>Oh Hai!</h2>
          <img src={src} className="hoverImage" />
          <img src={hoverSrc} className="hoverImage hoverSrcImage" />
        </div>

        {
          !isPublic ? 
          <div className="absolute">
          <Button onClick={handleButtonTopClick}>
            Upload a Top image
          </Button>
          <input type="file"
            ref={fileInputTopRef}
            onChange={handleChangeTop}
            style={{ display: 'none' }}
            accept="image/png, image/jpeg"
          />
          <Button onClick={handleButtonBottomClick}>
            Upload a Bottom image
          </Button>
          <input type="file"
            ref={fileInputBottomRef}
            onChange={handleChangeBottom}
            style={{ display: 'none' }}
            accept="image/png, image/jpeg"
          />
        </div> :""}
      </div>
    )
  }