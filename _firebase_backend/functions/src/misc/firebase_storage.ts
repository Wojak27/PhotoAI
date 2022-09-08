import { USER_FILES_BUCKET_NAME } from "../constants/routes_firestore";

const { Storage } = require('@google-cloud/storage');


class StorageManagerHelper {
    storage: any = null;
    bucket: any = null;

    constructor() {
        this.storage = new Storage();
        this.bucket = this.storage.bucket(USER_FILES_BUCKET_NAME)
    }

    listFiles(prefix: string, delimiter?: string) {
        return this.bucket.getFiles({ prefix, delimiter });
    }
    deleteFiles(prefix: string, delimiter: string) {
        return this.bucket.deleteFiles({ prefix, delimiter, force: true });
    }

    copyFilesInFolder(fromFolder: string, toFolder: string) {
        return this.listFiles(fromFolder)
            .then(([files]: any) => {
                let n = 0;
                let promiseArray = files.map((file: any) => {
                    let fileName = file.name
                    let destination = fileName.replace(fromFolder, toFolder)
                    // console.log("fileName = ", fileName, ", destination = ", destination)
                    n++;
                    return file.copy(destination)
                })
                promiseArray.push(Promise.resolve("Copied " + n + " from " + fromFolder + " to " + toFolder))
                return Promise.all(promiseArray)
            })
    }
}

export default StorageManagerHelper;