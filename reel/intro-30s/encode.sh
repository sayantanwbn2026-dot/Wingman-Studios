#!/bin/bash
# Frames + score -> one MP4: 4K (3840x2160), 60 fps, exactly 30 seconds.
#   ./encode.sh                     the 4K master
#   SIZE=1920x1080 ./encode.sh out/small.mp4      a lighter copy, sampled down from the 4K frames
set -euo pipefail; cd "$(dirname "$0")"
FRAMES=${FRAMES:-out/frames}; SCORE=${SCORE:-audio/score.wav}; SIZE=${SIZE:-3840x2160}; OUT=${1:-out/wingman-studio-intro-30s-4k.mp4}
[ "$(ls "$FRAMES"/f?????.png | wc -l)" = 1800 ] || { echo "some of the 1800 frames are missing: run ./render.sh again"; exit 1; }
LEVEL=5.2; [ "$SIZE" = 3840x2160 ] || LEVEL=4.2
ffmpeg -y -v error -framerate 60 -i "$FRAMES/f%05d.png" -i "$SCORE" -frames:v 1800 \
  -vf "zscale=w=${SIZE%x*}:h=${SIZE#*x}:filter=lanczos:matrixin=gbr:rangein=full:matrix=709:range=limited:primariesin=709:primaries=709:transferin=709:transfer=709:dither=error_diffusion,format=yuv420p" \
  -c:v libx264 -preset "${PRESET:-medium}" -crf "${CRF:-16}" -maxrate "${MAXRATE:-90M}" -bufsize "${BUFSIZE:-120M}" -profile:v high -level "$LEVEL" -x264-params "aq-mode=3:deblock=-1,-1:keyint=120:rc-lookahead=40" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,avg_frame_rate,nb_frames,sample_rate -of default=nw=1 "$OUT"
