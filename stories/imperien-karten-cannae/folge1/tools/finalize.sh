#!/bin/bash
# Kapitel zusammenfügen, Ton (−14 LUFS) anlegen, Endfassung 1920x1080 (SAR 1:1, <100 MB) und 480p-Vorschau (<10 MB).
# Aufruf aus folge1/:  tools/finalize.sh <ziel-ordner>
set -e
OUT=${1:-../../../jobs/imperien-karten-cannae}
mkdir -p "$OUT"; W=film/renders
TOTAL=$(python3 -c "import json;print(json.load(open('voice/timing.json'))['total'])")
: > $W/list.txt; for i in 0 1 2 3 4 5 6 7; do echo "file 'k$i.mp4'" >> $W/list.txt; done
ffmpeg -loglevel error -y -f concat -safe 0 -i $W/list.txt -c copy $W/video.mp4
ffmpeg -loglevel error -y -i film/assets/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 $W/ton.wav
F="$OUT/folge-1-cannae-1080p.mp4"; P="$OUT/folge-1-cannae-480p-vorschau.mp4"
cd $W
ffmpeg -loglevel error -y -i video.mp4 -vf "scale=1920:1080:flags=lanczos,setsar=1" -c:v libx264 -preset slow -b:v 880k -pass 1 -passlogfile p1 -an -f mp4 /dev/null
ffmpeg -loglevel error -y -i video.mp4 -i ton.wav -map 0:v -map 1:a -vf "scale=1920:1080:flags=lanczos,setsar=1" -c:v libx264 -preset slow -b:v 880k -pass 2 -passlogfile p1 -pix_fmt yuv420p -c:a aac -b:a 128k -t $TOTAL -movflags +faststart final.mp4
ffmpeg -loglevel error -y -i video.mp4 -vf "scale=854:480:flags=lanczos,setsar=1" -c:v libx264 -preset slow -b:v 62k -pass 1 -passlogfile p2 -an -f mp4 /dev/null
ffmpeg -loglevel error -y -i video.mp4 -i ton.wav -map 0:v -map 1:a -vf "scale=854:480:flags=lanczos,setsar=1" -c:v libx264 -preset slow -b:v 62k -pass 2 -passlogfile p2 -pix_fmt yuv420p -c:a aac -b:a 32k -ac 1 -t $TOTAL -movflags +faststart preview.mp4
cd - >/dev/null
mv $W/final.mp4 "$F"; mv $W/preview.mp4 "$P"
ls -la "$F" "$P"
echo FINAL-FERTIG
