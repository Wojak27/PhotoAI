import {
    FIREBASE_STORAGE,
    FIRESTORE_COLLECTION,
    USER_FILES_BUCKET_NAME,
} from '../../constants/routes_firestore'
import admin from 'firebase-admin'
//@ts-ignore
import formidable from 'formidable-serverless'
import { v4 as uuidv4 } from 'uuid'
import { Response, Request } from 'express'
import { DatabaseHandler } from '../../misc/firebase_db'
import { ErrorType } from '../../constants/types'
import { DB_ImageType, DB_StyleImageExamplesType, DB_StyleImageObjectType, DB_StyleObjectType } from '../../constants/DB_TYPES';
import * as gcs from '@google-cloud/storage';

export const API_CreateStyle_FromObject = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const form = new formidable.IncomingForm()
    return form.parse(req, async (err: any, f: any, files: any) => {
        const file = files.image
        const fields = { ...f }
        const styleObject: DB_StyleObjectType = JSON.parse(fields.styleObject)
        const styleID = styleObject.styleID
        const styleName = styleObject.styleName
        if (!styleObject.currencies) {
            styleObject.currencies = {
                "SEK": 100
            }
        }
        const update = fields.update
        if (err || !styleID || !styleName) {
            return res.status(500).send(err)
        }
        const db = admin.firestore()
        if (!update) {
            const output = file.path
            const filename = uuidv4()
            const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
            let destination = FIREBASE_STORAGE.ADMIN_STYLES
            destination += '/'

            const options = {
                destination: destination + styleID + '/' + filename,
                public: true,
            }
            console.log('Uploading file to bucket:', destination)
            //upload image
            try {
                let up = await bucket.upload(output, options)
                await bucket.file(destination + styleID + '/' + filename).setMetadata({
                    temporaryHold: false,
                })
                await db
                    .collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY)
                    .doc(styleID)
                    .set({
                        styleID: styleID,
                        styleName: styleName,
                        image: up[0].metadata.mediaLink,
                        imagePath: destination + styleID + '/' + filename
                    })
                return res.status(200).send({ resurl: up[0].metadata.mediaLink })

            } catch (e: any) {
                return res.status(500).send(e)
            }


        }
        if (update) {
            await db
                .collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY)
                .doc(styleID)
                .update(styleObject)
            return res.status(200).send({ message: 'Project updated' })
        }
        return res.status(500).send({ error: "Something went wrong" })
    })
}

export const API_StyleCreation_CreateImageStyle = async (req: Request, res: Response): Promise<Response<boolean | ErrorType>> => {
    const form = new formidable.IncomingForm()
    return form.parse(req, async (err: any, f: any, files: any) => {
        const file = files.styleImage
        const fields = { ...f }
        const styleObject: DB_StyleImageObjectType = JSON.parse(fields.styleObject)
        const styleID = styleObject.styleID
        const styleName = styleObject.styleName
        styleObject.currencies = {
            "SEK": 0
        }
        styleObject.isFavorite = false
        const update = fields.update
        if (err || !styleID || !styleName) {
            return res.status(500).send(err)
        }
        const db = admin.firestore()
        if (!update) {
            const output = file.path
            const filename = uuidv4()
            const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
            let destination = FIREBASE_STORAGE.ADMIN_STYLES
            destination += '/'

            const options = {
                destination: destination + styleID + '/' + filename,
                public: true,
            }
            console.log('Uploading file to bucket:', destination)
            //upload image
            try {
                let up = await bucket.upload(output, options)
                await bucket.file(destination + styleID + '/' + filename).setMetadata({
                    temporaryHold: false,
                })
                await db
                    .collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES)
                    .doc(styleID)
                    .set({
                        styleID: styleID,
                        styleName: styleName,
                        image: up[0].metadata.mediaLink,
                        styleImage: up[0].metadata.mediaLink,
                        imagePath: destination + styleID + '/' + filename
                    })
                return res.status(200).send({ resurl: up[0].metadata.mediaLink })

            } catch (e: any) {
                return res.status(500).send(e)
            }


        }
        if (update) {
            // @ts-ignore
            await db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES).doc(styleID).update(styleObject)
            return res.status(200).send({ message: 'Project updated' })
        }
        return res.status(500).send({ error: "Something went wrong" })
    })
}

export const API_UpdateStyleObject_In_Firebase = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    return res.status(200).send({
        message: 'update style',
    })
}


export const API_DeleteStyle_From_Firebase = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    const styleID: string = req.params.id
    await DatabaseHandler.deleteDocumentFromCollection(
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.STYLES_LEGACY,
        styleID
    )
    return res.status(200).send({
        message: 'delete style',
    })
}

export const API_UpdateTestImages = async (
    req: Request,
    res: Response
): Promise<Response<any | ErrorType>> => {
    const form = new formidable.IncomingForm()
    // Delete all images in the test images collection
    const db = admin.firestore()
    const testImages = await db
        .doc(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES_DOC)
        .get()
    if (testImages.exists) {
        const images = testImages.data()
        if (images) {
            images.images.forEach(async (image: any) => {
                const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
                await bucket.file(image.storagePath).delete()
            })
        }
    }
    // Parse the request and save all images to the storage
    return form.parse(req, async (err: any, fields: any, files: any) => {
        if (err) {
            return res
                .status(500)
                .send('Something went wrong while parsing request' + err)
        }
        // iterate through all files and create a new image object for each. Do this with promise.all
        const promises = Object.keys(files).map(async (key) => {
            const file = files[key]
            // create a hash for the file with files name and files size
            const filename = file.size + file.name
            const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
            let destination = FIREBASE_STORAGE.ADMIN_TEST_IMAGES
            destination += '/'
            const options = {
                destination: destination + filename,
                public: true,
            }
            try {
                // Save the image to the storage
                let up = await bucket.upload(file.path, options)
                await bucket.file(destination + filename).setMetadata({
                    temporaryHold: false,
                })
                // Create the image object with the public url and storage path
                // return {
                //     url: up[0].metadata.mediaLink,
                // }
                const mediaLink = up[0].metadata.mediaLink
                const storagePath = destination + filename
                // Create the image object with the public url and storage path
                const imageObject: DB_ImageType = {
                    name: file.name,
                    imageSrc: mediaLink,
                    storagePath: storagePath,
                }
                return imageObject
            }
            catch (e: any) {
                return res.status(500).send(e)
            }
        })
        // If all images are saved successfully, update Test Images collection
        const result = await Promise.all(promises)
        const db = admin.firestore()
        await db
            .doc(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES_DOC)
            .set({
                images: result,
            })
        // return with success message
        return res.status(200).send({ message: 'Test images updated' })
    }
    )
}


export const API_DeleteImageStyleWithExamples = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    try {
        const styleID = req.params.id;
        const storage = new gcs.Storage();
        const db = admin.firestore()
        // 1. Delete the style document
        const styleDocRef = db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES).doc(styleID)
        const styleDoc = await styleDocRef.get()

        if (!styleDoc.exists) {
            throw new Error('Style document not found');
        }

        const styleData = styleDoc.data() as DB_StyleImageObjectType;

        // Delete the style image if it exists
        if (styleData.imagePath) {
            await storage.bucket(USER_FILES_BUCKET_NAME).file(styleData.imagePath).delete();
        }

        await styleDocRef.delete();

        // 2. Delete the associated image examples document
        const examplesDocRef = db.collection(FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLE_EXAMPLE_IMAGES).doc(styleID);
        const examplesDoc = await examplesDocRef.get();

        if (examplesDoc.exists) {
            const examplesData = examplesDoc.data() as DB_StyleImageExamplesType;

            // Delete all images in storage
            const deletePromises: Promise<any>[] = [];

            // Helper function to delete images
            const deleteImages = (images: { [key: string]: DB_ImageType }) => {
                Object.values(images).forEach(image => {
                    deletePromises.push(storage.bucket(USER_FILES_BUCKET_NAME).file(image.storagePath).delete());
                });
            };


            // Delete style color images
            deleteImages(examplesData.exampleImages.styleColor);
            deleteImages(examplesData.exampleImagesThumbnail.styleColor);

            // Delete original color images
            deleteImages(examplesData.exampleImages.origColor);
            deleteImages(examplesData.exampleImagesThumbnail.origColor);

            // Wait for all image deletions to complete
            await Promise.all(deletePromises);

            // Delete the examples document
            await examplesDocRef.delete();
        }

        console.log(`Style ${styleID} and associated data deleted successfully`);
        return res.status(200).send({ message: 'Style and associated data deleted successfully' });
    } catch (error) {
        console.error('Error deleting style:', error);
        return res.status(500).send({ error: 'Error deleting style' });
    }
}