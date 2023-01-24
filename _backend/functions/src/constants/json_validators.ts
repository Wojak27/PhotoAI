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
    },
    required: ["userEmail", "emailText", "userFirstName", "emailHeader", "typeOfSupport"],
    additionalProperties: false
}

// export const Schema_User_DB_ProjectStateType: JSONSchemaType<DB_ProjectStateType> = {
//     type: "object",
//     properties: {
//         inspirationID: { type: "string", nullable: false },
//         projectID: { type: "string", nullable: true },
//         inspirationName: { type: "string", nullable: false },
//         inspirationThumbnail: { type: "string", nullable: false },
//         dropdown: {
//             type: "object",
//             properties: {
//             },
//         },
//         imagePos: {
//             type: "object",
//             properties: {
                
//   icon: 'MdPhotoSizeSelectLarge'
//   required: true
//   selected: CanvasSizeType
//   order: 0
//   options: {
//     medium: {
//       width: 50
//       text: CanvasSizeText
//       value: 0.71428571428
//       height: 70
//       price?: PriceType
//     }
//     small: {
//       width: 30
//       text: CanvasSizeText
//       value: 0.75
//       height: 40
//       price?: PriceType
//     }
//     large: {
//       height: 100
//       text: CanvasSizeText
//       value: 0.7
//       width: 70
//       price?: PriceType
//     }
//   }
//             }
//         },
//         background: {
//             type: "object",
//             properties: {
//             }
//         },
//         position: {
//             type: "object",
//             properties: {
//             }
//         },
//         style: {
//             type: "object",
//             properties: {
//             }
//         },
//         texts: {
//             type: "object",
//             properties: {
//             }
//         },
//         adjustments: {
//             type: "object",
//             properties: {
//             }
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
//     }
// }