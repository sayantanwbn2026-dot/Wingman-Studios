#!/bin/bash
# The whole film: picture, score, MP4. Stop and restart whenever you like; finished frames are kept.
#   JOBS=4 ./render.sh        about half an hour on four cores, no graphics card needed
set -euo pipefail; cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-$(npm root -g)} SKIP=1; PY=${PY:-python3}
mkdir -p out/frames; node events.mjs; (cd audio && "$PY" score.py)
# slowest scenes first, so the workers finish together
{ seq 570 30 930; seq 0 30 540; seq 960 30 1170; } | awk '{print $1, $1+30}' | xargs -P "${JOBS:-$(nproc)}" -n 2 node render.mjs range out/frames
./encode.sh
