import numpy as np
import cv2
import os
from datetime import datetime
from argparse import ArgumentParser
import tritonclient.grpc
from PIL import Image
import logging
import sys
import uuid
from scipy import ndimage
VERBOSE = False
input_name = 'input'
output_name = 'output'


INPUT_TENSOR_NAME = 'ImageTensor:0'
OUTPUT_TENSOR_NAME = 'SemanticPredictions:0'
UPSCALE_RATIO = 4

app = None

def build_parser():
    parser = ArgumentParser()
    
    parser.add_argument('--model-name', type=str,default="midas_small",
                        dest='model_name', help='model name to save',
                        metavar='MODEL_NAME')
    parser.add_argument('--image-path', type=str,
                        dest='image_path', help='path to the image',
                        metavar='IMAGE_PATH', required=True)
    parser.add_argument('--output-dir', type=str,
                        dest='output_dir', help='output directory',
                        metavar='OUTPUT_DIR', required=True)

    return parser

def resize_image(image, app=None, size= (256, 192)):
    height, width, h = image.shape
    # size required by the model
    target_size = size
    if app:
        app.logger.info("Image shape: {}{}{}{}, target_size:".format(image.shape, target_size, width, height))
    resized_image = cv2.resize(image, size, interpolation=cv2.INTER_LANCZOS4 )
    if app:
        app.logger.info("Resized image shape: {}".format("ok!"))

    return resized_image

def normilize_image(image, app=None):
    img = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    img = img/255.0
    mean=[0.485, 0.456, 0.406]
    std=[0.229, 0.224, 0.225]

    img[..., 0] -= mean[0]
    img[..., 1] -= mean[1]
    img[..., 2] -= mean[2]

    img[..., 0] /= std[0]
    img[..., 1] /= std[1]
    img[..., 2] /= std[2]
    img /= img.max()
    if app:
        app.logger.info("Normalized image shape: {}".format(img.shape))
    return img




def run_inference(image, model_name='midas_small', url='127.0.0.1:8001', model_version='', app=None):

    if app:
        app.logger.info("Running inference on {}".format(image))
    if app:
        app.logger.info("Running inference on {}".format(model_name))
        app.logger.info("Image shape: {}".format(image.shape))
    
    # rotated = False
    img = image
    orig_shape = img.shape[0:2]
    print("Image shape: {}".format(image.shape))
    # if(img.shape[0] > img.shape[1]):
    #     # model expects image to be in landscape mode
    #     rotated = True
    #     img = ndimage.rotate(img, 90)
    # img = cv2.normalize(img, None, 0, 1.0, cv2.NORM_MINMAX, dtype=cv2.CV_32F)
    img = normilize_image(img)
    img = resize_image(img, app)
    # transform image like this: NormalizeImage(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    
    image = np.array([img]).astype(np.float32)
    image = np.transpose(image, [0, 3, 1, 2])
    try:
        triton_client = tritonclient.grpc.InferenceServerClient(url=url, verbose=VERBOSE, keepalive_options=tritonclient.grpc.KeepAliveOptions(keepalive_timeout_ms=60000, keepalive_time_ms=60000)) 
    except Exception as e:
        print("context creation failed: " + str(e))
        sys.exit(1)
    triton_client.load_model(model_name)
    if not triton_client.is_model_ready(model_name):
        print('FAILED : Load Model')
        sys.exit(1)
    # Send request to the Triton API
    input1 = tritonclient.grpc.InferInput(input_name, image.shape, 'FP32')
    if app:
        app.logger.info("input1: {}, {}".format(image.shape, str(type(image) )))
    input1.set_data_from_numpy(image)  
    output = tritonclient.grpc.InferRequestedOutput(output_name)    
    response = triton_client.infer(model_name,model_version=model_version, inputs=[input1], outputs=[output])
    logging.info("Midas inference done")
    resdata = response.as_numpy('output')
    triton_client.unload_model(model_name)
    resdata = resdata[0]
    print("Min: {}, Max: {}".format(np.min(resdata), np.max(resdata)))
    # if rotated:
    #     resdata = ndimage.rotate(resdata, -90)
    #     rotated = False
    
    resdata = resdata - np.min(resdata)
    resdata = resdata / np.max(resdata) # normalize to between -1 and 1
    print("Min: {}, Max: {}".format(np.min(resdata), np.max(resdata)))
    # A better function: tanh(24(x-0.2))+1
    # resdata = np.tanh(resdata * 2) # apply tanh 
    resdata = (np.tanh(18*(resdata-0.2))+1)/2 # apply tanh
    resdata = cv2.normalize(resdata, None, 0, 1.0, cv2.NORM_MINMAX, dtype=cv2.CV_32F)
    # resize to original image size
    resdata = cv2.bilateralFilter(resdata,9,45,45)
    resdata = cv2.resize(resdata, (orig_shape[1], orig_shape[0]), interpolation=cv2.INTER_LANCZOS4 )
    resdata = resdata * 255
    # smooth contour
    
    # cv2.imwrite("test.png", resdata)
    if app:
        app.logger.info("unique: {}".format(np.unique(resdata)))

    return resdata

def run_inference_from_params(model_name='Midas_small'):
    ## TODO: fix this for deeplab
    # Prepare image
    image = cv2.imread(options.image_path)
    
    then = datetime.now()
    resdata = run_inference(image, model_name=model_name)
    now = datetime.now()
    cv2.imwrite(os.path.join(options.output_dir,"{}_{}.png".format(options.image_path.split("/")[-1].split(".")[0],options.model_name)), resdata)

def convert_to_svg(image):
    dilatation_type = cv2.MORPH_ELLIPSE
    dilatation_size = 4
    element = cv2.getStructuringElement(dilatation_type,(2*dilatation_size + 1, 2*dilatation_size+1),(dilatation_size, dilatation_size))
    image_erode = cv2.dilate(image, element)
    cropped = image - image_erode
    n = np.ones(cropped.shape)*255
    n[cropped > 0] = 0
    inputMask = "test.png"
    outputVector = str(uuid.uuid4()) + ".svg"
    cv2.imwrite(inputMask, n)
    os.system("convert {} file.pnm".format(inputMask))
    os.system("potrace file.pnm -s --group -o {}".format(outputVector))
    return outputVector

def post_process(image, app=None):
    height, width = image.shape
    if app:
        app.logger.info("Image shape post process: {}".format(image.shape))
    image = ndimage.binary_fill_holes(image).astype(np.uint8)
    if app:
        app.logger.info("Image shape after binary holes process: {}".format(image.shape))
    target_size = (int(UPSCALE_RATIO * width), int(UPSCALE_RATIO * height))
    if app:
        app.logger.info("Image shape: {}".format(image))
    outputVector = convert_to_svg(image)
    image = Image.fromarray(image)
    image = image.resize(target_size,Image.BILINEAR)
    image = np.copy(np.asarray(image))
    image *= 255
    dilatation_size = 2
    blur_size = (dilatation_size*5,dilatation_size*5)
    # Options: cv.MORPH_RECT, cv.MORPH_CROSS, cv.MORPH_ELLIPSE
    dilatation_type = cv2.MORPH_ELLIPSE
    element = cv2.getStructuringElement(dilatation_type,(2*dilatation_size + 1, 2*dilatation_size+1),(dilatation_size, dilatation_size))
    image = np.asarray(image)
    image = cv2.dilate(image, element)
    image = cv2.blur(image, blur_size)
    return [image, outputVector]

if __name__ == '__main__':
    # TODO: fix this
    try:
        parser = build_parser()
        options = parser.parse_args()
    except:
        class Options:
            def __init__(self):
                self.image_path = "/app/test_imgs/input_imgs/Landscape-Color.jpg"
                self.model_name = "midas_small"
                self.output_dir = "/app/test_imgs/output_imgs"
    run_inference_from_params(options.model_name)