import {Button, Result } from "antd"
import {useRouter} from "next/router"
import { ROUTER_PATH } from "@constants/routes"


export default function Custom404() {
  const router = useRouter()
  return <Result
    status="404"
    title="404"
    subTitle="Sorry, the page you visited does not exist."
    extra={<Button type="primary" onClick={()=>router.push(ROUTER_PATH.HOME)}>Back Home</Button>}
  />
}