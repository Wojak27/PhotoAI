import style from '@styles/ArtsifaiDesign.module.scss'
import { ButtonType } from '@/types/componentTypes'
import { CSSProperties, FC, useRef, useState } from 'react'
import aiStyle from '@styles/ArtsifaiDesign.module.scss'
import { event } from "@providers/gdpr_provider";
import styles from '@styles/Home.module.scss'
import React from 'react'
import Div from 'components/layout'
import useMediaQuery from '@hooks/mediaquery'
import { GalleryItemType, PriceType } from '@backend_types'
import Skeleton from 'react-loading-skeleton'
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Button } from './buttons'
import axios_ from '@functions/axios'
import { ADMIN_BACKEND_PATHS } from '@constants/routes'
import Image from 'next/legacy/image'
import { FormattedMessage } from 'react-intl'
import { useAppSelector } from '@redux/store';
import { getCurrencySymbol } from 'util/currencies';

export const ARTSIFAI_GalleryItemComponent: FC<{
  item?: GalleryItemType
  maxSize: number
  inEditorText?: string
  inEditorCallback?: Function
  buttonType?: ButtonType
  dataTestid?: string
  showHoverImage?: boolean
  showHoverFirst?: boolean
}> = ({
  item,
  maxSize,
  inEditorText,
  inEditorCallback,
  buttonType,
  dataTestid,
  showHoverImage = true,
  showHoverFirst = false
}) => {

    const [hasImageLoaded, setHasImageLoaded] = useState<boolean>(false)
    const [isHover, setIsHover] = useState<boolean>(false)
    const localization = useAppSelector(state => state.localization)

    const globalDiscount = useAppSelector(state => state.localization.globalDiscount)

    const router = useRouter()

    return (
      <div className='grid place-items-center w-full px-2 '>
        <div className={style.galleryItemContainer} onMouseEnter={() => setIsHover(true)} onMouseLeave={() => setIsHover(false)}>

          <div className={`${style.imageContainerWrapper}`}>
            <div
              className={`${style.imageContainer} h-full ${showHoverImage && !router.asPath.includes("superduperadmin1337") ? "" : style.hoverActive}`}
              data-text={!showHoverImage || router.asPath.includes("superduperadmin1337") ? inEditorText ? inEditorText : 'Make your own' : null}
              data-testid={dataTestid}
              style={{
                height: Math.min(maxSize, 250) + "px",
                width: Math.min(250 / (4 / 3), maxSize / (4 / 3)) + "px",
              }}
              onClick={() => {
                event("inspiration_clicked", {
                  category: "Engagement",
                  label: "Clicked on inspiration: " + item?.data?.inspirationName + "with id: " + item?.data.inspirationID,
                  inspirationName: item?.data?.inspirationName,
                  inspirationID: item?.data?.inspirationID,
                });
                inEditorCallback && inEditorCallback(item)
              }
              }
            >
              {/* {
                item?.data?.inspirationID &&
              <Link href={'/edit/projectID=' + item.data.inspirationID} style={{zIndex: -1000}} >
              </Link>
              } */}

              <div className={`relative flex flex-row w-full h-full justify-center items-center opacity-100 ${!!item?.data.inspirationHoverImage && showHoverImage && (isHover) ? "opacity-100" : ""} transition-opacity duration-500`} style={{
                boxShadow: "0px 1px 7px 0px rgba(53, 5, 5, 0.2)"
              }} >
                {
                  (!hasImageLoaded || !item) &&
                  <span className='absolute w-fit h-fit top-0 left-0'>
                    <Skeleton width={Math.min(300 / (4 / 3), maxSize / (4 / 3)) + "px"} height={Math.min(maxSize, 300) + "px"} />
                  </span>
                }


                <img
                  src={item?.src}
                  onLoad={() => setHasImageLoaded(true)}
                  // @ts-ignore
                  fetchpriority='low'
                  style={{
                    objectFit: 'contain',
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    maxHeight: `min(${maxSize + 'px' || '300px'},400px)`,
                    maxWidth: `auto`,
                  }}
                  placeholder={'https://via.placeholder.com/350x150'}
                  loading="lazy"
                />
              </div>
              {
                showHoverImage && !!item?.data.inspirationHoverImage &&
                <div className={`absolute top-0 left-0 right-0 bottom-0 grid items-center cursor-pointer overflow-hidden  opacity-0 ${(showHoverFirst ? isHover : !isHover) ? "opacity-0" : "opacity-100"} transition-opacity duration-500`}>
                  <img src={item.data.inspirationHoverImage} height={"100%"} width={"100%"} style={{ objectFit: "cover", height: "100%", width: "100%" }} />
                </div>
              }

              {
                globalDiscount &&
                <span className="py-1 px-3 bg-white text-gray-800 font-medium absolute left-1 top-1">-{globalDiscount.value}%</span>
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
              {item?.data?.name || item?.data?.inspirationName || "No name"}
            </span>
            <span className={` ${style.priceContainer}`}>
              <FormattedMessage
                description={'From'}
                defaultMessage={'From'}
              />
              &nbsp;

              {
                globalDiscount &&
                <span className=''>
                  {Math.round(item!.data!.price[localization.currency] - item!.data!.price[localization.currency] * globalDiscount.value * 0.01)}
                  &nbsp;{getCurrencySymbol(localization.currency)}
                </span>
              }
              {
                globalDiscount &&
                <span className='text-gray-400 px-2 text-xs line-through'>
                  {item?.data?.price[localization.currency]}
                  &nbsp;{getCurrencySymbol(localization.currency)}
                </span>
              }
              {
                !globalDiscount &&
                <span className=''>
                  {item?.data?.price[localization.currency]}
                  &nbsp;{getCurrencySymbol(localization.currency)}
                </span>
              }

            </span>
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
                showHoverFirst={index % 2 === 1}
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
      const imgUrl = await API_ADMIN_Upload_ImageFile(fileUploaded)
      updateImagesCallback(imgUrl, false);
    };

    const handleChangeBottom = async (event: any) => {
      const fileUploaded = event.target.files[0];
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
      <div className='relative w-full hoverContainer h-96 md:h-[700px]   transition-all'>
        <div onClick={onClick} style={{ ...style, }} className={`${className} hoverImages`}>
          <Image src={src} className="hoverImage" layout='fill' objectFit='cover' objectPosition="center top" priority={true} alt="Illustration of a stylish poster" />
          <Image src={hoverSrc} className="hoverImage hoverSrcImage" layout='fill' objectFit='cover' objectPosition="center top" alt="Beautiful living room with a stylish poster on a wall" priority={true} />
        </div>

        {
          !isPublic ?
            <div className="absolute">
              <Button onClick={handleButtonTopClick}>
                Upload a image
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
            </div> : ""}
      </div>
    )
  }