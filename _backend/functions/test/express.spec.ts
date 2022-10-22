/**
 * Copyright 2016 Google Inc. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// You can run these unit tests by running "npm test" inside the uppercase/functions directory.
// Visit https://firebase.google.com/docs/functions/unit-testing to learn more
// about using the `firebase-functions-test` SDK.

// Chai is a commonly used library for creating unit test suites. It is easily extended with plugins.
// import * as fs from 'fs';
import chai from 'chai';
import { testBearer } from '../src/constants/testing';
import { describe } from "mocha"
// const assert = chai.assert;

import chaiHttp from 'chai-http';

chai.use(chaiHttp);
var expect = chai.expect;


// Sinon is a library used for mocking or verifying function calls in JavaScript.
// const sinon = require('sinon');

// Require firebase-admin so we can stub out some of its methods.
// const admin = require('firebase-admin');
// Require and initialize firebase-functions-test. Since we are not passing in any parameters, it will
// be initialized in an "offline mode", which means we have to stub out all the methods that interact
// with Firebase services.

console.log("dirname: ", __dirname)

// At the top of test/index.test.js
const test = require('firebase-functions-test')({
    apiKey: "AIzaSyDfLVGT78PMJ2EMwXHkD6-Q2RelzIBMzXI",
    authDomain: "artsifai-dev.firebaseapp.com",
    projectId: "artsifai-dev",
    storageBucket: "artsifai-dev.appspot.com",
    messagingSenderId: "442477183932",
    appId: "1:442477183932:web:dad00717a280a515e961b9",
    measurementId: "G-G5WM4N8W5C"
}, '/home/karol/Documents/code/PhotoAI/_backend/functions/test/service_account_key.json');
// test.mockConfig({ stripe: { functions: {} } });

// after firebase-functions-test has been initialized

// If index.js calls admin.initializeApp at the top of the file,
// we need to stub it out before requiring index.js. This is because the
// functions will be executed as a part of the require process.
// Here we stub admin.initializeApp to be a dummy function that doesn't do anything.

// ***********************************
// This is for offline use
// **********************************

// sinon.stub(admin, 'initializeApp');
// const updateUserStub = sinon.stub().returns('done');
// // admin.auth must return a callable object, so that admin.auth() would work.
// sinon.stub(admin, 'auth').get(function getterFn() {
//     return () => {
//         return { updateUser: updateUserStub };
//     };
// })
// Now we can require index.js and save the exports inside a namespace called myFunctions.
// const myFunctions = require('../lib/index.js'); // relative path to functions code

import admin from "firebase-admin";
admin.initializeApp();

import app from "../src/express_backend"

describe('Cloud Functions', () => {

    before(() => {
        // Require index.js and save the exports inside a namespace called myFunctions.
        // This includes our cloud functions, which can now be accessed at myFunctions.makeUppercase
        // and myFunctions.addMessage
    });

    after(() => {
        // Do cleanup tasks.
        test.cleanup();
    });
    // const postfix = "/artsifai-dev/europe-west3/backend";
    // const url = "http://localhost:5001" + postfix;

    describe('Test /', () => {

        it("returns 403 because no Bearer", function (done: any) {
            chai.request(app).get("/").end(function (err: any, res: any) {
                expect(err).to.be.null;
                expect(res).to.have.status(404);
                done()
            })
        });

        it("returns hello world from public path", function (done: any) {
            chai.request(app).get("/")
                .set('Authorization', 'Bearer ' + testBearer)
                .send({}).end(function (err: any, res: any) {
                    expect(err).to.be.null;
                    expect(res).to.have.status(200);
                    expect(res.text).to.equal("Hello from Firebase!");
                    done()
                }).catch((err: any) => {
                    console.log(err);
                    done();
                })
        });

        it("returns error from admin path", (done: any) => {
            chai.request(app).get("/admin/").send({}).end((err: any, res: any) => {
                expect(err).to.be.null;
                expect(res).to.have.status(403);
                done()
            })
        });
    });
})
    // describe('Test image upload', () => {
    //     let projectID = "";
    //     it("Returns projectID from " + BACKEND_PATH.CREATE_PROJECT_ID, (done: any) => {
    //         chai.request(app).get(BACKEND_PATH.CREATE_PROJECT_ID)
    //             .set('Authorization', 'Bearer ' + testBearer)
    //             .send({})
    //             .end((err: any, res: any) => {
    //                 expect(err).to.be.null;
    //                 expect(res).to.have.status(200);
    //                 expect(res.text).to.be.string;
    //                 // projectID = res.text;
    //                 done()
    //             })
    //     });
    //     projectID = "fd5e49bc-5cee-467e-bea7-ecdd448ceabb_inspiration"
    //     // TODO: Create the project automatically while testing
    //     it("Clones a project from projectID", (done: any) => {
    //         chai.request(app).post(BACKEND_PATH.CLONE_PROJECT_FROM_ID + "/" + projectID)
    //             .set('Authorization', 'Bearer ' + testBearer)
    //             .send({})
    //             .end((err: any, res: any) => {
    //                 console.log("err: " + err);
    //                 console.log("res: " + JSON.stringify(res));
    //                 expect(err).to.be.null;
    //                 expect(res).to.have.status(200);
    //                 console.log("Cloned Project ID: ", res.body.clonedProjectID, "Original project id: ", projectID)
    //                 expect(res.body.clonedProjectID).to.be.string;
    //                 projectID = res.body.clonedProjectID;
    //                 done()
    //             })
    //     })

        // it("Creates a project from an id",(done:any)=>{
        //     chai.request(url).post(BACKEND_PATH.UPLOAD_IMAGE_AND_CREATE_PROJECT  )
        //         .set('Authorization', 'Bearer ' + testBearer)
        //         .field('Content-Type', 'multipart/form-data')
        //         .field('projectID', projectID)
        //         .attach('image', fs.readFileSync(`${__dirname}/images/test_image.png`))
        //         .end(function (err: any, res: any) {
        //             expect(err).to.be.null;
        //             expect(res).to.have.status(200);
        //             expect(res.body).to.be.object;
        //             expect(res.body.resurl).to.be.not.string;
        //             done()
        //         })
//         // })
//     })
// });

// ************************************************** EDITOR - USER **************************************************

// app.post(BACKEND_PATH.UPLOAD_IMAGE, RestUploadImage);

// // Delete project and its files given id
// app.delete(BACKEND_PATH.DELETE_USER_PROJECT_FROM_FIRESTORE + '/:projectID', RestDeleteProjectFromID);

// app.post(`${BACKEND_PATH.SAVE_USER_PROJECT_TO_FIRESTORE}/:projectID`, RestUpdateProject);


// // DEPRECATED
// app.get(BACKEND_PATH.CREATE_PROJECT_ID, async (req:Request, res:Response):async (req:Request, res:Response):Promise<Response<any | ErrorType>> => { const projectID = uuidv4(); res.status(200).send({ id: projectID + "_bg" }); });

// app.get(`${BACKEND_PATH.GET_INSPIRATION_THUMBNAIL}/:uid`, RestGetUserProjectThumbnail);
// app.get(`${ADMIN_BACKEND_PATHS.GET_INSPIRATION_PDF}/:uid`, RestGetUserProjectPDF);


// // Create style
// app.post(ADMIN_BACKEND_PATHS.CREATE_STYLE, RestCreateStyle);

// // Update style
// app.post(`${ADMIN_BACKEND_PATHS.UPDATE_STYLE_NAME}/:id`, RestUpdateStyle);

// // delete style
// app.post(`${ADMIN_BACKEND_PATHS.DELETE_STYLE}/:id`, RestDeleteStyle);
// app.post(`${BACKEND_PATH.GET_INSPIRATION_THUMBNAIL}/:id`, RestGetUserInspirationThumbnail);



// // *********************************************************** EDITOR - ADMIN PANEL ***********************************************************

// // Create temporary inspiration
// app.get(ADMIN_BACKEND_PATHS.CREATE_INSPIRATION_ID, RestCreateTemporaryInspiration);

// // Create final inspiration
// app.post(`${ADMIN_BACKEND_PATHS.CREATE_FINAL_INSPIRATION}/:projectID`, RestCreateFinalInspiration);

// app.get(`${ADMIN_BACKEND_PATHS.GET_INSPIRATION_THUMBNAIL}/:uid`, RestGetInspirationThumbnail);

// // Update inspiration
// app.post(`${ADMIN_BACKEND_PATHS.UPDATE_INSPIRATION}/:projectID`, RestUpdateInspiration);

// // Delete project and its files given id
// app.delete(ADMIN_BACKEND_PATHS.DELETE_FINAL_INSPIRATION + '/:projectID', RestDeleteFinalInspiration);

// app.post(ADMIN_BACKEND_PATHS.EDIT_FINAL_INSPIRATION + '/:projectID', RestEditFinalInspiration)

// app.post(ADMIN_BACKEND_PATHS.SAVE_FROM_EXISTING_INSPIRATION + '/:projectID', RestSaveFromExistingInspiration)

// app.post(ADMIN_BACKEND_PATHS.SAVE_UPDATED_INSPIRATION + '/:projectID', RestSaveEditedFinalInspiration)

// // ****************************************** CART ******************************************

// // add to cart
// app.post(`${BACKEND_PATH.ADD_TO_CART}/:uid`, RestAddItemToCart);

// // create cart and add items
// app.post(BACKEND_PATH.CREATE_CART, RestCreateCartAndAddItems);

// //delete cart
// app.delete(`${BACKEND_PATH.DELETE_CART}/:uid`, RestDeleteCart);

// // delete item from cart
// app.delete(`${BACKEND_PATH.DELETE_CART_ITEM}/:uid`, RestDeleteItemFromCart);

// // Get items from cart
// app.get(`${BACKEND_PATH.GET_CART_ITEMS}/:uid`, RestGetItemsFromCart);

// app.post(`${BACKEND_PATH.CHECKOUT}/:uid`, RestGoToCheckout);

// app.post(BACKEND_PATH.SET_REMINDER, RestSetEmailReminder);

// // ******************************************** ORDER ********************************************

// // create order
// app.post(BACKEND_PATH.CREATE_ORDER, RestCreateOrder);
// app.post(`${BACKEND_PATH.CREATE_PDF}/:editorSettingsID`, RestCreatePDFFromID)


// // ******************************************** ADMIN PANEL ********************************************

// app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_DRAFT, RestSaveLandingPageDraft);


// app.post(ADMIN_BACKEND_PATHS.SAVE_LANDING_PAGE_PUBLIC, RestSaveLandingPagePublic);


// app.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_PAGE_DRAFT, RestSaveGalleryPageDraft)

// app.post(ADMIN_BACKEND_PATHS.SAVE_GALLERY_PAGE_PUBLIC, RestSaveGalleryPagePublic)

// app.post(ADMIN_BACKEND_PATHS.ADD_TRANSLATION, RestAddTranslation)


// app.post(ADMIN_BACKEND_PATHS.SEND_EMAIL, RestSendEmail);
// app.get(ADMIN_BACKEND_PATHS.GET_EMAILS + '/:page', RestGetAllEmail)

// app.delete(ADMIN_BACKEND_PATHS.DELETE_EMAIL + '/:id', RestDeleteEmail)
// app.post(ADMIN_BACKEND_PATHS.RESEND_EMAIL + '/:id', RestResendEmail