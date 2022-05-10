import { NextPage } from 'next'
import Head from 'next/head'
import React, { FC } from 'react'
import styles from '../styles/Gallery.module.scss'
import stylesHome from '../styles/Home.module.scss'
import { GalleryItemComponent } from '@components/artsifai_design'

const Gallery: NextPage = () => {
  const sampleData = [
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

  const forFirends = [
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

  return (
    <div className={styles.container}>
      <Head>
        <title>Gallery Artsifai</title>
        <meta name="description" content="Gallery of the compositions" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <span className={styles.headerText}>For pet lovers</span>
      <div className={styles.galleryContainer}>
        {sampleData.map((item: any, index: number) => {
          return <GalleryItemComponent key={index} item={item}/>
        })}
      </div>
      <span className={styles.headerText}>For friends</span>
      <div className={styles.galleryContainer}>
        {sampleData.map((item: any, index: number) => {
          return <GalleryItemComponent key={index} item={item}/>
        })}
      </div>
    </div>
  )
}

export default Gallery
