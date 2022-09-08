#!/bin/bash
cd firebase_backend/functions && npm run dev &
cd computational_backend && docker-compose up --build -d 