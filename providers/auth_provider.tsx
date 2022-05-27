import { useState, useEffect, createContext, useContext } from 'react'

import * as firebase from 'firebase/app'
import 'firebase/auth'
import 'firebase/firestore'
import { FirebaseStorage, getStorage, ref } from 'firebase/storage'
import 'firebase/storage'
import { logEvent, isSupported } from 'firebase/analytics'
import { getAuth, Auth, onAuthStateChanged, User } from 'firebase/auth'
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
  useAuth: () => Auth
  useFirestore: () => Firestore
  useSession: () => User | null | undefined
  getFirebaseToken: () => Promise<string> | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext({} as AuthType)

const AuthProvider = ({ children }: { children: any }) => {
  const router = useRouter()
  const [auth, setAuth] = useState<Auth>()
  const [session, setSession] = useState<User | null | undefined>(undefined)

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
    return d
  }

  function getAuthentication() {
    createFirebaseApp()
    const a: Auth = getAuth()
    onAuthStateChanged(a, (user: any) => {
      if (user) {
        setSession(user)
        console.log('User signed in:', user)
      } else {
        setSession(null)
        console.log('User signed out')
      }
    })
    return a
  }

  const getFirebaseToken = (): Promise<any> | null => {
    if (!session) {
      return null
    }
    return session
      ? session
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
    const auth = getAuthentication()
    if (!auth) {
      return
    }
    if (auth.currentUser) {
      return
    }
    router.push('/signin')
  }

  async function signOut(): Promise<void> {
    const auth = getAuthentication()
    if (!auth?.currentUser) {
      return
    }
    await auth.signOut()
    router.push('/')
  }

  const useAuth = () => {
    return getAuthentication()
  }

  const useFirestore = () => {
    return getDB()
  }

  const useSession = () => {
    return session
  }

  return (
    <AuthContext.Provider
      value={{
        useAuth,
        useSession,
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
  console.log('useAuth', props?.required && context.useSession() === null)
  if (props?.required && context.useSession() === null) {
    console.log('Redirect to signing')
    context.signIn()
  }
  const auth = context.useAuth()
  return auth
  
}

export const useFirestore = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useFirestore must be used within a AuthProvider')
  }
  return context.useFirestore()
}

export const useFirebaseToken = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('getFirebaseToken must be used within a AuthProvider')
  }
  return context.getFirebaseToken
}

export const useSignIn = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('signIn must be used within a AuthProvider')
  }
  return context.signIn
}

export const useSignOut = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('signOut must be used within a AuthProvider')
  }
  return context.signOut
}


export const useSession = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useSession must be used within a AuthProvider')
  }
  return context.useSession()
}

export default AuthProvider
