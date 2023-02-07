#!/bin/bash
  
# turn on bash's job control
set -m
  
# Start the primary process and put it in the background
/opt/tritonserver/bin/tritonserver  --model-repository=/app/serving_models --exit-timeout-secs=600 --disable-auto-complete-config --allow-gpu-metrics=false --allow-cpu-metrics=false --backend-config=onnxruntime,enable-global-threadpool=1 --backend-config=DTRITON_BUILD_ONNXRUNTIME_VERSION=1.13.1 --model-control-mode=explicit --backend-config=onnxruntime,intra_op_thread_count=0 --backend-config=onnxruntime,inter_op_thread_count=0 --backend-config=DTRITON_ENABLE_ONNXRUNTIME_OPENVINO=ON --backend-config=DTRITON_BUILD_ONNXRUNTIME_OPENVINO_VERSION=2022.1.0&
while ! echo exit | nc localhost 8001; do sleep 1; done
# Start the helper process
# python3 app.py
sh gunicorn.sh
  
# the my_helper_process might need to know how to wait on the
# primary process to start before it does its work and returns
  
  
# now we bring the primary process back into the foreground
# and leave it there
fg %1