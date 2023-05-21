import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import cv2 from 'opencv4nodejs'; // in case issues with lib dir: https://github.com/justadudewhohacks/opencv4nodejs/issues/806
import winston from "winston";
//@ts-ignore
import formidable from 'formidable-serverless'
import * as crypto from 'crypto';
import * as base64url from 'base64url';


const styleList = [
  "candy",
  "deeplab",
  "ben_giles",
  "color_spiral",
  "color_spiral2",
  "feathers",
  "color_splash",
  "blue1",
  "flower1",
  "abstract1",
  'food1',
  'kidensky',
  'la_muse',
  "mosaic_100",
  "rain_princess",
  "scream",
  "water_circle_1",
  "sketch3",
  "style12_1",
  "style12_jpg",
  "water_color_circle",
  "painting",
  "color_circle13",
  "color_circle10",
  'style12',
  'style11',
  'style1',
  'spiral',
  "style12jpg",
  "style1_1",
  "style5",
  "circles_2",
  "style8_noborder",
  "dots",
  "mosaic_glass",
]

const onnx_styleList:any = [
]

const MAX_IMAGE_SIZE = 512;

function matFromBuffer(path: string): cv2.Mat {
  // Create a new Mat object from the buffer data
  const mat = cv2.imread(path);
  return mat;
}

function encryptValue(value: string): string {
  const key = '2OJB:#bc{8yNIUq';
  const hmac = crypto.createHmac('sha256', key);
  hmac.update(value, 'utf-8');
  const signature = hmac.digest();
  const base64 = signature.toString('base64');
  // @ts-ignore
  const encoded = base64url.fromBase64(base64);
  return encoded;
}

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf((info) => `${info.timestamp} ${info.level}: ${info.message}`)
  ),
  transports: [new winston.transports.Console()],
});

// Handler function for computing style
export function computeStyleHandler(req: Request, res: Response) {

  if (req.method !== 'POST') {
    res.status(400).send('Bad Request: Expected POST');
    return;
  }

  const form = new formidable.IncomingForm();

  return form.parse(req, async (err: any, fields: any, files: any) => {
    if (err) {
      res.status(400).send('Invalid Request');
      return;
    }

    // Continue with your code here, using 'fields' for form data and 'files' for file uploads
    // Implement your inference, storage, and error handling logic
    // Also make sure to send a response back using response.send() or similar function
    console.log('#################################### Inference ####################################');
    console.log('Request files:', files);
    if (req.body && req.body.params) {
      console.log('Got request with params:', req.body.params);
    } else {
      console.log('Got request without params:', req.body);
    }

    if (!files || !files.image) {
      return res.status(400).send('No image file specified');
    }

    try {
      const data = fields;
      console.log('Received request with params:', data);

      if (!data || !data.params) {
        return res.status(400).send('No parameters specified');
      }

      if (!data.projectID) {
        return res.status(400).send('No projectID specified');
      }

      let imgName = data.img_name || uuidv4();
      const projectID = data.projectID;
      const params = JSON.parse(data.params);

      const image = matFromBuffer(files.image.path);
      console.log('Image shape:', image.sizes);

      const [segMask, styled] = processImage(image, params);

      if (segMask) {
        if (cv2.countNonZero(segMask) < 200) {
          console.log('No segmentation');
          const resObj:any = {
            resurl: 'NO_SEGMENTATION',
          };
          return res.json(resObj);
        }

        const segPath = `${imgName}_seg_${params.segmentation}.png`;
        const segPathFull = `nothumb_${imgName}_seg_${params.segmentation}.png`;
        // Save the segmentation mask to local storage

        // Implement the necessary code to save the segmentation mask to local storage

        const resObj = {
          resurl: resUrl,
        };

        if (svgUrl) {
          resObj['svgurl'] = svgUrl;
        }

        res.on('finish', () => {
          // Implement the necessary code to save the segmentation mask to cloud storage
          // and perform cleanup operations
        });

        return res.json(resObj);
      } else if (styled) {
        console.log('Styled shape:', styled.sizes);
        const styledPath = `nothumb_${imgName}_styled_${params.style}`;
        const styledPathCrypt = encryptValue(styledPath) + '.png';
        const styledPathThumb = `thumb_${imgName}_styled_${params.style}.png`;
        const styledPathThumbMini = `mini_thumb_${imgName}_styled_${params.style}.png`;

        // Implement the necessary code to process the styled image and save it to local storage

        const resObj = {
          resurl: resUrl,
        };
        return res.json(resObj);
      } else {
        return res.status(500).send('Something went wrong');
      }
    } catch (error) {
      console.error('Error:', error);
      return res.status(500).send('Internal Server Error');
    }
  });

}

function processImage(image: cv2.Mat, params: any): [cv2.Mat | null, cv2.Mat | null] {
  console.log('Process image');
  let mask: cv2.Mat | null = null;
  let style: cv2.Mat | null = null;
  if (params.segmentation) {
    mask = segmentateImage(image, params);
  } else if (params.style) {
    style = styleImage(image, params);
  }
  console.log('mask', mask ? mask : null, 'style', style ? style : null);
  return [mask, style];
}

function segmentateImage(image: cv2.Mat, params: any): cv2.Mat | null {
  console.log('Segmentate image');
  let seg: cv2.Mat | null = null;

  if (params.segmentation === 'deeplab' || params.style === 'deeplab') {
    console.log('DEEPLAB');
    // Implement the necessary code to perform Deeplab segmentation
    // and assign the result to the `seg` variable
  } else if (params.segmentation === 'per') {
    console.log('Person segmentation');
    // Implement the necessary code for person segmentation
  } else if (params.segmentation === 'all') {
    console.log('All segmentation');
    // Implement the necessary code for all segmentation
  }

  return seg;
}

function styleImage(image: cv2.Mat, params: any): cv2.Mat | null {
  if (params.style in styleList) {
    if (params.style in onnx_styleList) {
      return runStyle(image, params.style, 'models/model1.pth', MAX_IMAGE_SIZE, true);
    }
    return runStyle(image, params.style, 'models/model1.pth', MAX_IMAGE_SIZE, false);
  } else {
    return null;
  }
}

export function runStyle(
  image: cv2.Mat,
  model: string,
  modelPath: string,
  maxSize: number,
  onnx: boolean
): cv2.Mat {
  // Implement the necessary code to run inference using the specified model
  // and return the resulting image

}

export function runSegmentation(
  image: cv2.Mat,
  model: string,
  modelPath: string,
  maxSize: number,
  onnx: boolean
): cv2.Mat {
  // Implement the necessary code to run inference using the specified model
  // and return the resulting image

}




// Handler function for image upscaling
export function upscaleImageHandler(req: Request, res: Response) {
  try {
    const { image } = req.body;
    // Upscale the image
    const upscaledImage = upscaleImage(image);

    // Send the upscaled image as the response
    res.send(upscaledImage);
  } catch (error) {
    logger.error(`Image upscaling failed: ${error}`);
    res.status(500).send('Image upscaling failed');
  }
}

// Compute the style of the image
function computeStyle(image: any): any {
  // Implement the necessary code to compute the style of the image
}

// Upscale the image
function upscaleImage(image: any): any {
  // Implement the necessary code to upscale the image
}
