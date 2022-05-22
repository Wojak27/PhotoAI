import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/index'

// styles
import style from '@styles/SignIn.module.scss'
import GoogleLogin from 'react-google-login'

const Signin: NextPage = () => {
  const router = useRouter()
  const responseGoogle = (response: any) => {
    console.log(response)
    router.push(ADMIN_BASE_PATH)
  }

  const errorGoogle = (response: any) => {
    console.log(response)
  }

  return (
    <div className={style.container}>
      <GoogleLogin
        clientId={process.env.GOOGLE_ID}
        buttonText="Sign In with Google"
        onSuccess={responseGoogle}
        onFailure={responseGoogle}
        cookiePolicy={'single_host_origin'}
      />
    </div>
  )
}

export default Signin
