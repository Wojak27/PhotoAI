#!/bin/bash
cd _firebase_backend/functions && npm run dev &
cd _computational_backend && docker-compose up --build -d 