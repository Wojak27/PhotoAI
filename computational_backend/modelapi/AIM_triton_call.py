import numpy as np
import cv2
import os
from datetime import datetime
from argparse import ArgumentParser
import tritonclient.grpc
from util import *
from PIL import Image
from skimage.transform import resize
import numpy as np

# docker run --gpus=all --rm -p8000:8000 -p8001:8001 -p8002:8002 -v ${PWD}/tf_serving_models:/models nvcr.io/nvidia/tritonserver:22.02-tf2-python-py3 tritonserver --model-repository=/models --strict-model-config=false  --backend-config=tensorflow,version=2 --pinned-memory-pool-byte-size 57108864 --grpc-infer-allocation-pool-size 57108864

VERBOSE = False
SHORTER_PATH_LIMITATION=1080
REPOSITORY_ROOT_PATH = '/app/'
DUTS_DATASET_ROOT_PATH = ''
DIM_DATASET_ROOT_PATH = ''
HATT_DATASET_ROOT_PATH = ''
AM2K_DATASET_ROOT_PATH = ''
BG20K_DATASET_ROOT_PATH = ''
AIM_DATASET_ROOT_PATH = ''
HATT_DIM_TYPE_JSON = REPOSITORY_ROOT_PATH+'dataset/dim_hatt_type.json'

TRAIN_LOGS_FOLDER = REPOSITORY_ROOT_PATH+'logs/train_logs/'
TEST_LOGS_FOLDER = REPOSITORY_ROOT_PATH+'logs/test_logs/'

JSON_AIM_CATEGORY_TYPE = AIM_DATASET_ROOT_PATH+'aim_category_type.json'
AIM_500_TYPE_LIST = ['SO','STM', 'NS']
AIM_500_CATEGORY_LIST = ['animal','fruit','furniture','plant','portrait','toy','transparent']
##############################################################
# Some parameter for data processing
MAX_SIZE_H = 1600
MAX_SIZE_W = 1600
SHORTER_PATH_LIMITATION=1080
CROP_SIZE = [640, 960, 1280]
RESIZE_SIZE = 320
##############################################################
# Path of samples images/results/transparent results
SAMPLES_ORIGINAL_PATH = REPOSITORY_ROOT_PATH+'samples/original/'
SAMPLES_RESULT_ALPHA_PATH = REPOSITORY_ROOT_PATH+'samples/result_alpha/'
SAMPLES_RESULT_COLOR_PATH = REPOSITORY_ROOT_PATH+'samples/result_color/'
# Path of the pretrained models
PRETRAINED_AIMNET_DUTS = REPOSITORY_ROOT_PATH+'models/pretrained/aimnet_pretrained_duts.pth'
PRETRAINED_AIMNET_MATTING = REPOSITORY_ROOT_PATH+'models/pretrained/aimnet_pretrained_matting.pth'
PRETRAINED_R34_MP = REPOSITORY_ROOT_PATH+'models/pretrained/r34mp_pretrained_imagenet.pth.tar'

def build_parser():
    parser = ArgumentParser()
    parser.add_argument('--image-path', type=str,
                        dest='image_path', help='path to the image',
                        metavar='IMAGE_PATH', required=True)
    parser.add_argument('--output-dir', type=str,
                        dest='output_dir', help='Output directory',
                        metavar='OUTPUT_DIR', required=True)
    parser.add_argument('--mode', type=str,
                        dest='mode', help='Mode',
                        metavar='Mode', default="")

def extract_pure_name(original_name):
    pure_name, extention = os.path.splitext(original_name)
    return pure_name  

def gen_trimap_from_segmap_e2e(segmap):
    trimap = np.argmax(segmap, axis=1)[0]
    trimap = trimap.astype(np.int64)	
    trimap[trimap==1]=128
    trimap[trimap==2]=255
    return trimap.astype(np.uint8)

def get_masked_local_from_global_test(global_result, local_result):
    weighted_global = np.ones(global_result.shape)
    weighted_global[global_result==255] = 0
    weighted_global[global_result==0] = 0
    fusion_result = global_result*(1.-weighted_global)/255+local_result*weighted_global
    return fusion_result


    return parser



input_name = 'input__0'
output_name = ['output__0', 'output__1', 'output__2']
# url = '127.0.0.1:8000' # http
url = '127.0.0.1:8001' # grcp
model_name = "aim"
model_version = '1'

def model(image):
    
    triton_client = tritonclient.grpc.InferenceServerClient(url=url,verbose=VERBOSE)
    input1 = tritonclient.grpc.InferInput(input_name, (image.shape), 'FP32')
    input1.set_data_from_numpy(image)  
    output1 = tritonclient.grpc.InferRequestedOutput(output_name[0])    
    output2 = tritonclient.grpc.InferRequestedOutput(output_name[1])    
    output3 = tritonclient.grpc.InferRequestedOutput(output_name[2])    
    response = triton_client.infer(model_name,model_version=model_version, inputs=[input1], outputs=[output1, output2, output3])
    res0 = response.as_numpy('output__0')
    res1 = response.as_numpy('output__1')
    res2 = response.as_numpy('output__2')
    # Print all outputs
    print(res0.shape if res0 is not None else "None0")
    print(res1.shape if res1 is not None else 'None1')
    print(res2.shape if res2 is not None else 'None2')  

    return [res0, res1, res2]


def inference_once(scale_img):
    tensor_img = scale_img.astype(np.float32)[:, :, :].transpose(2, 0, 1)

    input_t = tensor_img
    input_t = input_t/255.0
    
    def normalize(x):
        MEAN = np.array([0.485, 0.456, 0.406])
        STD = np.array([0.229, 0.224, 0.225])
        # x = x.transpose(-1, 0, 1)
        return (x - MEAN[:, None, None]) / STD[:, None, None]
    input_t = normalize(input_t)
    input_t = np.array([input_t]).astype("float32")
    # forward
    pred_global, pred_local, pred_fusion = model(input_t)
    # pred_global = pred_global.data.cpu().numpy()
    pred_global = gen_trimap_from_segmap_e2e(pred_global)
    pred_local = pred_local[0,0,:,:]
    pred_fusion = pred_fusion[0,0,:,:]
    print("Max:", np.max(pred_global), np.max(pred_local), np.max(pred_fusion))

    return pred_global, pred_local, pred_fusion

def inference_img(img, mode=""):   
    h, w, c = img.shape
    new_h = min(MAX_SIZE_H, h - (h % 32))
    new_w = min(MAX_SIZE_W, w - (w % 32))	
    if mode=='HYBRID':
        global_ratio = 1/4
        local_ratio = 1/2

        resize_h = int(h*global_ratio)
        resize_w = int(w*global_ratio)
        new_h = min(MAX_SIZE_H, resize_h - (resize_h % 32))
        new_w = min(MAX_SIZE_W, resize_w - (resize_w % 32))

        scale_img = resize(img,(new_h,new_w))*255.0
        pred_coutour_1, pred_retouching_1, pred_fusion_1 = inference_once(scale_img)
        pred_coutour_1 = resize(pred_coutour_1,(h,w))*255.0

        resize_h = int(h*local_ratio)
        resize_w = int(w*local_ratio)
        new_h = min(MAX_SIZE_H, resize_h - (resize_h % 32))
        new_w = min(MAX_SIZE_W, resize_w - (resize_w % 32))
        scale_img = resize(img,(new_h,new_w))*255.0
        pred_coutour_2, pred_retouching_2_, pred_fusion_2 = inference_once(scale_img)	
        pred_retouching_2 = pred_retouching_2_.copy()	
        pred_retouching_2 = resize(pred_retouching_2,(h,w))

        pred_fusion = get_masked_local_from_global_test(pred_coutour_1, pred_retouching_2)
        print("Max pred fusion:{} * {} => {}".format(np.max(pred_coutour_1), np.max(pred_retouching_2), np.max(pred_fusion)))

        return pred_fusion
    else:
        resize_h = int(h/4)
        resize_w = int(w/4)
        new_h = min(MAX_SIZE_H, resize_h - (resize_h % 32))
        new_w = min(MAX_SIZE_W, resize_w - (resize_w % 32))
        scale_img = resize(img,(new_h,new_w))*255.0
        pred_global, pred_local, pred_fusion = inference_once(scale_img)
        pred_local = resize(pred_local,(h,w))
        pred_global = resize(pred_global,(h,w))*255.0
        pred_fusion = resize(pred_fusion,(h,w))
        print("Max:", np.max(pred_global), np.max(pred_local), np.max(pred_fusion))
        return pred_fusion

def run_inference(img, mode, newURL=url):
    global url
    url = newURL

    img = np.array(img)
    h, w, c = img.shape
    if min(h, w)>SHORTER_PATH_LIMITATION:
        if h>=w:
            new_w = SHORTER_PATH_LIMITATION
            new_h = int(SHORTER_PATH_LIMITATION*h/w)
            img = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
        else:
            new_h = SHORTER_PATH_LIMITATION
            new_w = int(SHORTER_PATH_LIMITATION*w/h)
            img = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
    predict = inference_img(img, mode)
    # create array of zeros with the same shape as the image
    mask = np.zeros(img.shape[:2], np.uint8)
    mask[predict>0.3] = 255
    predict = mask
    predict = cv2.resize(predict, (w, h), interpolation=cv2.INTER_LINEAR)
    return predict
    
def run_from_params():
    then = datetime.now()
    try:
        img = np.array(Image.open(options.image_path))
    except Exception as e:
        print(f'Error: {str(e)} | Name: {options.image_path}')
    predict = run_inference(img, options.mode)
    print("Final max: {} min: {}".format(np.max(predict), np.min(predict)))
    cv2.imwrite(os.path.join(options.output_dir, extract_pure_name(options.image_path.split("/")[-1].split(".")[0])+'.png'),predict.astype(np.uint8))
    now = datetime.now()
    print(f'Time: {now-then}')

if __name__ == '__main__':
    parser = build_parser()
    options = parser.parse_args()
    run_inference()

# docker run --gpus=all --rm -p8000:8000 -p8001:8001 -p8002:8002 -v ${PWD}/serving_models:/models nvcr.io/nvidia/tritonserver:22.02-pyt-python-py3 tritonserver --model-repository=/models --strict-model-config=false