"""Erzeugt den Voiceover pro Kapitel (edge-tts) und richtet Wort-Zeitstempel an den Beats aus.

Aufruf: python3 tools/tts.py [voice] [rate]
Liest  src/script.json  (aus script.mjs exportiert)
Schreibt public/vo/<kapitel>.mp3 und src/data/timing.json
"""
import asyncio, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = sys.argv[1] if len(sys.argv) > 1 else "de-DE-ChristophNeural"
RATE = sys.argv[2] if len(sys.argv) > 2 else "+8%"
PITCH = sys.argv[3] if len(sys.argv) > 3 else "-2Hz"
GAP = 0.55  # Pause zwischen Kapiteln (s)

import edge_tts


def norm(w):
    return re.sub(r"[^0-9a-zäöüß]", "", w.lower())


def dur(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path])
    return float(out.strip())


async def tts(text, out):
    for attempt in range(4):
        try:
            c = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH, proxy=os.environ.get("HTTPS_PROXY"), boundary="WordBoundary")
            words = []
            with open(out, "wb") as f:
                async for ch in c.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"w": ch["text"], "t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7})
            return words
        except Exception as e:  # Netzwerkfehler -> erneut
            print("retry", attempt, e)
            await asyncio.sleep(2 + attempt * 3)
    raise RuntimeError("TTS failed")


def align(beat_texts, bwords):
    """Ordnet jedem Beat-Token einen Zeitpunkt aus den WordBoundaries zu."""
    res = []
    j = 0
    for text in beat_texts:
        toks = [t for t in text.split() if norm(t)]
        times = []
        for tok in toks:
            n = norm(tok)
            hit = None
            for k in range(j, min(j + 6, len(bwords))):
                bn = norm(bwords[k]["w"])
                if bn == n or (len(n) > 3 and (bn.startswith(n[:4]) or n.startswith(bn[:4]))):
                    hit = k
                    break
            if hit is None:
                times.append(None)
            else:
                times.append(bwords[hit]["t"])
                j = hit + 1
        res.append({"toks": toks, "times": times})
    # Lücken interpolieren
    flat = [t for r in res for t in r["times"]]
    known = [(i, t) for i, t in enumerate(flat) if t is not None]
    for i in range(len(flat)):
        if flat[i] is None:
            prev = max([k for k in known if k[0] < i], default=None, key=lambda k: k[0])
            nxt = min([k for k in known if k[0] > i], default=None, key=lambda k: k[0])
            if prev and nxt:
                flat[i] = prev[1] + (nxt[1] - prev[1]) * (i - prev[0]) / (nxt[0] - prev[0])
            elif prev:
                flat[i] = prev[1] + 0.3 * (i - prev[0])
            else:
                flat[i] = 0.0
    k = 0
    for r in res:
        r["times"] = flat[k : k + len(r["times"])]
        k += len(r["times"])
    return res


async def main():
    chapters = json.load(open(os.path.join(ROOT, "src", "script.json")))
    os.makedirs(os.path.join(ROOT, "public", "vo"), exist_ok=True)
    out = {"voice": VOICE, "rate": RATE, "chapters": []}
    offset = 0.35
    miss = 0
    for ch in chapters:
        texts = [b["say"] for b in ch["beats"]]
        full = " ".join(texts)
        mp3 = os.path.join(ROOT, "public", "vo", f"{ch['id']}.mp3")
        bwords = await tts(full, mp3)
        d = dur(mp3)
        al = align(texts, bwords)
        miss += sum(1 for r in al for t in r["times"] if t is None)
        beats = []
        for r in al:
            beats.append({"words": [{"w": w, "t": round(t, 3)} for w, t in zip(r["toks"], r["times"])]})
        out["chapters"].append({"id": ch["id"], "file": f"vo/{ch['id']}.mp3", "offset": round(offset, 3), "duration": round(d, 3), "beats": beats})
        print(f"{ch['id']:10s} {d:6.1f}s  words={len(bwords)}")
        offset += d + GAP
    out["total"] = round(offset + 1.2, 3)
    json.dump(out, open(os.path.join(ROOT, "src", "data", "timing.json"), "w"), ensure_ascii=False)
    print("TOTAL", round(out["total"], 1), "s", "unmatched", miss)


asyncio.run(main())
