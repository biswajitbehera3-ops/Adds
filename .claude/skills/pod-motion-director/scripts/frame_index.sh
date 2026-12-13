#!/usr/bin/env bash
# Timed index sheets + single frames from a reference video, with correct timestamps.
#
#   scripts/frame_index.sh <video> <outdir> [every_seconds=10] [cols=6] [rows=5]
#
# Output:
#   <outdir>/index_NN.jpg   tiles of frames, left-to-right, top-to-bottom
#   <outdir>/index.tsv      tile number -> sheet, row, col, exact time (s)
# Then grab a full-size still of any tile:
#   ffmpeg -ss <time> -i <video> -frames:v 1 -vf scale=960:-2 -q:v 4 <name>.jpg
#
# Why the TSV: ffmpeg's fps filter samples the frame nearest each interval mid-point, and fast-cut channels
# (Dhruv Rathee cuts every ~2 s) make "tile i = i * every" wrong by a whole shot. This script extracts each
# frame with an explicit -ss so the time in the TSV is exactly what the tile shows.
set -euo pipefail
video="$1"; out="$2"; every="${3:-10}"; cols="${4:-6}"; rows="${5:-5}"
mkdir -p "$out/tiles"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")
n=$(python3 -c "import math;print(int(math.floor(float('$dur')/float('$every'))))")
: > "$out/index.tsv"
per=$((cols * rows))
for ((i = 0; i <= n; i++)); do
  t=$(python3 -c "print(round($i*float('$every'),2))")
  ffmpeg -loglevel error -y -ss "$t" -i "$video" -frames:v 1 -vf "scale=256:144:force_original_aspect_ratio=decrease,pad=256:144:(ow-iw)/2:(oh-ih)/2,format=yuvj420p" "$out/tiles/$(printf %05d "$i").jpg"
  sheet=$((i / per + 1)); pos=$((i % per))
  printf "%d\tindex_%02d.jpg\trow %d\tcol %d\t%ss\n" "$i" "$sheet" $((pos / cols + 1)) $((pos % cols + 1)) "$t" >> "$out/index.tsv"
done
ffmpeg -loglevel error -y -framerate 1 -i "$out/tiles/%05d.jpg" -vf "tile=${cols}x${rows},format=yuvj420p" "$out/index_%02d.jpg"
rm -rf "$out/tiles"
echo "sheets: $(ls "$out"/index_*.jpg | wc -l)  frames: $((n + 1))  map: $out/index.tsv"
