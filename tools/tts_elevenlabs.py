"""Voiceover mit ElevenLabs (inkl. Zeitstempel) – gleiches Ausgabeformat wie tools/tts.py.

Aufruf: python3 tools/tts_elevenlabs.py <voice_id> [model_id]
Liest  src/script.json, schreibt public/vo/<kapitel>.mp3 und src/data/timing.json

Authentifizierung: Header `xi-api-key`. In der Cloud-Umgebung setzt der Proxy den Schlüssel automatisch
(Network secret für api.elevenlabs.io). Lokal: Umgebungsvariable ELEVENLABS_API_KEY.
"""
import base64, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = sys.argv[1] if len(sys.argv) > 1 else "onwK4e9ZLuTAKqWW03F9"  # Daniel
MODEL = sys.argv[2] if len(sys.argv) > 2 else "eleven_multilingual_v2"
GAP = 0.55
SETTINGS = {"stability": 0.42, "similarity_boost": 0.8, "style": 0.4, "use_speaker_boost": True}


def norm(w):
    return re.sub(r"[^0-9a-zäöüß]", "", w.lower())


def tts(text, prev, nxt):
    body = {"text": text, "model_id": MODEL, "voice_settings": SETTINGS}
    if prev:
        body["previous_text"] = prev[-400:]
    if nxt:
        body["next_text"] = nxt[:400]
    headers = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        headers["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
            return json.load(urllib.request.urlopen(req, timeout=300))
        except Exception as e:
            print("retry", attempt, e)
            time.sleep(3 + attempt * 5)
    raise RuntimeError("ElevenLabs-Anfrage fehlgeschlagen")


def words_from_alignment(al):
    """Zeichen-Zeitstempel -> Wörter mit Startzeit"""
    chars, starts = al["characters"], al["character_start_times_seconds"]
    words, cur, t0 = [], "", None
    for ch, t in zip(chars, starts):
        if ch.isspace():
            if cur:
                words.append({"w": cur, "t": t0})
            cur, t0 = "", None
        else:
            if not cur:
                t0 = t
            cur += ch
    if cur:
        words.append({"w": cur, "t": t0})
    return words


def align(beat_texts, bwords):
    res, j = [], 0
    for text in beat_texts:
        toks = [t for t in text.split() if norm(t)]
        times = []
        for tok in toks:
            n, hit = norm(tok), None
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
    flat = [t for r in res for t in r["times"]]
    known = [(i, t) for i, t in enumerate(flat) if t is not None]
    for i in range(len(flat)):
        if flat[i] is None:
            prev = max([k for k in known if k[0] < i], default=None, key=lambda k: k[0])
            nxt = min([k for k in known if k[0] > i], default=None, key=lambda k: k[0])
            flat[i] = (prev[1] + (nxt[1] - prev[1]) * (i - prev[0]) / (nxt[0] - prev[0])) if prev and nxt else (prev[1] + 0.3 if prev else 0.0)
    k = 0
    for r in res:
        r["times"] = flat[k : k + len(r["times"])]
        k += len(r["times"])
    return res


def main():
    chapters = json.load(open(os.path.join(ROOT, "src", "script.json")))
    os.makedirs(os.path.join(ROOT, "public", "vo"), exist_ok=True)
    texts_all = [" ".join(b["say"] for b in ch["beats"]) for ch in chapters]
    out = {"voice": f"elevenlabs:{VOICE}", "model": MODEL, "chapters": []}
    offset = 0.35
    for ci, ch in enumerate(chapters):
        texts = [b["say"] for b in ch["beats"]]
        full = texts_all[ci]
        d = tts(full, texts_all[ci - 1] if ci > 0 else "", texts_all[ci + 1] if ci + 1 < len(chapters) else "")
        mp3 = os.path.join(ROOT, "public", "vo", f"{ch['id']}.mp3")
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).strip())
        bwords = words_from_alignment(d.get("alignment") or d["normalized_alignment"])
        al = align(texts, bwords)
        beats = [{"words": [{"w": w, "t": round(t, 3)} for w, t in zip(r["toks"], r["times"])]} for r in al]
        out["chapters"].append({"id": ch["id"], "file": f"vo/{ch['id']}.mp3", "offset": round(offset, 3), "duration": round(dur, 3), "beats": beats})
        print(f"{ch['id']:10s} {dur:6.1f}s  {len(full)} Zeichen")
        offset += dur + GAP
    out["total"] = round(offset + 1.2, 3)
    json.dump(out, open(os.path.join(ROOT, "src", "data", "timing.json"), "w"), ensure_ascii=False)
    print("TOTAL", out["total"], "s")


if __name__ == "__main__":
    main()
