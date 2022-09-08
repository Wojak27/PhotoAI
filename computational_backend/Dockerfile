FROM nvcr.io/nvidia/tritonserver:22.03-py3
WORKDIR /app
RUN wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2004/x86_64/cuda-keyring_1.0-1_all.deb
RUN dpkg -i cuda-keyring_1.0-1_all.deb
RUN apt update && apt install -y \
    build-essential \
    python3 python3-dev \
    imagemagick \
    netcat \
    potrace \
    curl \
    git
RUN apt-get install ffmpeg libsm6 libxext6  -y

RUN curl -O https://bootstrap.pypa.io/get-pip.py && \
    python3 get-pip.py
COPY requirements.txt requirements.txt
RUN pip install -r requirements.txt
COPY . .

EXPOSE 5000
COPY cloudrun.fix.sh cloudrun.fix.sh
RUN pip install -r requirements.txt
# This is a dummy entrypoint.
CMD ./cloudrun.fix.sh
#ENTRYPOINT ["gunicorn", "--bind", "0.0.0.0:5000", "app:app", "--timeout", "120000"]
