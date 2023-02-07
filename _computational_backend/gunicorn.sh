#!/bin/sh
gunicorn --chdir /app app:app --max-requests 2 --workers 2 --worker-class gevent --threads 2 -b 0.0.0.0:5000 --log-level debug --reload --graceful-timeout 60 --timeout 60