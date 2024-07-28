import numpy as np
import cv2
from util.consts import *
from util.constants import *
import hmac
import hashlib
import base64


class HelperFunctions:

    def __init__(self):
        pass


    def upload_project_file_to_firestorage(self, filename, bucket,projectID, app, mode="bg", crypto_name=None):
        app.logger.info("Uploading file to firestorage")
        path = userProjects if (projectID.split("_")[1].find("bg") != -1) else adminInspirations
        app.logger.info("Mode: {} path: {} split:{}".format(mode,path, projectID.split("_")[1]))
        tries = 0
        while tries < 3:
            try:
                if crypto_name is not None:
                    blob = bucket.blob(path + "/" + projectID + "/"+ crypto_name)
                else:
                    blob = bucket.blob(path + "/" + projectID + "/"+ filename)
                blob.upload_from_filename(filename, timeout=300)
                blob.make_public()
                blob.temporary_hold = False
                blob.patch()
                app.logger.info("File {} uploaded to (public path) {}".format(filename, blob.public_url))
                app.logger.info("File {} uploaded to (path) {}".format(filename, blob.path))
                path = blob.public_url.replace("/"+storageBucketName+"/", "/image/")
                path = "/image/"+path.split("/image/")[1]
                app.logger.info("File {} uploaded to (result path) {}".format(filename, path))
                break
            except:
                if tries == 2:
                    app.logger.info("Failed to upload file to firestorage")
                    path = None
                    break
                tries += 1
                app.logger.info("Failed to upload file to firestorage, retrying"+ str(tries))
        return path
    
    def upload_style_example_to_firestorage(self, filename, bucket,styleID, app, crypto_name=None):
        app.logger.info("Uploading file to firestorage")
        publicURL = styleExampleImages
        tries = 0
        while tries < 3:
            try:
                firebasePath = publicURL + "/" + styleID + "/"+ filename
                if crypto_name is not None:
                    firebasePath = publicURL + "/" + styleID + "/"+ crypto_name
                blob = bucket.blob(firebasePath)
                blob.upload_from_filename(filename, timeout=300)
                blob.make_public()
                blob.temporary_hold = False
                blob.patch()
                app.logger.info("File {} uploaded to (public path) {}".format(filename, blob.public_url))
                app.logger.info("File {} uploaded to (path) {}".format(filename, blob.path))
                publicURL = blob.public_url.replace("/"+storageBucketName+"/", "/image/")
                publicURL = "/image/"+publicURL.split("/image/")[1]
                app.logger.info("File {} uploaded to (result path) {}".format(filename, publicURL))
                break
            except:
                if tries == 2:
                    app.logger.info("Failed to upload file to firestorage")
                    publicURL = None
                    break
                tries += 1
                app.logger.info("Failed to upload file to firestorage, retrying"+ str(tries))
        return publicURL, firebasePath

    def toBGR(self, img):
        imgpost = np.copy(img)
        # rgb to bgr
        imgpost = imgpost[...,::-1]
        return imgpost

    def toRGB(self, img):
        imgpre = np.copy(img)
        # bgr to rgb
        imgpre = imgpre[...,::-1]
        return imgpre

    def resizeImages(self, styled, original):
        dim = (styled.shape[1], styled.shape[0])
        original = cv2.resize(original, dim, interpolation = cv2.INTER_AREA)
        return [original, styled]



    def convert_to_original_colors(self, content_img, stylized_img, app, color_convert_type='yuv'):
        app.logger.info("Original content  shape: {}".format(str(content_img.shape)))
        app.logger.info("Stylized image  shape: {}".format(str(stylized_img.shape)))
        content_img = content_img.astype(np.float32)
        stylized_img = stylized_img.astype(np.float32)
        # choices=['yuv', 'ycrcb', 'luv', 'lab']
        content_img, stylized_img = self.resizeImages(stylized_img, content_img)
        content_img  = self.toBGR(content_img)
        stylized_img = self.toBGR(stylized_img)
        if color_convert_type == 'yuv':
            cvt_type = cv2.COLOR_BGR2YUV
            inv_cvt_type = cv2.COLOR_YUV2BGR
        elif color_convert_type == 'ycrcb':
            cvt_type = cv2.COLOR_BGR2YCR_CB
            inv_cvt_type = cv2.COLOR_YCR_CB2BGR
        elif color_convert_type == 'luv':
            cvt_type = cv2.COLOR_BGR2LUV
            inv_cvt_type = cv2.COLOR_LUV2BGR
        elif color_convert_type == 'lab':
            cvt_type = cv2.COLOR_BGR2LAB
            inv_cvt_type = cv2.COLOR_LAB2BGR
        app.logger.info("Stylized after reshape.{}".format(stylized_img.shape))
        app.logger.info("Content after reshape: {}".format(content_img.shape))
        try:
            content_cvt = cv2.cvtColor(content_img, cvt_type)
            stylized_cvt = cv2.cvtColor(stylized_img, cvt_type)
            app.logger.info("Stylized shape {}".format(stylized_cvt.shape))
            app.logger.info("Content shape {}".format(content_cvt.shape))
            c1, _, _ = cv2.split(stylized_cvt)
            _, c2, c3 = cv2.split(content_cvt)
            merged = cv2.merge((c1, c2, c3))
            dst = cv2.cvtColor(merged, inv_cvt_type).astype(np.float32)
            dst = self.toRGB(dst)
            return dst
        except Exception as e:
            app.logger.info("Error in color conversion {}".format(str(e)))
            return False

    def encryptValue(self, value):
        """
        Encrypts a value using a key
        """
        signature = hmac.new(b'2OJB:#bc{8yNIUq', msg=value.encode('utf-8'), digestmod=hashlib.sha256).digest()
        signature = base64.b64encode(signature).decode()
        signature = signature.replace('=', '')
        signature = signature.replace('+', '-')
        signature = signature.replace('/', '_')
        return signature