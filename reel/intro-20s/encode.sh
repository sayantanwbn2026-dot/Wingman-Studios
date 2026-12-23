#!/bin/bash
# Frames + score → one MP4: 1080p, 60 fps, exactly 20 seconds.
set -euo pipefail; cd "$(dirname "$0")"
FRAMES=${FRAMES:-out/frames}; SCORE=${SCORE:-audio/score.wav}; OUT=${1:-out/wingman-studio-intro-20s.mp4}
[ "$(ls "$FRAMES"/f?????.png | wc -l)" = 1200 ] || { echo "some of the 1200 frames are missing: run ./render.sh again"; exit 1; }
ffmpeg -y -v error -framerate 60 -i "$FRAMES/f%05d.png" -i "$SCORE" -frames:v 1200 \
  -vf "zscale=matrixin=gbr:rangein=full:matrix=709:range=limited:primariesin=709:primaries=709:transferin=709:transfer=709:dither=error_diffusion,format=yuv420p" \
  -c:v libx264 -preset slow -crf "${CRF:-14}" -profile:v high -level 4.2 -x264-params "aq-mode=3:deblock=-1,-1:keyint=120:rc-lookahead=60" \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,avg_frame_rate,nb_frames,sample_rate -of default=nw=1 "$OUT"
