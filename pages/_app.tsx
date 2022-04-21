import "../styles/globals.scss";
import type { AppProps } from "next/app";
import { library } from "@fortawesome/fontawesome-svg-core";
import { fab } from "@fortawesome/free-brands-svg-icons";
import "react-toastify/dist/ReactToastify.css";
import { faCheckSquare, faCoffee } from "@fortawesome/free-solid-svg-icons";
import Layout from "../components/page_layout";
import "antd/dist/antd.css"; // or 'antd/dist/antd.less'
import {CookiesProvider} from 'react-cookie';
import store from "../redux/store";
import { Provider } from "react-redux";

library.add(fab, faCheckSquare, faCoffee);

function MyApp({ Component, pageProps }: AppProps) {
  
  return (
    <CookiesProvider>
      <Provider store={store}>
      <Layout>
        <Component {...pageProps} />
      </Layout>
      </Provider>
    </CookiesProvider>
  );
}

export default MyApp;
