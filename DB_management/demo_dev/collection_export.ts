import { exec } from 'child_process';
import * as fs from 'fs';
import * as admin from 'firebase-admin';

// Define your Google Cloud Storage bucket names
const FS_BUCKET_A = 'firestore-artsifai-prod-backups'; // Replace with your actual bucket A name
const FS_BUCKET_B = 'firestore_transfer_from_demo';   // Replace with your actual bucket B name for the new project
const FS_NEW_PROJECT_ID = 'artsifai-dev';              // Replace with your new Firestore project ID

function executeCommand(command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(`Error: ${error.message}`);
        return;
      }
      if (stderr) {
        reject(`Stderr: ${stderr}`);
        return;
      }
      resolve(stdout.trim());
    });
  });
}

async function runBashCommands() {
  try {
    // Fetch the latest export directory name from Bucket A
    const exportNameCommand = `gsutil ls gs://${FS_BUCKET_A}/ | grep -Eo '2023-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}_[0-9]+' | sort | tail -n 1`;
    const EXPORT_NAME = await executeCommand(exportNameCommand);

    // Copy exported data from Bucket A to Bucket B
    console.log('Copying data from Bucket A to Bucket B...');
    const copyCommand = `gsutil -m cp -r gs://${FS_BUCKET_A}/${EXPORT_NAME} gs://${FS_BUCKET_B}/${EXPORT_NAME}`;
    await executeCommand(copyCommand);

    // Import the data into the new Firestore project
    console.log('Importing data into the new Firestore project...');
    const importCommand = `gcloud firestore import gs://${FS_BUCKET_B}/${EXPORT_NAME} --project=${FS_NEW_PROJECT_ID}`;
    await executeCommand(importCommand);

    console.log('Operation completed.');
  } catch (error) {
    console.error(error);
  }
}



// Add your existing backupFirestore function here
// ...
const db = admin.firestore();

const collectionsToBackup = ['collection1', 'collection2']; // Replace with your collection names

async function backupCollection(collectionName: string) {
  const snapshot = await db.collection(collectionName).get();
  const collectionData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  
  const fileName = `${collectionName}.json`;
  fs.writeFileSync(fileName, JSON.stringify(collectionData, null, 2));
  console.log(`Collection ${collectionName} backed up.`);
}

async function backupFirestore() {
  for (const collection of collectionsToBackup) {
    await backupCollection(collection);
  }
  console.log('All specified collections have been backed up.');
}

// Call the backupFirestore function and then the runBashCommands function
backupFirestore()
  .then(runBashCommands)
  .catch(console.error);
