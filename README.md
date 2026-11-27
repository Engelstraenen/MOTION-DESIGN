# 🎬 Motion Design – Motion-Story-Engine

Erklärvideos und Reels im **After-Effects-Motion-Design-Stil**, komplett **per Code** (React/[Remotion](https://www.remotion.dev)).
Keine KI-Videos: alles wird aus Typografie, Grafik, Fotos und Stock-Footage animiert.

Erstes Projekt: **„Der NVIDIA-Crash“** (Herbst 2026), 9:16, ca. 10 Minuten, deutsch.

## Pipeline

```
Thema → Recherche → Skript (Beats) → Stimme + Wort-Timing → Kontext-Hintergründe → Motion Design → Render
```

| Schritt | Was passiert | Wo |
|---|---|---|
| Recherche | Fakten-Dossier mit Belegstufen | `stories/<name>/recherche_dossier.md` |
| Skript | Sprechtext + visuelle Beats pro Satz (eigene Mini-Sprache) | `src/script.mjs` |
| Stimme | Microsoft Neural TTS (de-DE) inkl. Zeitstempel pro Wort | `tools/tts.py` → `public/vo/`, `src/data/timing.json` |
| Timing | Jede Grafik wird auf das gesprochene Wort geschnitten | `src/timeline.ts` |
| Hintergründe | Passendes Footage je nach gesprochenem Thema, durchgehende Spur mit Zoom-Dissolves | `src/timeline.ts` (RULES), `src/plates.tsx` |
| Motion | Kinetische Typo, Zähler, Sticker, Torn Paper, Charts, Karten, Stempel … | `src/scenes/*.tsx` |
| Übergänge | Push, Whip, Zoom-Through, Iris, Farbflächen-Wischer mit Bewegungsunschärfe, 3D-Kamera | `src/trans.tsx` |
| Sound | Musikbett pro Kapitel, SFX automatisch je Szenentyp | `src/Main.tsx` |

## Loslegen

```bash
npm install
pip install edge-tts "rembg[cpu]" yt-dlp
./tools/fetch_media.sh          # lizenzfreie Mixkit-Clips/Sounds laden (nicht im Repo)
npm run story                   # Skript exportieren, Stimme erzeugen, Assets indexieren
npm run dev                     # Remotion Studio: Live-Vorschau mit Timeline
npm run render                  # finales Video (1620×2880, danach auf 1440×2560 skalieren)
```

## Skript-Format (Beats)

```js
B("Fünf Komma acht Billionen Dollar.",
  { t: "num", from: 0, to: 5.8, dec: 1, pre: "$", suf: " BIO.", c: "green", ctx: "money3" }),
B("Doch genau hier beginnt der Absturz.",
  { t: "kin", w: ["DOCH"], f: "archivo", c: "red" },
  { at: 2, t: "chart", from: "2026-10-01", to: "2026-10-09", c: "red" }),   // at = ab Wort Nr. 2
```

Szenentypen: `kin` (kinetische Wörter), `num` (Zähler), `photo`, `torn` (Foto im gerissenen Papier), `vid` (Footage + Untertitel),
`echo` („< here's what nobody says >“-Stil), `sun` (Sonnenstrahlen → Uhr), `neon`, `sky` (Gold-Schrift + 3D-Globus),
`chart` (echte Kursdaten), `head` (Zeitungsausschnitt), `quote`, `map` (Weltkarte), `date` (Kalenderblatt), `stamps`,
`vs`, `rank`, `memo` (Schreibmaschine), `post` (Mail/Social Post), `loop` (Kreislauf), `list`, `weeks`, `final`, `end`.

`ctx` setzt den Hintergrund fest; ohne `ctx` wählt die Engine automatisch Footage passend zum gesprochenen Text.

## Roadmap

- [ ] `make-story "Thema" --dauer 60` – Recherche + Skript automatisch (Claude-API), danach komplette Pipeline
- [ ] mehrere Stories parallel (`stories/<name>/`), Engine von Story-Daten trennen
- [ ] weitere Stile/Presets (Retro, Clean, Neon …)

## Lizenzen

Quellen und Bildrechte: siehe [CREDITS.md](CREDITS.md). Mixkit-Clips, -Musik und -Sounds sind lizenzfrei nutzbar, dürfen aber nicht als Rohdateien weiterverteilt werden – deshalb nicht im Repo.
Remotion ist für Einzelpersonen und Firmen bis 3 Mitarbeitende kostenlos ([Lizenz](https://www.remotion.dev/license)).
