import { useRouter } from 'next/router'
import { ADMIN_BASE_PATH, ADMIN_PATHS } from '@constants/index'
import { useAuth } from '@providers/auth_provider'
import { useSignInWithGoogle } from 'react-firebase-hooks/auth'

// styles
import style from '@styles/SignIn.module.scss'
import { FC } from 'react'
import { Button } from '@components/artsifai_design'
import { ArtLoginIcon } from '@components/artsifai_design/artsifai_icons'

const Signin: FC = () => {
  const router = useRouter()
  const [signInWithGoogle, user, loading, error] = useSignInWithGoogle(
    useAuth()
  )

  if (error) {
    return (
      <div>
        <p>Error: {error.message}</p>
      </div>
    )
  }

  const login = async () => {
    signInWithGoogle()
      .then(() => {
        router.back()
      })
      .catch((err) => {
      })
  }
  if (user) {
    router.push(ADMIN_BASE_PATH)
  }
  if (loading) {
    return <div>Loading...</div>
  }

  const errorGoogle = (response: any) => {
    console.log(response)
  }

  return (
    <div className={style.container}>
      <Button type='primary' onClick={login}> Click to log in &nbsp;  <ArtLoginIcon size={20} /></Button>
    </div>
  )
}

export default Signin
