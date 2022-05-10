import "../styles/globals.scss";
import "../styles/fonts.scss";
import type { AppProps } from "next/app";
import "react-toastify/dist/ReactToastify.css";
import Layout from "../components/page_layout";
import "antd/dist/antd.css"; // or 'antd/dist/antd.less'
import {CookiesProvider} from 'react-cookie';
import store from "../redux/store";
import { Provider } from "react-redux";
import {NextIntlProvider} from 'next-intl';
import NextNProgress from 'nextjs-progressbar';

function MyApp({ Component, pageProps }: AppProps) {
  
  return (
    <NextIntlProvider messages={pageProps.messages}>
      <CookiesProvider>
        <Provider store={store}>
          <Layout>
            <NextNProgress />
            <Component {...pageProps}/>
          </Layout>
        </Provider>
      </CookiesProvider>
    </NextIntlProvider>
  );
}

export default MyApp;
