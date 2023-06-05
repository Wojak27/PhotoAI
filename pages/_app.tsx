import { DefaultSeo } from 'next-seo';
import type { AppInitialProps } from 'next/app'
import type { NextComponentType } from 'next'
import type { NextPageContext } from 'next'
import type { Router } from 'next/router'
import { NextIntlProvider } from 'next-intl'
import NextNProgress from 'nextjs-progressbar'
import AuthProvider, { useAuth } from '@providers/auth_provider'
import ModalProvider from '@providers/modal_provider'
import DrawerProvider from '@providers/right_drawer_provider'
import { useRouter } from 'next/router'
import 'react-edit-text/dist/index.css'
import { GoogleAnalytics } from "nextjs-google-analytics";
import 'react-loading-skeleton/dist/skeleton.css'
import { Analytics } from '@vercel/analytics/react';
// Local imports
import PublicPageWrapper from 'components/page_layout/public_page_wrapper'
import store, { persistor, useAppSelector } from '@redux/store'

// Styles
import 'antd/dist/reset.css' // or 'antd/dist/antd.less'
import 'react-toastify/dist/ReactToastify.css'
import '@styles/globals.scss'
import '@styles/fonts.scss'
import { PersistGate } from 'redux-persist/integration/react'
import GDPRProvider from '@providers/gdpr_provider'
import { Provider } from 'react-redux'
import { ParallaxProvider } from 'react-scroll-parallax'
import en from "@lang/en.json"
import sv from "@lang/sv.json"
import { useEffect } from 'react'
import { LocalizationType } from '@backend_types'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'
import { IntlProvider } from 'react-intl'
import { AppProps } from 'next/dist/shared/lib/router/router'
import { enSEO } from 'seo/en';

// https://next-auth.js.org/getting-started/client
type RouterAuth = Router & { auth: boolean }
type ComponentType = NextComponentType<NextPageContext, any, {}> & {
  auth: boolean
}

type AppPropsAuth = AppInitialProps & AppProps & {
  Component: ComponentType
}

function MyApp({ Component, pageProps }: AppPropsAuth) {
  if (typeof (window) !== "undefined" && (window as any).KlarnaOnsiteService) {
    (window as any).Klarna.OnsiteMessaging.refresh();
  }
  const router = useRouter()
  const loadLocaleData = (locale: LocalizationType): any => {
    switch (locale) {
      // case 'de':
      //   return de
      // case 'pl':
      //   return pl
      case 'sv':
        return sv
      default:
        return en
    }
  }
  useEffect(() => {
    if (router.locale) {
      ReduxSlice_Localization.setLanguage(router.locale as any)
    }
    console.log("pageProps.locale", router.locale)
  }, [router.locale])


  useEffect(() => {
    const handleRouteChange = (url:string) => {
      const urlObj = new URL(url, window.location.origin);
      if (!urlObj.searchParams.has('curr')) {
        urlObj.searchParams.set('curr', router.query.curr as string || 'SEK');
        router.replace(urlObj.href, undefined, { shallow: true });
      }
    };

    router.events.on('routeChangeStart', handleRouteChange);

    return () => {
      router.events.off('routeChangeStart', handleRouteChange);
    };
  }, []);

  return (
    <>
      <DefaultSeo {...enSEO} />
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <IntlProvider locale={router.locale!} messages={loadLocaleData(router.locale! as LocalizationType)}>
            <GDPRProvider>

              <AuthProvider>
                <ModalProvider>
                  <DrawerProvider>
                    <ParallaxProvider>
                      <NextIntlProvider messages={pageProps.messages}>
                        <NextNProgress />
                        {Component.auth ? (
                          <Auth>
                            <Component {...pageProps} />
                          </Auth>
                        ) : (
                          <PublicPageWrapper>
                            <Component {...pageProps} />
                            <Analytics />
                          </PublicPageWrapper>
                        )}
                      </NextIntlProvider>
                    </ParallaxProvider>
                  </DrawerProvider>
                </ModalProvider>
              </AuthProvider>
            </GDPRProvider>
          </IntlProvider>
        </PersistGate>
      </Provider>
    </>
  )
}

// expose store when run in Cypress
// @ts-ignore
if (typeof window !== 'undefined' && window.Cypress) {
  // @ts-ignore
  window.store = store
}

function Auth({ children }: { children: any }) {
  // if `{ required: true }` is supplied, `status` can only be "loading" or "authenticated"
  const router = useRouter()
  const auth = useAuth({ required: true })
  const user = auth.currentUser

  if (!user) {
    return <div>Redirecting to signin</div>
  }

  return children
}

export default MyApp
