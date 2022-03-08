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

import {initializeApp} from "firebase/app";
import "firebase/auth";
import "firebase/firestore";
import { logEvent, isSupported} from "firebase/analytics";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import {getFunctions, connectFunctionsEmulator} from "firebase/functions";

const clientCredentials = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

function initFirebase() {
    if (typeof window !== undefined) {
        initializeApp(clientCredentials);
        console.log("Firebase has been init successfully");
    }
}

const app = initializeApp(clientCredentials);
const db = getDB();
const auth = getAuthentication();
const functions = getCloudFunctions();

function getDB() {
  const db = getFirestore();
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    connectFirestoreEmulator(db, "localhost", 8081);
    console.log("Use Emulator DB");
  }

  return db;
}
function getAuthentication() {
  const auth = getAuth();
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    console.log("Use Emulator Auth");
    connectAuthEmulator(auth, "http://localhost:9099");
  }

  return auth;
}

function getCloudFunctions() {
  const functions = getFunctions(app, 'europe-west3');
  if (process.env.NEXT_PUBLIC_DB_HOST === "localhost") {
    connectFunctionsEmulator(functions, "localhost", 5001);
    console.log("Use Emulator Functions");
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
      console.log("getFirebaseToken error: ", err);
      return Promise.reject({ status: 403 });
    });
};

export { db, auth, functions,logEvent, isSupported, getFirebaseToken, initFirebase };