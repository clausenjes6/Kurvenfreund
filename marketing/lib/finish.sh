#!/bin/bash
# Fertigstellen: Hook-Overlay + Schlag am Anfang, Abspann (yt|tt) am Ende.
# Aufruf: lib/finish.sh <original.mp4> <hook-png-ordner> <yt|tt> <ziel.mp4>
set -e
M=$(cd "$(dirname "$0")/.." && pwd)
ffmpeg -v error -y -i "$1" -framerate 30 -i "$2/%04d.png" -i "$M/fx-out/outro_$3.mp4" -i "$M/fx-out/hook.wav" -filter_complex \
"[0:v][1:v]overlay=eof_action=pass,format=yuv420p,setsar=1[v0];\
[3:a]volume=0.55,aresample=44100,aformat=channel_layouts=stereo[h];\
[0:a]aresample=44100,aformat=channel_layouts=stereo[o];\
[o][h]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=false[a0];\
[2:v]format=yuv420p,setsar=1[v2];[2:a]aresample=44100,aformat=channel_layouts=stereo[a2];\
[v0][a0][v2][a2]concat=n=2:v=1:a=1[v][a]" \
-map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$4"
echo "fertig: $4"
