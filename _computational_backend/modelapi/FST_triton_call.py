import argparse
import numpy as np
import sys
from functools import partial
import cv2
import os
from datetime import datetime
from argparse import ArgumentParser
import tritonclient.grpc
import logging
VERBOSE = False
input_name = 'input'
output_name = 'output'


# docker run --gpus=all --rm -p8000:8000 -p8001:8001 -p8002:8002 -v ${PWD}/tf_serving_models:/models nvcr.io/nvidia/tritonserver:22.02-tf2-python-py3 tritonserver --model-repository=/models --strict-model-config=false  --backend-config=tensorflow,version=2 
# docker run --gpus=all --rm -p8000:8000 -p8001:8001 -p8002:8002 -v ${PWD}/serving_models:/models nvcr.io/nvidia/tritonserver:22.02-tf2-python-py3 tritonserver --model-repository=/models --strict-model-config=false  --backend-config=tensorflow,version=2 --backend-config=tensorflow,gpu-memory-fraction=0.6

# python3 modelapi/FST_triton_test.py --model-name mosaic_100 --image-path ./test_input/mika6.JPG --output-dir ./test_output/

def build_parser():
    parser = ArgumentParser()
    
    parser.add_argument('--model-name', type=str,
                        dest='model_name', help='model name to save',
                        metavar='MODEL_NAME', required=True)
    parser.add_argument('--image-path', type=str,
                        dest='image_path', help='path to the image',
                        metavar='IMAGE_PATH', required=True)
    parser.add_argument('--output-dir', type=str,
                        dest='output_dir', help='output directory',
                        metavar='OUTPUT_DIR', required=True)

    return parser

def resize_img(img, mx):
    if(len(img.shape) == 3):
        h, w, d = img.shape
    else:
        h, w = img.shape
    # resize if > max size
    if h > w and h > mx:
        w = (float(mx) / float(h)) * w
        img = cv2.resize(img, dsize=(int(w), mx), interpolation=cv2.INTER_AREA)
    if w > mx:
        h = (float(mx) / float(w)) * h
        img = cv2.resize(img, dsize=(mx, int(h)), interpolation=cv2.INTER_AREA)
    return img



def run_inference(image, model_name='mosaic_100', url='127.0.0.1:8001', model_version='', max_size=2300, padding=50, onnx=False):
    img = resize_img(image, max_size)
    # Make padding around image
    img = cv2.copyMakeBorder(img,padding,padding,padding,padding,cv2.BORDER_REFLECT)
    image = np.array([img]).astype("float32")
    if(onnx):
        # reshape to (1, 3, 2300, 2300)
        image = np.transpose(image, (0, 3, 1, 2))
    try:
        triton_client = tritonclient.grpc.InferenceServerClient(url=url, verbose=VERBOSE) 
    except Exception as e:
        print("context creation failed: " + str(e))
        sys.exit(1)
    triton_client.load_model(model_name)
    if not triton_client.is_model_ready(model_name):
        print('FAILED : Load Model')
        sys.exit(1)
    # Send request to the Triton API
    input1 = tritonclient.grpc.InferInput(input_name, image.shape, 'FP32')
    input1.set_data_from_numpy(image)  
    output = tritonclient.grpc.InferRequestedOutput(output_name)    
    response = triton_client.infer(model_name,model_version=model_version, inputs=[input1], outputs=[output])
    logging.info("Style inference done")
    resdata = response.as_numpy('output')
    triton_client.unload_model(model_name)
    if(onnx):
        # reshape to (1, 2300, 2300, 3)
        resdata = np.transpose(resdata, (0, 2, 3, 1))
    resdata = resdata[0]
    resdata = cv2.cvtColor(resdata, cv2.COLOR_BGR2RGB)
    # Crop image to the original size
    resdata = resdata[padding:-padding,padding:-padding]
    return resdata

def run_inference_from_params(model_name='mosaic_100'):
    # Prepare image
    image = cv2.imread(options.image_path)
    
    then = datetime.now()
    resdata = run_inference(image, model_name=model_name)
    now = datetime.now()
    print(resdata)
    print(now-then)
    cv2.imwrite(os.path.join(options.output_dir,"{}_{}.png".format(options.image_path.split("/")[-1].split(".")[0],options.model_name)), resdata)

if __name__ == '__main__':
    parser = build_parser()
    options = parser.parse_args()
    run_inference_from_params(options.model_name)