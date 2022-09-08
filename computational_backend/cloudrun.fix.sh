#!/bin/bash
  
# turn on bash's job control
set -m
  
# Start the primary process and put it in the background
/opt/tritonserver/bin/tritonserver  --model-repository=/app/serving_models --exit-timeout-secs=1200 --backend-config=tensorflow,version=2 --backend-config=pytorch,PYTORCH_NO_CUDA_MEMORY_CACHING=1 --backend-config=pytorch,PYTORCH_CUDA_ALLOC_CONF=max_split_size_mb:5 --backend-config=pytorch,CUDA_LAUNCH_BLOCKING=1 --backend-config=pytorch,torch.backends.cuda.cufft_plan_cache.max_size=10 &
while ! echo exit | nc localhost 8001; do sleep 1; done
# Start the helper process
python3 app.py
  
# the my_helper_process might need to know how to wait on the
# primary process to start before it does its work and returns
  
  
# now we bring the primary process back into the foreground
# and leave it there
fg %1