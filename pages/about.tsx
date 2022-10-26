import { NextPage } from 'next'
import styles from '@styles/Home.module.scss'

// Local imports
import { MaxWidth1200px } from '@components/editor_page/editor_component/editor_menu_components/editor_menu_generator'

// Styles
import style from '@styles/About.module.scss'
import Image from 'next/image'
import { Button } from '@components/artsifai_design'
import { useRouter } from 'next/router'
import { ArtGlobeIcon, ArtPlantIcon, ArtTruckIcon } from '@components/artsifai_design/artsifai_icons'

const About: NextPage = () => {
  const router = useRouter()
  return (
    <div className={style.container}>
      <MaxWidth1200px color='lightgrey'>
        <div style={{
          position: "relative"
        }}>
          <Image
            src="/about_us_image.png"
            width={1000}
            height={650}
          />
          <h1 style={{
            position: "absolute",
            top: "20%",
            left: "20%",
            fontFamily: "Redressed",
            color: "gray"
          }}>About us</h1>
        </div>
      </MaxWidth1200px>
      <MaxWidth1200px color={"grey"}>
        <div className={style.gridHeader} style={{
          height: "200px",
        }}>
          <h3 style={{
            fontFamily: "Redressed",
            color: "white",
            fontSize: "40px",
            padding: "50px",
            textAlign: "center"
          }}>
            Our mission is to bring joy and connect people through truly personal art
          </h3>
        </div>
      </MaxWidth1200px>
      <MaxWidth1200px >
        <div className={styles.missionContainer}>
          <div className={styles.missionItem} style={{
            backgroundColor: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "50px"
          }}>
            <img
              src={
                '/pic2.jpg'
              }
              style={{
                boxShadow: "0px 0px 20px rgba(0,0,0,0.5)",
              }}
              object-fit="contain"
              className={styles.gridImg}
              alt="darter"
            />
          </div>
          <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
            <h2>
              Our Story
            </h2>
            <br />
            <br />
            <span>
              It all started with countless little photo projects for holiday gifts, birthdays, weddings, etc. and many hours spent editing images manually. When we moved into our first home, we wanted to make our wall art personal, but also be able to chose from styles we truly liked. In the process, Artsifai was born.
            </span>
          </div>
          <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
            <h2>
              About us
            </h2>
            <br />
            <br />
            <span>
              We love art and we love tech. We are inspired by Scandinavian minimalistic design and proudly based in Norrköping, Sweden.
            </span>
          </div>
          <div className={styles.missionItem} style={{
            backgroundColor: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "50px"
          }}>
            <img

              src={
                '/norrkoping2.jpg'
              }
              style={{
                boxShadow: "0px 0px 20px rgba(0,0,0,0.5)",
              }}
              object-fit="contain"
              className={styles.gridImg}
              alt="darter"
            />
          </div>
          <div className={styles.missionItem} style={{
            backgroundColor: "white",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "50px"
          }}>
            <img
              src={
                '/norrkoping1.jpg'
              }
              style={{
                boxShadow: "0px 0px 20px rgba(0,0,0,0.5)",
              }}
              object-fit="cover"
              className={styles.gridImg}
              alt="darter"
            />
          </div>
          <div className={`${styles.missionItem} ${styles.brown} ${styles.text}`}>
            <h2>
              About us
            </h2>
            <br />
            <br />
            <span>
              We love art and we love tech. Artsifai is inspired by the idea of

            </span>
          </div>

          <div
            className={`${styles.missionItem} ${styles.blue} ${styles.text} ${styles.wide}`}
            style={{ placeContent: "center", width: "100%" }}
          >
            <div style={{
              backgroundColor: "white",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "300px"

            }}>
              <Button
                onClick={() => router.push("/gallery")}
                type="primary"
              >
                Go to gallery
              </Button>
            </div>
            <div style={{
              display: "flex",
              justifyContent: "space-evenly",
              gap: "120px",
              width: "100%",
              flexWrap: "wrap"
            }}>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: 'center',
                gap: "35px"
              }}>
                <ArtPlantIcon size={50} />
                <i style={{ maxWidth: "200px", textAlign: "center" }}>
                  Fully climate compensated production and shipping, read more here
                </i>
              </div>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: 'center',
                gap: "35px"
              }}>
                <ArtTruckIcon size={50} />
                <i style={{ maxWidth: "200px", textAlign: "center" }}>
                  Always free shipping

                </i>
              </div>
              <div style={{
                display: "flex",
                flexDirection: "column",
                alignItems: 'center',
                gap: "35px"
              }}>
                <ArtGlobeIcon size={50} />
                <i style={{ maxWidth: "200px", textAlign: "center" }}>
                  Designed in Sweden, printed by one of our partners closes to you
                </i>
              </div>

            </div>

          </div>
        </div>
      </MaxWidth1200px>
    </div>
  )
}

export default About
