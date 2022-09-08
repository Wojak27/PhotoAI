import cv2
from enum import Enum

class Model(Enum):
    ESPCN = "ESPCN"
    FSRCNN = "FSRCNN"
    LapSRN = "LapSRN"
    EDSR = "EDSR"

def use_upscaling_x4(image, model_name=Model.EDSR):
    if(model_name == Model.EDSR):
        return upscale_x4_EDSR(image)
    elif(model_name == Model.ESPCN):
        return upscale_x4_ESPCN(image)
    elif(model_name == Model.FSRCNN):
        return upscale_x4_FSRCNN(image)
    elif(model_name == Model.LapSRN):
        return upscale_x4_LapSRN(image)
    else:
        return None

def use_upscaling_x8(image, model_name="LapSRN"):
    if(model_name == "LapSRN"):
        return upscale_x8_LapSRN(image)
    else:
        return None

def upscale_x4_EDSR(img):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()

    path = "upscaling_models/EDSR_x4.pb"

    sr.readModel(path)

    sr.setModel("edsr",4)

    result = sr.upsample(img)
    return result

def upscale_x4_ESPCN(img):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()

    path = "upscaling_models/ESPCN_x4.pb"

    sr.readModel(path)

    sr.setModel("espcn",4)

    result = sr.upsample(img)
    return result

def upscale_x4_FSRCNN(img):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()

    path = "upscaling_models/FSRCNN_x4.pb"

    sr.readModel(path)

    sr.setModel("fsrcnn",4)

    result = sr.upsample(img)
    return result

def upscale_x4_LapSRN(img):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()

    path = "upscaling_models/LapSRN_x4.pb"

    sr.readModel(path)

    sr.setModel("lapsrn",4)

    result = sr.upsample(img)
    return result

def upscale_x8_LapSRN(img):
    sr = cv2.dnn_superres.DnnSuperResImpl_create()

    path = "upscaling_models/LapSRN_x8.pb"

    sr.readModel(path)

    sr.setModel("lapsrn",8)

    result = sr.upsample(img)
    return result
    