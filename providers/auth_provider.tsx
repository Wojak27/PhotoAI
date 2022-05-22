import { useState, useEffect, createContext, useContext } from 'react'

import * as firebase from 'firebase/app'
import 'firebase/auth'
import 'firebase/firestore'
import { FirebaseStorage, getStorage, ref } from 'firebase/storage'
import 'firebase/storage'
import { logEvent, isSupported } from 'firebase/analytics'
import { getAuth, connectAuthEmulator, Auth } from 'firebase/auth'
import firestore, {
  connectFirestoreEmulator,
  Firestore,
  getFirestore,
} from 'firebase/firestore'

import { initializeApp, getApps } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { useRouter } from 'next/router'

export const clientCredentials = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

type AuthPropsType = {
  required?: boolean
}

type AuthType = {
  isLoading: boolean
  useAuth: (arg0?: AuthPropsType) => Auth
  useFirestore: () => Firestore
  getFirebaseToken: () => Promise<string> | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext({} as AuthType)

const AuthProvider = ({ children }: { children: any }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [db, setDB] = useState<Firestore>()
  const [auth, setAuth] = useState<Auth>()
  const router = useRouter()

  const createFirebaseApp = () => {
    if (getApps().length <= 0) {
      initializeApp(clientCredentials)
      // Check that `window` is in scope for the analytics module!
      if (typeof window !== 'undefined') {
        // Enable analytics. https://firebase.google.com/docs/analytics/get-started
        if ('measurementId' in clientCredentials) {
          getAnalytics()
        }
      }
    }
  }

  function getDB(): Firestore {
    createFirebaseApp()
    const d: Firestore = getFirestore()
    setDB(d)
    return d
  }

  function getAuthentication() {
    createFirebaseApp()
    setAuth(getAuth())
    return getAuth()
  }

  const getFirebaseToken = (): Promise<any> | null => {
    if (!auth?.currentUser) {
      return null
    }
    return auth.currentUser
      ? auth.currentUser
          ?.getIdToken()
          .then((token: any) => {
            return {
              headers: { Authorization: `Bearer ${token}` },
            }
          })
          .catch((err: any) => {
            console.log('getFirebaseToken error: ', err)
            return Promise.reject({ status: 403 })
          })
      : null
  }

  async function signIn(): Promise<void> {
    // TODO: Get user from firebase auth
    if (!auth) {
      return
    }
    if (auth.currentUser) {
      return
    }
    router.push('/signin')
  }

  async function signOut(): Promise<void> {
    // TODO: Implement sign out
    if (!auth?.currentUser) {
      return
    }
    await auth.signOut()
    router.push('/')
  }

  const useAuth = (props?: AuthPropsType) => {
    const { required } = props || {}
    if (required) {
      if (!auth?.currentUser) {
        signIn()
      }
    }
    setAuth(getAuthentication())
    return getAuth()
  }

  const useFirestore = () => {
    setDB(getDB())
    return getDB()
  }

  useEffect(() => {
    createFirebaseApp()
  }, [])

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        useAuth,
        useFirestore,
        getFirebaseToken,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (props?: AuthPropsType) => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within a AuthProvider')
  }
  if (context.useAuth().currentUser && context.useAuth().currentUser?.uid) {
    return context.useAuth()
  }
  if (props?.required) {
    context.signIn()
  }
  return null
}

export const useFirestore = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useFirestore must be used within a AuthProvider')
  }
  return context.useFirestore()
}

export const isLoading = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('isLoading must be used within a AuthProvider')
  }
  return context.isLoading
}

export const getFirebaseToken = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('getFirebaseToken must be used within a AuthProvider')
  }
  return context.getFirebaseToken
}

export const signIn = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('signIn must be used within a AuthProvider')
  }
  return context.signIn
}

export const signOut = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('signOut must be used within a AuthProvider')
  }
  return context.signOut
}

export default AuthProvider
