import { useEffect } from 'react'
import { useCookies } from 'react-cookie'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import Head from 'next/head'

// Local imports
import { fetchCartItems } from '@redux/reducers/cart.slice'
import Navbar from './foot_head/navbar'
import Footer from './foot_head/footer'

const PublicPageWrapper: React.FC<{ children: any }> = ({ children }) => {
  const cartID = useSelector((state: any) => state.cart.cartID)
  const router = useRouter()
  useEffect(() => {
    if (cartID) {
      // When the user opens the website for the first time and the cookie exists,
      // we need to fetch the cart items from the cookie
      fetchCartItems(cartID)
    }
  }, [cartID])
  return (
    <>
      <Head>
        <noscript>
          <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
        </noscript>
      </Head>

      {!router.pathname.includes('print') && <Navbar />}
      <main>{children}</main>
      {!router.pathname.includes('print') && <Footer />}
    </>
  )
}

export default PublicPageWrapper
