1. git pull triton_server repository (https://github.com/triton-inference-server/server/tree/v2.30.0)
2. git checkout tags/v2.33.0 -b mine_v
3. go into the repo and run ./compose.py --backend onnxruntime --repoagent checksum 
