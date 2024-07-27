import sys
import os
import numpy as np
import onnxruntime as ort
import torchvision.transforms as transforms

original_argv = sys.argv.copy()
sys.argv = sys.argv[:1]  # Keep only the script name

from PIL import Image
import io
from image_style_model.models import create_model
from image_style_model.options.test_options import TestOptions
import os

IMAGE_SIZE = 1024
model_dir = "serving_models"

def load_model(url, model_name):
    """Load ONNX model from a URL."""
    # Simulate loading from URL; in real cases, download the model and load it
    session = ort.InferenceSession(f"{url}{model_name}.onnx")
    return session

from PIL import Image

def normalize(image):
    MEAN = 255 * np.array([0.5, 0.5, 0.5])
    STD = 255 * np.array([0.5, 0.5, 0.5])
    x = np.array(image)
    x = x.transpose(-1, 1, 0)
    x = (x - MEAN[:, None, None]) / STD[:, None, None]
    return x

def preprocess_image(image, size=IMAGE_SIZE):
    # Resize
    image = image.resize((size, int(size*(3/4))), Image.LANCZOS)
    
    # Convert to numpy array and normalize to [0, 1]
    # img_array = np.array(image).astype(np.float32) / 255.0
    
    # Normalize
    img_array = normalize(np.array(image))
    
    # Transpose from (H, W, C) to (C, H, W)
    # img_array = img_array.transpose(2, 0, 1)
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    # convert to float32
    img_array = img_array.astype(np.float32)
    
    return img_array

def postprocess_image(array):
    # Remove batch dimension
    array = np.squeeze(array, axis=0)
    
    # Denormalize from [-1, 1] to [0, 1]
    array = (array + 1) / 2
    
    # Transpose from (C, H, W) to (H, W, C)
    array = array.transpose(-1, 1, 0)
    
    # Convert to uint8
    # img_array = (array).astype(np.uint8)
    img_array = (array * 255).astype(np.uint8)
    
    # Convert to PIL Image
    return Image.fromarray(img_array)

def image_style_transfer(style_img, content_img, IMAGE_SIZE=IMAGE_SIZE):
    # Process style image
    style_tensor = preprocess_image(style_img)

    
    content_tensor = preprocess_image(content_img)

    # Prepare input data

    # model.set_input(data)

    # Run inference
    # model.test()

    # Get results and postprocess
    # result = model.get_current_visuals()['fake_B']
    
    # ONNX
    netAE = load_model(model_dir, "/netAE") # A as first input, B as second input
    netDec_B = load_model(model_dir, "/netDec_B")
    AEinputs = {netAE.get_inputs()[0].name: content_tensor, netAE.get_inputs()[1].name: style_tensor}
    real_A_feat = netAE.run(None, AEinputs)
    netDec_Binputs = {netDec_B.get_inputs()[0].name: real_A_feat[0]}
    result = netDec_B.run(None, netDec_Binputs)[0]
    styled_img = postprocess_image(result)
    styled_img = styled_img.resize(content_img.size)
    style_img = np.array(styled_img)

    return style_img

