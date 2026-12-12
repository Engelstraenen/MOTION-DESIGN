#!/usr/bin/env python3
"""Erzeugt SKRIPT.md, SPRECHERTEXT.txt und tts_lines.json aus script_data.py.
Liegt voice/timing.json vor, kommen echte Zeitmarken ins Skript."""
import json, re, pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from script_data import CHAPTERS, PRON, TITLE

try:
    from num2words import num2words
except ImportError:
    num2words = None

YEARS = {"1453": "vierzehnhundertdreiundfünfzig"}

def spoken(t):
    t = t.replace("„", "").replace("“", "")
    t = re.sub(r"v\. Chr\.(?=\s+[A-ZÄÖÜ]|$)", "vor Christus.", t)
    t = t.replace("v. Chr.", "vor Christus")
    t = t.replace("2. August", "zweiten August")
    for a, b in PRON:
        t = re.sub(r"\b%s\b" % a, b, t)
    def num(m):
        s = m.group(0)
        if s in YEARS: return YEARS[s]
        return num2words(int(s.replace(".", "")), lang="de")
    t = re.sub(r"\d{1,3}(?:\.\d{3})+|\d+", num, t)
    t = re.sub(r"\beinhundert", "hundert", t)
    t = re.sub(r"\beintausend", "tausend", t).replace("zweihunderteins", "zweihundertundeins")
    return t

def fmt(sec):
    return f"{int(sec // 60)}:{int(sec % 60):02d}"

def main():
    timing = None
    tp = HERE / "voice" / "timing.json"
    if tp.exists():
        timing = json.loads(tp.read_text())
    lines, md, txt = [], [], []
    words = 0
    md.append(f"# Skript – Imperien & Karten, Folge 1: „{TITLE}“\n")
    md.append("Stand: automatisch erzeugt aus `script_data.py`. Belege: Kürzel aus QUELLEN.md "
              "(Q1 Polybios 3 · Q2 Livius 22 · Q3 Livius 21 · Q4 Livius 23 · Q5 Britannica · Q7 nur Hinweis). "
              "**FC** = Beleg nur in der Kapiteltabelle des Briefings, nicht in der Belegliste → im Faktencheck bestätigen. "
              "**Deutung** = Einordnung, als solche formuliert. `[SHORT]` = in sich geschlossener 10–20-s-Moment.\n")
    md.append("Stimme: vorläufige Ersatzstimme (Qwen3-TTS, Klon der Testfolgen-Stimme), feste ElevenLabs-Stimme folgt.\n")
    for ci, ch in enumerate(CHAPTERS):
        t0 = ""
        if timing:
            t0 = f" · ab {fmt(timing['chapters'][ci]['start'])}"
        md.append(f"\n## Kapitel {ci}: {ch['title']}{t0}\n")
        md.append(f"- **Kernaussage:** {ch['kern']}\n- **Bildidee:** {ch['bild']}\n")
        md.append("| # | Zeit | Sprechertext | Beleg |\n|---|---|---|---|")
        txt.append(f"\n## {ch['title']}\n")
        for si, (text, src, mark) in enumerate(ch["s"]):
            sid = f"c{ci}s{si}"
            sp = spoken(text)
            words += len(text.split())
            lines.append(dict(id=sid, chapter=ci, text=text, spoken=sp))
            tt = fmt(timing["lines"][sid]["start"]) if timing else "–"
            short = ""
            if "SHORT>" in mark: short = "**[SHORT ▶]** "
            if "<SHORT" in mark: short += " **[◀ SHORT]**"
            pre = short if short.startswith("**[SHORT ▶]") else ""
            post = short.replace("**[SHORT ▶]** ", "") if short else ""
            md.append(f"| {sid} | {tt} | {pre}{text}{post} | {src or '–'} |")
            txt.append(text)
    md.append(f"\n---\nWörter gesamt: {words}" + (f" · gemessene Dauer: {fmt(timing['total'])}" if timing else ""))
    md.append("\n## Aussprache (nur Stimme)\n")
    md.append("| Wort | gesprochen als |\n|---|---|")
    for a, b in PRON:
        md.append(f"| {a} | {b} |")
    md.append("| Hannibal, Hasdrubal, Maharbal, Aufidus, Trasimenischer See | wie geschrieben (deutsche Betonung) |")
    (HERE / "SKRIPT.md").write_text("\n".join(md) + "\n")
    (HERE / "SPRECHERTEXT.txt").write_text(f"{TITLE}\n" + "\n".join(txt) + "\n")
    (HERE / "tts_lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=1))
    print("Sätze:", len(lines), "Wörter:", words)

if __name__ == "__main__":
    main()
