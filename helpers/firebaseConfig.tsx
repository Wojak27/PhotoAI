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

import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import { getAnalytics, logEvent, isSupported, Analytics } from "firebase/analytics";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import { connectFirestoreEmulator } from "firebase/firestore";
import {getFunctions, connectFunctionsEmulator, Functions} from "firebase/functions";

const clientCredentials = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let db: firebase.firestore.Firestore;
let auth: Auth;
let functions:Functions;
let analytics: Analytics;

if (!firebase.apps.length) {
  firebase.initializeApp(clientCredentials);
  db = getDB();
  auth = getAuthentication();
  functions = getCloudFunctions();
  isSupported().then(() => {
    analytics = getAnalytics();
  }).catch((e) => {
    console.warn("Analytics not supported");
  });
}

export function getDB() {
  const db = firebase.firestore();
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    connectFirestoreEmulator(db, "localhost", 8080);
  }

  return db;
}
function getAuthentication() {
  const auth = getAuth();
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    connectAuthEmulator(auth, "http://localhost:9099");
  }

  return auth;
}

function getCloudFunctions() {
  const functions = getFunctions(firebase.app(), 'europe-west3');
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    connectFunctionsEmulator(functions, "localhost", 5001);
    console.info("Use Emulator Functions");
  }

  return functions;
}

const getFirebaseToken = (): Promise<any> => {
  // @ts-ignore
  return auth.currentUser
    .getIdToken()
    .then((token: any) => {
      return {
        headers: { Authorization: `Bearer ${token}` },
      };
    })
    .catch((err: any) => {
      console.error("getFirebaseToken error: ", err);
      return Promise.reject({ status: 403 });
    });
};

export { db, auth, functions, analytics, logEvent, isSupported, getFirebaseToken };
export default firebase;

