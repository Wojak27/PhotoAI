import type { NextRouter } from 'next/router'
import type { AppInitialProps } from 'next/app'
import type { NextComponentType } from 'next'
import type { NextPageContext } from 'next'
import type { Router } from 'next/router'
import { Provider, useDispatch } from 'react-redux'
import { NextIntlProvider } from 'next-intl'
import NextNProgress from 'nextjs-progressbar'
import AuthProvider, { useAuth, useSession } from '@providers/auth_provider'
import ModalProvider from '@providers/modal_provider'
import DrawerProvider from '@providers/right_drawer_provider'
import { CookiesProvider } from 'react-cookie'
import { useRouter } from 'next/router'
import 'react-edit-text/dist/index.css'
import { GoogleAnalytics } from "nextjs-google-analytics";
// Local imports
import Layout from '@components/page_layout/page_layout'
import store, { persistor } from '@redux/store'

// Styles
import 'antd/dist/antd.css' // or 'antd/dist/antd.less'
import 'react-toastify/dist/ReactToastify.css'
import '@styles/globals.scss'
import '@styles/fonts.scss'
import { useEffect } from 'react'
import { ACTIONS_EDITOR } from '@redux/types'
import { PersistGate } from 'redux-persist/integration/react'
import GDPRProvider from '@providers/gdpr_provider'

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

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <GDPRProvider>
          <AuthProvider>
            <ModalProvider>
              <DrawerProvider>
                <NextIntlProvider messages={pageProps.messages}>
                  <CookiesProvider>
                    <NextNProgress />
                    {Component.auth ? (
                      <Auth>
                        <Component {...pageProps} />
                      </Auth>
                    ) : (
                      <Layout>
                        <GoogleAnalytics trackPageViews />
                        <Component {...pageProps} />
                      </Layout>
                    )}
                  </CookiesProvider>
                </NextIntlProvider>
              </DrawerProvider>
            </ModalProvider>
          </AuthProvider>
        </GDPRProvider>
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
