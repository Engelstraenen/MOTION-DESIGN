# Imperien & Karten – Folge 1: Cannae · 30-s-Kartentest

HyperFrames-Projekt (HTML → Video) für den 30-Sekunden-Kartentest „Cannae: Wie Hannibal Rom in die Zange nahm“ (216 v. Chr.).
Status: Test geliefert, Rückmeldung des Teams steht aus. Noch keine ganze Folge.

- Vorschau (480p, 30 s, 2,5 MB): `jobs/imperien-karten-cannae/video-1-30s-kartentest-cannae-480p.mp4`
- Composition: `kartentest/index.html` (wird von `tools/build.py` erzeugt – dort ändern, nicht im HTML)
- Pergament-Textur: `tools/parchment.py` → `kartentest/assets/pergament.jpg`
- Italien-Übersicht: `italy.mjs` (Natural Earth über npm `world-atlas`) → `italy.json`
- Stimme (vorläufig, Casting offen): Qwen3-TTS – Referenzstimme per VoiceDesign (`tools/tts_design.py`), übrige Sätze geklont (`tools/tts_clone.py`); Schnitt, Tempo ×1,12 und −14 LUFS mit `tools/mixvoice.py` → `voice/timing.json` + `kartentest/assets/stimme.wav`
- Atmo: synthetisiert (ffmpeg), ca. −36 LUFS, `kartentest/assets/atmo.wav`

## Neu bauen (aus diesem Ordner)
```
npm install                      # hyperframes, gsap, world-atlas, topojson-client, d3-geo
python3 tools/build.py           # schreibt kartentest/index.html aus voice/timing.json
cd kartentest && npx hyperframes check && npx hyperframes render -q looks -o renders/master_1080p.mp4
ffmpeg -i renders/master_1080p.mp4 -vf scale=854:480:flags=lanczos -c:v libx264 -crf 23 -c:a aac -b:a 128k out_480p.mp4
```

## Inhaltliche Regeln (aus Briefing/QUELLEN)
- Rom = blau, Karthago = rot. Keine Blut-/Kampfszenen.
- Einzige Zahl: „geschätzt rund 80.000 Mann“ (Polybios 3,113). Quellenzeile: „Aufstellung nach Polybios 3,113–116“.
- Lage, Ausrichtung und Maßstab sind als schematisch gekennzeichnet (Polybios und Livius widersprechen sich bei der Himmelsrichtung).
