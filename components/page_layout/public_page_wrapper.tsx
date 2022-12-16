import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { IntlProvider, FormattedMessage, FormattedNumber } from 'react-intl'
import en from "@lang/en.json"
import de from "@lang/de.json"
import sv from "@lang/sv.json"
import pl from "@lang/pl.json"

// Local imports
import Navbar from './foot_head/navbar'
import Footer from './foot_head/footer'
import { API_Cart_GetCartItems } from '@redux/api_endpoints/cart.api.endpoint'
import { useAppDispatch, useAppSelector } from '@redux/store'
import {  LocalizationType } from '@backend_types'
import { API_Editor_GetInspirationProjectFromID, API_Editor_GetUserProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import { ReduxSlice_Localization } from '@redux/reducers/localization.slice'
import { setRedux_CartState } from '@redux/reducers/cart.slice'
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'

const PublicPageWrapper: React.FC<{ children: any }> = ({ children }) => {
  const router = useRouter()
  const [hasFetchedItems, setHasFetchedItems] = useState<boolean>(false)
  const inspirationArray = useAppSelector(state => state.editor.editorState.INSPIRATION_PROJECTS)
  const projectsArray = useAppSelector(state => state.editor.editorState.USER_PROJECTS)
  const cartState = useAppSelector(state=>state.cart)
  const dispatch = useAppDispatch()
  const localization = useAppSelector(state => state.localization)
  useEffect(() => {
    // Only refetch items when the browser is freshly oppened
    if (!hasFetchedItems) {
      if(!router.asPath.includes("order_confirmation")){
        API_Cart_GetCartItems().then(() => {
          setHasFetchedItems(true)
        })
      }else{
        setRedux_CartState({
          cartID: '',
          items: {},
          KlarnaOrderID: cartState.KlarnaOrderID,
          count: null,
          totPrice: null,
          last_modified: 0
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

  const loadLocaleData = (locale: LocalizationType):any=> {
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
  useEffect(()=>{
    if(router.locale){
      ReduxSlice_Localization.setLanguage(router.locale as any)
    }
  },[])

  return (
    <div className='flex flex-col min-h-full'>
      <Head>
        <noscript>
          <style>{`.nojs-show { opacity: 1; top: 0; }`}</style>
        </noscript>
      </Head>
      <IntlProvider locale={localization.localization} defaultLocale="en" messages={loadLocaleData(localization.localization)}>
        {!router.pathname.includes('print') && <Navbar />}
        <main>{children}</main>
        {!router.pathname.includes('print') && <Footer />}

      </IntlProvider>

    </div>
  )
}

export default PublicPageWrapper
