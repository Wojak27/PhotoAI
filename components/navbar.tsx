import React, {FC} from "react";
import style from "../styles/NavFoot.module.scss";
import { BsBag } from "react-icons/bs";
import useMediaQuery from "../hooks/mediaquery";
import { AiOutlineMenu } from "react-icons/ai";
import  {useSelector} from "react-redux";
import { useRouter } from "next/router";

export default function Navbar() {
  const isDesktop = useMediaQuery("(min-width: 960px)");
  const cartCount = useSelector((state:any) => state.cart.count);
  const router = useRouter();
  return (
    <div className={style.navbarContainer}>
      <div className={style.navbarLeft}>
        {isDesktop && (
          <span className={`${"flex-row"} ${style.navText}`}>
            <span className={style.navItem} onClick={()=>router.push("/gallery")}>Gallery</span>
            <span className={style.navItem} onClick={()=>router.push("/edit/bg")}>Creator BG</span>
            <span className={style.navItem} onClick={()=>router.push("/edit/text")}>Creator Text</span>
            <span className={style.navItem} onClick={()=>router.push("/about")}>About</span>
          </span>
        )}
        {!isDesktop && <AiOutlineMenu />}
      </div>
      <div className={style.navbarMiddle} style={{cursor:"pointer"}} onClick={()=>router.push("/")}>Artsifai</div>
      <div className={style.navbarRight}>
        <Cart itemCount = {cartCount ? cartCount: 0} onClick={()=>router.push("/cart")}/>
      </div>
    </div>
  );
};

const Cart:FC<{itemCount: number, onClick:Function}> = ({itemCount, onClick}) => {
  return (
    <div className={style.cartContainer} onClick={()=>onClick()}>
      <BsBag />
      {itemCount > 0 && <span className={style.cartCount}><b>{itemCount}</b></span>}
    </div>
  );
};
