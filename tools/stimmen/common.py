"""Gemeinsame Helfer: Dauer messen, Wort-Zeitstempel per Whisper, Beat-Ausrichtung."""
import re, subprocess

def norm(w):
    return re.sub(r"[^0-9a-zäöüß]", "", w.lower())

def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).strip())

_whisper = None
def whisper_words(path, model="small"):
    """Wörter mit Startzeit aus einer beliebigen Audiodatei (faster-whisper, CPU)."""
    global _whisper
    from faster_whisper import WhisperModel
    if _whisper is None:
        _whisper = WhisperModel(model, device="cpu", compute_type="int8")
    segs, _ = _whisper.transcribe(path, language="de", word_timestamps=True)
    return [{"w": w.word.strip(), "t": w.start} for s in segs for w in s.words]

def align(beat_texts, bwords):
    """Ordnet jedem Beat-Token einen Zeitpunkt zu (wie tools/tts.py); Lücken werden interpoliert."""
    res, j = [], 0
    for text in beat_texts:
        toks = [t for t in text.split() if norm(t)]
        times = []
        for tok in toks:
            n, hit = norm(tok), None
            for k in range(j, min(j + 8, len(bwords))):
                bn = norm(bwords[k]["w"])
                if bn == n or (len(n) > 3 and len(bn) > 3 and (bn.startswith(n[:4]) or n.startswith(bn[:4]))):
                    hit = k
                    break
            times.append(None if hit is None else bwords[hit]["t"])
            if hit is not None:
                j = hit + 1
        res.append({"toks": toks, "times": times})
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
        r["times"] = flat[k:k + len(r["times"])]
        k += len(r["times"])
    return res
