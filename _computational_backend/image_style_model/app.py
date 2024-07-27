import sys
import os
import numpy as np
import torchvision.transforms as transforms
original_argv = sys.argv.copy()
sys.argv = sys.argv[:1]  # Keep only the script name

from PIL import Image
import io
from image_style_model.models import create_model
from image_style_model.options.test_options import TestOptions
import os


# Initialize your model here
opt = TestOptions().parse()  # get test options
opt.num_threads = 4
opt.batch_size = 1
opt.serial_batches = True
opt.no_flip = True
opt.display_id = -1
opt.gpu_ids = [0]  

# Check if the checkpoint file exists
checkpoint_path = os.path.join(opt.checkpoints_dir, opt.name, 'latest_net_AE.pth')
if not os.path.exists(checkpoint_path):
    print(f"Warning: Checkpoint file not found at {checkpoint_path}")
    opt.continue_train = False
else:
    opt.continue_train = True

model = create_model(opt)
print("Model created and set up")
model.setup(opt)
model.eval()
print("Model set up")

# Restore original arguments
sys.argv = original_argv

IMAGE_SIZE = 1024

def preprocess_image(image, size=IMAGE_SIZE):
    transform = transforms.Compose([
        transforms.Resize((size, int(size*(3/4)))),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5])
    ])
    return transform(image).unsqueeze(0)

def postprocess_image(tensor):
    tensor = (tensor + 1) / 2
    tensor = tensor.squeeze(0).cpu().detach()
    return transforms.ToPILImage()(tensor)

def image_style_transfer(style_img, content_img, IMAGE_SIZE=IMAGE_SIZE):
    # Process style image
    style_tensor = preprocess_image(style_img)

    
    content_tensor = preprocess_image(content_img)

    # Prepare input data
    data = {
        'A': content_tensor, 
        'B': style_tensor, 
        'A_paths': ['dummy_path'], 
        'B_paths': ['dummy_path']
    }
    model.set_input(data)

    # Run inference
    model.test()

    # Get results and postprocess
    result = model.get_current_visuals()['fake_B']
    styled_img = postprocess_image(result)
    styled_img = styled_img.resize(content_img.size)
    style_img = np.array(styled_img)

    return style_img
