import admin from "firebase-admin";
import fs from "fs";
import puppeteer, { Browser } from "puppeteer";
import { getProjectFromID } from './editor_api_helper';
import { INCH_FOR_MM, PRINT_DPI } from '../constants/constants_backend';


import {
  FIREBASE_STORAGE,
  USER_FILES_BUCKET_NAME,
} from "../constants/routes_firestore";
import { timeout } from "../util/util";

// let mode = process.env.MODE;
let thumbnailSize = 600;

export type ViewPortSizeType = {
  height: number,
  width: number,
  devicePixelRatio: number
}

const getViewPortSize = async (
  screenshot: boolean,
  aspectRatio: number,
  maxSize?: number
): Promise<ViewPortSizeType | false> => {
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
    return { height: height, width: width, devicePixelRatio: 1 };
  } else {
    if (!maxSize) return false
    let height = Math.floor(maxSize * INCH_FOR_MM * PRINT_DPI*0.85);
    let width = Math.floor(height * aspectRatio);
    if (aspectRatio !== 1) {
      if (aspectRatio > 1) {
        height = Math.floor(height / aspectRatio);
        width = Math.floor(maxSize * INCH_FOR_MM * PRINT_DPI*0.85)
      }
    }

    return { height: height, width: width, devicePixelRatio: 1 };
  }
};

const getPDFSize = (widthCM: number, heightCM: number, aspectRatio: number, margin: number = 4): { widthMM: string, heightMM: string } => {
  let pdfWidthMM = widthCM * 10 + margin * 2;
  let pdfHeightMM = heightCM * 10 + margin * 2;
  if (aspectRatio !== 1) {
    if (aspectRatio > 1) {
      const tmp = pdfHeightMM;
      pdfHeightMM = Math.floor(pdfWidthMM);
      pdfWidthMM = Math.floor(tmp);
    }
  }
  return { widthMM: pdfWidthMM + "mm", heightMM: pdfHeightMM + "mm" };
}

const getBrowser = async (
  screenshot: boolean,
  aspectRatio: number,
  size?: number
): Promise<[Browser, ViewPortSizeType] | false> => {
  const viewportSize = await getViewPortSize(screenshot, aspectRatio, size);
  if (typeof (viewportSize) === "boolean") return false
  const browser = await puppeteer.launch({
    headless: false,
    // args: [
    //   "--headless",
    //   "--disable-gpu",
    //   "--full-memory-crash-report",
    //   "--unlimited-storage",
    //   "--font-render-hinting=none",
    //   "--no-sandbox",
    //   "--no-zygote",
    //   "--disable-setuid-sandbox",
    //   "--disable-dev-shm-usage",
    //   "--single-process",
    //   `--window-size=${viewportSize.width},${viewportSize.height}`,
    // ],
    defaultViewport: {
      width: viewportSize.width,
      height: viewportSize.height,
      deviceScaleFactor: viewportSize.devicePixelRatio,
    },
  }); // launch a browser (chromium by default but you can chose another one)
  return [browser, viewportSize];
};


export const renderThumbnailFromID = async (
  editorSettingID: string,
  isInspiration: boolean = false,
  aspectRatio: number = 1,
): Promise<string | null> => {
  //TODO: FIx the window size to be equal to the canvas size
  console.log("Create screenshot");
  const browserReturn = await getBrowser(true, aspectRatio);
  if (typeof (browserReturn) === "boolean") return null
  const [browser, _] = browserReturn
  console.log("New page");
  const page = await browser.newPage(); // open a page in the browser
  let urlInit = process.env.PRINT_DOMAIN + "/print/";
  console.log("editorSettings", editorSettingID);
  let url = urlInit + editorSettingID
  console.log("Screenshot from url: " + url)
  await page.goto(url, {
    waitUntil: "networkidle2",
    timeout: 0
  }); // visit the printable version of your page
  // await waitTillHTMLRendered(page, 5000)
  console.log("Page loaded");
  console.log("creating screenshot");
  // generate the Screenshot 🎉
  return page
    .screenshot({
      type: "jpeg",
      quality: 95,
      omitBackground: true,
      encoding: "binary",
    })
    .then(async (res: any) => {
      console.log("screenshot rendered", res);

      const prefix = "/tmp/";
      fs.writeFileSync(`${prefix}thumb_${editorSettingID}.jpg`, res);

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
        return up[0].metadata.mediaLink;
      }
    })
    .catch(async (err: any) => {
      console.log("Error: ", err);
      await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
      return
    });
};

export const renderPDFFromID = async (projectID: string, pdfStyle?: string): Promise<string | false> => {
  //TODO: FIx the window size to be equal to the canvas size
  console.log("Create pdf");
  let aspectRatio = 1;
  let pdfHeightCM = 40;
  let pdfWidthCM = 30;
  const projectSettings = await getProjectFromID({ projectID: projectID, isUserProject: true })
  if (!projectSettings) return false // Project does not exist, return

  if (projectSettings?.dropdown?.options[projectSettings.dropdown.selected]) {
    aspectRatio = projectSettings?.dropdown?.options[projectSettings.dropdown.selected]?.value
    pdfHeightCM = projectSettings?.dropdown?.options[projectSettings.dropdown.selected]?.height
    pdfWidthCM = projectSettings?.dropdown?.options[projectSettings.dropdown.selected]?.width
    // The standard selectable size does not change, thus width is always the smallest
    if (projectSettings?.imagePos?.options?.rotate === true) {
      aspectRatio = 1 / aspectRatio
    }
  }
  const { heightMM, widthMM } = getPDFSize(pdfWidthCM, pdfHeightCM, aspectRatio)


  const browserReturn = await getBrowser(false, aspectRatio, pdfHeightCM > pdfWidthCM ? pdfWidthCM * 10 : pdfHeightCM * 10);
  if (typeof (browserReturn) === "boolean") return false
  const [browser, _] = browserReturn
  const page = await browser.newPage(); // open a page in the browser
  let url = process.env.PRINT_DOMAIN + "/print/"

  let printURL = url + projectID
  if (pdfStyle) {
    printURL = printURL + `?pdfStyle=${pdfStyle}`
  }
  await page.goto(printURL, {
    waitUntil: [ "networkidle0"],
  }); // visit the printable version of your page

  // await timeout(15000)

  console.log("Page loaded");
  console.log("creating pdf");
  // generate the PDF 🎉
  return page
    .pdf({ width: widthMM, height: heightMM, printBackground: true, pageRanges: "1", margin: { top: "6mm", bottom: "6mm", left: "6mm", right: "6mm" }})
    .then(async (res: any) => {
      const prefix = "/tmp/";
      fs.writeFileSync(`${prefix}pdf_${projectID}.pdf`, res);
      const output = `${prefix}pdf_${projectID}.pdf`;
      console.log("pdf rendered", output);
      console.log("screenshot rendered", output);
      let fileURL = FIREBASE_STORAGE.USER_PROJECTS;
      fileURL += "/" + projectID
      var filename = `${fileURL}/pdf_${projectID}.pdf`;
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
      await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
      console.log("browser closed");
      if (up.length > 0) {
        return up[0].metadata.mediaLink;
      } else {
        return false;
      }
    })
    .catch(async (err: any) => {
      console.log("Error: ", err);
      await browser.close(); // don't forget to close the browser. Otherwise, it may cause performances issues or the server may even crash..
      return false;
    });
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

