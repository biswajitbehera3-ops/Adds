#!/bin/sh
# One command: Same Kids, New Lines (EP01 insert, Blob Simulation). Picture, foley mix, master, poster.
#   sh build.sh            WORKERS=3 sh build.sh
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
PY=${PY:-"$LIB/.venv/bin/python"}; [ -x "$PY" ] || PY=python3
WORKERS=${WORKERS:-3}
export LIB
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/events.mjs "$HERE" --out "$HERE/out/events.json"
node core/render/video.mjs "$HERE" --fps 30 --workers "$WORKERS" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py" "$HERE/out/events.json" "$HERE/out/mix.wav"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/same-kids-new-lines.mp4" 30 1
ffmpeg -v error -y -ss 36 -i "$HERE/same-kids-new-lines.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "done: $HERE/same-kids-new-lines.mp4"
