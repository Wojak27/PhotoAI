import Header from './header'
import Footer from './footer'
import style from '@styles/Admin.module.scss'

interface Props {
  children: React.ReactNode
  drawerButton?: React.ReactNode
}

export default function Layout({ children, drawerButton }: Props) {
  return (
    <div className={style.pageContainer}>
      <Header drawerButton={drawerButton} />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
