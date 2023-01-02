import {JSONSchemaType} from "ajv"
import { DB_OrderFulfillmentType} from "./DB_TYPES"

export const Schema_DB_OrderFulfillment: JSONSchemaType<DB_OrderFulfillmentType> = {
    type: "object",
    properties: {
        orderID: {type: "string"},
        fulfillmentStatus: {type: "string"},
        creationDate: {type: "number"},
        fulfillmentDate: {type: "number", nullable: true},
        projectIDs: {
            type: "object",
            additionalProperties: {type: "string", additionalProperties: {type: "object"}, enum: ["PENDING", "FAILED"], required: []},
            required: [],
        }
    },
    required: ["orderID", "fulfillmentStatus", "creationDate", "projectIDs"],
    additionalProperties: false
}

// export const Schema_DB_ProjectStateType: JSONSchemaType<DB_ProjectStateType> = {
//     type: "object",
//     properties: {
//         projectID: {type: "string"},
//         adjustments: {
//             type: "object",
//             properties: {
//                 brightness: {type: "number"},
//                 contrast: {type: "number"},
//                 hueRotate: {type: "number"},
//                 invert: {type: "number"},
//                 saturate: {type: "number"},
//                 sepia: {type: "number"},
//             },
//             required: ["brightness", "contrast", "hueRotate", "invert", "saturate", "sepia"],
//             additionalProperties: false
//         },
//         style: {
//             type: "object",
//             properties: {
                
//         },
// }