import {Button, Result } from "antd"
import {useRouter} from "next/router"
import { ROUTER_PATH } from "@constants/routes"


export default function Custom403() {
  const router = useRouter()
  return <Result
    status="500"
    title="500"
    subTitle="Sorry, something went wrong."
    extra={<Button type="primary" onClick={()=>router.push(ROUTER_PATH.HOME)}>Back Home</Button>}
  />
}