# Stimmen

## Monats-Regel (fest, Stand 09.12.2026)
1. **Zuerst ElevenLabs**: Jahresabo, jeden Monat werden 600.000 Credits neu gutgeschrieben. Die werden jeden Monat komplett verbraucht.
2. **Danach Qwen3-TTS**: gratis, Open Source (Alibaba, Apache 2.0). Stimmklon aus unseren eigenen Figuren in `referenzen/`.

Das Datum der Erneuerung muss niemand kennen (der API-Schlüssel darf das Konto nicht auslesen). Die Besetzung wird so geschrieben, dass das Werkzeug selbst umschaltet:
```
{"ERZAEHLER": "el:<ElevenLabs-Voice-ID>|qw:erzaehler_tief"}
```
Solange Guthaben da ist, spricht ElevenLabs. Bei `quota_exceeded` geht es für den Rest des Laufs automatisch mit Qwen weiter, mit derselben Figur aus der Bibliothek.

### Qwen3-TTS (`qw:<figur>[:1.7B|0.6B]`)
- Modelle: `Qwen/Qwen3-TTS-12Hz-1.7B-Base` (Standard, beste Qualität), `Qwen/Qwen3-TTS-12Hz-0.6B-Base` (schneller). Sie werden beim ersten Aufruf von Hugging Face geladen.
- Voller Klon: Referenz-MP3 plus ihr Wortlaut. Der Wortlaut wird einmal per Whisper erkannt und als `referenzen/<figur>.txt` gespeichert.
- Jeder Satz wird per Whisper nachgehört. Bei erfundenen oder fehlenden Wörtern wird der Satz neu erzeugt (wie bei Chatterbox).
- Tempo ohne Grafikkarte (4 Kerne): etwa 6× Echtzeit, eine 10-Minuten-Folge braucht also rund 60 Minuten.
- Nur eigene Figuren klonen (siehe „Nicht klonen“ unten).

```
python3 tools/stimmen/stimme.py kapitel "el:onwK4e9ZLuTAKqWW03F9|qw:erzaehler_tief"
python3 tools/stimmen/stimme.py rollen zeilen.json besetzung.json vo_out/
```

---

# Stimmen ohne ElevenLabs (frühere Wege)

Stand 07.12.2026: Das ElevenLabs-Guthaben ist aufgebraucht. Dieser Ordner ersetzt es mit drei Wegen.
Getestet mit demselben Text, jeweils nachgehört per Whisper und per Stimmvergleich.

| Weg | Kosten | Qualität | Stimme klonen / Figur beibehalten | Tempo |
|---|---|---|---|---|
| **SJinn „seed-audio-1-0“** (Hauptweg) | 100 Credits ≈ 25 s Sprache (bei 71.000 Credits ≈ 5 h) | sehr gut, Text fehlerfrei | ja, über Referenz `@Audio1` (Ähnlichkeit 0,97) | ca. 1 Min. pro Zeile, beliebig viele Zeilen gleichzeitig |
| **Chatterbox Multilingual** (gratis, MIT-Lizenz) | 0 € | gut, gelegentlich erfundene Wörter → **automatische Kontrolle** prüft jeden Satz und erzeugt ihn bei Bedarf neu | ja, aus 10–20 s Referenz (Ähnlichkeit 0,97) | ohne Grafikkarte etwa 7× Echtzeit (10 Min. Folge ≈ 70–90 Min.) |
| **Microsoft-Neural (edge-tts)** (gratis) | 0 € | ordentlich, etwas glatter | nein, 12 feste deutsche Stimmen | sofort |

## Stimmenbibliothek (`bibliothek.json`, Dateien in `referenzen/`)
14 feste Figuren, einmal per SJinn entworfen. Jede ist Referenz für SJinn **und** für den Gratis-Klon:
erzaehler_tief · erzaehlerin_warm · junger_mann · junge_frau · beamtin · putzfrau · moderator ·
minister · lobbyist · opa · nachrichten · chefin · handwerker · kind

Die Thorsten-Stimme (CC0, frei für alles) lässt sich ebenfalls nutzen: neutral, amüsiert, hessisch.
Neue Figur: per SJinn mit Beschreibung + ca. 20 s Probetext erzeugen, MP3 nach `referenzen/`, Eintrag in `bibliothek.json`.

**Nicht klonen:** fremde Stimmen echter Personen und Stimmen aus der ElevenLabs-Bibliothek (z. B. „Chris Beck“). Die gehören den Sprechern.

## Ablauf A: SJinn (Hauptweg, Claude erledigt das über die SJinn-Anbindung)
1. Pro Zeile/Kapitel `create_audio_task` mit Modell `seed-audio-1-0`, `audio_urls: [<sjinn_url oder referenz_url der Figur>]`, Prompt:
   `Exakt dieselbe Stimme und Sprechweise wie in @Audio1 (Stimmklon)[, Stimmung]. Nur Sprache, keine Musik, keine Geräusche. Spricht exakt diesen Text auf Deutsch: "…"`
   Zahlen im Text ausschreiben. Längere Kapitel in Abschnitte von etwa 20–30 s teilen.
2. Ergebnisse nach `public/vo/<kapitel>.mp3` laden (bei Kapiteln aus mehreren Teilen mit ffmpeg zusammenfügen).
3. `python3 tools/stimmen/align_vo.py sjinn` → `src/data/timing.json` (Wort-Zeitstempel per Whisper).

## Ablauf B: Gratis per Code
Einmalig: `bash tools/stimmen/setup.sh`

```
# Erklärvideo (src/script.json -> public/vo + timing.json)
python3 tools/stimmen/stimme.py kapitel cb:erzaehler_tief:0.5
python3 tools/stimmen/stimme.py kapitel edge:de-DE-ConradNeural:+4%:-2Hz

# Folge mit mehreren Figuren
python3 tools/stimmen/stimme.py rollen zeilen.json besetzung.json vo_out/
```
`besetzung.json` ordnet jeder Rolle einen Motor zu, auch gemischt, z. B.
`{"ERZAEHLER": "cb:erzaehler_tief:0.5", "BEAMTIN": "cb:beamtin:0.4", "TIMO": "edge:de-DE-KillianNeural:+6%"}`.
Bereits erzeugte Zeilen werden beim erneuten Aufruf übersprungen, ein Abbruch kostet also nichts.

`cb:<figur>:<ausdruck>`: Ausdruck 0.3 = ruhig, 0.5 = normal, 0.8 = übertrieben (Comedy).

## Empfehlung
- Hauptstimmen und Pointen: **SJinn** (beste Betonung, Credits sind vorhanden).
- Viel Text / Nebenrollen / wenn Credits knapp werden: **Chatterbox** mit derselben Figur aus der Bibliothek (gleicher Klang, kostenlos).
- Schnelle Entwürfe zum Timing: **edge**.

## Neue Besetzung der laufenden Serien (`besetzungen.json`)
Die bisherigen ElevenLabs-Stimmen wurden **nicht geklont**. Stattdessen wurden sie vermessen (Tonhöhe, Tempo, Klangfarbe per Stimmerkennung).
Danach wurden eigene Stimmen nach Beschreibung entworfen und die ähnlichste ausgewählt.
Skala „Nähe“: ab etwa 0,95 dieselbe Stimme, 0,85–0,90 sehr ähnlicher Typ, unter 0,70 klar anders.
In `besetzungen.json` steht je Serie und Rolle die Figur aus `referenzen/` samt Messwert.
Für Nebenrollen ohne eigene Zeile gilt: passende Figur aus der Bibliothek nehmen.

| Serie | Rolle → Figur (Nähe) |
|---|---|
| Lage spitzt sich zu | Erzähler → serie_krimi_erzaehler (0,82) · Timo → serie_timo (0,83) · Kerstin → serie_navi (0,84) · Putzfrau/Oma → erzaehlerin_warm (0,87) · Moderator → nachrichten (0,81) · Minister → erzaehler_tief (0,83) · Parteimann → serie_mystery_erzaehler (0,81) · Lieferant → serie_maerchen_erzaehler (0,75) · Schulleiter → moderator (0,78) |
| Fast raus | Erzähler → erzaehler_tief (0,84) |
| Gipfelsturz | Erzähler → nachrichten (0,89) |
| Nicht aufmachen | Erzähler → serie_mystery_erzaehler (0,89) · Navi → serie_navi (0,86) |
| Falsche Anleitung | Sprecher → serie_radiomoderator (0,84) |

Innerhalb einer Serie hat jede Rolle eine eigene Figur. Über Serien hinweg dürfen sich Figuren wiederholen.
