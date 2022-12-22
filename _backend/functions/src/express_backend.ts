import c from "cors"
const cors = c({ origin: true });
import express from "express";
const app = express()
import { validateFirebaseIdToken } from "./helper_functions/expressMiddleware";
import {
  ADMIN_BACKEND_PATHS,
  BACKEND_PATH,
} from "./constants/routes_backend";
import {
  API_Editor_CloneProject_FromID,
  API_Editor_GetUserProjectPDF_FromID,
  API_Editor_SaveEditedFinalInspirationObject_To_Firebase,
  API_Editor_DuplicateProject_From_ExistingInspiration,
  API_Editor_ShareProject,
  API_Editor_CreateProject_And_SaveImage_And_State,
  API_Editor_GetUserProjectFromID,
  API_Editor_CurrentEditorState_To_Database,
  API_Editor_Get_Public_Backgrounds,
} from './api/editor_api/user_editor_api'
import {
  API_Cart_AddItemToCart,
  RestCreatePDFFromID,
  RestGetKlarnaIFrame,
  API_UpdateItemAmount_In_CartObject,
  API_Cart_GetCartItemsFromID,
  API_Cart_RemoveItemFromCart,
  API_Cart_AddCurrentProjectToCart,
  API_Order_KLARNA_Push
} from './api/cart_api'
import {
  API_Gallery_SavePageDraft,
  RestSaveGalleryPagePublic,
  RestSaveLandingPageDraft,
  RestSaveLandingPagePublic,
<<<<<<< HEAD
} from './api/landing_page_api'
import { RestAddTranslation } from './api/translation_api'
import { RestDeleteEmail, RestGetAllEmail, RestResendEmail, RestSendEmail, RestSendTestEmail } from "./api/email_api";
import { API_ADMIN_Editor_CreateProject_And_SaveImage_And_State, API_ADMIN_Toggle_Public_Background, API_ADMIN_Upload_Inspiration_HoverImage, API_ADMIN_Upload_SVG_Background, API_CreateStyle_FromObject, API_DeleteInspiration_FromID, API_Editor_CloneFinalInspiration, API_Editor_CreateFinalInspiration_FromID, API_Editor_GetInspirationProjectFromID, API_Editor_GetInspirationThumbnail_FromID, API_Recalculate_InspirationProject_Styles_FromID, API_UpdateInspirationObject_In_Firebase } from "./api/editor_api/inspiration_editor_api";
import { API_DeleteStyle_From_Firebase, API_UpdateStyleObject_In_Firebase } from "./api/editor_api/styles_creation_api";
=======
} from './REST/landing_page_api'
import { API_ADMIN_Editor_CreateProject_And_SaveImage_And_State, API_ADMIN_Toggle_Public_Background, API_ADMIN_Upload_ImageFile, API_ADMIN_Upload_SVG_Background, API_CreateStyle_FromObject, API_DeleteInspiration_FromID, API_Editor_CloneFinalInspiration, API_Editor_CreateFinalInspiration_FromID, API_Editor_GetInspirationProjectFromID, API_Editor_GetInspirationThumbnail_FromID, API_Recalculate_InspirationProject_Styles_FromID, API_UpdateInspirationObject_In_Firebase } from "./REST/editor_api/inspiration_editor_api";
import { API_DeleteStyle_From_Firebase, API_UpdateStyleObject_In_Firebase } from "./REST/editor_api/styles_creation_api";
>>>>>>> admin-panel-fix
import { API_SaveUserProjectAndSetReminder } from "./helper_functions/send_email";
import { RestGetKlarnaConfirmationIFrame} from './api/cart_api';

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
app.get(ADMIN_BACKEND_PATHS.HELLO_WORLD, (req: any, res: any) => {
  res.send("Hello from Firebase! You've been authenticated!")
})
// ************************************************** EDITOR - USER **************************************************

app.post(
  BACKEND_PATH.UPLOAD_IMAGE_AND_CREATE_PROJECT,
  API_Editor_CreateProject_And_SaveImage_And_State
)

app.delete(
  `${ADMIN_BACKEND_PATHS.DELETE_FINAL_INSPIRATION}/:projectID`,
  API_DeleteInspiration_FromID
)



app.post(
  `${BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE}/:projectID`,
  API_Editor_CurrentEditorState_To_Database
)

app.post(
  `${BACKEND_PATH.SHARE_PROJECT}`,
  API_Editor_ShareProject
)

app.get(
  `${BACKEND_PATH.GET_USER_PROJECT}/:projectID`,
  API_Editor_GetUserProjectFromID
)

app.get(
  `${ADMIN_BACKEND_PATHS.GET_INSPIRATION_PROJECT}/:projectID`,
  API_Editor_GetInspirationProjectFromID
)

app.post(
  `${ADMIN_BACKEND_PATHS.CLONE_PROJECT_FROM_ID}/:projectID`,
  API_Editor_CloneProject_FromID
)


// app.get(
//   `${BACKEND_PATH.GET_PROJECT_THUMBNAIL}/:projectID`,
//   API_Editor_GetStateThumbnail_And_SaveCurrentState_To_Firebase
// )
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



app.get(
  `${ADMIN_BACKEND_PATHS.RECALCULATE_INSPIRATION_STYLES}/:projectID`,
  API_Recalculate_InspirationProject_Styles_FromID
)

app.post(BACKEND_PATH.SET_EMAIL_REMINDER, API_SaveUserProjectAndSetReminder);

// app.post(`${BACKEND_PATH.GET_INSPIRATION_THUMBNAIL}/:id`, RestGetUserInspirationThumbnail);

// *********************************************************** EDITOR - ADMIN PANEL ***********************************************************

app.post(
  ADMIN_BACKEND_PATHS.UPLOAD_IMAGE_AND_CREATE_PROJECT,
  API_ADMIN_Editor_CreateProject_And_SaveImage_And_State
)

// Create final inspiration
app.post(
  `${ADMIN_BACKEND_PATHS.CREATE_FINAL_INSPIRATION}/:projectID`,
  API_Editor_CreateFinalInspiration_FromID
)

app.post(
  `${ADMIN_BACKEND_PATHS.UPLOAD_SVG_BACKGROUND}`,
  API_ADMIN_Upload_SVG_Background
)

app.post(
  `${ADMIN_BACKEND_PATHS.UPLOAD_INSPIRATION_HOVER_IMAGE}/:projectID`,
  API_ADMIN_Upload_Inspiration_HoverImage
)

app.get(
  `${ADMIN_BACKEND_PATHS.TOGGLE_PUBLIC_BACKGROUND}/:fileName`,
  API_ADMIN_Toggle_Public_Background
)

app.get(
  `${BACKEND_PATH.GET_PUBLIC_BACKGROUNDS}`,
  API_Editor_Get_Public_Backgrounds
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
  API_DeleteInspiration_FromID
)

app.get(
  ADMIN_BACKEND_PATHS.CLONE_FINAL_INSPIRATION + '/:projectID',
  API_Editor_CloneFinalInspiration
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
app.post(`${BACKEND_PATH.ADD_TO_CART_PRODUCT}/:cartID`, API_Cart_AddItemToCart)

app.post(`${BACKEND_PATH.ADD_TO_CART_PROJECT}`, API_Cart_AddCurrentProjectToCart)


app.post(
  `${BACKEND_PATH.UPDATE_ITEM_IN_CART}/:uid`,
  API_UpdateItemAmount_In_CartObject
)


// delete item from cart
app.delete(
  `${BACKEND_PATH.DELETE_CART_ITEM}/:cartID`,
  API_Cart_RemoveItemFromCart
)

// Get items from cart
app.get(`${BACKEND_PATH.GET_CART_ITEMS}/:cartID`, API_Cart_GetCartItemsFromID);

// app.post(BACKEND_PATH.SET_REMINDER, RestSaveUserProjectAndSetReminder);

app.get(`${BACKEND_PATH.GET_KLARNA_IFRAME}/:cartID`, RestGetKlarnaIFrame)
app.get(`${BACKEND_PATH.GET_KLARNA_CONFIRMATION_IFRAME}/:orderID`, RestGetKlarnaConfirmationIFrame)

app.post(`${BACKEND_PATH.KLARNA_PUSH_URL}`, API_Order_KLARNA_Push)
/*
app.post(`${BACKEND_PATH.KLARNA_NOTIFICATION_URL}`, API_Order_KLARNA_Notification)
app.post(`${BACKEND_PATH.KLARNA_VALIDATION_URL}`, API_Order_KLARNA_Validation)
*/
// ******************************************** ORDER ********************************************

// create order
app.post(`${BACKEND_PATH.CREATE_PDF}/:editorSettingsID`, RestCreatePDFFromID)


// ******************************************** ADMIN PANEL ********************************************

app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_DRAFT, RestSaveLandingPageDraft);


app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_PUBLIC, RestSaveLandingPagePublic);


app.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_TEMPLATE, API_Gallery_SavePageDraft)

app.post(ADMIN_BACKEND_PATHS.MAKE_GALLERY_PUBLIC, RestSaveGalleryPagePublic)

app.post(
  `${ADMIN_BACKEND_PATHS.UPLOAD_FILE}`,
  API_ADMIN_Upload_ImageFile
)

// app.post(ADMIN_BACKEND_PATHS.ADD_TRANSLATION, RestAddTranslation)


// app.post(ADMIN_BACKEND_PATHS.SEND_EMAIL, RestSendEmail);
// app.get(BACKEND_PATH.SEND_TEST_EMAIL, RestSendTestEmail);
// app.get(ADMIN_BACKEND_PATHS.GET_EMAILS + '/:page', RestGetAllEmail)

// app.delete(ADMIN_BACKEND_PATHS.DELETE_EMAIL + '/:id', RestDeleteEmail)
// app.post(ADMIN_BACKEND_PATHS.RESEND_EMAIL + '/:id', RestResendEmail)



export default app;

