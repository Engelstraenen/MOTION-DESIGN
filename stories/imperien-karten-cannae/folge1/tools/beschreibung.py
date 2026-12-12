#!/usr/bin/env python3
"""Erzeugt BESCHREIBUNG.md (Titelvorschlag, YouTube-Kapitel, Quellenblock) aus voice/timing.json.
Aufruf aus folge1/:  python3 tools/beschreibung.py"""
import json, pathlib, sys
HERE = pathlib.Path(".").resolve()
sys.path.insert(0, str(HERE))
from script_data import CHAPTERS, TITLE

TM = json.load(open("voice/timing.json"))

def ts(t):
    t = int(t)
    return f"{t // 60:02d}:{t % 60:02d}"

kap = []
for i, ch in enumerate(CHAPTERS):
    st = 0 if i == 0 else TM["chapters"][i]["start"]
    kap.append(f"{ts(st)} {ch['yt']}")

QUELLEN = """Quellen
- Polybios, Historien, Buch 3 (Kap. 56, 60, 84, 107–118), engl. Übers. W. R. Paton, LacusCurtius:
  https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Polybius/3*.html
- Livius, Ab urbe condita, Buch 22 (Kap. 36, 44–52), Wikisource:
  https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_22
- Livius, Ab urbe condita, Buch 21 (Alpenüberquerung), Wikisource:
  https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_21
- Livius, Ab urbe condita, Buch 23 (Kap. 7, Capua), Wikisource:
  https://en.wikisource.org/wiki/From_the_Founding_of_the_City/Book_23
- Encyclopaedia Britannica, „Battle of Cannae“ (Patrick Hunt):
  https://www.britannica.com/event/Battle-of-Cannae

Weiterführende Literatur
- Adrian Goldsworthy: Cannae. Hannibal's Greatest Victory, 2001.

Hinweise
- Alle Zahlen sind antike Angaben oder Schätzungen; umstrittene Werte als Spanne mit Quelle.
- Datum, genauer Ort und Ausrichtung der Schlacht sind in der Forschung umstritten; die Karten sind schematisch.
- Kartengrundlage: Natural Earth (gemeinfrei).
- Animation, Karten und Stimme wurden mit KI-Unterstützung erstellt."""

md = f"""# Beschreibung – Folge 1: Cannae

**Titelvorschlag:** {TITLE}

Länge: {ts(TM['total'])} · Timing: {"geschätzt" if TM.get("estimate") else "aus der fertigen Stimme"}

```
Wie konnte ein kleineres Heer ein größeres vollständig einschließen? Folge 1 von „Imperien & Karten“: die Schlacht von Cannae, 216 v. Chr. – mit animierten Karten, nach Polybios und Livius.

Kapitel
{chr(10).join(kap)}

{QUELLEN}
```
"""
pathlib.Path("BESCHREIBUNG.md").write_text(md)
print(md)
