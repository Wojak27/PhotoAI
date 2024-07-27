#!/bin/bash
# Usage: ./script.sh /path/to/image.jpg repeat_count

# Function to send a styled request and measure response time
send_styled_request() {
  local style=$1
  local start_time=$(date +%s%N)
  local response=$(curl --location --request POST 'localhost:5000/predict' \
  --form "projectID=\"nonesadasd_bg\"" \
  --form "image=@\"$image_path\"" \
  --form "style_image=@\"$image_path\"" \
  --form 'mode="s_bg"' \
  --form "params=\"{\\\"style\\\":\\\"$style\\\"}\"" \
  --silent)
  local end_time=$(date +%s%N)
  local duration=$((end_time - start_time))
  echo "Response for style $style: $response"
  milliseconds=$((duration / 1000000))
  echo "Response time for style $style: $milliseconds milliseconds"
}

# Function to perform cleanup
cleanup() {
  echo "Cleaning up..."
  gcloud config set project artsifai-dev
  gsutil -m rm -r gs://artsifai-dev.appspot.com/userFiles/userProjects/nonesadasd_bg
  echo "Cleanup done"
}

# Main execution
if [ "$#" -ne 2 ]; then
  echo "Usage: $0 /path/to/image.jpg repeat_count"
  exit 1
fi

image_path="$1"
repeat_count="$2"
max_parallel=16
styles=("midas_small" "painting" "mosaic_glass" "style_image")
total_time=0
total_requests=0

# Start total test timer
test_start_time=$(date +%s)

for ((n=1; n<=repeat_count; n++)); do
  for style in "${styles[@]}"; do
    ((i=i%max_parallel))
    ((i++==0)) && wait
    send_styled_request "$style"
    ((total_requests++))
  done
done

wait # Wait for all background processes to finish
cleanup

# End total test timer
test_end_time=$(date +%s)

# Display total test running time
total_test_time=$((test_end_time - test_start_time))
echo "Total test running time: $total_test_time seconds"
echo "Number requests: " $total_requests " total set: " $repeat_count

# Final
# Using docker with 4 max-requests, 8cpu 4ram
# 94s for 30 requests and 12 in parallell  and 2 workers UPDATED Greenlet
# 87s for 30 requests and 12 in parallell  and 12 workers UPDATED Greenlet
# 92s for 30 requests and 16 in parallell  and 16 workers UPDATED Greenlet
# 88s for 30 requests and 16 in parallell  and 8 workers UPDATED Greenlet
# 88s for 30 requests and 16 in parallell  and 12 workers UPDATED Greenlet

# Meinheld server
# Using docker with 12 max-requests, 4 threads
# 88s for 30 requests and 10 in parallell  and 4 workers
# 91s for 30 requests and 10 in parallell and 8 workers
# 93s for 30 requests and 10 in parallell  and 2 workers

# Gevent server, Meinheld
# 90s for 30 requests and 10 in parallell  and 4 workers UPDATED Greenlet

# Gevent server, Meinheld 16 cpu 4gb ram
# 82s for 30 requests and 10 in parallell  and 4 workers UPDATED Greenlet

# Gevent server, Meinheld 16 cpu 2gb ram
# 59s for 30 requests and 12 in parallell  and 12 workers UPDATED Greenlet # not all returned status 200
# 33s for 30 requests and 24 in parallell  and 12 workers UPDATED Greenlet  # not all returned status 200
# 39s for 30 requests and 36 in parallell  and 12 workers UPDATED Greenlet  # not all returned status 200

# Gevent server, Meinheld 16 cpu 4gb ram
# 84s for 30 requests and 36 in parallell  and 12 workers UPDATED Greenlet

# Gevent server, Meinheld 4 cpu 4gb ram
# 114s for 30 requests and 10 in parallell  and 4 workers UPDATED Greenlet
# 118s for 30 requests and 4 in parallell  and 4 workers UPDATED Greenlet

# Flask server
# Using docker with 12 max-requests, 4 threads
# 91s for 30 requests and 10 in parallell  and 4 workers
# 89s for 30 requests and 10 in parallell and 8 workers

# sync server
# Using docker with 12 max-requests, 4 threads
# 92s for 30 requests and 10 in parallell  and 4 workers
# 91s for 30 requests and 10 in parallell  and 4 workers UPDATED Greenlet