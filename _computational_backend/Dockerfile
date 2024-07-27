# Stage 1: Build stage
# for CPU:
# FROM python:3.8-slim as builder
# for GPU:
FROM pytorch/pytorch:1.11.0-cuda11.3-cudnn8-runtime as builder
WORKDIR /app

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Install system dependencies
# Add libgl1-mesa-glx for OpenCV's libGL dependency
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsm6 \
    libxext6 \
    libssl-dev \
    libffi-dev \
    build-essential \
    libglib2.0-0 \
    libgl1-mesa-glx \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir --user -r requirements.txt

RUN pip install --no-cache-dir --user  \
    Pillow==8.3.1 \
    python-multipart==0.0.5 \
    opencv-python-headless \
    pytz \
    PyYAML \
    scikit-image \
    dill \
    oauth2client>=4.0.0 \
    future \
    dominate>=2.4.0 \
    visdom>=0.1.8.8 \
    packaging \
    GPUtil>=1.4.0 \
    scipy \
    kornia

# Explicitly install gunicorn
RUN pip install --no-cache-dir --user gunicorn

# Copy your application files
COPY util/ ./util/
COPY serving_models/ ./serving_models/
COPY app.py gunicorn.sh *.json _version.py ./

# Stage 2: Final stage
FROM pytorch/pytorch:1.11.0-cuda11.3-cudnn8-runtime
WORKDIR /app

# Copy only the necessary binaries and libraries from the builder stage
COPY --from=builder /root/.local /root/.local
COPY --from=builder /app /app

# Set environment path to include user binaries
ENV PATH=/root/.local/bin:$PATH
RUN apt-get update && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 && rm -rf /var/lib/apt/lists/*

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Expose the port your app runs on
EXPOSE 5000

# Verify gunicorn installation
RUN which gunicorn
RUN ls -l /root/.local/bin/gunicorn

# Use the same entrypoint as before
ENTRYPOINT ["./gunicorn.sh"]





# Build this image with:
# FROM python:3.8-slim
# # IF want to use version 1 of cloud run, use 20.04 because of the Ubuntu 18.04 and onnxruntime not supporting older versions of Ubuntu (cloud run 1 runs on Ubuntu 18.04 or older)
# WORKDIR /app

# # Set environment variables
# ENV PYTHONDONTWRITEBYTECODE 1
# ENV PYTHONUNBUFFERED 1

# RUN apt update && apt-get install ffmpeg libsm6 libxext6  -y --no-install-recommends

# COPY requirements.txt requirements.txt
# RUN pip install -r requirements.txt --no-cache-dir
# COPY util/ .
# COPY serving_models/ .
# COPY app.py gunicorn.sh *.json ./

# EXPOSE 5000
# # This is a dummy entrypoint.
# ENTRYPOINT ["./gunicorn.sh"]

