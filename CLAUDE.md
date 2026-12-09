# Motion Design – Arbeitsanweisung für Claude

Dieses Repo ist die **Motion-Design-Abteilung**: Aufträge (meist von Grokbot/YouTube-Kanälen) werden hier zu fertigen Videos.

## Auftrag abarbeiten
1. **Aufträge finden:** offene Issues mit Label `video-auftrag` bzw. Dateien in `jobs/inbox/`. Status im Issue kommentieren („in Produktion“).
2. **Recherche:** Fakten-Dossier mit Belegstufen (✔✔ zwei seriöse Quellen, ✔ eine, ~ schwach, ! widersprüchlich) nach `stories/<slug>/recherche_dossier.md`. Nichts erfinden; Unsicheres im Skript als solches formulieren.
3. **Skript:** `src/script.mjs` im Beat-Format (siehe README). Zahlen für die Stimme ausschreiben. Pro Beat 1–3 Visuals, Wechsel alle 2–3 s.
4. **Stimme – Monats-Regel (fest):** Jeden Monat **zuerst ElevenLabs** (Jahresabo, 600.000 Credits pro Monat, werden monatlich neu gutgeschrieben) **komplett aufbrauchen**, danach **Qwen3-TTS** (gratis, Open Source). Das Erneuerungsdatum muss niemand kennen: `tools/stimmen/stimme.py` mit `"el:<Voice-ID>|qw:<Figur>"` probiert ElevenLabs und schaltet bei leerem Guthaben (`quota_exceeded`) automatisch auf Qwen um. Details, Figuren und Besetzungen: `tools/stimmen/README.md`. Danach `python3 tools/stimmen/align_vo.py` bzw. Modus `kapitel` für die Zeitstempel. SJinn `seed-audio-1-0` nur noch, wenn Credits da sind.
5. **Assets:** Fotos nur frei lizenziert (Wikimedia CC; Lizenz in `CREDITS.md`), Footage/Musik/SFX von Mixkit (`tools/fetch_media.sh`). Keine KI-Bilder echter Personen.
6. **Prüfen:** Standbilder mit `node tools/stills.mjs <ordner> <frames>` ansehen, bevor voll gerendert wird. Erst eine Vorschau-Minute, dann das ganze Video.
7. **Rendern:** `npx remotion render NvidiaCrash out/raw.mp4 --scale=1.5 --crf=14`, danach mit ffmpeg auf 1440×2560 (lanczos) + Loudness −14 LUFS.
8. **Liefern:** MP4 in den Branch `deliveries` unter `jobs/<slug>/` (Dateien < 100 MB), Link + Sprechertext + Quellen + Titel/Beschreibungs-Vorschlag ins Issue; Auftragsdatei nach `jobs/done/`.

## Kanäle (feste Vorgaben)
- **Gedankenschmiede** → Filmstil **immer AE-Collage** (NVIDIA-Crash-Stil), für alle Briefings dieses Kanals, unabhängig vom Stil-Feld. Details: `channels/gedankenschmiede.md`.
- Weitere Kanäle: Profil unter `channels/<kanal>.md` anlegen.

## Stilregeln (AE-Collage)
- Nichts steht still: 3D-Kamera, Parallaxe, maskierte Wort-Animationen, Shape-Bursts.
- Hintergründe passend zum Gesprochenen, als durchgehende Spur mit Zoom-Dissolves (`src/plates.tsx`, RULES in `src/timeline.ts`).
- Übergänge überlappend mit Bewegungsunschärfe (`src/trans.tsx`), Schnitte auf das gesprochene Wort.
- Farben: NVIDIA-Grün/Rot/Schwarz/Papier je nach Thema anpassen; Schrift Archivo Black / Anton / Inter Tight.

## Lizenzen
Mixkit-Rohdateien nie ins Repo committen (nur fertige Videos). Remotion-Lizenz: frei bis 3 Mitarbeitende.
