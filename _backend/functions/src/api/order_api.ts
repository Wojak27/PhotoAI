import { Request, Response } from "express"
import { CurrencyType, EmailItemTypes, ErrorType, GelatoStatusUpdateType, KLARNA_ORDER_OBJECT_TYPE, OrderConfirmationEmailType, OrderSentEmailType } from '../constants/types';
// @ts-ignore
import formidable from "formidable-serverless";
import { v4 as uuidv4 } from 'uuid'

import { renderPDFFromID, renderThumbnailFromID } from "../helper_functions/inspirationCreation";
import { Create_PDF_And_Thumb_From_ProjectID } from "../helper_functions/order_api_helper";
import { FIRESTORE_COLLECTION } from "../constants/routes_firestore";
import axios from "axios";
import admin from 'firebase-admin';
import { DB_OrderFulfillmentType, DB_Order_Type } from "../constants/DB_TYPES";
import { DatabaseHandler } from '../misc/firebase_db';
import { getProjectFromID } from "../helper_functions/editor_api_helper";


/**
 * This function is called by the Klarna API when a new order is created
 * It will create a new order in the database
 * And trigger a cloud function that will start the order creation
 * 
 * @param req 
 * @param res 
 * @returns 
 */
export const API_Order_KLARNA_Push = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    console.log("Got Order Push from Klarna: ")
    // console.log("Got Order Validation from Klarna: ", req.body)
    const klarnaOrderID = req.query.klarna_order_id as string
    if (!klarnaOrderID) return res.status(500).send({})

    // Create a new order in the database
    // This will trigger a cloud function
    // That will start the order creation (image upscaling, pdf creation)
    // And later be sent to Gelatto
    const db = admin.firestore()
    const orderRef = db.collection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS).doc(klarnaOrderID)
    try {
        const orderResponse = await axios({
            method: 'get',
            url: process.env.KLARNA_BASE_URL + '/ordermanagement/v1/orders/' + klarnaOrderID,
            auth: {
                // TODO: This should be an env variable
                username: process.env.KLARNA_API_USERNAME as string,
                password: process.env.KLARNA_API_PASS as string,
            },
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json;charset=UTF-8',
            },
        })
        if (orderResponse.status !== 200) return res.status(404).send({ error: "Order not found in Klarna" })
        // The order exists
        // Full content of klarnaOrderData can be found at:
        // https://developers.klarna.com/api/#order-management-api-get-order
        const klarnaOrderData: KLARNA_ORDER_OBJECT_TYPE = orderResponse.data
        const newOrderObject: DB_Order_Type =
        {
            ...klarnaOrderData,
            gelattoOrderResponse: null,
            timestamp: Date.now(),
        }
        try {
            // If succeded, this will inser a new order that will be 
            // processed by a cloud function triggered by the order creation
            orderRef.set(newOrderObject)
            console.log("Saved order credentials with Klarna ID: ", klarnaOrderID)
        } catch (e) {
            console.log("Could not create an order object")
            return res.status(500).send({})
        }
        for (const line of klarnaOrderData.order_lines) {
            const projectID = line.reference
            const projectSettings = await getProjectFromID({ projectID: projectID, isUserProject: true })
            if (!projectSettings) {
                // Could be a discount code or shipping or something else
                continue;
            }
            // Set projects isPurchased to true
            projectSettings.isPurchased = true
            await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.EDITOR_SETTINGS.USER_PROJECTS, projectID, projectSettings)
            // create a thumbnail for the project
            const thumb = await renderThumbnailFromID(projectID, false)
            if (thumb) {
                line.image_url = thumb
            }
        }

        await axios({
            method: 'post',
            url: process.env.KLARNA_BASE_URL + '/ordermanagement/v1/orders/' + klarnaOrderID + '/acknowledge',
            auth: {
                // TODO: This should be an env variable
                username: process.env.KLARNA_API_USERNAME as string,
                password: process.env.KLARNA_API_PASS as string,
            },
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json;charset=UTF-8',
            },
        })
        console.log("Agknowleged order with Klarna ID: ", klarnaOrderID)
        // Create a new order fulfiment
        // This will trigger a cloud function
        // That will start the order creation (image upscaling, pdf creation)
        // And later be sent to Gelato
        const projectIDs = klarnaOrderData.order_lines.map((line) => [line.reference, "PENDING"])
        const fulfilmentDoc: DB_OrderFulfillmentType = {
            orderID: klarnaOrderData.order_id,
            creationDate: Date.now(),
            projectIDs: Object.fromEntries(projectIDs),
            fulfillmentStatus: "UNFULFILLED",
        }
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, klarnaOrderID, fulfilmentDoc)

        // Send initial email confirmation to the user
        // send email to customer
        const emailBody: OrderConfirmationEmailType = {
            order_number: klarnaOrderData.order_id,
            order_date: klarnaOrderData.created_at,
            order_total: (klarnaOrderData.order_amount / 100).toString(),
            order_currency: klarnaOrderData.purchase_currency as CurrencyType,
            first_name: klarnaOrderData.shipping_address.given_name,
            last_name: klarnaOrderData.shipping_address.family_name,
            postal_code: klarnaOrderData.shipping_address.postal_code,
            city: klarnaOrderData.shipping_address.city,
            country: klarnaOrderData.shipping_address.country,
            address_line_1: klarnaOrderData.shipping_address.street_address,
            address_line_2: klarnaOrderData.shipping_address.street_address2,
            billing_first_name: klarnaOrderData.billing_address.given_name,
            billing_last_name: klarnaOrderData.billing_address.family_name,
            billing_address_line_1: klarnaOrderData.billing_address.street_address,
            billing_address_line_2: klarnaOrderData.billing_address.street_address2,
            billing_city: klarnaOrderData.billing_address.city,
            billing_country: klarnaOrderData.billing_address.country,
            billing_postal_code: klarnaOrderData.billing_address.postal_code,
            email: klarnaOrderData.shipping_address.email,
            current_year: new Date().getFullYear(),
            items: klarnaOrderData.order_lines.map((line) => {
                return {
                    name: line.name || "",
                    quantity: line.quantity.toString() || "",
                    price: (line.unit_price / 100).toString() || "",
                    size: line.product_identifiers?.size as string || "",
                    imageUrl: line.image_url || "",
                } as EmailItemTypes;
            }) as EmailItemTypes[],
            order_tax: (klarnaOrderData.order_amount * 0.2 / 100).toString(),
        }

        // Send email to customer by inserting it to the email table
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_CONFIRMATION, klarnaOrderData.order_id, emailBody)
        return res.status(200).send({ message: "Order agknowlegd" })
    } catch (error: any) {
        console.log("Error Fetching an order with id: ", klarnaOrderID)
        return res.status(500).send({})
    }
}

export const API_Order_Rerun_Fulfillment = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {

    const orderID = req.params.orderID as string
    if (!orderID) return res.status(500).send({
        error: "Order not found",
    });
    const orderDoc = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, { documentName: orderID }) as DB_Order_Type
    if (!orderDoc) return res.status(500).send({
        error: "Order not found",
    });
    // Create a new order fulfiment

    const projectIDs = orderDoc.order_lines.map(line => [line.reference, "PENDING"])
    const fulfilmentDoc: DB_OrderFulfillmentType = {
        orderID: orderDoc.order_id,
        creationDate: Date.now(),
        projectIDs: Object.fromEntries(projectIDs),
        fulfillmentStatus: "UNFULFILLED",
    }
    const uuid = uuidv4()
    await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.ORDER_FULFILLMENT, uuid, fulfilmentDoc)
    return res.status(200).send({ message: "Order rerun" })
}

/**
 * ORDER STATUS
 * 
 {
    "id": "os_5e5680ce494f6",
    "object": "orderStatus",
    "orderReferenceId": "{{MyOrderId}}",
    "orderId": "e82885f8-f92a-4326-b2c7-77d010f6996f",
    "storeId": null,
    "fulfillmentStatus": "shipped",
    "comment": "",
    "items": [
        {
            "itemReferenceId": "{{MyItemId}}",
            "fulfillmentStatus": "shipped",
            "fulfillments": [
                {
                    "trackingCode": "code123",
                    "trackingUrl": "http://example.com/tracking?code=code123",
                    "shipmentMethodName": "DHL Express Domestic BR",
                    "shipmentMethodUid": "dhl_express_domestic_br"// Generated by https://quicktype.io


,
                    "fulfillmentCountry": "BR",
                    "fulfillmentStateProvince": "SP",
                    "fulfillmentFacilityId": "21315db8-e694-4ded-a72a-98f60814c6e8"
                },
                {
                    "trackingCode": "code234",
                    "trackingUrl": "http://example.com/tracking?code=code234",
                    "shipmentMethodName": "DHL Express Domestic BR",
                    "shipmentMethodUid": "dhl_express_domestic_br",
                    "fulfillmentCountry": "BR",
                    "fulfillmentStateProvince": "SP",
                    "fulfillmentFacilityId": "21315db8-e694-4ded-a72a-98f60814c6e8"
                }
            ]
        }
    ]
}
 * @param req 
 * @param res 
 * @returns 
 */
export async function API_Order_Gelato_Updates(req: Request, res: Response): Promise<Response<any | ErrorType>> {
    // Gelato will send a post request to this endpoint
    // When an order is updated
    // We will update the order in the database
    // And send an email to the customer
    // It contains all of the order details in the body
    // console.log("Gelato update", req.body)
    const gelatoUpdate: GelatoStatusUpdateType = req.body as GelatoStatusUpdateType
    // TODO: Make a function for each of the statuses
    if (gelatoUpdate.object !== "orderStatus") return res.status(200).send({ message: "Not an order status update" })

    // TODO: Update the order in the database
    const orderID = gelatoUpdate.orderReferenceId
    const orderDoc: DB_Order_Type = await DatabaseHandler.getDocumentFromCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, { documentName: orderID }) as DB_Order_Type
    if (!orderDoc) return res.status(500).send({
        error: "Order not found",
    });
    orderDoc.gelattoFullfillmentStatus = gelatoUpdate.fulfillmentStatus
    if (gelatoUpdate.fulfillmentStatus === "shipped") {
        // Capture the order. You can either capture the full amount or a part of it. If you can only capture part it, you can do more captures later.
        // This call shall be used when the order is fulfilled, i.e. when the goods are shipped to the customer. You only get paid when the order has been captured.
        try {
            const captureOrderResponse = await axios({
                method: 'post',
                url: process.env.KLARNA_BASE_URL + "/ordermanagement/v1/orders/" + orderDoc.order_id + "/captures",
                data: {
                    "captured_amount": orderDoc.order_amount,
                    "description": "Order shipped",
                    "reference": gelatoUpdate.orderId
                },
                auth: {
                    // TODO: This should be an env variable
                    username: process.env.KLARNA_API_USERNAME as string,
                    password: process.env.KLARNA_API_PASS as string,
                },
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json;charset=UTF-8',
                },
            })

            if (captureOrderResponse.status !== 201) {
                // console.log("Error capturing order", captureOrderResponse.data)
                // TODO: Send email to admin
            }
        } catch (e) {
            console.log("Error capturing order", e)
            return res.status(500).send({ message: "Error capturing order" })
        }
        // Send email to customer by inserting it to the email table
        console.log("Sending email to customer, order shipped")

        const orderSentEmail: OrderSentEmailType = {
            order_number: orderDoc.order_id,
            order_date: orderDoc.created_at,
            order_total: (orderDoc.order_amount / 100).toString(),
            order_currency: orderDoc.purchase_currency as CurrencyType,
            first_name: orderDoc.shipping_address.given_name,
            last_name: orderDoc.shipping_address.family_name,
            postal_code: orderDoc.shipping_address.postal_code,
            city: orderDoc.shipping_address.city,
            country: orderDoc.shipping_address.country,
            address_line_1: orderDoc.shipping_address.street_address,
            address_line_2: orderDoc.shipping_address.street_address2,
            billing_first_name: orderDoc.billing_address.given_name,
            billing_last_name: orderDoc.billing_address.family_name,
            billing_address_line_1: orderDoc.billing_address.street_address,
            billing_address_line_2: orderDoc.billing_address.street_address2,
            billing_city: orderDoc.billing_address.city,
            billing_country: orderDoc.billing_address.country,
            billing_postal_code: orderDoc.billing_address.postal_code,
            email: orderDoc.shipping_address.email,
            current_year: new Date().getFullYear(),
            items: orderDoc.order_lines.map((line) => {
                return {
                    name: line.name,
                    quantity: line.quantity.toString(),
                    price: (line.unit_price / 100).toString(),
                    size: line.product_identifiers.size as string,
                    imageUrl: line.image_url || "",
                } as EmailItemTypes;
            }) as EmailItemTypes[],
            order_tax: (orderDoc.order_amount * 0.2 / 100).toString(),
            tracking: gelatoUpdate.items.map((item) => {
                return {
                    url: item.fulfillments[0].trackingUrl,
                    number: item.fulfillments[0].trackingCode
                } as { url: string, number: string }
            })
        }
        await DatabaseHandler.setDocumentInCollection(FIRESTORE_COLLECTION.ADMIN_TABLES.EMAIL.ORDER_SENT, orderID, orderSentEmail)
    }
    if (gelatoUpdate.fulfillmentStatus === "canceled" || gelatoUpdate.fulfillmentStatus === "failed") {
        // Send email to admin about the cancellation
        console.log("Sending email to admin, order ", gelatoUpdate.fulfillmentStatus)
    }

    await DatabaseHandler.updateDocumentInCollection(FIRESTORE_COLLECTION.USER_TABLES.ORDERS.USER_ORDERS, orderID, orderDoc)


    // console.log("Gelato update", req.query)

    return res.status(200).send({ message: "Order updated" })
}


export const API_TEST_Order_Start = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    if (process.env.MODE !== "DEV") {
        return res.status(403).send({ message: "Not available" })
    }
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        if (!fields.projectID) return res.status(500).send({
            error: "Project not found",
        });
        const projectID = fields.projectID
        const projectImages = await Create_PDF_And_Thumb_From_ProjectID(projectID)
        if (typeof (projectImages) === "boolean") return res.status(500).send({
            error: "Project not found",
        });
        // console.log("Save gallery template", fields);
        return res.status(200).send({
            resurl: projectImages.pdfUrl
        });
    })
}


// Not used
// @deprecated
export const API_TestPDF_Creation = async (req: Request, res: Response): Promise<Response<any | ErrorType>> => {
    if (process.env.MODE !== "DEV") {
        return res.status(403).send({ message: "Not available" })
    }
    const form = new formidable.IncomingForm();
    return form.parse(req, async (err: any, fields: any, files: any) => {
        if (!fields.projectID) return res.status(500).send({
            error: "Project not found",
        });
        const projectID = fields.projectID
        const pdfStyle = fields.pdfStyle
        const pdfURL = await renderPDFFromID(projectID, pdfStyle)
        // console.log("Save gallery template", fields);
        return res.status(200).send({
            resurl: pdfURL
        });
    })
}