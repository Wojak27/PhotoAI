import Header from "./header"
import Footer from "./footer"
import style from "@styles/Admin.module.scss"

interface Props {
  children: React.ReactNode
}

export default function Layout({ children }: Props) {
  return (
    <div className={style.pageContainer}>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
