import os
import numpy as np
import cv2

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