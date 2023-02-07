#!/bin/bash 

echo "cleaning up"
gcloud config set project artsifai-dev
gsutil -m rm -r gs://artsifai-dev.appspot.com/userFiles/userProjects/nonesadasd_bg
echo "done"


done