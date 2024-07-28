import { QueryDocumentSnapshot } from 'firebase-functions/v1/firestore';
import { EventContext } from 'firebase-functions/lib/v1/cloud-functions';
import { DB_ImageType, DB_StyleImageExamplesType, DB_StyleImageObjectType } from '../constants/DB_TYPES';
import { DatabaseHandler } from '../misc/firebase_db';
import { FIRESTORE_COLLECTION, USER_FILES_BUCKET_NAME } from '../constants/routes_firestore';
import { DocumentData } from 'firebase-admin/firestore';
import { Response, Request } from "express"
import { Readable } from 'stream';
import axios from 'axios';
import FormData from 'form-data';
import * as gcs from '@google-cloud/storage';
// @ts-ignore
import formidable from "formidable-serverless";

export const PUBSUB_ProcessImageStyleExampleImages = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
    const data: DB_StyleImageObjectType = snapshot.data() as DB_StyleImageObjectType;
    await ProcessImageStyleExampleImages(data);
}

export const API_TEST_ProcessImageStyleExampleImages = async (req: Request, res: Response) => {
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any) => {
        const styleID = fields.styleID;
        // Get style image from db
        const styleImageDoc: DB_StyleImageObjectType | null = await DatabaseHandler.getDocumentFromCollection(
            FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLES,
            { documentName: styleID }
        ) as DB_StyleImageObjectType;
        if (styleImageDoc === null) {
            return res.status(500).send("Style not found");
        }
        await ProcessImageStyleExampleImages(styleImageDoc);
        return res.status(200).send("Images Processed");
    });
}

const ProcessImageStyleExampleImages = async (data: DB_StyleImageObjectType) => {

    // Get example images from db
    const testImagesDoc: DocumentData | null = await DatabaseHandler.getDocumentFromCollection(
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.TEST_IMAGES_COLLECTION,
        { documentName: "testImages" }
    );
    if (testImagesDoc === null) {
        return
    }
    const allTestImages: DB_ImageType[] = testImagesDoc.images;

    if (data.imagePath === undefined || allTestImages.length === 0) {
        return
    }
    // Download style image and test images
    const styleImage = await downloadImage(data.imagePath, "style.png");
    const downloadedTestImages = await Promise.all(allTestImages.map(img => downloadImage(img.storagePath, img.name)));

    // Create a DB entry for each processed images
    const imageExamplesDBEntry: DB_StyleImageExamplesType = {
        styleID: data.styleID,
        processingImages: allTestImages.map(img => img.name),
        exampleImages: {
            styleColor: {},
            origColor: {}
        },
        exampleImagesThumbnail: {
            styleColor: {},
            origColor: {}
        }
    }

    // Save the DB entry
    await DatabaseHandler.setDocumentInCollection(
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLE_EXAMPLE_IMAGES,
        data.styleID,
        imageExamplesDBEntry
    );

    // Pair each image with the style image and send it to the style creation API
    const processedImages = await Promise.all(downloadedTestImages.map(testImage =>
        sendToStyleCreationAPI(styleImage.buffer, testImage.buffer, data.styleID, testImage.name)
    ));

    console.log(`Processed Images For Style: ${data.styleID}`, processedImages);


    return true;
}

const storage = new gcs.Storage()

async function downloadImage(path: string, name: string): Promise<{ buffer: Buffer, name: string }> {
    const bucket = storage.bucket(USER_FILES_BUCKET_NAME);
    const file = bucket.file(path);
    const [buffer] = await file.download();
    return { buffer, name };
}

async function sendToStyleCreationAPI(styleImage: Buffer, testImage: Buffer, styleID: string, imgName: string): Promise<{ exampleImages: { style: DB_ImageType, orig: DB_ImageType }, exampleImagesThumbnail: { style: DB_ImageType, orig: DB_ImageType } }> {
    const apiUrl = process.env.COMPUTATIONAL_SERVER + '/style_example_image';
    const formData = new FormData();
    // Append style image
    formData.append('style_image', Readable.from(styleImage), {
        filename: 'style.png',
        contentType: 'image/png'
    });

    // Append test image
    formData.append('image', Readable.from(testImage), {
        filename: 'test.png',
        contentType: 'image/png'
    });

    formData.append("img_name", "testImage.png");
    formData.append('style', styleID);

    const response = await axios({
        method: "post",
        url: apiUrl,
        headers: { ...formData.getHeaders() },
        data: formData,
        responseType: 'json',
        timeout: 60000 // 60 seconds timeout
    });

    // Update the DB entry with the processed images
    const imageExamplesDBEntry: DB_StyleImageExamplesType = await DatabaseHandler.getDocumentFromCollection(
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLE_EXAMPLE_IMAGES,
        { documentName: styleID }
    ) as DB_StyleImageExamplesType;
    // Update the DB entry with the processed images
    const res: { exampleImages: { style: DB_ImageType, orig: DB_ImageType }, exampleImagesThumbnail: { style: DB_ImageType, orig: DB_ImageType } } = response.data;
    imageExamplesDBEntry.exampleImages.styleColor[imgName] = res.exampleImages.style;
    imageExamplesDBEntry.exampleImages.origColor[imgName] = res.exampleImages.orig;
    imageExamplesDBEntry.exampleImagesThumbnail.styleColor[imgName] = res.exampleImagesThumbnail.style;
    imageExamplesDBEntry.exampleImagesThumbnail.origColor[imgName] = res.exampleImagesThumbnail.orig;

    await DatabaseHandler.setDocumentInCollection(
        FIRESTORE_COLLECTION.ADMIN_TABLES.STYLES.IMAGE_STYLE_EXAMPLE_IMAGES,
        styleID,
        imageExamplesDBEntry
    );

    return response.data;
}


export { downloadImage, sendToStyleCreationAPI };