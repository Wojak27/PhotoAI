import Navbar from "./navbar";
import Footer from "./footer";
import { Cookies, useCookies } from "react-cookie";
import { useEffect } from "react";
import {v1 as uuidv1} from "uuid";

const Layout: React.FC<{ children: any }> = ({ children }) => {
  const [cookies, setCookie] = useCookies(["uid"]);
  useEffect(() => {
    let cookie = cookies;
    console.log("Cookie: ", cookie);
    if(cookies) return;
    setCookie("uid", uuidv1(), { path: "/" });
  }, []);
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
};

export default Layout;
