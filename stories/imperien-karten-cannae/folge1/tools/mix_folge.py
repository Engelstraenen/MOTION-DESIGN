#!/usr/bin/env python3
"""Schneidet die Sprechersätze, wendet das Tempo an, legt sie auf die Zeitachse und
schreibt voice/timing.json, film/assets/stimme.wav und film/assets/mix.wav (Stimme + Atmo).
Ohne fertige Sätze (--schaetzen) nur eine geschätzte timing.json für den Bildbau.
Aufruf aus folge1/:  python tools/mix_folge.py [--tempo 1.12] [--schaetzen]"""
import json, subprocess, sys, pathlib, re
import numpy as np

HERE = pathlib.Path(".")
L = json.load(open("tts_lines.json"))
args = sys.argv[1:]
TEMPO = float(args[args.index("--tempo") + 1]) if "--tempo" in args else 1.12
ESTIMATE = "--schaetzen" in args
SR = 48000
LEAD = 0.6          # Stille am Anfang
GAP = 0.40          # zwischen Sätzen
GAP_Q = 0.65        # nach Frage / Doppelpunkt
GAP_CH = 1.7        # zwischen Kapiteln
CUT_BEFORE = 0.9    # Szenenschnitt vor dem ersten Satz eines Kapitels
END_HOLD = 2.0      # nach dem letzten Satz
ENDSCREEN = 15.0    # Endscreen

def dur_of(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))

pathlib.Path("voice/cut").mkdir(parents=True, exist_ok=True)
lines, t, prev_ch, wsum, raw_sum = {}, LEAD, 0, 0, 0.0
chapters = [{"start": 0.0}]
segs = []
for i, l in enumerate(L):
    if l["chapter"] != prev_ch:
        t += GAP_CH
        chapters.append({"start": round(t - CUT_BEFORE, 2)})
        prev_ch = l["chapter"]
    raw = f"voice/raw/{l['id']}.wav"
    cut = f"voice/cut/{l['id']}.wav"
    if ESTIMATE or not pathlib.Path(raw).exists():
        if not ESTIMATE:
            sys.exit(f"fehlt: {raw}")
        d = len(l["spoken"]) * 0.066 / TEMPO
    else:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
            f"atempo={TEMPO},aresample={SR}", "-ac", "1", cut], check=True)
        d = dur_of(cut)
        raw_sum += d * TEMPO
        segs.append((cut, t))
    wsum += len(l["text"].split())
    lines[l["id"]] = {"start": round(t, 3), "dur": round(d, 3)}
    t += d + (GAP_Q if re.search(r"[?:]$", l["text"].strip()) else GAP)
speech_end = t - GAP
total = round(speech_end + END_HOLD + ENDSCREEN, 2)
for k in range(len(chapters)):
    chapters[k]["end"] = chapters[k + 1]["start"] if k + 1 < len(chapters) else total
timing = {"tempo": TEMPO, "estimate": ESTIMATE, "lines": lines, "chapters": chapters,
          "speech_end": round(speech_end, 2), "endscreen": round(speech_end + END_HOLD, 2), "total": total,
          "words": wsum}
if not ESTIMATE:
    timing["wpm_raw"] = round(wsum / raw_sum * 60, 1)
    speech_time = sum(v["dur"] for v in lines.values())
    timing["wpm"] = round(wsum / speech_time * 60, 1)
pathlib.Path("voice").mkdir(exist_ok=True)
json.dump(timing, open("voice/timing.json", "w"), indent=1)
print(f"Gesamt {total:.1f} s ({total/60:.1f} min), Kapitel:", [c["start"] for c in chapters],
      "wpm:", timing.get("wpm"), "roh:", timing.get("wpm_raw"))
if ESTIMATE:
    sys.exit(0)

# Stimme auf Zeitachse legen
import soundfile as sf
n = int(total * SR) + SR
buf = np.zeros(n, dtype=np.float32)
for cut, start in segs:
    a, sr = sf.read(cut, dtype="float32")
    i = int(start * SR)
    buf[i:i + len(a)] += a[: n - i]
sf.write("voice/stimme_roh.wav", buf, SR)
pathlib.Path("film/assets").mkdir(parents=True, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "voice/stimme_roh.wav", "-af",
    "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=9",
    "-ar", str(SR), "-ac", "2", "film/assets/stimme.wav"], check=True)
# Atmo-Teppich: leiser Akkord-Pad, ca. 20 LU unter der Stimme, unter Sprache zusätzlich abgesenkt
subprocess.run([sys.executable, "tools/atmo.py", str(total), "film/assets/atmo.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "film/assets/stimme.wav", "-i", "film/assets/atmo.wav", "-filter_complex",
    "[1][0]sidechaincompress=threshold=0.02:ratio=4:attack=20:release=400[b];[0][b]amix=inputs=2:normalize=0,alimiter=limit=0.89",
    "-ar", str(SR), "-ac", "2", "film/assets/mix.wav"], check=True)
print("Mix fertig")
