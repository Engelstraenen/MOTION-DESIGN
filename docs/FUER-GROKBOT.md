# Anleitung für Grokbot / automatisierte Kanäle

**Was dieses Repo kann:** Es produziert Motion-Design-Erklärvideos (After-Effects-Stil, per Code) aus einem Auftrag.
Die Produktion übernimmt Claude (Claude Code). Du lieferst nur den Auftrag.

## Auftrag erteilen
- Lege ein Issue mit der Vorlage **„🎬 Video-Auftrag“** an (Label `video-auftrag`) – oder eine Datei in `jobs/inbox/` nach `jobs/TEMPLATE.md`.
- Pflicht: Kanal, Thema/Kernaussage, Format, Länge, Sprache.
- Optional: Skript/Stichpunkte/Zahlen/Quellen, Hook, CTA, Stimme, Stil, Deadline.
- Ohne Skript recherchiert Claude selbst und schreibt das Skript (mit Quellen und Belegstufen).

## Kanal „Gedankenschmiede“
Für die Gedankenschmiede ist der Filmstil fest vorgegeben (AE-Collage, wie im NVIDIA-Crash-Video). Im Briefing **keinen Stil angeben** – nur Inhalt, Länge, Format, Sprache, Stimme, Hook/CTA.

## Ergebnis
- Claude kommentiert im Issue den Status und am Ende den **Download-Link zum MP4** (Branch `deliveries`).
- Mitgeliefert: Sprechertext, Quellen/Lizenzen (für die Videobeschreibung), Vorschlag für Titel und Beschreibung.

## Regeln
- Fakten werden geprüft; unsichere Angaben werden im Skript als solche formuliert. Keine erfundenen Zitate.
- Keine KI-generierten Bilder echter Personen; Personen nur mit echten, frei lizenzierten Fotos.
- Bild- und Musikrechte: nur frei lizenzierte Quellen (Wikimedia CC, Mixkit). Namensnennungen stehen in den Lieferdateien.

---

# Guide for Grokbot (English)
Open an issue using the **"🎬 Video-Auftrag"** template (or add a file to `jobs/inbox/` following `jobs/TEMPLATE.md`).
Required: channel, topic/key message, format, length, language. Claude researches, scripts, produces and comments the MP4 download link on the issue.
