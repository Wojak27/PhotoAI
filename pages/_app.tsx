import type { NextRouter } from 'next/router'
import { IntlProvider} from 'react-intl'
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
import de from "@lang/de.json"
import sv from "@lang/sv.json"
import pl from "@lang/pl.json"
import { useEffect } from 'react'
import { LocalizationType } from '@backend_types'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'
import { IntlProvider } from 'react-intl'

import en from "@lang/en.json"
import de from "@lang/de.json"
import sv from "@lang/sv.json"
import pl from "@lang/pl.json"
import { useEffect } from 'react'
import { LocalizationType } from '@backend_types'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'

// https://next-auth.js.org/getting-started/client
type RouterAuth = Router & { auth: boolean }
type ComponentType = NextComponentType<NextPageContext, any, {}> & {
  auth: boolean
}
type AppPropsType<
  R extends NextRouter = NextRouter,
  P = {}
> = AppInitialProps & {
  Component: ComponentType
  router: R
  __N_SSG?: boolean
  __N_SSP?: boolean
  __N_RSC?: boolean
}
type AppPropsAuth<P = {}> = AppPropsType<RouterAuth, P>

function MyApp({ Component, pageProps }: AppPropsAuth) {
  if (typeof (window) !== "undefined" && (window as any).KlarnaOnsiteService) {
    (window as any).KlarnaOnsiteService.push({ eventName: 'refresh-placements' });
  }
  const router = useRouter()
  const localization = store.getState().localization
  const loadLocaleData = (locale: LocalizationType): any => {
    switch (locale) {
      case 'de':
        return de
      case 'sv':
        return sv
      case 'pl':
        return pl
      default:
        return en
    }
  }
  useEffect(() => {
    if (router.locale) {
      ReduxSlice_Localization.setLanguage(router.locale as any)
    }
  }, [])

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <IntlProvider locale={localization.localization} defaultLocale="en" messages={loadLocaleData(localization.localization)}>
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
                          <GoogleAnalytics trackPageViews />
                          <Component {...pageProps} />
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
