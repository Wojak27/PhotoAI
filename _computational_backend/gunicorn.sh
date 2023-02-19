#!/bin/sh
gunicorn --chdir /app app:app --max-requests 8 --workers 8 --worker-class gevent --threads 4 -b 0.0.0.0:5000 --graceful-timeout 60 --timeout 60