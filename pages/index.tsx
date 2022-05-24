import type { NextPage } from 'next'
import Head from 'next/head'
import { FC } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/router'

// Local imports
import useMediaQuery from '@hooks/mediaquery'
import { Button, GalleryItemComponent } from '@components/artsifai_design'
import { ROUTER_PATH } from '@constants/routes'
import { MaxWidth1500px } from '@components/helper_components'

// Styles
import styles from '@styles/Home.module.scss'

const Creation: NextPage = () => {
  return (
    <div className={styles.container}>
      <Head>
        <title>Artsifai.com</title>
        <meta name="description" content="Your photos, your art" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main
        style={{
          paddingTop: '80px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <MaxWidth1500px>
          <Midsection />
          <TextSection
            text={
              'Truly customized wall art in trendy styles, find your favorites!'
            }
            backgroundColor={'blue'}
            color={'white'}
          />
        </MaxWidth1500px>
        <PresentationGallery />
        <MaxWidth1500px>
          <MissionTexts />
        </MaxWidth1500px>
      </main>
    </div>
  )
}

const Midsection: React.FC<{}> = () => {
  const router = useRouter()
  const isDesktop = useMediaQuery('(min-width: 768px)')

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignContent: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: isDesktop ? '0px' : 'auto',
          bottom: !isDesktop ? '-20px' : 'auto',
          left: '0px',
          zIndex: '10',
          width: isDesktop ? '50%' : '100%',
          height: isDesktop ? '80%' : '100%',
          WebkitAlignContent: 'center',
          WebkitJustifyContent: 'center',
          alignContent: 'center',
          justifyContent: 'center',
          display: 'grid',
          placeItems: isDesktop ? 'center' : 'end center',
        }}
      >
        {isDesktop && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'start',
              fontSize: '30px',
              alignItems: 'center',
              gap: '30px',
              backgroundColor: 'rgba(255,255,255,0.8)',
              padding: '20px',
              backdropFilter: 'blur(10)',
              borderRadius: '7px',
              // border: "10px solid rgba(100,0,0,1)",
            }}
          >
            <span className={styles.boxText}>Your photos, your art</span>
            <Button
              type="primary"
              onClick={() => router.push(ROUTER_PATH.CREATOR)}
              round={true}
              borderRadius={7}
            >
              Create your own
            </Button>
          </div>
        )}
        {!isDesktop && (
          <Button
            type="primary"
            onClick={() => router.push(ROUTER_PATH.GALLERY)}
            round={true}
            borderRadius={isDesktop ? 7 : undefined}
          >
            Create your own art
          </Button>
        )}
      </div>
      <div
        style={{
          color: 'white',
          paddingTop: '0px',
          overflow: 'hidden',
        }}
      >
        <SliderElementContainer
          imageURL={
            'https://wallup.net/wp-content/uploads/2019/09/335422-architecture-room-living-room.jpg'
          }
        />
      </div>
    </div>
  )
}

const TextSection: React.FC<{
  text: string
  backgroundColor?: string
  color?: string
}> = ({ text, backgroundColor, color }) => {
  const router = useRouter()
  return (
    <div
      className={styles.textSection}
      style={{
        // backgroundColor: backgroundColor ? backgroundColor : 'brown',
        color: color ? color : 'white',
        fontSize: '2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '100px',
      }}
    >
      <div className={styles.sectionText}>{text}</div>
    </div>
  )
}

export const PresentationGallery: React.FC<{}> = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const firstRow = [
    {
      price: 'From 70€',
      src: 'https://cdn.pixabay.com/photo/2017/08/08/14/47/belfry-2611575_960_720.jpg',
    },
    {
      price: 'From 50€',
      src: 'https://cdn.pixabay.com/photo/2017/12/28/16/18/bicycle-3045580_960_720.jpg',
    },
    {
      price: 'From 70€',
      src: 'https://cdn.pixabay.com/photo/2020/10/14/18/35/sign-post-5655110_960_720.png',
    },
    {
      price: 'From 40€',
      src: 'https://cdn.pixabay.com/photo/2015/05/27/15/49/monkey-786858_960_720.png',
    },
  ]
  const secondRow = [
    {
      price: 'From 60€',
      src: 'https://cdn.pixabay.com/photo/2017/08/30/12/45/girl-2696947_960_720.jpg',
    },
    {
      price: 'From 50€',
      src: 'https://cdn.pixabay.com/photo/2017/08/25/18/48/watercolor-2681039_960_720.jpg',
    },
    {
      price: 'From 60€',
      src: 'https://cdn.pixabay.com/photo/2013/07/25/13/01/stones-167089_960_720.jpg',
    },
    {
      price: 'From 70€',
      src: 'https://cdn.pixabay.com/photo/2013/10/09/02/27/lake-192990_960_720.jpg',
    },
  ]
  const thirdRow = [
    {
      price: 'From 40€',
      src: 'https://cdn.pixabay.com/photo/2015/10/30/20/13/sunrise-1014712_960_720.jpg',
    },
    {
      price: 'From 40€',
      src: 'https://cdn.pixabay.com/photo/2022/04/24/16/06/nature-7153955_960_720.jpg',
    },
    {
      price: 'From 50€',
      src: 'https://cdn.pixabay.com/photo/2021/11/12/07/04/china-6788187_960_720.jpg',
    },
    {
      price: 'From 70€',
      src: 'https://cdn.pixabay.com/photo/2022/03/08/13/30/fan-7055751_960_720.jpg',
    },
  ]
  const fourthRow = [
    {
      price: 'From 50€',
      src: 'https://cdn.pixabay.com/photo/2014/04/10/11/24/rose-320868_960_720.jpg',
    },
    {
      price: 'From 70€',
      src: 'https://cdn.pixabay.com/photo/2015/10/16/19/18/balloon-991680_960_720.jpg',
    },
    {
      price: 'From 40€',
      src: 'https://cdn.pixabay.com/photo/2015/06/22/08/37/children-817365_960_720.jpg',
    },
    {
      price: 'From 80€',
      src: 'https://cdn.pixabay.com/photo/2022/01/22/16/54/book-6957870_960_720.jpg',
    },
    {
      price: 'From 30€',
      src: 'https://cdn.pixabay.com/photo/2016/04/30/13/12/sutterlin-1362879_960_720.jpg',
    },
  ]
  const router = useRouter()
  return (
    <div
      className={styles.galleryContainer}
      style={{ paddingRight: '2vw', paddingLeft: '2wv' }}
    >
      <div
        style={{
          height: '300px',
          fontSize: '3rem',
        }}
        className={styles.headerGallery}
      >
        Explore our inspirations
      </div>
      <div className={styles.galleryRow}>
        <div className="col-xs-4 col-md-3">
          {firstRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        <div className="col-xs-4 col-md-3">
          {secondRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        <div className="col-xs-4 col-md-3">
          {thirdRow.map((item: any, index) => (
            <GalleryItemComponent item={item} key={index} />
          ))}
        </div>
        {isDesktop && (
          <div className={`col-xs-4 col-md-3 ${true && 'hidden-xs hidden-sm'}`}>
            {fourthRow.map((item: any, index) => (
              <GalleryItemComponent item={item} key={index} />
            ))}
          </div>
        )}
      </div>
      <div
        style={{
          width: '100vw',
          display: 'grid',
          placeItems: 'center',
          paddingBottom: '10vh',
          paddingTop: '1vh',
        }}
      >
        <Button
          type="primary"
          onClick={() => router.push(ROUTER_PATH.GALLERY)}
          paddingHorizontal={35}
          round={true}
          borderRadius={isDesktop ? 7 : undefined}
          size={25}
        >
          Explore gallery
        </Button>
      </div>
    </div>
  )
}

const SliderElementContainer: React.FC<{ imageURL: string; text?: string }> = ({
  imageURL,
  text,
}) => {
  return (
    <div style={{ position: 'relative' }}>
      <span
        style={{
          position: 'absolute',
          width: '50%',
          height: '20vh',
          minHeight: '200px',
          zIndex: '3',
          top: '0px',
          textAlign: 'center',
          display: 'grid',
          placeContent: 'center',
          fontSize: '2rem',
          color: 'white',
        }}
      >
        {text}
      </span>
      <Image
        src={imageURL}
        width={'100vw'}
        height={'75vh'}
        layout="responsive"
        objectPosition="0% 50%"
        priority={true}
        className={styles.slideImage}
      ></Image>
    </div>
  )
}

const MissionTexts: FC<{}> = () => {
  return (
    <div className={styles.missionContainer}>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={styles.missionItem}>
        <img
          src={
            'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
          }
          object-fit="cover"
          className={styles.gridImg}
          alt="darter"
        />
      </div>
      <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
        oasijkndf
      </div>
      <div
        className={`${styles.missionItem} ${styles.blue} ${styles.text} ${styles.wide}`}
      >
        oasijkndf
      </div>
    </div>
  )
}

export default Creation
