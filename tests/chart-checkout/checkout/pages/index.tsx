import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import { FC } from 'react'
import styles from '../styles/Home.module.css'
import { BsPlusLg, BsTrashFill } from 'react-icons/bs'
import { BiMinus } from 'react-icons/bi'
import { FaRegEdit } from "react-icons/fa"
import {MdNavigateNext} from "react-icons/md"

const Home: NextPage = () => {

  return (
    <div className={styles.container}>
      <div className={styles.cartContainer}>
        <div className={styles.flexRight} style={{
                        marginBottom: "40px",
        }}>
          <div className={`${styles.btn} ${styles.btnDefault} ${styles.widthFitContent}`}>
            <h3 style={{
              color: "white",
              display: "flex",
              alignItems: "center",
            }}>
              Go to checkout &nbsp;<MdNavigateNext size={30}/>
            </h3>
          </div>
        </div>
        <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
          <h2>Din varukorg</h2>
          <h3>Totalt: 150$</h3>
        </div>
        
        {
          items.map((item: any, index: number) => {
            return (
              <div key={index} className={styles.item}>
                <div className={styles.image}>
                  <Image src={item.image} objectFit={"contain"} alt={item.title} width={500} height={500} />
                </div>
                <div className={styles.content}>
                  <h3>{item.title}</h3>
                  <div className={styles.description}>
                    <span>
                      {item.description}
                    </span>
                    <div className={styles.imageSizeContainer} style={{
                      marginBottom: "20px",
                    }}>
                      <div className={`${styles.imageSizeColumn} ${styles.flex2}`}  >
                        <span>50x70 cm: </span>
                        <span>70x100 cm: </span>
                        <span>40x60 cm: </span>
                      </div>
                      <div className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex1}`}>
                        <Adder />
                        <Adder />
                        <Adder />
                      </div>
                      <div className={`${styles.imageSizeColumn} ${styles.center} ${styles.flex2}`}
                        style={{
                          borderLeft: "1px solid rgba(120,120,120,0.25)",
                          alignItems: "flex-start"
                        }}
                      >
                        <h3>150$</h3>
                      </div>
                    </div>
                  </div>
                  <div className={styles.buttons}>
                    <div onClick={() => { }} className={`${styles.btnDanger}  ${styles.btn}`}><BsTrashFill /> Delete</div>
                    <div onClick={() => { }} className={`${styles.btnInfo} ${styles.btn}`}><FaRegEdit /> Edit</div>
                  </div>
                </div>
              </div>
            )
          })
        }
        <div className={styles.flexRight} style={{
                        marginTop: "40px",
        }}>
          <div className={`${styles.btn} ${styles.btnDefault} ${styles.widthFitContent}`}>
            <h3 style={{
              color: "white",
              display: "flex",
              alignItems: "center",
            }}>
              Go to checkout &nbsp;<MdNavigateNext size={30}/>
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}

const Adder: FC<{ onUpdate?: () => void }> = ({ onUpdate }) => {
  return (
    <span className={styles.adderContainer}>
      <span className={styles.adderBtn}>
        <BiMinus />
      </span>
      0
      <span className={styles.adderBtn}>
        <BsPlusLg />
      </span>
    </span>
  )
}


const items = [
  {
    title: "Tilte 1",
    description: "Reference: 023490432_bg",
    image: "/1.jpg"
  },
  {
    title: "Tilte 2",
    description: "Reference: 023490432_bg",
    image: "/2.jpg"
  },
  {
    title: "Tilte 3",
    description: "Reference: 023490432_bg",

    image: "/3.jpg"
  },
  {
    title: "Tilte 4",
    description: "Reference: 023490432_bg",
    image: "/4.jpg"
  },
]

export default Home
