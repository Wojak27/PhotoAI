from _version import __version__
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
import modelapi.AIM_triton_call as aim
import modelapi.FST_triton_call as fst
import modelapi.Midas_triton_call as midas
import modelapi.Deeplab_triton_call as deeplab
from datetime import datetime
import uuid
import json
import logging
from flask_cors import CORS,cross_origin
from firebase_admin import credentials, firestore, initialize_app, storage
from PIL import Image
from image_upscaling import use_upscaling_x4, use_upscaling_x8, Model
from util.helper_functions import HelperFunctions
from modelapi.FST_triton_call import resize_img
from util.consts import *
from flask import send_file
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
    "dots",
    'food1',
    'kidensky',
    "midas_small"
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

def get_image_from_string(file):
    logging.info("iMAGE type: {}".format(type(file)))
    npimg = np.frombuffer(file, np.uint8)
    image = cv2.imdecode(npimg,cv2.IMREAD_COLOR)
    return image

def segmentateImage(image, params):
    app.logger.info("Segmentate image")
    rotated = False
    # check if image is vertical and rotate if needed
    if(params.get("segmentation") == 'aim' or params.get("style") == 'aim_v2'):
        if (image.shape[0] > image.shape[1]):
            image = cv2.transpose(image)
            rotated = True
        seg = aim.run_inference(image, newURL=url,mode="HYBRID")
    elif(params.get("segmentation") == "deeplab" or params.get("style") == "deeplab"):
        app.logger.info("DEEPLAB")
        # Deeplab
        seg = deeplab.run_inference(image, url=url, app=app)
        # Max value in 2d array
        app.logger.info("Final max: {} min: {}".format(np.max(seg), np.min(seg)))
        app.logger.info("number of pixels not equal to 0: {} ".format(np.count_nonzero(seg)))
    elif(params.get("segmentation") == "per"):
        # person segmentation
        logging.info("Not implemented")
    elif(params.get("segmentation") == "all"):
        # all segmentation
        logging.info("Not implemented")
    else:
        return None
    # if image has been rotated, rotate back
    if (rotated):
        seg = cv2.transpose(seg)
    return seg


def styleImage(image, params):
    if(params.get("style") in styleList):
        if(params.get("style") in onnx_styleList):
            return fst.run_inference(image, url=url, model_name = params.get("style"), max_size=MAX_IMAGE_SIZE, onnx=True)
        return fst.run_inference(image, url=url, model_name = params.get("style"), max_size=MAX_IMAGE_SIZE)
    else:
        return None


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
    return outputs[0]

def computeDepth(image, params):
    if(params.get("depth") == "midas_small" or params.get("style") == "midas_small"):
        
        return midas.run_inference(image,  url=url,model_name = params.get("depth") if params.get("depth") else params.get("style"))
    else:
        return None

def styleImage_onnx(image, params):
    style = params.get("style")
    if style in styleList:
        model_name = style
        session = load_model(os.path.join(model_dir,model_name,"1"), "model.onnx")
        return run_onnx_inference(session, image)
    return None

def computeDepth_onnx(image, params):
    model_key = "depth" if params.get("depth") else "style"
    model_name = params.get(model_key)
    if model_name == "midas_small":
        session = load_model(os.path.join(model_dir,model_name,"1"), "model.onnx")
        return run_onnx_inference(session, image)
    return None

def process_image(image, params):
    app.logger.info("Process image")
    mask = None
    style = None
    depth = None
    if (params.get("segmentation") and params.get("segmentation") != "midas_small"):
        mask = segmentateImage(image, params)
    elif (params.get("style") and params.get("style") != "midas_small"):
        # style = styleImage(image, params)
        style = styleImage_onnx(image, params)
    elif (params.get("depth") or params.get("style") == "midas_small"  or params.get("segmentation") == "midas_small"):
        # depth = computeDepth(image, params)
        depth = computeDepth_onnx(image, params)
    app.logger.info("mask {} style {}".format(type(mask), type(style)))
    return [mask, style, depth]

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
        if (params.get("style") == "deeplab"):
            style = segmentateImage(image, params)
        elif(params.get("style") == "midas_small"):
            style = computeDepth(image, params)
        else:
            style = styleImage(image, params)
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
    mode = params.get("mode")
    app.logger.info("Image shape: {}".format(image.shape))
    app.logger.info("Image mode: {}".format(mode))
    app.logger.info("Params: {}".format(params))
    return image, mode, params, img_name, projectID
    
    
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
        return HelperFunctions().upload_file_to_firestorage(file_path, bucket, projectID=projectID, app=app, mode=mode)
    except Exception as e:
        app.logger.error(f"Error uploading to Firebase: {e}")
        return ""

def process_segmentation(seg_mask: np.ndarray, img_name: str, params: dict, app: object, is_debug: bool, bucket: str, projectID: str, mode: str) -> object:
    """
    Process the segmentation mask and return the response.

    Parameters:
    - seg_mask (np.ndarray): The segmentation mask.
    - img_name (str): The name of the image.
    - params (dict): The parameters dictionary.
    - app (object): The app instance.
    - is_debug (bool): Debug mode flag.
    - bucket (str): The Firebase storage bucket.
    - projectID (str): The project ID.
    - mode (str): The mode of operation.

    Returns:
    - object: The response object.
    """
    
    if(np.count_nonzero(seg_mask) < 200):
        app.logger.info("No segmentation")
        res = {
            "resurl": "NO_SEGMENTATION",
        }
        return res
    vectorPath = None
    seg_path = "{}_seg_{}.png".format(img_name, params.get("segmentation"))
    seg_path_full = "nothumb_{}_seg_{}.png".format(img_name, params.get("segmentation"))
    # cv2.imwrite(seg_path, seg_mask, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    # Save the image with the alpha mask
    if is_debug:
        app.logger.info("Max value mask: {}, Min value mask: {}".format(np.amax(seg_mask), np.amin(seg_mask)))
        app.logger.info("Shape: {}".format(seg_mask.shape))
    if params.get("segmentation") == "deeplab":
        seg_mask_full, vectorPath = deeplab.post_process(seg_mask, app=app)
        app.logger.info("MAX value mask full: {}, Min value mask full: {}".format(np.amax(seg_mask_full), np.amin(seg_mask_full)))
        seg_mask = resize_img(seg_mask_full, 700)
    app.logger.info("Saving segmentation mask to {}".format(seg_mask.shape))
    save_mask_with_alpha(seg_mask, seg_path)
    resurl = upload_to_firestorage(seg_path, bucket, projectID, app, mode)
    if(vectorPath):
        svgurl = upload_to_firestorage(vectorPath, bucket, projectID, app, mode)
    res = {"resurl": resurl}
    if(svgurl):
        res["svgurl"] = svgurl
        
    res = jsonify(res)
    @res.call_on_close
    def on_close():
        img_save = Image.fromarray(seg_mask_full.astype(np.uint8))
        save_mask_with_alpha(seg_mask_full, seg_path_full)
        upload_to_firestorage(seg_path_full, bucket, projectID, app, mode)
        os.remove(vectorPath)
        os.remove(seg_path_full)
        os.remove(seg_path)
        gc.collect()
    return res 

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
        cv2.imwrite("orig.jpg", image, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        cv2.imwrite(styled_path_orig_thumb, styled_orig_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        cv2.imwrite(styled_path_orig_thumb_mini, styled_orig_thumb_mini, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        HelperFunctions().upload_file_to_firestorage(styled_path_orig_thumb_mini, bucket, projectID, app, mode=mode)
        resurl_orig = HelperFunctions().upload_file_to_firestorage(styled_path_orig_thumb, bucket, projectID, app, mode=mode)

    # cv2.imwrite(styled_path, styled_upscale_x4, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_crypt, styled, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_thumb, styled_thumb, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    cv2.imwrite(styled_path_thumb_mini, styled_thumb_mini, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    app.logger.info("Image saved {}".format(styled_path))
    HelperFunctions().upload_file_to_firestorage(styled_path_thumb_mini, bucket, projectID, app, mode=mode)
    resurl = HelperFunctions().upload_file_to_firestorage(styled_path_thumb, bucket, projectID, app, mode=mode)
    app.logger.info("Image saved {}".format(styled_orig_thumb))
    if params.get("original_colors") and type(styled_orig) != Boolean:
        resurl = resurl_orig
    else:
        resurl = resurl
    res = jsonify({"resurl": resurl})
    @res.call_on_close
    def on_close():
        HelperFunctions().upload_file_to_firestorage(styled_path_crypt, bucket, projectID, app, mode=mode, crypto_name=styled_path_crypt)
        HelperFunctions().upload_file_to_firestorage(styled_path_orig_crypt, bucket, projectID, app,mode=mode, crypto_name=styled_path_orig_crypt)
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


# https://github.com/triton-inference-server/onnxruntime_backend/issues/102
@app.route("/predict", methods=['GET','POST'])
def perform_inference():
    logging.info("#################################### Inference ####################################")
    image, mode, params, img_name, projectID = preprocess_comp_request_data(request)
    
    [seg_mask, styled, depth] = process_image(image, params)
    # save images localy
    if(seg_mask is not None):
        return process_segmentation(seg_mask, img_name, params, app, is_debug, bucket, projectID, mode)
    elif(depth is not None):
        return process_depth_mask(depth, img_name, params, app, bucket, projectID, mode, is_debug)
    elif(styled is not None):
        return process_styled_image(styled, img_name, params, app, bucket, projectID, image, mode)
    else:
        gc.collect()
        return "Something went wrong", 500



@app.route('/upscale', methods=['POST'])
def upscale_image():
    """
        Inputs:
        image: image file
        projectID: string (project id of the image to upscale)
        img_name: string (name of the image to save as)
    """
    logging.info("Upscale image requested")
    if(request.files.get('image') is None):
        return "No image file specified", 400
    try:
        data = request.form
        app.logger.info("Received request with params: {}".format(data))
    except:
        return "Invalid request", 400
    
    if data is None:
        return "No json data specified", 400
    if(data.get('projectID') is None):
        return "No projectID specified", 400
    if(data.get('img_name') is None):
        return "No img_name specified", 400
    img_name = data.get("img_name")
    projectID = data.get('projectID')
    image = get_image_from_string(request.files.get('image').read())
    image = resize_img(image, MAX_IMAGE_SIZE)
    app.logger.info("Image shape: {}".format(image.shape))
    upscaled_path = "upscaled_{}".format(img_name.split(".")[0]) # What is sent to print
    styled_path_crypt = HelperFunctions().encryptValue(upscaled_path)+".png"
    # styled_upscale_x4 = use_upscaling_x4(image, Model.EDSR)
    # Sharpening filter (optional, not working well)
    # kernel = np.array([[0, -1, 0],
    #                [-1, 5,-1],
    #                [0, -1, 0]])
    # image = cv2.filter2D(src=image, ddepth=-1, kernel=kernel)
    if("none" not in img_name):
        app.logger.info("Denoising image, since not original")
        image = cv2.fastNlMeansDenoisingColored(image, None, 5, 5, 5, 7)
    styled_upscale_x4 = use_upscaling_x4(image, Model.ESPCN)

    cv2.imwrite(styled_path_crypt, styled_upscale_x4, [int(cv2.IMWRITE_JPEG_QUALITY), 100])
    firestorage_url = HelperFunctions().upload_file_to_firestorage(styled_path_crypt, bucket, projectID, app)

    app.logger.info("Image saved {}".format(styled_path_crypt))
    res = jsonify({
        "resurl": firestorage_url,
    })
    @res.call_on_close
    def on_close():
        os.remove(styled_path_crypt) 

    app.logger.info("Image {} uploaded to firestorage".format(upscaled_path))
    # return the urls and 200 status code
    return res


if __name__=="__main__":
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=is_debug, host='0.0.0.0', port=port)
