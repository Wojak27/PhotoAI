#!/bin/bash

# Set the Firebase project to the original project
ORIGINAL_PROJECT_ID="artsifai-demo"  # Replace with your original Firebase project ID
firebase use $ORIGINAL_PROJECT_ID

# Compile TypeScript to JavaScript
npx tsc collection_export.ts

# Run the compiled JavaScript file
node collection_export.js
