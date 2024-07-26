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
import { DB_StyleObjectType } from '../../constants/DB_TYPES';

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

