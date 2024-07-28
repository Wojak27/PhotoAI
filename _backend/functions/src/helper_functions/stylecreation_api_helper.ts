import { QueryDocumentSnapshot } from 'firebase-functions/v1/firestore';
import { EventContext } from 'firebase-functions/lib/v1/cloud-functions';
import { DB_ImageType, DB_StyleImageExamplesType, DB_StyleImageObjectType } from '../constants/DB_TYPES';
import { DatabaseHandler } from '../misc/firebase_db';
import { FIRESTORE_COLLECTION, USER_FILES_BUCKET_NAME } from '../constants/routes_firestore';
import { DocumentData } from 'firebase-admin/firestore';
import axios from 'axios';

export const PUBSUB_ProcessImageStyleExampleImages = async (snapshot: QueryDocumentSnapshot, context: EventContext) => {
    const data: DB_StyleImageObjectType = snapshot.data() as DB_StyleImageObjectType;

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
    const styleImage = await downloadImage(data.imagePath);
    const downloadedTestImages = await Promise.all(allTestImages.map(img => downloadImage(img.storagePath)));

    // Create a DB entry for each processed images
    const imageExamplesDBEntry: DB_StyleImageExamplesType = {
        styleID: data.styleID,
        exampleImages: {
            styleColor: Object.fromEntries(allTestImages.map(img => [img.name, false])),
            origColor: Object.fromEntries(allTestImages.map(img => [img.name, false]))
        },
        exampleImagesThumbnail: {
            styleColor: Object.fromEntries(allTestImages.map(img => [img.name, false])),
            origColor: Object.fromEntries(allTestImages.map(img => [img.name, false]))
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
        sendToStyleCreationAPI(styleImage, testImage, data.styleID)
    ));

    console.log(`Processed Images For Style: ${data.styleID}`, processedImages);


    return true;
}

const storage = new Storage();

async function downloadImage(path: string): Promise<Buffer> {
    const bucket = storage.bucket(USER_FILES_BUCKET_NAME);
    const file = bucket.file(path);
    const [fileContents] = await file.download();
    return fileContents;
}

async function sendToStyleCreationAPI(styleImage: Buffer, testImage: Buffer, styleID: string): Promise<{ exampleImages: { style: DB_ImageType, orig: DB_ImageType }, exampleImagesThumbnail: { style: DB_ImageType, orig: DB_ImageType } }> {
    const apiUrl = process.env.COMPUTATIONAL_SERVER + '/style_example_image';
    const formData = new FormData();
    formData.append('style_image', new Blob([styleImage]), 'style.png');
    formData.append('image', new Blob([testImage]), 'test.png');
    formData.append("img_name", "testImage.png");
    formData.append('style', styleID);

    const response = await axios.post(apiUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'json'
    });

    return response.data;
}


export { downloadImage, sendToStyleCreationAPI };