import { NextPage } from 'next'

// Local imports
import { MaxWidth1500px } from '@components/helper_components'

// Styles
import style from '@styles/About.module.scss'

const About: NextPage = () => {
  return (
    <div className={style.container}>
      <MaxWidth1500px>
        <div className={style.galleryContainer}>
          <div className={style.gridHeader}>
            <h1>About</h1>
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              object-fit="cover"
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridRow} ${style.x2}`}>
            This is a bigger container for an image and text
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={style.gridRow}>THis is a footer to about page</div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div
            className={`${style.gridComponent} ${style.brown} ${style.text}`}
          >
            This is the place where the dreams come true
          </div>
          <div className={`${style.gridComponent} ${style.black}`}>
            <img
              src={
                'https://cdn.pixabay.com/photo/2022/02/11/04/46/darter-7006544_960_720.jpg'
              }
              className={style.gridImg}
              alt="darter"
            />
          </div>
          <div className={style.gridRow}>THis is a footer to about page</div>
        </div>
      </MaxWidth1500px>
    </div>
  )
}

export default About
