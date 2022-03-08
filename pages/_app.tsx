import "../styles/globals.scss";
import type { AppProps } from "next/app";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fab } from "@fortawesome/free-brands-svg-icons";
import "react-toastify/dist/ReactToastify.css";
import { faCheckSquare, faCoffee } from "@fortawesome/free-solid-svg-icons";
import Layout from "../components/page_layout";
import 'antd/dist/antd.css'; // or 'antd/dist/antd.less'
import firebaseApp from "../lib/firebase/firebaseConfig";

library.add(fab, faCheckSquare, faCoffee);

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}

export default MyApp;
