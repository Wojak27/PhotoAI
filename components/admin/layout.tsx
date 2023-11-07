import Header from './header'
import Footer from './footer'
import style from '@styles/Admin.module.scss'
import { useAppDispatch, useAppSelector } from '@redux/store'
import { API_Editor_GetInspirationProjectFromID } from '@redux/api_endpoints/editor.api.endpoint'
import { ACTIONS_EDITOR } from '@redux/actions'
import { FC, useEffect } from "react"
import { DB_ProjectStateType } from '_backend/functions/src/constants/DB_TYPES'
import { ToastContainer } from 'react-toastify'
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/admin'
import { MdOutlineSpaceDashboard } from 'react-icons/md'
import { BsCartCheck, BsGrid3X3Gap, BsImages } from 'react-icons/bs'
import { MenuItem } from '@/types/componentTypes'
import { RiPagesFill, RiPagesLine } from 'react-icons/ri'
import { FaRegImages } from 'react-icons/fa'
import { CiDiscount1 } from 'react-icons/ci'
import style1 from '@styles/NavFoot.module.scss'
import { useRouter } from 'next/router'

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
    <div className={`${style.pageContainer} relative overflow-auto`}>
      <Header drawerButton={drawerButton} />

      <main className='ml-12 min-h-[100vh]'>{children}</main>
      <AdminMenu />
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



const AdminMenu: FC<{}> = ({ }) => {


  const onDrawerListClick = (route: string) => {
    router.push(route)
  }

  const router = useRouter()
  const MENU_ITEMS: Array<MenuItem> = [
    {
      name: <span className='flex items-baseline gap-2 text-white'><MdOutlineSpaceDashboard /> &nbsp; Dashboard</span>,
      route: ADMIN_BASE_PATH,
    },
    {
      name: <span className='flex items-baseline gap-2 text-white'><BsGrid3X3Gap /> &nbsp; Public Gallery</span>,
      route: ADMIN_PATHS.PUBLIC_INSPIRATIONS_GALLERY,
    },
    {
      name: <span className='flex items-baseline gap-2 text-white'><BsImages /> &nbsp; All inspirations</span>,
      route: ADMIN_PATHS.ALL_INSPIRATIONS,
    },
    {
      name: <span className='flex items-baseline  gap-2 text-white'><RiPagesFill /> &nbsp; Style List</span>,
      route: ADMIN_PATHS.STYLE_LIST,
    },
    {
      name: <span className='flex items-baseline gap-2 text-white'><RiPagesLine /> &nbsp; Landing page</span>,
      route: ADMIN_PATHS.LANDING_PAGE_INSPIRATIONS,
    }, {
      name: <span className='flex items-baseline gap-2 text-white'><BsCartCheck /> &nbsp; Orders</span>,
      route: ADMIN_PATHS.ORDERS,
    },
    {
      name: <span className='flex items-baseline gap-2 text-white'><FaRegImages /> &nbsp; Backgrounds</span>,
      route: ADMIN_PATHS.BACKGROUND,
    },
    {
      name: <span className='flex items-baseline gap-2 text-white'><CiDiscount1 /> &nbsp; Discounts</span>,
      route: ADMIN_PATHS.DISCOUNTS,
    },
  ]
  return (
  <span className='pl-2 w-[44px] hover:w-[250px] overflow-hidden transition-all absolute h-full left-0 bottom-0 pt-5 bg-purple-400'>
    {MENU_ITEMS.map((item: MenuItem, index: number) => {

      return (
        <span key={index} className='p-2 m-0 ' >
          <span
            className={`${style1.navTextColumn} px-2 ${router.pathname === item.route ? style1.active : ''
              }`}
            onClick={() => onDrawerListClick(item.route)}
          >
            <span className='w-[250px]'>
              {item.name}
            </span>
          </span>
        </span>
      )
    })}
  </span>)
}
