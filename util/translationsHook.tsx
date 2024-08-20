import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, addDoc, query, where, Timestamp, doc, getDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { getDB } from '@lib/firebase/firebaseConfig';
import { FIRESTORE_COLLECTION } from '@backend_constants';
import { DB_Language, DB_Translation } from '@db_types';



export const useTranslations = (objectID: string) => {
    const [availableLanguages, setAvailableLanguages] = useState<DB_Language[]>([]);
    const [translations, setTranslations] = useState<DB_Translation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const db = getDB();

    const fetchLanguages = useCallback(async () => {
        try {
            const settingsDocRef = doc(db, FIRESTORE_COLLECTION.SETTINGS.LANGUAGES);
            const settingsDocSnap = await getDoc(settingsDocRef);

            if (settingsDocSnap.exists()) {
                const languagesData = settingsDocSnap.data().languages || [];
                setAvailableLanguages(languagesData);
            } else {
                console.log("No languages document found!");
                setAvailableLanguages([]);
            }
        } catch (err) {
            setError('Failed to fetch available languages');
            console.error(err);
        }
    }, [db]);

    const deleteAllTranslations = async () => {
        try {
            const q = query(
                collection(db, FIRESTORE_COLLECTION.TRANSLATIONS._),
                where('objectID', '==', objectID)
            );
            const querySnapshot = await getDocs(q);
            const batch = writeBatch(db);

            querySnapshot.docs.forEach((doc) => {
                batch.delete(doc.ref);
            });

            await batch.commit();
            setTranslations([]);
        } catch (err) {
            setError('Failed to delete translations');
            console.error(err);
            throw err;
        }
    };

    const fetchTranslations = useCallback(async () => {
        try {
            const q = query(
                collection(db, FIRESTORE_COLLECTION.TRANSLATIONS._),
                where('objectID', '==', objectID),
            );
            const querySnapshot = await getDocs(q);
            const translationsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                date: doc.data().date.toDate(),
            } as DB_Translation));
            setTranslations(translationsData);
        } catch (err) {
            setError('Failed to fetch translations');
            console.error(err);
        }
    }, [db, objectID]);

    useEffect(() => {
        setLoading(true);
        Promise.all([fetchLanguages(), fetchTranslations()])
            .then(() => setLoading(false))
            .catch((err) => {
                setError('Failed to fetch data');
                console.error(err);
                setLoading(false);
            });
    }, [fetchLanguages, fetchTranslations]);

    const addTranslation = async (newTranslation: Omit<DB_Translation, 'id' | 'date'>) => {
        try {
            const docRef = await addDoc(collection(db, FIRESTORE_COLLECTION.TRANSLATIONS._), {
                ...newTranslation,
                objectID: objectID,
                date: Timestamp.now(),
            });

            const addedTranslation: DB_Translation = {
                id: docRef.id,
                ...newTranslation,
                date: new Date(),
            };

            setTranslations(prev => [...prev, addedTranslation]);
            return addedTranslation;
        } catch (err) {
            setError('Failed to add translation');
            console.error(err);
            throw err;
        }
    };

    const updateTranslation = async (translationId: string, updatedFields: Partial<Omit<DB_Translation, 'id' | 'date' | 'objectID'>>) => {
        try {
            const translationRef = doc(db, FIRESTORE_COLLECTION.TRANSLATIONS._, translationId);
            await updateDoc(translationRef, {
                ...updatedFields,
                date: Timestamp.now(),
            });

            setTranslations(prev =>
                prev.map(t => t.id === translationId ? { ...t, ...updatedFields, date: new Date() } : t)
            );
        } catch (err) {
            setError('Failed to update translation');
            console.error(err);
            throw err;
        }
    };

    const deleteTranslation = async (translationId: string) => {
        try {
            const translationRef = doc(db, FIRESTORE_COLLECTION.TRANSLATIONS._, translationId);
            await deleteDoc(translationRef);

            setTranslations(prev => prev.filter(t => t.id !== translationId));
        } catch (err) {
            setError('Failed to delete translation');
            console.error(err);
            throw err;
        }
    };

    return {
        availableLanguages,
        translations,
        loading,
        error,
        addTranslation,
        updateTranslation,
        deleteTranslation,
        refreshTranslations: fetchTranslations,
        deleteAllTranslations
    };
};