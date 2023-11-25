#!/bin/bash

# Set your Google Cloud project IDs
FS_ORIGINAL_PROJECT_ID="artsifai-demo"
FS_NEW_PROJECT_ID="artsifai-dev"

# Set the name of the bucket where the export will be stored in the original project
FS_BUCKET_A="firestore-artsifai-demo-backups"  # Replace with your actual bucket A name
# The name of the export directory in Bucket A (replace [EXPORT_NAME] with the actual directory name)
EXPORT_NAME="2023-11-25T04:39:04_56709"  # Replace with the actual export name

# Step 1: Export Firestore data from the original project to Bucket A
echo "Exporting Firestore data from the original project..."
gcloud firestore export gs://$FS_BUCKET_A/$EXPORT_NAME --project=$FS_ORIGINAL_PROJECT_ID


# Step 2: Copy exported data from Bucket A to the new project's Firestore bucket
# Set the name of the bucket in the new project where the data will be imported
FS_BUCKET_B="firestore_transfer_from_demo"  # Replace with your actual bucket B name for the new project

echo "Copying data from Bucket A to Bucket B..."
gsutil -m cp -r gs://$FS_BUCKET_A/$EXPORT_NAME gs://$FS_BUCKET_B/$EXPORT_NAME

# Step 3: Import the data into the new project's Firestore
echo "Importing data into the new Firestore project..."
gcloud firestore import gs://$FS_BUCKET_B/$EXPORT_NAME --project=$FS_NEW_PROJECT_ID

echo "Operation completed."
