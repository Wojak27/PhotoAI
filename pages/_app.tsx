import type { NextRouter } from 'next/router'
import type { AppInitialProps } from 'next/app'
import type { NextComponentType } from 'next'
import type { NextPageContext } from 'next'
import type { Router } from 'next/router'
import { Provider } from 'react-redux'
import { NextIntlProvider } from 'next-intl'
import NextNProgress from 'nextjs-progressbar'
import AuthProvider, { useAuth } from '@providers/auth_provider'
import ModalProvider from '@providers/modal_provider'
import DrawerProvider from '@providers/right_drawer_provider'
import { CookiesProvider } from 'react-cookie'
import { useRouter } from 'next/router'
// Local imports
import Layout from '@components/page_layout/page_layout'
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
    <Provider store={store}>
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
                    <Component {...pageProps} />
                  </Layout>
                )}
              </CookiesProvider>
            </NextIntlProvider>
          </DrawerProvider>
        </ModalProvider>
      </AuthProvider>
    </Provider>
  )
}

function Auth({ children }: { children: any }) {
  // if `{ required: true }` is supplied, `status` can only be "loading" or "authenticated"
  const router = useRouter()
  const auth = useAuth({ required: true })
  const user = auth.currentUser

  console.log('user', user)
  if (!user) {
    return <div>Redirecting to signin</div>
  }

  console.log('Return user')

  return children
}

export default MyApp
