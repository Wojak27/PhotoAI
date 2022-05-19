import type { NextRouter } from 'next/router'
import type { AppInitialProps } from 'next/app'
import type { NextComponentType } from 'next'
import type { NextPageContext } from 'next'
import type { Router } from 'next/router'
import { Provider } from 'react-redux'
import { NextIntlProvider } from 'next-intl'
import NextNProgress from 'nextjs-progressbar'
import { SessionProvider } from 'next-auth/react'
import { useSession } from 'next-auth/react'
import { CookiesProvider } from 'react-cookie'

// Local imports
import Layout from '@components/page_layout'
import store from '@redux/store'

// Styles
import 'antd/dist/antd.css' // or 'antd/dist/antd.less'
import 'react-toastify/dist/ReactToastify.css'
import '@styles/globals.scss'
import '@styles/fonts.scss'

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
  return (
    <SessionProvider session={pageProps.session} refetchInterval={0}>
      <NextIntlProvider messages={pageProps.messages}>
        <CookiesProvider>
          <Provider store={store}>
            <NextNProgress />
            {Component.auth ? (
              <Auth>
                <Component {...pageProps} />
              </Auth>
            ) : (
              <Layout>
                <Component {...pageProps} />
              </Layout>
            )}
          </Provider>
        </CookiesProvider>
      </NextIntlProvider>
    </SessionProvider>
  )
}

function Auth({ children }: { children: any }) {
  // if `{ required: true }` is supplied, `status` can only be "loading" or "authenticated"
  const { status } = useSession({ required: true })

  if (status === 'loading') {
    return <div>Loading...</div>
  }

  return children
}

export default MyApp
