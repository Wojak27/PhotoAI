import { getFirebaseToken } from '@lib/firebase/firebaseConfig';
// import { getAuth, signInAnonymously } from "firebase/auth"
import { default as ax } from 'axios';
import axios from "axios";

import axiosRetry from 'axios-retry';
import { toast } from 'react-toastify';

axiosRetry(ax, {
    retries: process.env.NEXT_PUBLIC_DEV === "true" ? 0 : 4, retryDelay: (retryCount) => {
        console.log(`retry attempt: ${retryCount}`);
        return 0; // time interval between retries
    },
    retryCondition: (error: any) => {
        // if retry condition is not specified, by default idempotent requests are retried
        console.log(`error: ${error}`);
        return true;
    },
});


export type AxiosType = {
    get: (url: string, _headers?: any) => Promise<any>
    post: (url: string, data: any, _headers?: any) => Promise<any>
    delete: (url: string, _headers?: any) => Promise<any>
    CancelToken: any
}

const axios_retry: AxiosType = {
    get: async (url: string, _headers?: any) => {
        console.log("get", url, _headers);
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
                const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                resolve(ax.get(url, h));
            }
            else {
                // Create firebase anonymous user
                // const auth = getAuth();
                // signInAnonymously(auth)
                // .then(async () => {
                // Signed in..
                try {
                    // const headers = await getFirebaseToken();
                    const h = { headers: { ..._headers, timeout: 300 } };
                    // auth.signOut()
                    resolve(ax.get(url, h));
                }
                catch (error: any) {
                    const errorCode = error.code;
                    const errorMessage = error.message;
                    console.log(`Error: ${errorCode} - ${errorMessage}`);
                    // auth.signOut()
                    resolve(error);
                    toast.error(`Request failed: ${errorCode}`, {
                        position: "top-center",
                        autoClose: 5000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: false,
                        draggable: false,
                        progress: undefined,
                    });
                }
            }

        })
        return promise;
    },
    post: async (url: string, data: any, _headers?: any) => {
        console.log("post", url, data, _headers);
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
                console.log("has headers");
                const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                resolve(ax.post(url, data, h));
            }
            else {
                // Create firebase anonymous user
                // const auth = getAuth();
                // signInAnonymously(auth)
                try {
                    // Signed in..
                    // const headers = await getFirebaseToken();
                    const h = { headers: { ..._headers, timeout: 300 } };
                    // auth.signOut()
                    resolve(ax.post(url, data, h));
                }
                catch (error: any) {
                    const errorCode = error.code;
                    const errorMessage = error.message;
                    console.log(`Error: ${errorCode} - ${errorMessage}`);
                    // auth.signOut()
                    resolve(error);
                }
            }

        })
        return promise;
    },
    delete: async (url: string, _headers?: any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
                const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                resolve(ax.delete(url, h));
            }
            else {
                // Create firebase anonymous user
                // const auth = getAuth();
                // signInAnonymously(auth)
                try {
                    // Signed in..
                    // const headers = await getFirebaseToken();
                    const h = { headers: { ..._headers, timeout: 300 } };
                    // auth.signOut()
                    resolve(ax.delete(url, h));
                } catch (error: any) {
                    const errorCode = error.code;
                    const errorMessage = error.message;
                    console.log(`Error: ${errorCode} - ${errorMessage}`);
                    // auth.signOut()
                    resolve(error);
                }
            }

        })
        return promise;
    },
    CancelToken: ax.CancelToken
}

export default axios_retry;
export { axios }