#!/bin/bash

# Firebase Storage Copy
# Set your Firebase project storage bucket URLs
STORAGE_ORIGINAL_BUCKET="gs://artsifai-prod.appspot.com"
STORAGE_NEW_BUCKET="gs://artsifai-demo.appspot.com"

# Directories or files to copy in Storage
STORAGE_ITEMS_TO_COPY=("adminFiles")

# Loop through each directory/file and copy for Storage
for ITEM in "${STORAGE_ITEMS_TO_COPY[@]}"
do
   # Copy directory/file from the original bucket to the new bucket
   gsutil -m cp -r "$STORAGE_ORIGINAL_BUCKET/$ITEM" "$STORAGE_NEW_BUCKET"
done
