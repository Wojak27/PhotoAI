import Header from './header'
import Footer from './footer'
import style from '@styles/Admin.module.scss'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { API_Editor_GetInspirationProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import { useEffect } from "react"
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { ToastContainer } from 'react-toastify'

interface Props {
  children: React.ReactNode
  drawerButton?: React.ReactNode
}

export default function AdminLayout({ children, drawerButton }: Props) {

  const inspirationArray = useAppSelector(state => state.editor.editorState.INSPIRATION_PROJECTS)

  const dispatch = useAppDispatch()

  useEffect(() => {
    const updateCache = async () => {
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
    updateCache()
  }, [])
  return (
    <div className={style.pageContainer}>
      <Header drawerButton={drawerButton} />
      <main style={{ padding: "20px" }}>{children}</main>
      <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={true}
          newestOnTop={false}
          toastStyle={{ color: '#A18F70' }}
          progressStyle={{ backgroundColor: '#A18F70' }}
          theme={'dark'}
          limit={1}
          closeOnClick
          rtl={false}
          draggable={false}
        />
      <Footer />
    </div>
  )
}
