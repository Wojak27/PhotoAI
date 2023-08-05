import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'

// Local imports
import Navbar from './foot_head/navbar'
import Footer from './foot_head/footer'
import { API_Cart_GetCartItems } from '@redux/api_endpoints/cart.api.endpoint'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { API_Editor_GetUserProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import { onSetCartDrawerState, setRedux_CartState } from '@redux/reducers/cart.slice'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { ToastContainer } from 'react-toastify'
import { GoogleAnalytics } from 'nextjs-google-analytics'

const PublicPageWrapper: React.FC<{ children: any }> = ({ children }) => {
  const router = useRouter()
  const [hasFetchedItems, setHasFetchedItems] = useState<boolean>(false)
  const projectsArray = useAppSelector(state => state.editor.editorState.USER_PROJECTS)
  const dispatch = useAppDispatch()
  const gdprSettings = useAppSelector(state => state.gdpr)

  useEffect(() => {
    // dispatch is loading true
    onSetCartDrawerState(false)
    if (router.pathname.includes('print')) return
    if (router.pathname.includes('edit')) return
    // console.log('router.asPath', router.pathname)
    dispatch({
      type: ACTIONS_EDITOR.SET_IS_LOADING,
      payload: true
    })
  }, [router])

  

  useEffect(() => {
    // Only refetch items when the browser is freshly oppened
    if (!hasFetchedItems) {
      if (!router.asPath.includes("order_confirmation")) {
        API_Cart_GetCartItems().then(() => {
          setHasFetchedItems(true)
        })
      } else {
        setRedux_CartState({
          cartID: '',
          items: {},
          count: null,
          totPrice: null,
          last_modified: 0,
        })
      }

      const fetchLocalProjects = async () => {
        if (projectsArray.length > 0) {
          const updatedProjects = new Promise<DB_ProjectStateType>(async (resolve: any, reject: any) => {
            let newProjectsState: DB_ProjectStateType[] = []
            for (let i = 0; i < projectsArray.length; i++) {
              const currID = projectsArray[i].projectID
              if (!currID) continue
              const p = await API_Editor_GetUserProjectFromID(currID)
              if (p) {
                newProjectsState.push(p)
              }
            }
            resolve(newProjectsState)

          })

          dispatch({
            type: ACTIONS_EDITOR.SET_LOCAL_USER_PROJECTS_ARRAY,
            payload: await updatedProjects
          })
        }


      }
      fetchLocalProjects()
    }
  }, [hasFetchedItems])

  

  return (
    <div className='flex flex-col min-h-full'>
      <Head>
        <noscript>
          <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
        </noscript>
      </Head>
      {!router.pathname.includes('print') && <Navbar />}
      {!router.pathname.includes('print') &&
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={true}
          newestOnTop={false}
          toastStyle={{ color: '#A18F70', marginTop: "50px" }}
          theme={'dark'}
          limit={1}
          closeOnClick
          rtl={false}
          draggable={false}
        />
      }
      {
        gdprSettings.accepted === true ?
          <GoogleAnalytics trackPageViews={{ ignoreHashChange: true }} strategy="lazyOnload" />
          : ""
      }
      <main
        
      >{children}</main>
      {!router.pathname.includes('print') && <Footer />}


    </div>
  )
}

export default PublicPageWrapper
