#!/bin/bash
# Rendert die Kapitel nacheinander (1080p, 30 fps) nach film/renders/kNN.mp4. Aufruf aus folge1/.
set -e
cd film; mkdir -p renders
export HYPERFRAMES_TELEMETRY=0
HF=${HF:-/home/user/imperien-karten/node_modules/.bin/hyperframes}
python3 -c "import json;t=json.load(open('../voice/timing.json'));c=t['chapters'];print('\n'.join(f'{i} {x[\"start\"]} {c[i+1][\"start\"] if i+1<len(c) else t[\"total\"]}' for i,x in enumerate(c)))" | while read i a b; do
  out=renders/k$i.mp4
  [ -s "$out" ] && { echo "k$i vorhanden"; continue; }
  echo "Kapitel $i: $a–$b"; date +%T
  $HF render -q looks --fps 30 --start $a --end $b -o $out.tmp.mp4 --quiet < /dev/null && mv $out.tmp.mp4 $out
done
echo RENDER-FERTIG
