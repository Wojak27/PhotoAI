/**
 * *********************************************************************************************
 * ********************* RUN IN EMULATOR *******************************************************
 * *********************************************************************************************
 *
 * To enable the emulator, you need to change the environment variables in the .env file:
 *
 *      process.env.NEXT_PUBLIC_DB_HOST
 *
 * To run the emulator, you need to run the following command:
 *
 *      firebase emulators:start --export-on-exit="./my-local-dump" --import="./my-local-dump"
 *
 * *********************************************************************************************
 * ********************* QUIT EMULATOR *********************************************************
 * *********************************************************************************************
 *
 * To quit running emulator change
 *
 *      process.env.NEXT_PUBLIC_DB_HOST
 *
 * to something else than localhost
 *
 */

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
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions'

import { initializeApp, getApps } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'

import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth'
import { query, getDocs, collection, where, addDoc } from 'firebase/firestore'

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

export const createFirebaseApp = () => {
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

const db = getDB()
const auth = getAuthentication()
const functions = getCloudFunctions()

export function getFirestorage(): [FirebaseStorage, any] {
  createFirebaseApp()
  const storage = getStorage()
  return [storage, ref]
}

export function getDB(nonHost?: boolean): Firestore {
  createFirebaseApp()
  const d: Firestore = getFirestore()
  try {
    if (process.env.NEXT_PUBLIC_DB_HOST === 'localhost') {
      // if(process.env.NEXT_PUBLIC_NETWORK_HOST){
      if (nonHost && process.env.NEXT_PUBLIC_NETWORK_HOST) {
        connectFirestoreEmulator(d, process.env.NEXT_PUBLIC_NETWORK_HOST, 8081)
      } else {
        console.log('Use localhost')
        connectFirestoreEmulator(d, 'localhost', 8081)
      }

      console.log('Use Emulator DB')
    } else {
      console.log('Use Real DB')
    }
  } catch (err) {
    console.log('Emulator already running')
  }

  return d
}

function getAuthentication() {
  const auth = getAuth()
  if (process.env.NEXT_PUBLIC_DB_HOST === 'localhost') {
    console.log('Use Emulator Auth')
    if (process.env.NEXT_PUBLIC_NETWORK_HOST) {
      connectAuthEmulator(
        auth,
        `http://${process.env.NEXT_PUBLIC_NETWORK_HOST}:9099`
      )
    } else {
      connectAuthEmulator(auth, 'http://localhost:9099')
    }
  }

  return auth
}

function getCloudFunctions() {
  const functions = getFunctions(firebase.getApp(), 'europe-west3')
  if (process.env.NEXT_EMULATE_FUNCTIONS === 'true') {
    connectFunctionsEmulator(functions, 'localhost', 5001)
    console.log('Use Emulator Functions')
  }

  return functions
}

const getFirebaseToken = (): Promise<any> => {
  // @ts-ignore
  return auth.currentUser
    .getIdToken()
    .then((token: any) => {
      return {
        headers: { Authorization: `Bearer ${token}` },
      }
    })
    .catch((err: any) => {
      console.log('getFirebaseToken error: ', err)
      return Promise.reject({ status: 403 })
    })
}

export { db, auth, functions, getFirebaseToken }
