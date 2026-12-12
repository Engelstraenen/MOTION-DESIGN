#!/usr/bin/env python3
"""Leiser, langsamer Akkord-Teppich (synthetisch, lizenzfrei) für die ganze Folge.
Aufruf: python tools/atmo.py <Sekunden> <ausgabe.wav>  → ca. −34 LUFS"""
import sys, subprocess, numpy as np, soundfile as sf
dur = float(sys.argv[1]); out = sys.argv[2]
SR = 48000
t = np.arange(int(dur * SR)) / SR
rng = np.random.default_rng(216)
# d-Moll-Umfeld: Dm – Bb – F – C – Dm – Gm – A – Dm (je 16 s), tiefe Lage
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 53, 57], [48, 55, 60, 64],
          [50, 57, 62, 65], [43, 50, 55, 58], [45, 52, 57, 61], [50, 57, 62, 65]]
seg = 16.0
mid = lambda n: 440.0 * 2 ** ((n - 69) / 12)
sig = np.zeros_like(t)
for k in range(int(dur // seg) + 2):
    ch = chords[k % len(chords)]
    t0 = k * seg - 3.0
    env = np.clip((t - t0) / 5.0, 0, 1) * np.clip((t0 + seg + 6.0 - t) / 5.0, 0, 1)
    env = np.sin(env * np.pi / 2) ** 2
    idx = env > 0
    for j, n in enumerate(ch):
        f = mid(n)
        ph = rng.uniform(0, 2 * np.pi)
        trem = 1 + 0.15 * np.sin(2 * np.pi * (0.05 + 0.02 * j) * t[idx] + ph)
        sig[idx] += env[idx] * trem * (np.sin(2 * np.pi * f * t[idx] + ph) + 0.25 * np.sin(2 * np.pi * 2 * f * t[idx]) ) / (1 + j * 0.6)
# weiches Rauschen (Wind)
noise = rng.standard_normal(len(t))
k = np.ones(400) / 400
noise = np.convolve(noise, k, mode="same") * 3.0
sig = sig * 0.12 + noise * 0.05
fade = np.clip(t / 3.0, 0, 1) * np.clip((dur - t) / 4.0, 0, 1)
sig *= fade
sf.write(out + ".tmp.wav", sig.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out + ".tmp.wav", "-af",
    "lowpass=f=1800,highpass=f=45,loudnorm=I=-34:TP=-9:LRA=7", "-ar", str(SR), "-ac", "2", out], check=True)
import os; os.remove(out + ".tmp.wav")
