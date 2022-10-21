import { useEffect, useState } from 'react'
import { useCookies } from 'react-cookie'
import { useRouter } from 'next/router'
import Head from 'next/head'

// Local imports
import Navbar from './foot_head/navbar'
import Footer from './foot_head/footer'
import { API_Cart_GetCartItems } from '@redux/api_endpoints/cart.api.endpoint'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { DB_ProjectStateType } from '@backend_types'
import { API_Editor_GetInspirationProjectFromID, API_Editor_GetUserProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'

const PublicPageWrapper: React.FC<{ children: any }> = ({ children }) => {
  const router = useRouter()
  const [hasFetchedItems, setHasFetchedItems] = useState<boolean>(false)
  const inspirationArray = useAppSelector(state => state.editor.editorState.INSPIRATION_PROJECTS)
  const projectsArray = useAppSelector(state => state.editor.editorState.USER_PROJECTS)
  const dispatch = useAppDispatch()
  useEffect(() => {
    // Only refetch items when the browser is freshly oppened
    if (!hasFetchedItems) {
      API_Cart_GetCartItems().then(() => {
        setHasFetchedItems(true)
      })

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
        if (inspirationArray.length > 0) {
          const newProjects = new Promise<DB_ProjectStateType>(async (resolve: any, reject: any) => {
            let newProjectsState: DB_ProjectStateType[] = []
            for (let i = 0; i < inspirationArray.length; i++) {
              const currID = inspirationArray[i].inspirationID
              if (!currID) continue
              const p = await API_Editor_GetInspirationProjectFromID(currID)
              if (p) {
                newProjectsState.push(p)
              }
            }
            resolve(newProjectsState)

          })
          dispatch({
            type: ACTIONS_EDITOR.SET_LOCAL_INSPIRATION_PROJECTS_ARRAY,
            payload: await newProjects
          })
        }

      }
      fetchLocalProjects()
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
