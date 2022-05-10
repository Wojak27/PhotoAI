import Navbar from "./navbar";
import Footer from "./footer";
import { Cookies, useCookies } from "react-cookie";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {createCart, fetchCartItems} from "../redux/reducers/cart.slice";
import { useRouter } from "next/router";
import styles from "../styles/Home.module.scss";

const Layout: React.FC<{ children: any }> = ({ children }) => {
  const cartID = useSelector((state:any) => state.cart.cartID)
  const [cookies, setCookie] = useCookies(['cart']);
  const router = useRouter();
  const dispatch = useDispatch()
  useEffect(() => {
    console.log("cartID", cartID)
    if(cartID && !cookies["cart"]) {
      // When the user puts something to the cart, we need to save the cartID to the cookie
      console.log("Found cartID", cartID)
      setCookie('cart', cartID, {path: '/'})
    } else if(!cartID && cookies["cart"]) {
      console.log("Cookies cartID", cookies["cart"])
      // When the user opens the website for the first time and the cookie exists, 
      // we need to fetch the cart items from the cookie
      dispatch(fetchCartItems(cookies["cart"]));
    }else if (cartID && !cookies["cart"]){
      if(cartID != cookies["cart"]) {
        // If the cookie cartID and cartID are different, override the cookie
        // (happens if the user clears the cart and then starts the new on OR
        // if the cart has been deleted from the backend)
        console.log("Set cartID to cookie", cartID)
        setCookie('cart', cartID, {path: '/'});
      }
    }

  }, [cartID]);
  console.log("baspath: ", router.pathname)
  return (
    <>
      {!(router.pathname.includes("print")) && <Navbar />}
        <main>{children}</main>
      {!(router.pathname.includes("print")) && <Footer />}
    </>
  );
};

export default Layout;
