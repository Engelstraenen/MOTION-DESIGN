"""Kostenlose Vertonung ohne ElevenLabs – zwei Motoren, zwei Modi.

Motoren (STIMME):
  edge:<Stimme>[:<Tempo>[:<Tonhöhe>]]   Microsoft-Neural, z. B. edge:de-DE-ConradNeural:+4%:-2Hz
  cb:<Referenz>[:<Ausdruck>]            Chatterbox-Stimmklon aus 10–20 s Referenz (WAV/MP3), Ausdruck 0.3–1.0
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
    import difflib, tempfile, torchaudio
    from common import norm
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        torchaudio.save(t.name, wav, sr)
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


def speak(text, out_mp3, spec):
    kind, *args = spec.split(":")
    if kind == "edge":
        edge(text, out_mp3, *args)
    elif kind == "cb":
        chatterbox(text, out_mp3, *args)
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
