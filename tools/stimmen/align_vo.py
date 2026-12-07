"""Zeitstempel für fertige Sprachaufnahmen erzeugen – egal woher (SJinn, Chatterbox, eigene Aufnahme).

Aufruf: python3 tools/stimmen/align_vo.py [label]
Erwartet src/script.json und pro Kapitel public/vo/<kapitel>.mp3 (oder .wav).
Schreibt src/data/timing.json im selben Format wie tools/tts.py.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import align, duration, whisper_words

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GAP = 0.55

def main():
    label = sys.argv[1] if len(sys.argv) > 1 else "extern"
    chapters = json.load(open(os.path.join(ROOT, "src", "script.json")))
    out, offset = {"voice": label, "chapters": []}, 0.35
    for ch in chapters:
        f = next((f"vo/{ch['id']}.{e}" for e in ("mp3", "wav") if os.path.exists(os.path.join(ROOT, "public", "vo", f"{ch['id']}.{e}"))), None)
        if not f:
            sys.exit(f"Fehlt: public/vo/{ch['id']}.mp3")
        p = os.path.join(ROOT, "public", f)
        d = duration(p)
        al = align([b["say"] for b in ch["beats"]], whisper_words(p))
        beats = [{"words": [{"w": w, "t": round(t, 3)} for w, t in zip(r["toks"], r["times"])]} for r in al]
        out["chapters"].append({"id": ch["id"], "file": f, "offset": round(offset, 3), "duration": round(d, 3), "beats": beats})
        print(f"{ch['id']:10s} {d:6.1f}s")
        offset += d + GAP
    out["total"] = round(offset + 1.2, 3)
    json.dump(out, open(os.path.join(ROOT, "src", "data", "timing.json"), "w"), ensure_ascii=False)
    print("TOTAL", out["total"], "s")

if __name__ == "__main__":
    main()
