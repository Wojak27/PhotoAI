from email.policy import strict
from onnx_tf.backend import prepare
from PIL import Image
import torch
import cv2
import argparse
import numpy as np
from tqdm import tqdm
from PIL import Image
from skimage.transform import resize
from torchvision import transforms
import logging
import json

from config import *
from util import *
from evaluate import *
from network.AimNet import AimNet
from torch.onnx import OperatorExportTypes


from onnx2keras import onnx_to_keras
import torch
import onnx
import io
import logging

def get_args():
    	# Statement of args
	# --cude: use cude or not
	# --model_path: pretrained model path
	# --test_choice: [HYBRID/RESIZE] test strategy choices
	# --dataset_choice: [AIM_500/SAMPLES] test dataset choices
	# --test_result_dir: path to save predict results
	# --logname: name of the logging file

	parser = argparse.ArgumentParser(description='PyTorch Super Res Example')
	parser.add_argument('--cuda', action='store_true', help='use cuda?')
	parser.add_argument('--model_path', type=str, default='/app/models/pretrained/aimnet_pretrained_matting.pth', required=False, help="path of model to use")
	args = parser.parse_args()
	return args

args = get_args()

def convertAIMtoPT():
    model = AimNet()
    print("Before")
    for name, param in model.named_parameters():
        print(name, param.requires_grad)
    for param in model.parameters():
        param.requires_grad = False 
    print("After")
    for name, param in model.named_parameters():
        print(name, param.requires_grad)
    if torch.cuda.device_count()==0:
        print(f'Running on CPU...')
        args.cuda = False
        ckpt = torch.load(args.model_path,map_location=torch.device('cpu'))
    else:
        print(f'Running on GPU with CUDA as {args.cuda}...')
        ckpt = torch.load(args.model_path,map_location=torch.device('cpu'))
    model.load_state_dict(ckpt['state_dict'], strict=True)
    if args.cuda:
        model = model.cuda()

    # set the model to inference mode 
    model.eval()
    print("After eval")
    for name, param in model.named_parameters():
        print(name, param.requires_grad)

    # Let's create a dummy input tensor  
    dummy_input = torch.rand(1, 3,1024,1024, requires_grad=False)  
    class Net(nn.Module):
        def __init__(self):
            super(Net, self).__init__()
            torch.cuda.empty_cache()
            self.model = model

        def forward(self, x):
            return model(x)
    
    n = Net()
    traced = torch.jit.trace(n.forward,dummy_input)
    traced.save("model.pt")
    print(" ") 
    print('Model has been converted to .pt') 

if __name__ == '__main__':
    convertAIMtoPT()
