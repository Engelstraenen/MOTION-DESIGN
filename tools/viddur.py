"""Schreibt src/data/viddur.json (Clip-Längen in Frames) für die durchgehende Hintergrund-Spur."""
import glob, json, os, subprocess
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = {}
for f in sorted(glob.glob(os.path.join(root, "public", "vid", "*.mp4"))):
    try:
        out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode().strip()
        d[os.path.relpath(f, os.path.join(root, "public"))] = int(float(out) * 30) - 2
    except Exception as e:
        print("skip", f, e)
json.dump(d, open(os.path.join(root, "src", "data", "viddur.json"), "w"))
print(len(d), "clips")
