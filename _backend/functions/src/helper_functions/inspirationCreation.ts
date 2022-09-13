const admin = require("firebase-admin");
const fs = require("fs");
const puppeteer = require("puppeteer");
import { Firestore, QuerySnapshot } from "@google-cloud/firestore";


import {
  FIREBASE_STORAGE,
  USER_FILES_BUCKET_NAME,
} from "../constants/routes_firestore";

let mode = "prod";
let thumbnailSize = 600;

const getViewPortSize = async (
  screenshot: boolean = false,
  aspectRatio: number = 1,
  pdfMinWidthCM?: number
): Promise<any> => {
  const promise = new Promise(async (resolve, reject) => {
    if (screenshot) {
      let height = thumbnailSize;
      let width = thumbnailSize;
      if (aspectRatio !== 1) {
        if (aspectRatio > 1) {
          height = Math.floor(height / aspectRatio);
        } else {
          width = Math.floor(width * aspectRatio);
        }
      }
      resolve({ height: height, width: width, devicePixelRatio: 1 });
    } else {
      if (!pdfMinWidthCM) {
        reject("No minimum size for the PDF provided")
      }
      let height = pdfMinWidthCM!;
      let width = Math.floor(pdfMinWidthCM! * aspectRatio);
      if (aspectRatio !== 1) {
        if (aspectRatio < 1) {
          height = width
          width = pdfMinWidthCM!
        }
      }
      const pixels_per_CM = 118
      resolve({ height: height * pixels_per_CM, width: width * pixels_per_CM, heightCM: height.toString() + "cm", widthCM: width.toString() + "cm", devicePixelRatio: 1 });
    }
  });
  return promise;
};

const getBrowser = async (
  editorSettingID: any,
  screenshot: boolean = false,
  aspectRatio: number = 1,
  pdfMinSize?: number,
): Promise<any> => {
  const promise = new Promise(async (resolve: any, reject: any) => {
    const viewportSize = await getViewPortSize(screenshot, aspectRatio, pdfMinSize);
    const browser = await puppeteer.launch({
      headless: true,
      args: [
        "--headless",
        "--disable-gpu",
        "--full-memory-crash-report",
        "--unlimited-storage",
        "--font-render-hinting=none",
        "--no-sandbox",
        "--no-zygote",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--single-process",
        `--window-size=${viewportSize.width},${viewportSize.height}`,
      ],
      defaultViewport: {
        width: viewportSize.width,
        height: viewportSize.height,
        deviceScaleFactor: viewportSize.devicePixelRatio,
      },
    }); // launch a browser (chromium by default but you can chose another one)
    resolve(browser);
  });
  return promise;
};

const renderScreenshotFromID = async (
  editorSettingID: string,
  isInspiration: boolean = false,
  aspectRatio: number = 1,
  isFinalInspiration?: boolean
): Promise<any> => {
  //TODO: FIx the window size to be equal to the canvas size
  const promise = new Promise(async (resolve, reject) => {
    console.log("Create screenshot");
    const browser = await getBrowser(editorSettingID, true, aspectRatio);
    console.log("New page");
    const page = await browser.newPage(); // open a page in the browser
    let urlInit = "https://photo-ai.vercel.app/print/";
    if (process.env.MODE !== "PROD") {
      console.log("Using local page url")
      urlInit = "http://localhost:3000/print/";
    }
    console.log("editorSettings", editorSettingID);
    let url = urlInit + editorSettingID
    if (isFinalInspiration) {
      url += "final"
    }
    console.log("Screenshot from url: " + url)
    await page.goto(url, {
      waitUntil: "networkidle2",
      timeout: 0
    }); // visit the printable version of your page
    // await waitTillHTMLRendered(page, 5000)
    console.log("Page loaded");
    console.log("creating screenshot");
    // generate the Screenshot 🎉
    page
      .screenshot({
        type: "jpeg",
        quality: 95,
        omitBackground: true,
        // clip: { x: 0, y: 0, width: 300, height: 300 },
        encoding: "binary",
      })
      .then(async (res: any) => {
        console.log("screenshot rendered", res);
        const prefix = mode === "debug" ? "" : "/tmp/";
        await fs.writeFileSync(`${prefix}thumb_${editorSettingID}.jpg`, res);

        const output = `${prefix}thumb_${editorSettingID}.jpg`;
        console.log("screenshot rendered", output);
        let fileURL = isInspiration
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS;
        fileURL += "/" + editorSettingID
        var filename = `${fileURL}/thumb_${editorSettingID}.jpg`;
        var bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME);

        const options = {
          destination: filename,
          contentType: "image/jpeg", //file.path
          public: true,
        };
        console.log("Uploading file to bucket");
        //upload image
        let up = await bucket.upload(output, options);
        await bucket.file(filename).setMetadata({
          temporaryHold: false,
        });
        await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
        // console.log(up[0].metadata.selfLink); //get link
        if (up.length > 0) {
          resolve({ resurl: up[0].metadata.mediaLink });
        } else {
          reject("error");
        }
      })
      .catch(async (err: any) => {
        console.log("Error: ", err);
        await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
        reject("error");
      });
  });
  return promise;
};

const renderPDFFromID = async (editorSettingID: string, isInspiration?: boolean): Promise<any> => {
  //TODO: FIx the window size to be equal to the canvas size
  const promise = new Promise(async (resolve, reject) => {
    console.log("Create pdf");
    const db: Firestore = admin.firestore();
    let aspectRatio = 1;
    let pdfMinSize = 50;
    await db.collection(editorSettingID)
      .get()
      .then((querySnapshot: QuerySnapshot) => {
        querySnapshot.forEach((doc) => {
          console.log(`${doc.id} => ${doc.data()}`);
          const editorSettings: any = doc.data()
          if (editorSettings?.dropdown?.options[editorSettings.dropdown.selected]) {
            aspectRatio = editorSettings?.dropdown?.options[editorSettings.dropdown.selected]?.value
            // The standard selectable size does not change, thus width is always the smallest
            pdfMinSize = editorSettings?.dropdown?.options[editorSettings.dropdown.selected]?.width
            if (editorSettings?.imagePos?.options?.position?.rotate) {
              aspectRatio = 1 / aspectRatio
            }
          }
        });
      });
    const browser = await getBrowser(editorSettingID, true, aspectRatio, pdfMinSize);
    const viewportSize = await getViewPortSize(false, aspectRatio, pdfMinSize);
    const page = await browser.newPage(); // open a page in the browser
    let url = "https://photo-ai.vercel.app/print/"
    // if (process.env.MODE !== "dev" && process.env.MODE !== "prod") {
    //   console.log("Using local page url")
    //   url = "http://localhost:3000/print/";
    // }
    await page.goto(url + editorSettingID, {
      waitUntil: "networkidle2",
      timeout: 0
    }); // visit the printable version of your page
    // await waitTillHTMLRendered(page, 20000)
    console.log("Page loaded");
    console.log("creating pdf");
    // generate the PDF 🎉
    page
      .pdf({ width: viewportSize.widthCM, height: viewportSize.heightCM, printBackground: true })
      .then(async (res: any) => {
        const prefix = mode === "debug" ? "" : "/tmp/";
        await fs.writeFileSync(`${prefix}pdf_${editorSettingID}.pdf`, res);
        const output = `${prefix}pdf_${editorSettingID}.pdf`;
        console.log("pdf rendered", output);
        console.log("screenshot rendered", output);
        let fileURL = isInspiration
          ? FIREBASE_STORAGE.ADMIN_INSPIRATIONS
          : FIREBASE_STORAGE.USER_PROJECTS;
        fileURL += "/" + editorSettingID
        var filename = `${fileURL}/pdf_${editorSettingID}.pdf`;
        var bucket = admin.storage().bucket(USER_FILES_BUCKET_NAME);

        const options = {
          destination: filename,
          contentType: "application/pdf", //file.path
          public: true,
        };
        console.log("Uploading file to bucket");
        //upload image
        await bucket
          .upload(output, options)
          .catch((error: any) => console.log("error"));
        let up = await bucket.upload(output, options);
        await bucket.file(filename).setMetadata({
          temporaryHold: false,
        });
        // console.log(up[0].metadata.selfLink); //get link
        await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
        console.log("browser closed");
        if (up.length > 0) {
          resolve({ resurl: up[0].metadata.mediaLink });
        } else {
          reject("error");
        }
      })
      .catch(async (err: any) => {
        console.log("Error: ", err);
        await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
        reject("error");
      });
  });
  return promise;
};

// const waitTillHTMLRendered = async (page: any, waitFor: number = 1000, timeout: number = 30000) => {
//   const checkDurationMsecs = waitFor;
//   const maxChecks = timeout / checkDurationMsecs;
//   let lastHTMLSize = 0;
//   let checkCounts = 1;
//   let countStableSizeIterations = 0;
//   const minStableSizeIterations = 3;

//   while (checkCounts++ <= maxChecks) {
//     let html = await page.content();
//     let currentHTMLSize = html.length;

//     let bodyHTMLSize = await page.evaluate(() => document.body.innerHTML.length);

//     console.log('last: ', lastHTMLSize, ' <> curr: ', currentHTMLSize, " body html size: ", bodyHTMLSize);

//     if (lastHTMLSize != 0 && currentHTMLSize == lastHTMLSize)
//       countStableSizeIterations++;
//     else
//       countStableSizeIterations = 0; //reset the counter

//     if (countStableSizeIterations >= minStableSizeIterations) {
//       console.log("Page rendered fully..");
//       break;
//     }

//     lastHTMLSize = currentHTMLSize;
//     await page.waitForTimeout(checkDurationMsecs);
//   }
// };

export { renderPDFFromID, renderScreenshotFromID };
