#!/usr/bin/env bash
# EP01 cold open (0-42 s): HeyGen clips c01-c05 + cuts + hand-drawn boards + cards + captions, voice at -14 LUFS.
# usage: coldopen-render/render.sh FRAMES_DIR OUT.mp4   (FRAMES_DIR from capture.cjs and the Remotion caption render)
set -euo pipefail
S=$1; OUT=$2; T=$(dirname "$0")/../studio-tests
ffmpeg -loglevel error -y \
 -i $T/intro_c01.mp4 -i $T/intro_c02.mp4 -i $T/intro_c03.mp4 -i $T/intro_c04.mp4 -i $T/intro_c05.mp4 \
 -framerate 25 -start_number 324 -i $S/boards/b1_%05d.jpg \
 -framerate 25 -start_number 500 -i $S/boards/b2_%05d.jpg \
 -framerate 25 -i $S/cards/%05d.png \
 -i $S/captions.mov \
 -filter_complex "
 [0:v]fps=25,crop=1920:1080:0:4,setsar=1[v0];[1:v]fps=25,crop=1920:1080:0:4,setsar=1[v1];[2:v]fps=25,crop=1920:1080:0:4,setsar=1[v2];
 [3:v]fps=25,crop=1920:1080:0:4,setsar=1[v3];[4:v]fps=25,crop=1920:1080:0:4,setsar=1[v4];
 [v0][0:a][v1][1:a][v2][2:a][v3][3:a][v4][4:a]concat=n=5:v=1:a=1[base][aud];
 [base]split[wide][cu0];[cu0]crop=1056:594:780:196,scale=1920:1080:flags=lanczos[cuK];
 [wide][cuK]overlay=enable='between(t,16.92,20.0)+between(t,28.72,32.5)'[s1];
 [5:v]setpts=PTS-STARTPTS+12.96/TB[b1];[6:v]setpts=PTS-STARTPTS+20.0/TB[b2];
 [s1][b1]overlay=eof_action=pass:enable='between(t,12.96,16.92)'[s2];
 [s2][b2]overlay=eof_action=pass:enable='between(t,20.0,28.72)'[s3];
 [s3][7:v]overlay=eof_action=pass[s4];
 [8:v]fps=25[cap];[s4][cap]overlay=eof_action=pass,format=yuv420p[v];
 [aud]highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map "[v]" -map "[a]" -t 42.04 -c:v libx264 -crf 18 -preset medium -r 25 -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$OUT"
