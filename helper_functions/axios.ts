import { getFirebaseToken } from '@lib/firebase/firebaseConfig';
// import { getAuth, signInAnonymously } from "firebase/auth"
import { AxiosError, AxiosRequestConfig, default as ax } from 'axios';

import { toaster } from './functions';
import { LocalizationReducerType } from '@backend_types';



export type AxiosType = {
    get: (url: string, _headers?: any) => Promise<any>
    post: (url: string, data: any, _headers?: any) => Promise<any>
    delete: (url: string, _headers?: any) => Promise<any>
    CancelToken: any
}

const axios_: AxiosType = {
    get: async (url: string, _headers?: any) => {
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
                    // auth.signOut()
                    resolve(error);
                    toaster.error(`Request failed: ${errorCode}`);
                }
            }

        })
        return promise;
    },
    post: async (url: string, data: any, _headers?: any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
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
                    // auth.signOut()
                    resolve(error);
                }
            }

        })
        return promise;
    },
    CancelToken: ax.CancelToken
}

export const axiosFrontend = (state: LocalizationReducerType) => {
    // Create an instance of axios
    const axiosInstance = ax.create();

    // Add a request interceptor
    axiosInstance.interceptors.request.use((config: AxiosRequestConfig) => {
        const url = new URL(config.url!);
        url.searchParams.append('loc', state.localization);
        url.searchParams.append('curr', state.currency);

        config.url = url.toString();

        return config;
    }, (error: AxiosError) => {
        // Do something with request error
        return Promise.reject(error);
    });

    return axiosInstance;
};

export default axios_;