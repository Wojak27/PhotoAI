import { getFirebaseToken } from '@lib/firebase/firebaseConfig';
import { getAuth, signInAnonymously } from "firebase/auth";
import { default as ax } from 'axios';


const axios: any = {
    get: async (url: string, _headers?:any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            console.log("headers", headers);
            if (headers) {
                return ax.get(url, headers);
            }
            else {
                // Create firebase anonymous user
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        resolve(ax.get(url, headers));
                    })
                    .catch((error:any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        reject(error);
                    });
            }

        })
        return promise;
    },
    post: async (url: string, data: any, _headers?:any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
                return ax.post(url, data, headers);
            }
            else {
                // Create firebase anonymous user
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        resolve(ax.post(url, data, headers));
                    })
                    .catch((error:any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        reject(error);
                    });
            }

        })
        return promise;
    },
    delete: async (url: string, _headers?:any) => {
        const promise = new Promise(async (resolve: any, reject: any) => {
            const headers = await getFirebaseToken();
            if (headers) {
                return ax.delete(url, headers);
            }
            else {
                // Create firebase anonymous user
                const auth = getAuth();
                signInAnonymously(auth)
                    .then(async () => {
                        // Signed in..
                        const headers = await getFirebaseToken();
                        resolve(ax.delete(url, headers));
                    })
                    .catch((error:any) => {
                        const errorCode = error.code;
                        const errorMessage = error.message;
                        console.log(`Error: ${errorCode} - ${errorMessage}`);
                        reject(error);
                    });
            }

        })
        return promise;
    }
}

export default axios;