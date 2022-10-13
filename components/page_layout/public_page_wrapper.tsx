import { useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import Head from 'next/head'

// Local imports
import { API_Cart_GetCartItems } from '@redux/reducers/cart.slice'
import Navbar from './foot_head/navbar'
import Footer from './foot_head/footer'

const PublicPageWrapper: React.FC<{ children: any }> = ({ children }) => {
  const router = useRouter()
  const [hasFetchedItems, setHasFetchedItems] = useState<boolean>(false)
  useEffect(() => {
    // Only refetch items when the browser is freshly oppened
    if (!hasFetchedItems) {
      API_Cart_GetCartItems().then(() => {
        setHasFetchedItems(true)
      })
    }
  }, [hasFetchedItems])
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
