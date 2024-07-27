import torch
from .base_model import BaseModel
from . import net
import torch.nn as nn
from torch.nn import init

class CASTModel(BaseModel):
    """ This class implements CAST model.
    This code is inspired by DCLGAN
    """

    @staticmethod
    def modify_commandline_options(parser, is_train=True):
        """  Configures options specific for CAST """
        parser.add_argument('--CAST_mode', type=str, default="CAST", choices='CAST')
        parser.add_argument('--lambda_GAN_G_A', type=float, default=0.1, help='weight for GAN loss：GAN(G(Ic, Is))')
        parser.add_argument('--lambda_GAN_G_B', type=float, default=0.1, help='weight for GAN loss：GAN(G(Is, Ic))')

        parser.add_argument('--lambda_GAN_D_A', type=float, default=1.0, help='weight for GAN loss：GAN(G(Is, Ic))')
        parser.add_argument('--lambda_GAN_D_B', type=float, default=1.0, help='weight for GAN loss：GAN(G(Ic, Is))')
        
        parser.add_argument('--lambda_NCE_G', type=float, default=0.05, help='weight for NCE loss: NCE(G(Ic, Is), Is)')
        parser.add_argument('--lambda_NCE_D', type=float, default=1.0, help='weight for NCE loss: NCE(I, I+, I-)')
        
        parser.add_argument('--lambda_CYC', type=float, default=4.0, help='weight for l1 reconstructe loss:||Ic - G(G(Ic, Is),Ic)||')
        
        parser.add_argument('--nce_layers', type=str, default='0,1,2,3', help='compute NCE loss on which layers')

        parser.set_defaults(pool_size=0)  # no image pooling

        opt, _ = parser.parse_known_args()

        # Set default parameters for CAST.
        if opt.CAST_mode.lower() == "cast":
            pass
        else:
            raise ValueError(opt.CAST_mode)

        return parser

    def __init__(self, opt):
        BaseModel.__init__(self, opt)

        # specify the training losses you want to print out.
        # The training/test scripts will call <BaseModel.get_current_losses>
        self.loss_names = ['G']
        self.visual_names = ['real_A', 'fake_B', 'real_B']
        

        self.model_names = ['AE','Dec_B']

        # define networks 
        
        vgg = net.vgg
        vgg.load_state_dict(torch.load('image_style_model/models/vgg_normalised.pth'))
        vgg = nn.Sequential(*list(vgg.children())[:31]) 
        self.netAE = net.ADAIN_Encoder(vgg, self.gpu_ids)
        self.netDec_B = net.Decoder(self.gpu_ids)  
        init_net(self.netAE, 'normal', 0.02, self.gpu_ids)  
        init_net(self.netDec_B, 'normal', 0.02, self.gpu_ids)
        
        
        


    # Running
    def set_input(self, input):
        """Unpack input data from the dataloader and perform necessary pre-processing steps.
        Parameters:
            input (dict): include the data itself and its metadata information.
        The option 'direction' can be used to swap domain A and domain B.
        """
        AtoB = self.opt.direction == 'AtoB' # True
        self.real_A = input['A' if AtoB else 'B'].to(self.device)
        self.real_B = input['B' if AtoB else 'A'].to(self.device)
        self.image_paths = input['A_paths' if AtoB else 'B_paths']
        # Convert to onnx format
        self.netAE.eval()
        self.netDec_B.eval()

        # For netAE
        dummy_input_AE = torch.randn(1, 3, 256, 256).to(self.device)
        dynamic_axes_AE = {
            'input1': {0: 'batch_size', 2: 'height', 3: 'width'},
            'input2': {0: 'batch_size', 2: 'height', 3: 'width'},
            'output': {0: 'batch_size', 2: 'height', 3: 'width'}
        }

        torch.onnx.export(self.netAE, 
                        (dummy_input_AE, dummy_input_AE),
                        "netAE.onnx",
                        input_names=['input1', 'input2'],
                        output_names=['output'],
                        dynamic_axes=dynamic_axes_AE,
                        opset_version=11)

        # For netDec_B
        dummy_input_Dec_B = torch.randn(1, 512, 128, 96).to(self.device)
        dynamic_axes_Dec_B = {
            'input': {0: 'in_channels', 1: 'out_channels', 2: 'height', 3: 'width'},
            'output': {0: 'out_channels', 2: 'height', 3: 'width'}
        }

        torch.onnx.export(self.netDec_B,
                        dummy_input_Dec_B,
                        "netDec_B.onnx",
                        input_names=['input'],
                        output_names=['output'],
                        dynamic_axes=dynamic_axes_Dec_B,
                        opset_version=11)

    def forward(self):
        """Run forward pass; called by both functions <optimize_parameters> and <test>."""

        self.real_A_feat = self.netAE(self.real_A, self.real_B)  # G_A(A)
        self.fake_B = self.netDec_B(self.real_A_feat)

def init_weights(net, init_type='normal', init_gain=0.02):
    """Initialize network weights.

    Parameters:
        net (network)   -- network to be initialized
        init_type (str) -- the name of an initialization method: normal | xavier | kaiming | orthogonal
        init_gain (float)    -- scaling factor for normal, xavier and orthogonal.

    We use 'normal' in the original pix2pix and CycleGAN paper. But xavier and kaiming might
    work better for some applications. Feel free to try yourself.
    """
    def init_func(m):  # define the initialization function
        classname = m.__class__.__name__
        if hasattr(m, 'weight') and (classname.find('Conv') != -1 or classname.find('Linear') != -1):
            if init_type == 'normal':
                init.normal_(m.weight.data, 0.0, init_gain)
            elif init_type == 'xavier':
                init.xavier_normal_(m.weight.data, gain=init_gain)
            elif init_type == 'kaiming':
                init.kaiming_normal_(m.weight.data, a=0, mode='fan_in')
            elif init_type == 'orthogonal':
                init.orthogonal_(m.weight.data, gain=init_gain)
            else:
                raise NotImplementedError('initialization method [%s] is not implemented' % init_type)
            if hasattr(m, 'bias') and m.bias is not None:
                init.constant_(m.bias.data, 0.0)
        elif classname.find('BatchNorm2d') != -1:  # BatchNorm Layer's weight is not a matrix; only normal distribution applies.
            init.normal_(m.weight.data, 1.0, init_gain)
            init.constant_(m.bias.data, 0.0)

    print('initialize network with %s' % init_type)
    net.apply(init_func)  # apply the initialization function <init_func>


def init_net(net, init_type='normal', init_gain=0.02, gpu_ids=[]):
    """Initialize a network: 1. register CPU/GPU device (with multi-GPU support); 2. initialize the network weights
    Parameters:
        net (network)      -- the network to be initialized
        init_type (str)    -- the name of an initialization method: normal | xavier | kaiming | orthogonal
        gain (float)       -- scaling factor for normal, xavier and orthogonal.
        gpu_ids (int list) -- which GPUs the network runs on: e.g., 0,1,2

    Return an initialized network.
    """
    if len(gpu_ids) > 0:
        if torch.cuda.is_available():
            net.to(gpu_ids[0])
        else:
            net.to(torch.device('cpu'))
    init_weights(net, init_type, init_gain=init_gain)
    return net
