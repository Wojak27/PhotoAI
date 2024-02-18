import { Readable } from "stream";
import { v4 as uuidv4 } from 'uuid'
import { FIREBASE_STORAGE, FIRESTORE_COLLECTION, USER_FILES_BUCKET_NAME } from "../constants/routes_firestore";
import admin from 'firebase-admin';
import sharp from "sharp";

import * as gcs from '@google-cloud/storage';
import { DB_File_Type } from "../constants/DB_TYPES";
import { DatabaseHandler } from "./firebase_db";
import axios from "axios";


class StorageManagerHelper {
    storage: gcs.Storage | null = null;
    bucket: gcs.Bucket | null = null;

    constructor() {
        this.storage = new gcs.Storage();
        if (!this.storage) return
        this.bucket = this.storage.bucket(USER_FILES_BUCKET_NAME)
    }

    listFiles(prefix: string, delimiter?: string): Promise<gcs.GetFilesResponse> {
        return this.bucket!.getFiles({ prefix, delimiter });
    }
    deleteFiles(prefix: string, delimiter: string) {
        return this.bucket!.deleteFiles({ prefix, delimiter, force: true });
    }

    static async saveImageFromEmail(file: any): Promise<false | string> {
        const fileName = uuidv4() // Rename the original image to format with the same uuid4 as the project
        const full_filename = fileName + '.png'
        const bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME)
        let destination = FIREBASE_STORAGE.ADMIN_FILES
        destination += '/'

        const options = {
            destination: destination + full_filename,
            public: true,
        }
        const outputPath = file.path
        const resizedPath = file.path + '_resized.png'
        // resize the image to 1000px width, containing aspect ratio
        await sharp(outputPath)
            .resize(1000)
            .toFile(resizedPath)
        //upload image
        try {
            let up = await bucket.upload(resizedPath, options)
            await bucket.file(destination + full_filename).setMetadata({
                temporaryHold: false,
            })
            const fileObject: DB_File_Type = {
                fileLink: up[0].metadata.mediaLink,
                filePath: up[0].metadata.name,
                fileName: fileName,
                timestamp: Date.now()
            }
            await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.FILES.EMAIL, fileName, fileObject)
            return up[0].metadata.mediaLink

        } catch (error: any) {
            return false
        }
    }

    async copyFilesInFolder(fromFolder: string, toFolder: string) {
        return this.listFiles(fromFolder)
            .then(([fs]: any) => {
                let files: gcs.File[] = fs;

                let promiseArray = files.map(async (file: gcs.File) => {
                    let fileName = file.name
                    let destination = fileName.replace(fromFolder, toFolder)
                    // console.log("fileName = ", fileName, ", destination = ", destination)
                    const copyResponse = await file.copy(destination, {
                        preconditionOpts: {
                            ifGenerationMatch: 0,
                        },
                    })

                    console.log("copyResponse", copyResponse);
                    return copyResponse
                })
                return Promise.all(promiseArray)
            })
    }
    async getFileFromPath(path: string): Promise<Readable | boolean> {
        try {
            const ref = this.bucket!.file(path)
            if (!ref.exists) return false
            const file = (await ref.get())[0]
            const stream = file.createReadStream()
            stream.on('error', function (error) {
                console.log(`error: ${error.message}`);
            })

            return stream.on('data', (chunk) => {
                // console.log(chunk);
                return stream
            })
        } catch (e: any) {
            return false
        }
    }

    async makePublic(path: string): Promise<boolean | string> {
        try {
            const file = this.bucket!.file(path)
            await file.makePublic()
            return file.publicUrl()
        } catch (e: any) {
            return false
        }
    }

    async saveFileFromURL(url: string, destination: string): Promise<boolean> {
        try {
            // Use Axios to get the file content from URL
            const response = await axios({
                url,
                responseType: 'arraybuffer'
            });

            // Create a file object for the destination
            const file = this.bucket!.file(destination);

            // Convert the response data to a Buffer and save it to Firebase Storage
            const buffer = Buffer.from(response.data, 'binary');
            await file.save(buffer, {
                metadata: { contentType: response.headers['content-type'] }
            });

            // Return true to indicate success
            return true;
        } catch (e) {
            console.error('Error saving file from URL:', e);
            return false;
        }
    }
}

export default StorageManagerHelper;