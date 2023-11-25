#!/bin/bash

# Set your Google Cloud project IDs
FS_ORIGINAL_PROJECT_ID="artsifai-prod"
FS_NEW_PROJECT_ID="artsifai-demo"

# Set the name of the bucket where the export will be stored in the original project
FS_BUCKET_A="firestore-artsifai-prod-backups"  # Replace with your actual bucket A name

# Generate a timestamp for naming the export
EXPORT_DATE=$(date +"%Y-%m-%dT%H:%M:%S")
EXPORT_NAME="$EXPORT_DATE"_Backup

# Step 1: Export Firestore data from the original project to Bucket A using the timestamp
echo "Exporting Firestore data from the original project..."
gcloud firestore export gs://$FS_BUCKET_A/$EXPORT_NAME --project=$FS_ORIGINAL_PROJECT_ID

# Wait a few seconds for the export operation to fully initialize and get the directory name
sleep 10  # Adjust the sleep duration as necessary

# Fetch the latest export directory name from the bucket (assuming the latest is the correct one)
EXPORT_NAME=$(gsutil ls gs://$FS_BUCKET_A/ | grep -Eo '2023-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}_[0-9]+' | sort | tail -n 1)

# Step 2: Copy exported data from Bucket A to the new project's Firestore bucket
# Set the name of the bucket in the new project where the data will be imported
FS_BUCKET_B="firestore_transfer_from_prod"  # Replace with your actual bucket B name for the new project

echo "Copying data from Bucket A to Bucket B..."
gsutil -m cp -r gs://$FS_BUCKET_A/$EXPORT_NAME gs://$FS_BUCKET_B/$EXPORT_NAME

# Step 3: Import the data into the new project's Firestore
echo "Importing data into the new Firestore project..."
gcloud firestore import gs://$FS_BUCKET_B/$EXPORT_NAME --project=$FS_NEW_PROJECT_ID

echo "Operation completed."
