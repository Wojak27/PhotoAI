import { getFirebaseToken } from '@lib/firebase/firebaseConfig';
import { getAuth, signInAnonymously } from "firebase/auth";
import { default as ax } from 'axios';


export type AxiosType = {
    get: (url: string, _headers?: any) => Promise<any>
    post: (url: string, data: any, _headers?: any) => Promise<any>
    delete: (url: string, _headers?: any) => Promise<any>
    CancelToken: any
}

const axios: AxiosType = {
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
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                        auth.signOut()
                        resolve(ax.get(url, h));
                    })
                    .catch((error: any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        auth.signOut()
                        resolve(error);
                    });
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
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                        auth.signOut()
                        resolve(ax.post(url, data, h));
                    })
                    .catch((error: any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        auth.signOut()
                        resolve(error);
                    });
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
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        const h = { headers: { ...headers.headers, timeout: 300, ..._headers } };
                        auth.signOut()
                        resolve(ax.delete(url, h));
                    })
                    .catch((error: any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        auth.signOut()
                        resolve(error);
                    });
            }

        })
        return promise;
    },
    CancelToken: ax.CancelToken
}

export default axios;