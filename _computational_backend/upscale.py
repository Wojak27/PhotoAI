import os
import requests
from io import BytesIO
from PIL import Image
import pdfkit
from flask import Flask, request, make_response, jsonify
from firebase_admin import credentials, storage, initialize_app
import urllib.parse
import tempfile
import subprocess


@app.route('/upscale', methods=['POST'])
def upscale_image():
    # Get the request data
    if 'image' not in request.files:
        return make_response(jsonify({'error': 'Missing "image" parameter'}), 400)
    if 'projectID' not in request.form:
        return make_response(jsonify({'error': 'Missing "projectID" parameter'}), 400)
    if 'img_name' not in request.form:
        return make_response(jsonify({'error': 'Missing "img_name" parameter'}), 400)

    image_file = request.files['image']
    project_id = request.form['projectID']
    image_name = request.form['img_name']

    # Upscale the image
    image = Image.open(image_file)
    upscaled_image = upscale(image)

    # Upload the upscaled image to Firebase Storage
    bucket = storage.bucket()
    blob = bucket.blob(f'user_projects/{project_id}/{image_name}')
    blob.upload_from_file(upscaled_image, content_type='image/png')

    # Return the URL of the upscaled image
    url = blob.public_url
    return make_response(jsonify({'resurl': url}), 200)
