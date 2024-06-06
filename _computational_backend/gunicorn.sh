#!/bin/sh
gunicorn --chdir /app app:app --max-requests 16 --workers 12 --worker-class gevent --threads 4 -b 0.0.0.0:5000 --graceful-timeout 60 --timeout 60
# gunicorn --chdir /app app:app --max-requests 12 --workers 4 --worker-class sync --threads 4 -b 0.0.0.0:5000 --graceful-timeout 60 --timeout 60