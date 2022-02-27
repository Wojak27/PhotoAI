import React from "react";
import style from "../styles/NavFoot.module.scss";
import { BsBag } from "react-icons/bs";
import useMediaQuery from "../hooks/mediaquery";
import { AiOutlineMenu } from "react-icons/ai";

export default function Navbar() {
  const isDesktop = useMediaQuery("(min-width: 960px)");
  return (
    <div className={style.navbarContainer}>
      <div className={style.navbarLeft}>
        {isDesktop && (
          <span className={`${"flex-row"} ${style.navText}`}>
            <span className={style.navItem}>Products</span>
            <span className={style.navItem}>Inspiration</span>
            <span className={style.navItem}>About</span>
          </span>
        )}
        {!isDesktop && <AiOutlineMenu />}
      </div>
      <div className={style.navbarMiddle}>Artsyyyyy</div>
      <div className={style.navbarRight}>
        <BsBag />
      </div>
    </div>
  );
}
