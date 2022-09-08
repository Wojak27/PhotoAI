import os
from argparse import ArgumentParser
import tensorflow as tf
import src.transform as transform


def build_parser():
    parser = ArgumentParser()
    parser.add_argument('--checkpoint-dir', type=str,
                        dest='trained_checkpoint_prefix', help='dir to save checkpoint in',
                        metavar='CHECKPOINT_DIR', required=True)


    parser.add_argument('--output-path', type=str,
                        dest='output_path', help='path to training images folder',
                        metavar='TRAIN_PATH', default="models/")
    
    parser.add_argument('--model-name', type=str,
                        dest='model_name', help='model name to save',
                        metavar='MODEL_NAME', required=True)

    parser.add_argument('--model-version', type=str,
                        dest='model_version', help='model version to save',
                        metavar='MODEL_VERSION', required=True)

    return parser


parser = build_parser()
options = parser.parse_args()

export_dir = os.path.join(options.output_path, options.model_name + "/"+options.model_version,)


graph = tf.compat.v1.Graph()
with tf.compat.v1.Session(graph=graph) as sess:
    # Restore from checkpoint

    inputs = tf.compat.v1.placeholder(tf.compat.v1.float32, name="input_image", shape=[1, None, None, 3])
    preds = transform.net(inputs)
    saver = tf.compat.v1.train.Saver()
    if os.path.isdir(options.trained_checkpoint_prefix):
        ckpt = tf.compat.v1.train.get_checkpoint_state(options.trained_checkpoint_prefix)
        if ckpt and ckpt.model_checkpoint_path:
            saver.restore(sess, ckpt.model_checkpoint_path)
        else:
            raise Exception("No checkpoint found...")
    else:
        saver.restore(sess, options.trained_checkpoint_prefix)

    #loader = tf.compat.v1.train.import_meta_graph(options.trained_checkpoint_prefix+".meta")
    #loader.restore(sess, options.trained_checkpoint_prefix)
    # Export checkpoint to SavedModel
    builder = tf.compat.v1.saved_model.builder.SavedModelBuilder(export_dir)

    print(preds)
    output = tf.compat.v1.identity(preds, name='output_node')
    prediction_signature = tf.compat.v1.saved_model.signature_def_utils.predict_signature_def({"input": inputs}, {"output":output})
    builder.add_meta_graph_and_variables(sess,
                                         [tf.compat.v1.saved_model.SERVING],
                                         signature_def_map={"serving_default":prediction_signature})
    builder.save()                