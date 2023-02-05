#!/bin/sh
gunicorn --chdir /app app:app --max-requests 1 --workers 4 --worker-class gevent --threads 4 -b 0.0.0.0:5000 --log-level debug --reload --graceful-timeout 60 --timeout 60