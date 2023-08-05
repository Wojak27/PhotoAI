import React, { FC, ReactNode } from 'react'
import style from '@styles/ArtsifaiDesign.module.scss'
import { FormattedMessage } from 'react-intl'

const ListItem: FC<{
  extra: ReactNode
  key?: any
  actions: Array<ReactNode>
  title: string
  children: any
}> = ({ extra, actions, title, children }) => {
  return (
    <div className={style.listItem}>
      <div className={style.extra}>{extra}</div>
      <div className={style.meta}>
        <div className={style.title}>{title}</div>
        {children}
        <div className={style.actionHolder}>
          {actions.map((action, index) => {
            return <>{action}</>
          })}
        </div>
      </div>
    </div>
  )
}

export function MiniGalleryHolder({urlImg, onClick, isActive, isOriginal}:{urlImg: string, onClick: () => void, isActive: boolean, isOriginal?:boolean}) {
  return (
    <div style={{
      borderRadius: "10px",
      margin: "5px",
      cursor: "pointer",
      height: "130px", width: "100px", display: "grid", placeItems: "center", overflow: "hidden"
    }}
      className={`
                  mini-gallery-holder ${isActive && "active"}`}
      onClick={onClick}
    >
      <img src={urlImg}
        style={{ objectFit: "cover", backgroundColor: "white" }}
        height={140}
        width={100} />
        {
          // Create overlaying text
          isOriginal && <div style={{
            position: "absolute",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "grid",
            placeItems: "center",
            color: "white",
            fontSize: "1.2rem",
            fontWeight: "bold"
          }}>
            <FormattedMessage
            defaultMessage={"Template"} />
          </div>
        }
    </div>
  )
}
export default ListItem
