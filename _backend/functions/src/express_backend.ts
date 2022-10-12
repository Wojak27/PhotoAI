const cors = require("cors")({ origin: true });
const express = require("express");
const app = express()
import { validateFirebaseIdToken } from "./helper_functions/expressMiddleware";
import {
  ADMIN_BACKEND_PATHS,
  BACKEND_PATH,
} from "./constants/routes_backend";
import { RestDeleteEmail, RestGetAllEmail, RestResendEmail, RestSendEmail, RestSendTestEmail } from "./REST/email_api";
import {
  API_Editor_CloneProject_FromID,
  API_Editor_CreateFinalInspiration_FromID,
  API_CreateStyle_FromObject,
  API_Editor_CreateTemporaryInspiration,
  API_Editor_CreateUserProject_FromInspiration,
  API_Editor_CreateUserProjectID,
  API_DeleteFinalInspiration_FromID,
  API_Editor_DeleteProjectFromID,
  API_DeleteStyle_From_Firebase,
  API_Editor_CopyFinalInspiration_To_TemporaryTable,
  API_Editor_GetInspirationThumbnail_FromID,
  API_Editor_GetUserProjectPDF_FromID,
  API_Editor_SaveEditedFinalInspirationObject_To_Firebase,
  API_Editor_DuplicateProject_From_ExistingInspiration,
  API_UpdateInspirationObject_In_Firebase,
  API_Editor_SaveUserStateObject_To_Database,
  API_UpdateStyleObject_In_Firebase,
  API_Editor_CreateProject_And_SaveImage_And_State,
  API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase,
} from './REST/editor_api'
import {
  API_Cart_AddItemToCart,
  API_Cart_CreateCart_And_AddItems,
  RestCreateOrder,
  API_Cart_DeleteCart_From_ID,
  API_DeleteItem_From_CartObject,
  RestGetItemsFromCartID,
  RestCreatePDFFromID,
  RestGetCartUserProjectThumbnail,
  RestGetKlarnaIFrame,
  API_UpdateItemAmount_In_CartObject,
} from './REST/cart_api'
import {
  RestSaveGalleryPageDraft,
  RestSaveGalleryPagePublic,
  RestSaveLandingPageDraft,
  RestSaveLandingPagePublic,
} from './REST/landing_page_api'
import { RestAddTranslation } from './REST/translation_api'
import { RestSaveUserProjectAndSetReminder } from './helper_functions/send_email'

// For cors
app.use(cors)
app.use(validateFirebaseIdToken)
const logPath = async (req: any, res: any, next: any) => {
  console.info('Requested path: ', req.path)
  next()
}
app.use(logPath)
// For parsing json
app.use(express.json())

//test functionm
app.get(BACKEND_PATH.HELLO_WORLD, (req: any, res: any) => {
  res.send('Hello from Firebase!')
})

//test functionm
app.get(ADMIN_BACKEND_PATHS.HELLO_WORLD, (req: any, res: any) => {
  res.send("Hello from Firebase! You've been authenticated!")
})
// ************************************************** EDITOR - USER **************************************************

app.post(
  BACKEND_PATH.UPLOAD_IMAGE_AND_CREATE_PROJECT,
  API_Editor_CreateProject_And_SaveImage_And_State
)

app.post(
  `${BACKEND_PATH.CREATE_USER_PROJECT_FROM_INSPIRATION}/:inspirationID`,
  API_Editor_CreateUserProject_FromInspiration
)

// Delete project and its files given id
app.delete(
  BACKEND_PATH.DELETE_USER_PROJECT_FROM_FIRESTORE + '/:projectID',
  API_Editor_DeleteProjectFromID
)

app.post(
  `${BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE}/:projectID`,
  API_Editor_SaveUserStateObject_To_Database
)
app.post(
  `${BACKEND_PATH.CLONE_PROJECT_FROM_ID}/:projectID`,
  API_Editor_CloneProject_FromID
)

// DEPRECATED
app.get(BACKEND_PATH.CREATE_PROJECT_ID, API_Editor_CreateUserProjectID)

app.get(
  `${BACKEND_PATH.GET_PROJECT_THUMBNAIL}/:projectID`,
  API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase
)
app.get(
  `${ADMIN_BACKEND_PATHS.GET_INSPIRATION_PDF}/:uid`,
  API_Editor_GetUserProjectPDF_FromID
)

// Create style
app.post(ADMIN_BACKEND_PATHS.CREATE_STYLE, API_CreateStyle_FromObject)

// Update style
app.post(
  `${ADMIN_BACKEND_PATHS.UPDATE_STYLE_NAME}/:id`,
  API_UpdateStyleObject_In_Firebase
)

// delete style
app.delete(
  `${ADMIN_BACKEND_PATHS.DELETE_STYLE}/:id`,
  API_DeleteStyle_From_Firebase
)
// app.post(`${BACKEND_PATH.GET_INSPIRATION_THUMBNAIL}/:id`, RestGetUserInspirationThumbnail);

// *********************************************************** EDITOR - ADMIN PANEL ***********************************************************

// Create temporary inspiration
app.get(
  ADMIN_BACKEND_PATHS.CREATE_INSPIRATION_ID,
  API_Editor_CreateTemporaryInspiration
)

// Create final inspiration
app.post(
  `${ADMIN_BACKEND_PATHS.CREATE_FINAL_INSPIRATION}/:projectID`,
  API_Editor_CreateFinalInspiration_FromID
)

app.get(
  `${ADMIN_BACKEND_PATHS.GET_INSPIRATION_THUMBNAIL}/:projectID`,
  API_Editor_GetInspirationThumbnail_FromID
)

// Update inspiration
app.post(
  `${ADMIN_BACKEND_PATHS.UPDATE_INSPIRATION}/:projectID`,
  API_UpdateInspirationObject_In_Firebase
)

// Delete project and its files given id
app.delete(
  ADMIN_BACKEND_PATHS.DELETE_FINAL_INSPIRATION + '/:projectID',
  API_DeleteFinalInspiration_FromID
)

app.post(
  ADMIN_BACKEND_PATHS.EDIT_FINAL_INSPIRATION + '/:projectID',
  API_Editor_CopyFinalInspiration_To_TemporaryTable
)

app.post(
  ADMIN_BACKEND_PATHS.SAVE_FROM_EXISTING_INSPIRATION + '/:projectID',
  API_Editor_DuplicateProject_From_ExistingInspiration
)

app.post(
  ADMIN_BACKEND_PATHS.SAVE_UPDATED_INSPIRATION + '/:projectID',
  API_Editor_SaveEditedFinalInspirationObject_To_Firebase
)

// ****************************************** CART ******************************************

// add to cart
app.post(`${BACKEND_PATH.ADD_TO_CART}/:uid`, API_Cart_AddItemToCart)
app.post(
  `${BACKEND_PATH.UPDATE_ITEM_IN_CART}/:uid`,
  API_UpdateItemAmount_In_CartObject
)

// create cart and add items
app.post(BACKEND_PATH.CREATE_CART, API_Cart_CreateCart_And_AddItems)

//delete cart
app.delete(`${BACKEND_PATH.DELETE_CART}/:uid`, API_Cart_DeleteCart_From_ID)

// delete item from cart
app.delete(
  `${BACKEND_PATH.DELETE_CART_ITEM}/:uid`,
  API_DeleteItem_From_CartObject
)

// Get items from cart
app.get(`${BACKEND_PATH.GET_CART_ITEMS}/:uid`, RestGetItemsFromCartID);

app.get(`${BACKEND_PATH.GET_CART_PROJECT_THUMBNAIL}/:uid`, RestGetCartUserProjectThumbnail);

app.post(BACKEND_PATH.SET_REMINDER, RestSaveUserProjectAndSetReminder);

app.get(`${BACKEND_PATH.GET_KLARNA_IFRAME}/:cartID`, RestGetKlarnaIFrame)

// ******************************************** ORDER ********************************************

// create order
app.post(BACKEND_PATH.CREATE_ORDER, RestCreateOrder);
app.post(`${BACKEND_PATH.CREATE_PDF}/:editorSettingsID`, RestCreatePDFFromID)


// ******************************************** ADMIN PANEL ********************************************

app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_DRAFT, RestSaveLandingPageDraft);


app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_PUBLIC, RestSaveLandingPagePublic);


app.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_PAGE_DRAFT, RestSaveGalleryPageDraft)

app.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_PAGE_PUBLIC, RestSaveGalleryPagePublic)

app.post(ADMIN_BACKEND_PATHS.ADD_TRANSLATION, RestAddTranslation)


app.post(ADMIN_BACKEND_PATHS.SEND_EMAIL, RestSendEmail);
app.get(BACKEND_PATH.SEND_TEST_EMAIL, RestSendTestEmail);
app.get(ADMIN_BACKEND_PATHS.GET_EMAILS + '/:page', RestGetAllEmail)

app.delete(ADMIN_BACKEND_PATHS.DELETE_EMAIL + '/:id', RestDeleteEmail)
app.post(ADMIN_BACKEND_PATHS.RESEND_EMAIL + '/:id', RestResendEmail)



export default app;

