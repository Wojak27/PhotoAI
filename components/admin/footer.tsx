import Link from "next/link"
import styles from "./footer.module.css"

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <hr />
      <span>
        This is a footer
      </span>
    </footer>
  )
}
