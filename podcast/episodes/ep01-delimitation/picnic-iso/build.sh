#!/bin/sh
# One command: Same Kids, New Lines (EP01 picnic insert, Isometric People Scene). Picture, foley, master, poster, motion check.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}; HERE=$(cd "$(dirname "$0")" && pwd); PY="$LIB/.venv/bin/python"; [ -x "$PY" ] || PY=python3
export LIB; mkdir -p "$HERE/out"; cd "$LIB"
node core/render/events.mjs "$HERE" --out "$HERE/out/events.json"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py" "$HERE/out/events.json" "$HERE/out/mix.wav"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/same-kids-new-lines-iso.mp4" 30 0
ffmpeg -v error -y -ss 33.5 -i "$HERE/same-kids-new-lines-iso.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
node "$HERE/tools/motion_check.mjs" "$HERE" --fps 30 > "$HERE/out/motion_check.txt" 2>&1 || true
echo "done: $HERE/same-kids-new-lines-iso.mp4"
