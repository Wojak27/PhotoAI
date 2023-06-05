
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import * as admin from 'firebase-admin';
import { DefaultCurrencies } from "../constants/types";

export async function Return_ActiveCurrencies(): Promise<string[]> {
    try {
        const db = admin.firestore();
        const snapshot = await db.collection(FIRESTORE_COLLECTION.ACTIVE_CURRENCIES._).get();
        console.log('Active currencies:', snapshot.docs.map(doc => doc.id));
        return [...snapshot.docs.map(doc => doc.id), "SEK"];
    } catch (error) {
        console.error('Error fetching active currencies:', error);
        console.error('Returning default currencies:', DefaultCurrencies);
        return ["SEK"];
    }
}
