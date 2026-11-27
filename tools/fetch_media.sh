#!/bin/bash
# Lädt die frei lizenzierten Mixkit-Clips neu (nicht im Repo, da Mixkit keine Weitergabe der Rohdateien erlaubt).
# Weitere Clips/Musik/Sounds: auf mixkit.co suchen und unter public/vid, public/music, public/sfx ablegen (Namen siehe MEDIA.md).
cd "$(dirname "$0")/../public" && mkdir -p vid music sfx
get() { [ -f "vid/$2.mp4" ] || curl -s -A "Mozilla/5.0" -o "vid/$2.mp4" "https://assets.mixkit.co/videos/$1/$1-720.mp4" && echo "ok $2"; }
get 3653 sky_clouds; get 3428 sky_clouds2; get 23524 banknotes_falling; get 22753 gold_coins; get 18249 forex_prices
get 47798 stock_realtime; get 14154 abstract_luminous; get 35644 red_bokeh; get 26763 newspaper_flip; get 4000 nyc_sky_night
get 4181 nyc_zoomout; get 23281 circuit_processor; get 23218 datacenter_night2; get 14143 hud_graph_growth; get 39786 police_lights
get 21585 clouds_speeding
sfx() { [ -f "sfx/$1.mp3" ] || curl -s -A "Mozilla/5.0" -o "sfx/$1.mp3" "https://assets.mixkit.co/active_storage/sfx/$2/$2-preview.mp3" && echo "ok $1"; }
sfx whoosh_1 1489; sfx whoosh_2 1492; sfx whoosh_3 1491; sfx whoosh_4 1714; sfx whoosh_5 1490; sfx swoosh_1 1486; sfx swoosh_2 166; sfx swoosh_3 1146
sfx impact_1 788; sfx impact_2 2908; sfx impact_3 2182; sfx impact_4 2198; sfx impact_5 833; sfx pop_1 2358; sfx pop_2 2354; sfx pop_3 3005; sfx pop_4 2357
sfx glitch_1 2566; sfx glitch_2 2563; sfx glitch_3 2950; sfx glitch_4 1022; sfx paper_1 1104; sfx paper_2 1107; sfx paper_3 2385
sfx camera_shutter 1430; sfx clock_tick 1045; sfx typewriter 1376; sfx notification 933; sfx riser_1 2608; sfx riser_2 1287
