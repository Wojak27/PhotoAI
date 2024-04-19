# FROM nvcr.io/nvidia/tritonserver:23.04-py3
# Build this image with:
# ./compose.py --backend onnxruntime --repoagent checksum 
# using the r23.01 repo of nvidias triton inference server
FROM tritonserver:latest
# IF want to use version 1 of cloud run, use 20.04 because of the Ubuntu 18.04 and onnxruntime not supporting older versions of Ubuntu (cloud run 1 runs on Ubuntu 18.04 or older)
# FROM nvcr.io/nvidia/tritonserver:23.04-py3
# https://github.com/triton-inference-server/server/issues/4504
WORKDIR /app
# RUN wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2004/x86_64/cuda-keyring_1.0-1_all.deb
# RUN dpkg -i cuda-keyring_1.0-1_all.deb
RUN apt update && apt install -y \
    build-essential \
    python3 python3-dev \
    imagemagick \
    netcat \
    potrace \
    curl \
    git
RUN apt-get install ffmpeg libsm6 libxext6  -y
RUN apt-get install -y gperf libgoogle-perftools-dev 

RUN curl -O https://bootstrap.pypa.io/get-pip.py && \
    python3 get-pip.py
COPY requirements.txt requirements.txt
RUN pip install -r requirements.txt
COPY . .

EXPOSE 5000
COPY cloudrun.fix.sh cloudrun.fix.sh
RUN pip install -r requirements.txt
# This is a dummy entrypoint.
ENTRYPOINT ["./cloudrun.fix.sh"]
