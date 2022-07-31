import { useState, useEffect, createContext, useContext } from 'react'

import * as firebase from 'firebase/app'
import 'firebase/auth'
import 'firebase/firestore'
import { FirebaseStorage, getStorage, ref } from 'firebase/storage'
import 'firebase/storage'
import { logEvent, isSupported } from 'firebase/analytics'
import { getAuth, Auth, onAuthStateChanged, User } from 'firebase/auth'
import firestore, {
  collection,
  connectFirestoreEmulator,
  doc,
  Firestore,
  getDoc,
  getDocs,
  getFirestore,
  query,
} from 'firebase/firestore'

import { initializeApp, getApps } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { useRouter } from 'next/router'
import { useDispatch } from 'react-redux'
import { ACTIONS_EDITOR } from '@redux/types'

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

export type AuthPropsType = {
  required?: boolean
}

export type AuthHooksType = {
  useAuth: any
  useSession: any
  useFirestore: any
  getFirebaseToken: any
  signIn: any
  signOut: any
  getDocumentFromFirebase: any
  getCollectionFromFirebase: any
}

type AuthType = {
  useAuth: () => Auth
  useFirestore: () => Firestore
  useSession: () => User | null | undefined
  getFirebaseToken: () => Promise<string> | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  getDocumentFromFirebase: (path: string, options: any) => Promise<any>
  getCollectionFromFirebase: (path: string, options: any) => Promise<any>
}

const AuthContext = createContext({} as AuthType)

const AuthProvider = ({ children }: { children: any }) => {
  const router = useRouter()
  const [session, setSession] = useState<User | null | undefined>(undefined)

  const dispatch = useDispatch()

  useEffect(() => {
    dispatch({ type: ACTIONS_EDITOR.SET_SESSION, payload: session })
  }, [session])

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

  const getDB = (): Firestore => {
    createFirebaseApp()
    const d: Firestore = getFirestore()
    return d
  }

  const getAuthentication = (): Auth => {
    createFirebaseApp()
    const a: Auth = getAuth()
    onAuthStateChanged(a, (user: any) => {
      if (user) {
        setSession(user)
      } else {
        setSession(null)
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
          return Promise.reject({ status: 403 })
        })
      : null
  }

  const signIn = async (): Promise<void> => {
    const auth = getAuthentication()
    if (!auth) {
      return
    }
    if (auth.currentUser) {
      return
    }
    router.push('/signin')
  }

  const signOut = async () => {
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
  const getDocumentFromFirebase = async (
    path: string,
    options: any = {},
  ): Promise<any> => {
    createFirebaseApp()
    const db = getDB()
    const document = await getDoc(doc(db, path))
    return document.data()
  }

  const getCollectionFromFirebase = async (
    path: string,
    asObject: boolean = false,
    options: any = {},
  ): Promise<any[]> => {
    createFirebaseApp()
    const q = query(
      collection(getDB(), path)
    )
    const querySnapshot = await getDocs(q)
    let arr: any = []
    if (asObject) {
      arr = querySnapshot.docs.map((doc: any) => {
        return [
          doc.id,
          doc.data(),
        ]
      }
      )
      arr = Object.fromEntries(arr)
      return arr
    }

    querySnapshot.forEach((doc: any) => {
      // doc.data() is never undefined for query doc snapshots
      arr.push(doc.data())
    })
    return arr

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
        getDocumentFromFirebase,
        getCollectionFromFirebase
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
  if (props?.required && context.useSession() === null) {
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


export const useFirestoreHooks = (): AuthHooksType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('signIn must be used within a AuthProvider')
  }
  return { ...context }
}

export default AuthProvider
