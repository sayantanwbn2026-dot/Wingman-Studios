#!/bin/bash
# The whole film: picture, score, MP4. Stop and restart whenever you like; finished frames are kept.
#   JOBS=4 ./render.sh                       4K, 60 fps: about an hour and a half on four cores, no graphics card needed
#   FW=1920 FH=1080 ./render.sh              a quarter of the pixels, a quarter of the time
set -euo pipefail; cd "$(dirname "$0")"
export NODE_PATH=${NODE_PATH:-$(npm root -g)} SKIP=1 LP=1 FW=${FW:-3840} FH=${FH:-2160}; PY=${PY:-python3}
mkdir -p out/frames; [ -n "${PICTURE_ONLY:-}" ] || { node events.mjs; (cd audio && "$PY" score.py); }
# slowest scenes first, so the workers finish together
{ seq 780 20 1240; seq 340 20 760; seq 1260 20 1420; seq 0 20 320; seq 1440 20 1780; } | awk '{print $1, $1+20}' | xargs -P "${JOBS:-$(nproc)}" -n 2 node render.mjs range out/frames
[ -n "${PICTURE_ONLY:-}" ] || ./encode.sh
