import { JSONSchemaType } from "ajv"
// @ts-ignore
import { DB_OrderFulfillmentType, DB_ProjectStateType } from "./DB_TYPES"
import { SupportEmailContentType } from "./types"

export const Schema_DB_OrderFulfillment: JSONSchemaType<DB_OrderFulfillmentType> = {
    type: "object",
    properties: {
        orderID: { type: "string" },
        fulfillmentStatus: { type: "string" },
        creationDate: { type: "number" },
        fulfillmentDate: { type: "number", nullable: true },
        projectIDs: {
            type: "object",
            additionalProperties: { type: "string", additionalProperties: { type: "object" }, enum: ["PENDING", "FAILED"], required: [] },
            required: [],
        }
    },
    required: ["orderID", "fulfillmentStatus", "creationDate", "projectIDs"],
    additionalProperties: false
}

export const Schema_SupportEmail: JSONSchemaType<SupportEmailContentType> = {
    type: "object",
    properties: {
        userEmail: { type: "string" },
        emailText: { type: "string" },
        userFirstName: { type: "string" },
        emailHeader: { type: "string" },
        typeOfSupport: { type: "string" },
        orderNumber: { type: "string", nullable: true },
        images: { type:  "string", nullable: true },
    },
    required: ["userEmail", "emailText", "userFirstName", "emailHeader", "typeOfSupport"],
    additionalProperties: true
}


// Use this: https://www.convertsimple.com/convert-javascript-to-json/
// and this: https://techbrij.com/brijpad/#json
// to convert the types to JSON Schema


// export const Schema_User_DB_ProjectStateType: JSONSchemaType<DB_ProjectStateType> = {
//     type: "object",
//     properties: {
//         inspirationID: { type: "string", nullable: false },
//         projectID: { type: "string", nullable: true },
//         inspirationName: { type: "string", nullable: false },
//         inspirationThumbnail: { type: "string", nullable: false },
//         dropdown: {
//             type: "object",
//             required: ["type", "options", "selected", "required", "icon","order",],
//             additionalProperties: false,
//         },
//         imagePos: {
//             type: "object",
//             required: ["order", "type", "icon", "options"],
//             additionalProperties: false,
//         },
//         background: {
//             type: "object",
//             required: ["type", "order", "options", "icon"],
//             additionalProperties: false,
//         },
//         position: {
//             type: "object",
//             required: ["order", "type", "icon", "options"],
//             additionalProperties: false,
//         },
//         style: {
//             type: "object",
//             required: ["order", "type", "icon", "options", "checkbox"],
//             additionalProperties: false,
//         },
//         texts: {
//             type: "object",
//             required: ["order", "type", "icon", "options", "font_type"],
//             additionalProperties: false,
//         },
//         adjustments: {
//             type: "object",
//             required: ["order", "type", "icon", "options"],
//             additionalProperties: false,
//         },
//         last_modified: { type: "number", nullable: true },
//         inspirationHoverImage: { type: "string", nullable: true },
//         isPurchased: { type: "boolean", nullable: true },
//         params: {
//             type: "object",
//             properties: {
//             }, nullable: true
//         },
//         origStorageID: { type: "string", nullable: true },
//         isFinal: { type: "boolean", nullable: false },
//         thumbnail: { type: "string", nullable: true },
//         price: {
//             type: "object",
//             properties: {
//             }, nullable: true
//         },
//         email: { type: "string", nullable: true },
//     },            
//     required: ["inspirationID", "inspirationName", "inspirationThumbnail", "dropdown", "imagePos", "background", "position", "style", "texts", "adjustments", "origStorageID", "isFinal"],
//     additionalProperties: false,
// }