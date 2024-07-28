import time
from _version import __version__
from image_style_model.onnx_endpoint import image_style_transfer
from meinheld import server
import onnxruntime as ort
from xmlrpc.client import Boolean
from flask import Flask, jsonify, Response, request
import deprecation
import gc
from util.util import *
from util.config import *
import numpy as np
from functools import partial
import cv2
import os
from datetime import datetime
import uuid
import json
import logging
from flask_cors import CORS,cross_origin
from firebase_admin import credentials, firestore, initialize_app, storage
from PIL import Image
from util.helper_functions import HelperFunctions
from util.consts import *
from flask import send_file
import modelapi.Halftone as halftone
from util.middleware import middleware
logging.getLogger('flask_cors').level = logging.DEBUG
# from google.cloud.firestore_v1.gapic import firestore_client
# from google.cloud.firestore_v1.gapic.transports import firestore_grpc_transport
from util.constants import *


try:
    is_debug = os.environ['DEBUG']
except:
    is_debug = False

try:
    URL = os.environ['URL']
except:
    URL = False

print("Is debug: ", is_debug)
PROCESSED_THUMBNAIL_SIZE = 600
STYLE_THUMB_SIZE = int(os.environ['MINI_THUMBNAIL_SIZE'])

logging.info("#################################### Is debug #################################### {}".format(is_debug))
cred = credentials.Certificate(firebase_credentials_file_path)
initialize_app(cred, {
    'storageBucket': storageBucketName,
})
db = firestore.client()
bucket = storage.bucket()


app = Flask(__name__)

# calling our middleware
# app.wsgi_app = middleware(app.wsgi_app, app)

logging.basicConfig(level=logging.INFO)

# To enable logging for flask-cors,
logging.getLogger('flask_cors').level = logging.DEBUG

# CORS(app, resources={r".*": {"origins": "*"}})
CORS(app)

# url = "ai-triton:8001" # for kubernetes testing
url = "localhost:8001"
if is_debug:
    url = "localhost:8001" # for local testing

if URL:
    url = URL

model_dir = "serving_models"

styleList = [
    "color_circle10",
    "dots",
    'food1',
    'kidensky',
    "midas_small",
    "mosaic_glass",
    "painting",
    "style8_noborder",
    'style11',
    "style12_1",
]

onnx_styleList = [
]
MAX_IMAGE_SIZE = 1024 #px

@app.route('/', methods=['GET'])
def hello():
    return 'Hello World!'

# Create a warmup route
@app.route('/warmup', methods=['GET'])
def warmup():
    logging.info("Warmup done")
    return 'Warmup done'

def get_image_from_string(file):
    logging.info("iMAGE type: {}".format(type(file)))
    npimg = np.frombuffer(file, np.uint8)
    image = cv2.imdecode(npimg,cv2.IMREAD_COLOR)
    return image



def load_model(url, model_name):
    """Load ONNX model from a URL."""
    # Simulate loading from URL; in real cases, download the model and load it
    session = ort.InferenceSession(f"{url}{model_name}.onnx")
    return session

def preprocess_image(image):
    """Preprocess the image as required by the model."""
    # Example preprocessing, adjust as needed
    return np.expand_dims(np.array(image), axis=0).astype('float32')

def run_onnx_inference(session, image):
    """Run ONNX inference using the loaded model."""
    inputs = {session.get_inputs()[0].name: preprocess_image(image)}
    outputs = session.run(None, inputs)
    tmp = np.squeeze(outputs[0])
    return tmp

def styleImage_onnx(image, params,padding=20):
    style = params.get("style")
    image = cv2.copyMakeBorder(image,padding,padding,padding,padding,cv2.BORDER_REFLECT)
    if style == "mosaic_glass":
        resdata = cv2.xphoto.oilPainting(image, 7, 1)
    elif style == "dots":
        resdata = halftone.Halftone("").get_halftone_image_from_image(Image.fromarray(image), style="grayscale", angles=[45], antialias=True, scale=1, sample=12)
        resdata = np.array(resdata)
    else:
        model_name = style
        session = load_model(os.path.join(model_dir,model_name,"1"), "/model")
        resdata = run_onnx_inference(session, image)
        resdata = resdata[padding:-padding,padding:-padding]
    resdata = cv2.cvtColor(resdata, cv2.COLOR_BGR2RGB)
    return resdata

def styleImage_with_image(image, styleImage):
    
    resdata = image_style_transfer(styleImage, image, MAX_IMAGE_SIZE)
    return resdata
    

def computeDepth_onnx(image, params):
    model_key = "depth" if params.get("depth") else "style"
    model_name = params.get(model_key)
    orig_shape = image.shape[0:2]
    image = normilize_image(image)
    image = resize_image(image, app)
    if model_name == "midas_small":
        session = load_model(os.path.join(model_dir,model_name,"1"), "/model")
        image = np.transpose(image, [2,0,1])
        resdata = run_onnx_inference(session, image)
        print("Min: {}, Max: {}".format(np.min(resdata), np.max(resdata)))
    
        # A better function: tanh(24(x-0.2))+1
        # resdata = np.tanh(resdata * 2) # apply tanh 
        resdata = cv2.resize(resdata, (orig_shape[1], orig_shape[0]), interpolation=cv2.INTER_LANCZOS4 )
        resdata = resdata - np.min(resdata)
        resdata = resdata / np.max(resdata) # normalize to between -1 and 1
        threshold = np.mean(resdata)
        print("Threshold: {}".format(threshold))
        resdata = (np.tanh(18*(resdata-threshold))+1)/2 # apply tanh
        resdata = cv2.normalize(resdata, None, 0, 1.0, cv2.NORM_MINMAX, dtype=cv2.CV_32F)
        resdata = resdata - np.min(resdata)
        # resize to original image size
        resdata = cv2.bilateralFilter(resdata,9,45,45)
        resdata = resdata * 255
        # smooth contour
        
        # cv2.imwrite("test.png", resdata)
        if app:
            app.logger.info("unique: {}".format(np.unique(resdata)))

        return resdata
    return None

def process_image(image, params, styleImage=None):
    app.logger.info("Process image")
    style = None
    depth = None
    if (params.get("style") and params.get("style") != "midas_small"):
        # style = styleImage(image, params)
        style = params.get("style")
        if style in styleList:
            style = styleImage_onnx(image, params)
        elif styleImage is not None:
            style = styleImage_with_image(Image.fromarray(image), Image.fromarray(styleImage))
        else:
            style = None
    elif (params.get("depth") or params.get("style") == "midas_small"  or params.get("segmentation") == "midas_small"):
        # depth = computeDepth(image, params)
        depth = computeDepth_onnx(image, params)
        
    app.logger.info("mask {} style {}".format(type(depth), type(style)))
    return [ style, depth]

@app.route('/create_style_thumbnail', methods=['POST'])
def create_style_thumbnail():
    if(request.files.get('image') is None):
        return "No image file specified", 400
    image = get_image_from_string(request.files.get('image').read())
    app.logger.info("Image shape: {}".format(image.shape), type(image))
    params = {
        "style": request.form.get("style"),
        "width": STYLE_THUMB_SIZE,
        "height": STYLE_THUMB_SIZE,
    }
    app.logger.info("Params: {}".format(params))
    if (params.get("style")):
        if(params.get("style") == "midas_small"):
            style = computeDepth_onnx(image, params)
        else:
            style = styleImage_onnx(image, params)
        if (style is not None):
            if request.form.get("style") == "deeplab":
                style = style*255
                style = style.astype('float32')
                
            if request.form.get("style") == "midas_small":
                style = style*255
                style = style.astype('float32')
                app.logger.info("Style shape: {}".format(style.shape))
                style = cv2.resize(style, (params.get("width"), params.get("height")))
                filename = str(uuid.uuid4()) + ".jpg"
                cv2.imwrite(filename, style)
                app.logger.info("Saved style image to {}".format(filename))
                return send_file(filename, mimetype='image/gif')
                
            app.logger.info("Style shape: {}".format(style.shape))
            style = cv2.resize(style, (params.get("width"), params.get("height")))
            style = cv2.fastNlMeansDenoisingColored(np.array(style, dtype=np.uint8),None,10,10,7,31) # remove noise
            image = cv2.resize(image, (params.get("width"), params.get("height")))
            HelperFunctions().convert_to_original_colors(image.copy(), style.copy(), app)
            filename = str(uuid.uuid4()) + ".jpg"
            cv2.imwrite(filename, style)
            app.logger.info("Saved style image to {}".format(filename))
            return send_file(filename, mimetype='image/gif')
        else:
            return Response(None, mimetype='image/jpeg')
    else:
        return Response(None, mimetype='image/jpeg')
    
def preprocess_comp_request_data(request):
    print("Request files: ", request.files)
    if(request and request.form):
        print("got request with params:", request.form)
    else:
        print("got request without params:", request)
    if(request.files.get('image') is None):
        return "No image file specified", 400
    try:
        data = request.form
        app.logger.info("Received request with params: {}".format(data))
    except:
        return "Invalid request", 400
    
    if data is None:
        return "No json data specified", 400
    if(data.get('params') is None):
        return "No parameters specified", 400
    if(data.get('projectID') is None):
        return "No projectID specified", 400
    if(data.get('img_name')):
        # Create a function to see if we have segmentation and style images
        # in local storage and if no, check firestorage and if there is nothing, run the inference
        # and save the result to local storage
        img_name = data.get('img_name')
    else:
        img_name = str(uuid.uuid1())
    projectID = data.get('projectID')
    params = data.get('params')
    params = json.loads(params)
    image = get_image_from_string(request.files.get('image').read())
    try:
        styleImage = get_image_from_string(request.files.get('style_image').read())
    except:
        styleImage = None
    mode = params.get("mode")
    app.logger.info("Image shape: {}".format(image.shape))
    app.logger.info("Image mode: {}".format(mode))
    app.logger.info("Params: {}".format(params))
    return image, mode, params, img_name, projectID, styleImage

def preprocess_stylecomp_request_data(request):
    app.logger.info(f"Request files: {request.files}")
    app.logger.info(f"Request form: {request.form}")

    if not request.files.get('image'):
        raise ValueError("No image file specified")

    try:
        data = request.form
        app.logger.info(f"Received request with params: {data}")
    except Exception as e:
        raise ValueError(f"Invalid request: {str(e)}")

    if not data:
        raise ValueError("No form data specified")
    if 'style' not in data:
        raise ValueError("No style specified")

    img_name = data.get('img_name', str(uuid.uuid1()))
    styleID = data.get('style')
    
    image = get_image_from_string(request.files['image'].read())
    app.logger.info(f"Image shape: {image.shape}")

    try:
        styleImage = get_image_from_string(request.files['style_image'].read())
    except Exception as e:
        app.logger.warning(f"Failed to load style image: {str(e)}")
        styleImage = None

    app.logger.info(f"StyleID: {styleID}")
    
    return image, styleID, img_name, styleImage
    
    
# https://github.com/triton-inference-server/onnxruntime_backend/issues/102

def save_mask_with_alpha(mask: np.ndarray, path: str) -> None:
    """
    Save the mask as an image with an alpha channel.

    Parameters:
    - mask (np.ndarray): The mask to be saved.
    - path (str): The path where the mask should be saved.
    """
    try:
        img_save = Image.fromarray(mask.astype(np.uint8))
        img_save.putalpha(Image.fromarray(mask.astype(np.uint8)))
        img_save.save(path)
    except Exception as e:
        app.logger.error(f"Error saving mask: {e}")
        

def upload_to_firestorage(file_path: str, bucket: str, projectID: str, app: object, mode: str) -> str:
    """
    Upload a file to Firebase storage.

    Parameters:
    - file_path (str): The path of the file to be uploaded.
    - bucket (str): The Firebase storage bucket.
    - projectID (str): The project ID.
    - app (object): The app instance.
    - mode (str): The mode of operation.

    Returns:
    - str: The URL of the uploaded file.
    """
    try:
        return HelperFunctions().upload_style_example_to_firestorage(file_path, bucket, projectID=projectID, app=app, mode=mode)
    except Exception as e:
        app.logger.error(f"Error uploading to Firebase: {e}")
        return ""

def process_depth_mask(depth_mask, img_name, params, app, bucket, projectID, mode, is_debug=False):
    """Process the depth mask and return the result URL."""
    
    if depth_mask is not None and np.count_nonzero(depth_mask) < 200:
        app.logger.info("No depth information")
        return {"resurl": "NO_DEPTH_INFO"}
    n = params.get("depth") if params.get("depth") else params.get("style")
    depth_path = "{}_depth_{}.png".format(img_name, n)

    if is_debug:
        app.logger.info("Max depth value: {}, Min depth value: {}".format(np.amax(depth_mask), np.amin(depth_mask)))
        app.logger.info("Shape: {}".format(depth_mask.shape))

    save_mask_with_alpha(depth_mask, depth_path)
    resurl = upload_to_firestorage(depth_path, bucket, projectID, app, mode)

    res = {"resurl": resurl}
    res = jsonify(res)

    @res.call_on_close
    def on_close():
        os.remove(depth_path)
        gc.collect()

    return res

def process_styled_image(styled, img_name, params, app, bucket, projectID, image, mode):
    app.logger.info("Styled shape: {}".format(styled.shape))
    styled_path = "nothumb_{}_styled_{}".format(img_name, params.get("style")) # What is sent to print
    styled_path_crypt = HelperFunctions().encryptValue(styled_path)+".png"
    styled_path_thumb = "thumb_{}_styled_{}.png".format(img_name, params.get("style")) # What user sees in the browser
    styled_path_thumb_mini = "mini_thumb_{}_styled_{}.png".format(img_name, params.get("style")) # What user sees in the browser
    app.logger.info("Image before path: {}".format(image.shape))
    app.logger.info("Stylized before path: {}".format(styled.shape))
    styled_orig = HelperFunctions().convert_to_original_colors(image.copy(), styled.copy(), app)
    if(type(styled_orig) == Boolean):
        return "Could not convert to original colors", 400
    
    # styled_upscale_x4 = use_upscaling_x4(styled, Model.ESPCN)
    # styled_thumb = resize_img(styled_upscale_x4, 700)
    
    styled_thumb = resize_img(styled, PROCESSED_THUMBNAIL_SIZE)
    styled_thumb_mini = resize_img(styled, STYLE_THUMB_SIZE)
    if(type(styled_orig) != Boolean):
        # Test a different method of upscaling
        # If we have original colors, save the styled image
        styled_path_orig = "nothumb_{}_styled_{}_orig".format(img_name, params.get("style")) # What is sent to print
        styled_path_orig_crypt = HelperFunctions().encryptValue(styled_path_orig)+ ".png"
        styled_path_orig_thumb = "thumb_{}_styled_{}_orig.png".format(img_name, params.get("style")) # What user sees in the browser
        styled_path_orig_thumb_mini = "mini_thumb_{}_styled_{}_orig.png".format(img_name, params.get("style")) # What user sees in the browser
        # styled_orig_upscale_x4 = use_upscaling_x4(styled_orig, Model.ESPCN)
        # styled_orig_thumb = resize_img(styled_orig_upscale_x4, 700)
        # cv2.imwrite(styled_path_orig, styled_orig_upscale_x4, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        cv2.imwrite(styled_path_orig_crypt, styled_orig, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        styled_orig_thumb = resize_img(styled_orig, PROCESSED_THUMBNAIL_SIZE)
        styled_orig_thumb_mini = resize_img(styled_orig, STYLE_THUMB_SIZE)
        try:
            cv2.imwrite("orig.jpg", image, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        except:
            logging.info("Could not save orig.jpg image")
            pass
        cv2.imwrite(styled_path_orig_thumb, styled_orig_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        cv2.imwrite(styled_path_orig_thumb_mini, styled_orig_thumb_mini, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        HelperFunctions().upload_project_file_to_firestorage(styled_path_orig_thumb_mini, bucket, projectID, app, mode=mode)
        resurl_orig = HelperFunctions().upload_project_file_to_firestorage(styled_path_orig_thumb, bucket, projectID, app, mode=mode)

    # cv2.imwrite(styled_path, styled_upscale_x4, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_crypt, styled, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_thumb, styled_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_thumb_mini, styled_thumb_mini, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    app.logger.info("Image saved {}".format(styled_path))
    HelperFunctions().upload_project_file_to_firestorage(styled_path_thumb_mini, bucket, projectID, app, mode=mode)
    resurl = HelperFunctions().upload_project_file_to_firestorage(styled_path_thumb, bucket, projectID, app, mode=mode)
    app.logger.info("Image saved {}".format(styled_orig_thumb))
    if params.get("original_colors") and type(styled_orig) != Boolean:
        resurl = resurl_orig
    else:
        resurl = resurl
    res = jsonify({"resurl": resurl})
    @res.call_on_close
    def on_close():
        HelperFunctions().upload_project_file_to_firestorage(styled_path_crypt, bucket, projectID, app, mode=mode, crypto_name=styled_path_crypt)
        HelperFunctions().upload_project_file_to_firestorage(styled_path_orig_crypt, bucket, projectID, app,mode=mode, crypto_name=styled_path_orig_crypt)
        os.remove(styled_path_crypt) 
        os.remove(styled_path_orig_crypt) 
        os.remove(styled_path_thumb) 
        os.remove(styled_path_orig_thumb) 
        os.remove(styled_path_thumb_mini) 
        os.remove(styled_path_orig_thumb_mini) 
        gc.collect()

    app.logger.info("Image {} uploaded to firestorage".format(styled_path))
    app.logger.info("Image {} uploaded to firestorage".format(styled_path_orig))
    # return the urls and 200 status code
    return res

#styled, img_name, app, bucket, styleID, image
def process_example_image_style(styled, img_name, app, bucket, styleID, image):
    app.logger.info("Styled shape: {}".format(styled.shape))
    styled_path = "nothumb_{}_styled_{}".format(img_name, styleID) # What is sent to print
    styled_path_crypt = HelperFunctions().encryptValue(styled_path)+".png"
    styled_path_thumb = "thumb_{}_styled_{}.png".format(img_name, styleID) # What user sees in the browser
    app.logger.info("Image before path: {}".format(image.shape))
    app.logger.info("Stylized before path: {}".format(styled.shape))
    styled_orig = HelperFunctions().convert_to_original_colors(image.copy(), styled.copy(), app)
    if(type(styled_orig) == Boolean):
        return "Could not convert to original colors", 400
    
    # styled_upscale_x4 = use_upscaling_x4(styled, Model.ESPCN)
    # styled_thumb = resize_img(styled_upscale_x4, 700)
    
    styled_thumb = resize_img(styled, PROCESSED_THUMBNAIL_SIZE)
    if(type(styled_orig) != Boolean):
        # Test a different method of upscaling
        # If we have original colors, save the styled image
        styled_path_orig = "nothumb_{}_styled_{}_orig".format(img_name, styleID) # What is sent to print
        styled_path_orig_crypt = HelperFunctions().encryptValue(styled_path_orig)+ ".png"
        styled_path_orig_thumb = "thumb_{}_styled_{}_orig.png".format(img_name, styleID) # What user sees in the browser
        cv2.imwrite(styled_path_orig_crypt, styled_orig, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        styled_orig_thumb = resize_img(styled_orig, PROCESSED_THUMBNAIL_SIZE)
        try:
            cv2.imwrite("orig.jpg", image, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        except:
            logging.info("Could not save orig.jpg image")
            pass
        cv2.imwrite(styled_path_orig_thumb, styled_orig_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        origThumbURL, origThumbPath = HelperFunctions().upload_style_example_to_firestorage(styled_path_orig_thumb, bucket, styleID, app)

    # cv2.imwrite(styled_path, styled_upscale_x4, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_crypt, styled, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_thumb, styled_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    app.logger.info("Image saved {}".format(styled_path))
    styledThumbURL, styledThumbPath = HelperFunctions().upload_style_example_to_firestorage(styled_path_thumb, bucket, styleID, app)
    app.logger.info("Image saved {}".format(styled_orig_thumb))

    styledURL, styledPath = HelperFunctions().upload_style_example_to_firestorage(styled_path_crypt, bucket, styleID, app, crypto_name=styled_path_crypt)
    origURL, origPath = HelperFunctions().upload_style_example_to_firestorage(styled_path_orig_crypt, bucket, styleID, app, crypto_name=styled_path_orig_crypt)
    #{exampleImages:{ style: DB_ImageType, orig: DB_ImageType }, exampleImagesThumbnail:{ style: DB_ImageType, orig: DB_ImageType }}
    res = jsonify({"exampleImages": {
        "style": {
            "name": styled_path_crypt,
            "imageSrc": styledURL,
            "storagePath": styledPath,
                },
        "orig": {
            "name": styled_path_orig_crypt,
            "imageSrc": origURL,
            "storagePath": origPath
        }
    }, "exampleImagesThumbnail": {
        "style": {
            "name": styled_path_thumb,
            "imageSrc": styledThumbURL,
            "storagePath": styledThumbPath,},
        "orig": {
            "name": styled_path_orig_thumb,
            "imageSrc": origThumbURL,
            "storagePath": origThumbPath
        }
    }})
    @res.call_on_close
    def on_close():
        os.remove(styled_path_crypt) 
        os.remove(styled_path_orig_crypt) 
        os.remove(styled_path_thumb) 
        os.remove(styled_path_orig_thumb) 
        gc.collect()

    app.logger.info("Image {} uploaded to firestorage".format(styled_path))
    app.logger.info("Image {} uploaded to firestorage".format(styled_path_orig))
    # return the urls and 200 status code
    return res


# https://github.com/triton-inference-server/onnxruntime_backend/issues/102
@app.route("/predict", methods=['GET','POST'])
def perform_inference():
    logging.info("#################################### Inference ####################################")
    image, mode, params, img_name, projectID, styleImage = preprocess_comp_request_data(request)
    start_time = time.time()
    [styled, depth] = process_image(image, params, styleImage=styleImage)
    end_time = time.time()
    print("Time taken: "+str(end_time-start_time)+" seconds")
    # save images localy
    if(depth is not None):
        return process_depth_mask(depth, img_name, params, app, bucket, projectID, mode, is_debug)
    elif(styled is not None):
        return process_styled_image(styled, img_name, params, app, bucket, projectID, image, mode)
    else:
        gc.collect()
        return "Something went wrong", 500

    
@app.route("/style_example_image", methods=['POST'])
def compute_example_image_style():
    try:
        logging.info("#################################### STYLE EXAMPLES PROCESSING ####################################")
        app.logger.info("Preprocessing request data")
        
        image, styleID, img_name, styleImage = preprocess_stylecomp_request_data(request)
        
        app.logger.info(f"Preprocessed data: image shape: {image.shape if image is not None else 'None'}, "
                        f"img_name: {img_name}, "
                        f"styleImage shape: {styleImage.shape if styleImage is not None else 'None'}")
        
        styled = None
        app.logger.info(f"StyleID: {styleID}")
        if styleImage is not None:
            app.logger.info("Applying style to image")
            styled = styleImage_with_image(Image.fromarray(image), Image.fromarray(styleImage))
        else:
            app.logger.warning("StyleImage is None")
            return "Style image is None", 400
        
        if styled is not None:
            app.logger.info("Processing styled image")
            return process_example_image_style(styled, img_name, app, bucket, styleID, image)
        else:
            app.logger.error("Styling process failed")
            return "Styling process failed", 500
    except ValueError as ve:
        app.logger.error(f"ValueError in preprocess_stylecomp_request_data: {str(ve)}")
        return f"Error in preprocessing data: {str(ve)}", 400
    except Exception as e:
        app.logger.error(f"An error occurred: {str(e)}")
        return f"An error occurred: {str(e)}", 500
    finally:
        gc.collect()
        

if __name__=="__main__":
    # port = int(os.environ.get('PORT', 5000))
    # app.run(debug=is_debug, host='0.0.0.0', port=port)
    server.listen(("0.0.0.0", 5000))
    server.run(app)