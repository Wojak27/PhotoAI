import { USER_FILES_BUCKET_NAME } from "../constants/routes_firestore";

import * as gcs from '@google-cloud/storage';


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
}

export default StorageManagerHelper;