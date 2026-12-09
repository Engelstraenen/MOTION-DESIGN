"""Kostenlose Vertonung ohne ElevenLabs – zwei Motoren, zwei Modi.

Motoren (STIMME):
  edge:<Stimme>[:<Tempo>[:<Tonhöhe>]]   Microsoft-Neural, z. B. edge:de-DE-ConradNeural:+4%:-2Hz
  cb:<Referenz>[:<Ausdruck>]            Chatterbox-Stimmklon aus 10–20 s Referenz (WAV/MP3), Ausdruck 0.3–1.0
  qw:<Referenz>[:<Größe>]               Qwen3-TTS-Stimmklon (Alibaba, Apache 2.0, gratis), Größe 1.7B (Standard) oder 0.6B
  el:<Voice-ID>[:<Modell>]              ElevenLabs (bezahlt, monatliche Credits)
  <A>|<B>                               erst A, bei leerem Guthaben/Fehler automatisch B,
                                        z. B. "el:onwK4e9ZLuTAKqWW03F9|qw:erzaehler_tief"  (Monats-Regel: erst ElevenLabs, dann Qwen)
                                        Referenz als Name aus tools/stimmen/referenzen/ oder als Pfad.

Modus Kapitel (Erklärvideos, src/script.json -> public/vo/*.mp3 + src/data/timing.json):
  python3 tools/stimmen/stimme.py kapitel <STIMME>

Modus Rollen (Hörspiel-/Comedy-Folgen mit mehreren Figuren):
  python3 tools/stimmen/stimme.py rollen <zeilen.json> <besetzung.json> <ausgabeordner>
  zeilen.json:    [{"id": "001", "rolle": "ERZAEHLER", "text": "..."}, ...]
  besetzung.json: {"ERZAEHLER": "cb:sjinn_doku_mann:0.5", "TIMO": "edge:de-DE-KillianNeural", ...}
  -> <ausgabeordner>/<id>_<rolle>.mp3 und zeilen_timing.json (Dauer je Zeile)
"""
import asyncio, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import align, duration, whisper_words

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GAP = 0.55


def to_mp3(src, dst):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ar", "44100", "-b:a", "192k", dst], check=True)


def edge(text, out_mp3, voice, rate="+0%", pitch="+0Hz"):
    import edge_tts
    async def run():
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=os.environ.get("HTTPS_PROXY")).save(out_mp3)
                return
            except Exception as e:
                print("retry", attempt, e)
                await asyncio.sleep(2 + attempt * 3)
        raise RuntimeError("edge-tts fehlgeschlagen")
    asyncio.run(run())


def _zahl(w):
    """'212' -> 'zweihundertzwölf', damit Whisper-Ziffern mit dem Skripttext vergleichbar sind."""
    try:
        from num2words import num2words
        return num2words(int(w), lang="de").replace(" ", "").lower() if w.isdigit() else w
    except Exception:
        return w


def _check(text, wav, sr):
    """Wie genau entspricht die Aufnahme dem Text? 1.0 = Wort für Wort, Zahlen werden mitgeprüft."""
    import difflib, tempfile, soundfile
    from common import norm
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        soundfile.write(t.name, wav.squeeze(0).numpy(), sr)
        heard = [_zahl(norm(x["w"])) for x in whisper_words(t.name)]
    want = [_zahl(norm(x)) for x in text.split()]
    heard, want = [x for x in heard if x], [x for x in want if x]
    return difflib.SequenceMatcher(None, want, heard).ratio() if want else 1.0


_cb = None
def chatterbox(text, out_mp3, ref, exaggeration=0.5):
    global _cb
    import torch, torchaudio
    if _cb is None:
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        torch.set_num_threads(os.cpu_count() or 4)
        _cb = ChatterboxMultilingualTTS.from_pretrained(device="cuda" if torch.cuda.is_available() else "cpu")
    if not os.path.exists(ref):
        cand = [os.path.join(HERE, "referenzen", ref + e) for e in ("", ".wav", ".mp3")]
        ref = next((c for c in cand if os.path.exists(c)), ref)
    # satzweise erzeugen: stabiler, keine Abbrüche bei langen Texten.
    # Qualitätskontrolle: jeder Satz wird per Whisper nachgehört; erfundene/fehlende Wörter -> neu erzeugen.
    parts = [s for s in re.split(r"(?<=[.?!…])\s+", text.strip()) if s]
    merged = []                      # sehr kurze Sätze an den nächsten hängen (stabiler + prüfbar)
    for s in parts:
        if merged and len(merged[-1].split()) < 4:
            merged[-1] += " " + s
        else:
            merged.append(s)
    if len(merged) > 1 and len(merged[-1].split()) < 4:
        last = merged.pop()          # erst entfernen, dann anhängen (a[-2] += a.pop() trifft das falsche Element)
        merged[-1] += " " + last
    parts = merged
    chunks = []
    for s in parts:
        best, best_q = None, -1
        for attempt in range(4):
            # .clone(): Chatterbox überschreibt sonst den Puffer des vorigen Satzes beim nächsten Aufruf
            w = _cb.generate(s, language_id="de", audio_prompt_path=ref, exaggeration=float(exaggeration), cfg_weight=0.5).detach().cpu().clone()
            q = _check(s, w, _cb.sr)
            if q > best_q:
                best, best_q = w, q
            if q >= 0.9:
                break
            print(f"  QC {q:.2f} -> neu: {s[:50]}", flush=True)
        chunks += [best, torch.zeros(1, int(_cb.sr * 0.22))]
    tmp = out_mp3 + ".wav"
    torchaudio.save(tmp, torch.cat(chunks, 1), _cb.sr)
    to_mp3(tmp, out_mp3)
    os.remove(tmp)


def _ref_path(ref):
    if not os.path.exists(ref):
        cand = [os.path.join(HERE, "referenzen", ref + e) for e in ("", ".wav", ".mp3")]
        ref = next((c for c in cand if os.path.exists(c)), ref)
    return ref


def _ref_text(ref):
    """Wortlaut der Referenz (für den vollen Qwen-Klon). Einmal per Whisper, dann neben der Datei gespeichert."""
    txt = os.path.splitext(ref)[0] + ".txt"
    if not os.path.exists(txt) or not open(txt).read().strip():
        words = " ".join(x["w"].strip() for x in whisper_words(ref)).strip()
        if not words:
            sys.exit(f"Referenz ohne erkennbaren Text: {ref}")
        open(txt, "w").write(words)
    return open(txt).read().strip()


def _saetze(text):
    parts = [s for s in re.split(r"(?<=[.?!…])\s+", text.strip()) if s]
    merged = []
    for s in parts:
        if merged and len(merged[-1].split()) < 4:
            merged[-1] += " " + s
        else:
            merged.append(s)
    if len(merged) > 1 and len(merged[-1].split()) < 4:
        last = merged.pop()
        merged[-1] += " " + last
    return merged


_qw, _qw_prompt = {}, {}
def qwen(text, out_mp3, ref, size="1.7B"):
    """Qwen3-TTS Base: Stimmklon aus der Bibliotheks-Referenz, satzweise mit Whisper-Kontrolle."""
    import torch
    from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(os.cpu_count() or 4)
    if size not in _qw:
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        _qw[size] = Qwen3TTSModel.from_pretrained(f"Qwen/Qwen3-TTS-12Hz-{size}-Base", device_map=dev,
                                                  dtype=torch.bfloat16 if dev == "cuda" else torch.float32)
    m, ref = _qw[size], _ref_path(ref)
    key = (size, ref)
    if key not in _qw_prompt:
        _qw_prompt[key] = m.create_voice_clone_prompt(ref_audio=ref, ref_text=_ref_text(ref))
    chunks, sr = [], 24000
    for s in _saetze(text):
        best, best_q = None, -1
        for attempt in range(4):
            wavs, sr = m.generate_voice_clone(text=s, language="German", voice_clone_prompt=_qw_prompt[key])
            w = torch.tensor(wavs[0], dtype=torch.float32).unsqueeze(0)
            q = _check(s, w, sr)
            if q > best_q:
                best, best_q = w, q
            if q >= 0.9:
                break
            print(f"  QC {q:.2f} -> neu: {s[:50]}", flush=True)
        chunks += [best, torch.zeros(1, int(sr * 0.22))]
    import soundfile
    tmp = out_mp3 + ".wav"
    soundfile.write(tmp, torch.cat(chunks, 1).squeeze(0).numpy(), sr)
    to_mp3(tmp, out_mp3)
    os.remove(tmp)


class Leer(Exception):
    """ElevenLabs: Guthaben aufgebraucht / kein Zugang -> nächster Motor."""


_el_leer = False
def elevenlabs(text, out_mp3, voice, model="eleven_multilingual_v2"):
    global _el_leer
    import urllib.request, urllib.error
    if _el_leer:
        raise Leer("schon leer")
    body = {"text": text, "model_id": model,
            "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.4, "use_speaker_boost": True}}
    headers = {"Content-Type": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):
        headers["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_192"
    try:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
        data = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="ignore")
        if e.code in (401, 402, 403, 429) or "quota" in msg:
            _el_leer = True            # einmal leer -> für den Rest des Laufs direkt den Ersatz nehmen
            print(f"  ElevenLabs nicht verfügbar ({e.code}): {msg[:160]}", flush=True)
            raise Leer(msg)
        raise
    open(out_mp3, "wb").write(data)


def speak(text, out_mp3, spec):
    if "|" in spec:
        first, rest = spec.split("|", 1)
        try:
            return speak(text, out_mp3, first)
        except Leer:
            print(f"  -> Ersatzstimme {rest}", flush=True)
            return speak(text, out_mp3, rest)
    kind, *args = spec.split(":")
    if kind == "edge":
        edge(text, out_mp3, *args)
    elif kind == "cb":
        chatterbox(text, out_mp3, *args)
    elif kind == "qw":
        qwen(text, out_mp3, *args)
    elif kind == "el":
        elevenlabs(text, out_mp3, *args)
    else:
        sys.exit(f"Unbekannter Motor: {spec}")


def kapitel(spec):
    chapters = json.load(open(os.path.join(ROOT, "src", "script.json")))
    os.makedirs(os.path.join(ROOT, "public", "vo"), exist_ok=True)
    out, offset = {"voice": spec, "chapters": []}, 0.35
    for ch in chapters:
        texts = [b["say"] for b in ch["beats"]]
        mp3 = os.path.join(ROOT, "public", "vo", f"{ch['id']}.mp3")
        speak(" ".join(texts), mp3, spec)
        d = duration(mp3)
        al = align(texts, whisper_words(mp3))
        beats = [{"words": [{"w": w, "t": round(t, 3)} for w, t in zip(r["toks"], r["times"])]} for r in al]
        out["chapters"].append({"id": ch["id"], "file": f"vo/{ch['id']}.mp3", "offset": round(offset, 3), "duration": round(d, 3), "beats": beats})
        print(f"{ch['id']:10s} {d:6.1f}s", flush=True)
        offset += d + GAP
    out["total"] = round(offset + 1.2, 3)
    json.dump(out, open(os.path.join(ROOT, "src", "data", "timing.json"), "w"), ensure_ascii=False)
    print("TOTAL", out["total"], "s")


def rollen(zeilen, besetzung, outdir):
    lines = json.load(open(zeilen))
    cast = json.load(open(besetzung))
    os.makedirs(outdir, exist_ok=True)
    timing = []
    for ln in lines:
        role = ln["rolle"]
        if role not in cast:
            sys.exit(f"Rolle ohne Stimme: {role}")
        f = os.path.join(outdir, f"{ln['id']}_{role}.mp3")
        if not os.path.exists(f):          # schon fertige Zeilen nicht neu rechnen
            speak(ln["text"], f, cast[role])
        timing.append({"id": ln["id"], "rolle": role, "datei": os.path.basename(f), "dauer": round(duration(f), 3)})
        print(f"{ln['id']} {role:12s} {timing[-1]['dauer']:5.1f}s", flush=True)
    json.dump(timing, open(os.path.join(outdir, "zeilen_timing.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "kapitel":
        kapitel(sys.argv[2])
    elif len(sys.argv) >= 5 and sys.argv[1] == "rollen":
        rollen(*sys.argv[2:5])
    else:
        print(__doc__)
