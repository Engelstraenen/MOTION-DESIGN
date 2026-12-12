#!/usr/bin/env python3
"""Erzeugt kartentest/index.html (HyperFrames) für den 30-s-Kartentest Cannae.
Zeiten der Sprechersätze kommen aus voice/timing.json (Start in Sekunden je Satz)."""
import json, math, random, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "kartentest" / "index.html"
timing = json.loads((ROOT / "voice" / "timing.json").read_text())
S = timing["starts"]        # Satzanfänge
D = timing["durs"]          # Satzlängen
DUR = 30

rnd = random.Random(216)

BLUE, BLUE_D, BLUE_L = "#2a5aa6", "#132f5e", "#dfe8f6"
RED, RED_D = "#b42a22", "#5e130e"
INK = "#3a2814"

# ---------------------------------------------------------------- Karte (statisch)
VB = (-500, -350, 3400, 2200)

def hachure_hill(cx, cy, r, n=46):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-0.05, 0.05)
        r0 = r * rnd.uniform(0.45, 0.6)
        r1 = r * rnd.uniform(0.9, 1.08)
        out.append(f"M{cx+r0*math.cos(a):.1f},{cy+r0*0.62*math.sin(a):.1f}L{cx+r1*math.cos(a):.1f},{cy+r1*0.62*math.sin(a):.1f}")
    return "".join(out)

hills = [(2160, 820, 120), (2320, 1060, 90), (120, 300, 150), (-120, 560, 110), (250, 1450, 140), (520, 1650, 100),
         (2550, 1500, 130), (1250, 1640, 90), (-200, 1200, 120)]
hill_paths = "".join(f'<path d="{hachure_hill(*h)}"/>' for h in hills)

# Feldschraffur: kurze parallele Strichgruppen
def field(cx, cy, w, h, ang):
    out = []
    ca, sa = math.cos(ang), math.sin(ang)
    for k in range(int(h / 11)):
        off = -h / 2 + k * 11
        x0, x1 = -w / 2 + rnd.uniform(0, 18), w / 2 - rnd.uniform(0, 18)
        p0 = (cx + x0 * ca - off * sa, cy + x0 * sa + off * ca)
        p1 = (cx + x1 * ca - off * sa, cy + x1 * sa + off * ca)
        out.append(f"M{p0[0]:.0f},{p0[1]:.0f}L{p1[0]:.0f},{p1[1]:.0f}")
    return "".join(out)

fields = [(400, 900, 260, 160, -0.35), (600, 1250, 220, 140, 0.25), (1500, 1380, 260, 120, -0.15), (300, 650, 200, 120, 0.4),
          (2350, 1300, 200, 130, 0.3), (1000, 400, 240, 120, 0.1), (1500, 300, 200, 110, -0.3), (-150, 900, 200, 150, -0.2),
          (900, 1450, 220, 110, 0.35), (2550, 900, 160, 120, -0.4)]
field_paths = "".join(f'<path d="{field(*f)}"/>' for f in fields)

COAST = "M1150,-360 C1350,-200 1600,60 1900,180 S2350,430 2500,560 S2800,760 2920,820"
RIVER = "M1720,1860 C1760,1600 1960,1420 1960,1200 S1820,920 1880,760 S2080,500 2140,300 S2200,250 2230,230"

def town(cx, cy):
    parts = []
    for dx, dy, w, h in [(-34, -6, 26, 20), (-4, -14, 30, 24), (28, -4, 24, 18), (-18, 16, 28, 18), (14, 18, 22, 16)]:
        parts.append(f'<rect x="{cx+dx-w/2}" y="{cy+dy-h/2}" width="{w}" height="{h}"/>')
    parts.append(f'<rect x="{cx-6}" y="{cy-52}" width="14" height="36"/>')
    return "".join(parts)

# ---------------------------------------------------------------- Einheiten (lokal um 0,0)
def unit(cols, rows, w, h, fill, stroke, gap=6, uid=""):
    cw, ch = (w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows
    rects = [f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="6" fill="{stroke}" opacity="0.35" transform="translate(5,7)"/>']
    for r in range(rows):
        for c in range(cols):
            rects.append(f'<rect x="{-w/2 + c*(cw+gap):.1f}" y="{-h/2 + r*(ch+gap):.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="3" fill="{fill}" stroke="{stroke}" stroke-width="3"/>')
    return "".join(rects)

# Positionen (Zentrum) der Einheiten
U = {
    "rom-inf":   (1190, 975, unit(10, 4, 580, 250, BLUE, BLUE_D)),
    "rom-cav-r": (1630, 920, unit(3, 1, 140, 70, BLUE, BLUE_D)),
    "rom-cav-l": (770, 920, unit(3, 1, 160, 70, BLUE, BLUE_D)),
    "afr-l":     (835, 650, unit(3, 1, 150, 70, RED, RED_D)),
    "afr-r":     (1545, 650, unit(3, 1, 150, 70, RED, RED_D)),
    "kar-cav-l": (640, 655, unit(3, 1, 160, 66, RED, RED_D)),
    "kar-cav-r": (1720, 655, unit(3, 1, 140, 66, RED, RED_D)),
}

units_svg = "".join(f'<g id="{k}" class="unit">{v[2]}</g>' for k, v in U.items())

# leichte Truppen (Plänkler): Punkte
skirm = []
for i in range(16):
    x = 960 + i * 31 + rnd.uniform(-6, 6)
    skirm.append(f'<circle class="sk sk-b" cx="{x:.0f}" cy="{825 + rnd.uniform(-6,6):.0f}" r="9" fill="{BLUE}" stroke="{BLUE_D}" stroke-width="2.5"/>')
    skirm.append(f'<circle class="sk sk-r" cx="{x+14:.0f}" cy="{788 + rnd.uniform(-6,6):.0f}" r="9" fill="{RED}" stroke="{RED_D}" stroke-width="2.5"/>')
skirm_svg = "".join(skirm)

# Pfeile: (id, Pfad, Farbe, Endpunkt, Richtung)
def arrow(aid, d, end, prev, color, dark, w=24):
    ang = math.degrees(math.atan2(end[1] - prev[1], end[0] - prev[0]))
    return (f'<g id="{aid}" class="arrow">'
            f'<path class="ab" d="{d}" pathLength="100" stroke="{dark}" stroke-width="{w+10}" fill="none" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="110"/>'
            f'<path class="af" d="{d}" pathLength="100" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="110"/>'
            f'<g class="ah" transform="translate({end[0]},{end[1]}) rotate({ang:.1f})"><path d="M-6,-34 L46,0 L-6,34 Z" fill="{color}" stroke="{dark}" stroke-width="5" stroke-linejoin="round"/></g>'
            f'</g>')

ARROWS = [
    arrow("a-cav-r", "M1720,705 Q1725,790 1676,850", (1676, 850), (1700, 815), RED, RED_D),
    arrow("a-cav-l", "M640,705 Q648,800 722,858", (722, 858), (690, 835), RED, RED_D),
    arrow("a-push", "M1190,1080 L1190,890", (1190, 890), (1190, 950), BLUE_L, BLUE_D, 26),
    arrow("a-afr-l", "M790,700 Q770,830 842,930", (842, 930), (812, 895), RED, RED_D),
    arrow("a-afr-r", "M1590,700 Q1610,830 1538,930", (1538, 930), (1568, 895), RED, RED_D),
    arrow("a-rear", "M1690,960 C1720,1120 1440,1110 1250,1030", (1250, 1030), (1320, 1062), RED, RED_D, 28),
]
arrows_svg = "".join(ARROWS)

# Halbmond: zwei Pfade (Kontur + Segmente), d wird per Script gesetzt
def crescent_d(c):
    return f"M930,700 Q1190,{c} 1450,700"

italy = json.loads((ROOT / "italy.json").read_text())
italy_paths = "".join(
    f'<path d="{o["d"]}" fill="{"#c9ad7a" if o["n"]=="Italy" else "#e2d2ad"}" stroke="{INK}" stroke-width="{1.4 if o["n"]=="Italy" else 0.6}" stroke-opacity="0.8"/>'
    for o in italy["out"])
icx, icy = italy["cannae"]

# ---------------------------------------------------------------- Zeitplan
T = {}
T["build"] = 0.0
T["s2"] = S[1]
T["s3"] = S[2]
T["s4"] = S[3]
T["s5"] = S[4]
T["num"] = S[1] + D[1] * 0.50     # "geschätzt rund 80.000"
T["fewer"] = S[1] + D[1] * 0.80   # "Hannibal hatte weniger"
T["mid"] = S[2]                   # Mitte weicht
T["afr"] = S[3]
T["rear"] = S[3] + D[3] * 0.52    # "Und seine Reiterei ..."
T["ring"] = max(S[4] - 0.2, T["rear"] + 2.0)

html = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<script src="assets/gsap.min.js"></script>
<style>
  :root {{ --ink: {INK}; --blue: {BLUE}; --red: {RED}; --paper: #eadbb6; }}
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #8a6a3e; }}
  #root {{ position: relative; width: 100%; height: 100%; overflow: hidden; font-family: Inter, sans-serif; background: #8a6a3e; }}
  #stage {{ position: absolute; inset: 0; perspective: 1700px; perspective-origin: 50% 40%; }}
  #world {{ position: absolute; left: {(1920-VB[2])/2}px; top: {(1080-VB[3])/2}px; width: {VB[2]}px; height: {VB[3]}px; }}
  #world svg {{ width: 100%; height: 100%; display: block; }}
  .lbl {{ font-family: Inter, sans-serif; font-weight: 900; }}
  .topo {{ font-family: 'EB Garamond', serif; font-style: italic; fill: var(--ink); }}
  #vignette {{ position: absolute; inset: 0; pointer-events: none;
     background: radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(60,36,12,0.38) 85%, rgba(40,22,6,0.62) 100%); }}
  #fadein {{ position: absolute; inset: 0; background: #1c1208; }}
  .card {{ position: absolute; background: rgba(240,228,198,0.93); border: 2px solid rgba(58,40,20,0.75);
     box-shadow: 0 0 0 6px rgba(240,228,198,0.55), 0 0 0 8px rgba(58,40,20,0.45), 0 14px 30px rgba(40,24,8,0.30); color: var(--ink); }}
  #year {{ left: 76px; top: 64px; padding: 16px 30px 18px; }}
  #year .k {{ font-size: 28px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; opacity: 0.75; }}
  #year .v {{ font-size: 76px; font-weight: 900; letter-spacing: -0.02em; line-height: 1; margin-top: 4px; }}
  #inset {{ left: 76px; bottom: 76px; width: 360px; padding: 14px 18px 16px; }}
  #inset svg {{ width: 324px; height: 300px; display: block; }}
  #inset .t {{ font-size: 30px; font-weight: 900; margin-top: 6px; }}
  #inset .s {{ font-size: 28px; font-weight: 700; opacity: 0.75; }}
  #nums {{ left: 76px; bottom: 76px; padding: 20px 30px 18px; width: 790px; }}
  #nums .row {{ display: flex; align-items: center; gap: 18px; font-size: 40px; font-weight: 900; line-height: 1.15; }}
  #nums .row + .row {{ margin-top: 12px; }}
  #nums .chip {{ display: inline-block; width: 30px; height: 30px; border-radius: 4px; flex: none; }}
  #nums .muted {{ font-weight: 700; }}
  #nums .src {{ font-size: 28px; font-weight: 700; opacity: 0.7; margin-top: 14px; }}
  #headline {{ left: 50%; top: 64px; padding: 14px 36px 18px; transform: translateX(-50%); text-align: center; }}
  #headline .v {{ font-size: 64px; font-weight: 900; letter-spacing: -0.015em; white-space: nowrap; }}
  #headline .bar {{ height: 8px; background: var(--red); margin-top: 8px; border-radius: 4px; }}
  #source {{ left: 76px; bottom: 64px; padding: 10px 20px; font-size: 28px; font-weight: 700; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080">

  <div id="stage">
    <div id="world" data-layout-ignore>
      <svg viewBox="{' '.join(map(str, VB))}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="seaClip"><path d="{COAST} L3000,820 L3000,-400 L1100,-400 Z"/></clipPath>
        </defs>
        <image href="assets/pergament.jpg" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}" preserveAspectRatio="none"/>

        <!-- Meer + gestochene Küste -->
        <g id="sea" opacity="0">
          <path d="{COAST} L3000,820 L3000,-400 L1100,-400 Z" fill="#7d8f8c" opacity="0.22"/>
          <g clip-path="url(#seaClip)" fill="none" stroke="{INK}" stroke-linecap="round">
            <path d="{COAST}" transform="translate(16,-22)" stroke-width="3" opacity="0.45"/>
            <path d="{COAST}" transform="translate(34,-46)" stroke-width="2.4" opacity="0.32"/>
            <path d="{COAST}" transform="translate(56,-74)" stroke-width="2" opacity="0.22"/>
            <path d="{COAST}" transform="translate(82,-108)" stroke-width="1.6" opacity="0.14"/>
          </g>
          <text class="topo" x="2380" y="120" font-size="58" letter-spacing="10" opacity="0.7" transform="rotate(24 2380 120)">Adriatisches Meer</text>
        </g>
        <path id="coast" d="{COAST}" pathLength="100" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="110"/>

        <!-- Gelände -->
        <g id="terrain" opacity="0" fill="none" stroke="{INK}" stroke-linecap="round">
          <g stroke-width="2.2" opacity="0.30">{field_paths}</g>
          <g stroke-width="3.2" opacity="0.55">{hill_paths}</g>
        </g>

        <!-- Aufidus -->
        <path id="river-b" d="{RIVER}" pathLength="100" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="110" opacity="0.85"/>
        <path id="river-f" d="{RIVER}" pathLength="100" fill="none" stroke="#9fb4b4" stroke-width="24" stroke-linecap="round" stroke-dasharray="100 120" stroke-dashoffset="110"/>
        <g id="riverlbl" opacity="0">
          <text class="topo" x="0" y="0" font-size="62" transform="translate(1992,1050) rotate(-78)">Aufidus</text>
          <text class="topo" x="0" y="0" font-size="38" opacity="0.8" transform="translate(2040,980) rotate(-78)">(Ofanto)</text>
        </g>

        <!-- Cannae -->
        <g id="town" opacity="0">
          <g fill="{INK}" opacity="0.85">{town(2160, 790)}</g>
          <text class="topo" x="2160" y="880" font-size="68" text-anchor="middle" font-weight="600">Cannae</text>
        </g>

        <!-- Nordpfeil + Maßstab -->
        <g id="compass" opacity="0" transform="translate(560,1160)">
          <circle r="86" fill="none" stroke="{INK}" stroke-width="3" opacity="0.6"/>
          <circle r="74" fill="none" stroke="{INK}" stroke-width="1.5" opacity="0.5"/>
          <g transform="rotate(-24)">
            <path d="M0,-110 L22,0 L0,14 L-22,0 Z" fill="{INK}"/>
            <path d="M0,110 L22,0 L0,-14 L-22,0 Z" fill="none" stroke="{INK}" stroke-width="3"/>
            <text x="0" y="-122" font-family="EB Garamond, serif" font-size="56" font-weight="700" text-anchor="middle" fill="{INK}">N</text>
          </g>
        </g>
        <g id="scale" opacity="0" transform="translate(470,1320)" fill="{INK}">
          <rect x="0" y="0" width="300" height="14" fill="none" stroke="{INK}" stroke-width="3"/>
          <rect x="0" y="0" width="75" height="14"/><rect x="150" y="0" width="75" height="14"/>
          <text x="150" y="58" font-family="Inter" font-weight="700" font-size="34" text-anchor="middle">ca. 1 km (schematisch)</text>
        </g>

        <!-- Truppen -->
        <g id="skirm" opacity="0">{skirm_svg}</g>
        <path id="cres-b" d="{crescent_d(900)}" fill="none" stroke="{RED_D}" stroke-width="80" stroke-linecap="butt" opacity="0"/>
        <path id="cres-f" d="{crescent_d(900)}" fill="none" stroke="{RED}" stroke-width="66" stroke-linecap="butt" stroke-dasharray="40 7" opacity="0"/>
        <rect id="rear" x="935" y="996" width="510" height="58" rx="6" fill="{RED}" stroke="{RED_D}" stroke-width="5" opacity="0"/>
        {units_svg}
        <rect id="ring-glow" x="775" y="555" width="830" height="535" rx="70" fill="none" stroke="{RED}" stroke-width="40" opacity="0"/>
        <rect id="ring" x="775" y="555" width="830" height="535" rx="70" pathLength="100" fill="none" stroke="{RED}" stroke-width="12" stroke-dasharray="100 120" stroke-dashoffset="110"/>
        {arrows_svg}

        <!-- Beschriftungen -->
        <g id="l-rom" opacity="0"><text class="lbl" x="1190" y="1260" font-size="74" text-anchor="middle" fill="{BLUE}" stroke="#f3e8cc" stroke-width="12" paint-order="stroke">Römer</text></g>
        <g id="l-kar" opacity="0"><text class="lbl" x="1190" y="560" font-size="74" text-anchor="middle" fill="{RED}" stroke="#f3e8cc" stroke-width="12" paint-order="stroke">Karthager</text></g>
        <g id="l-cav-b" opacity="0"><text class="lbl" x="1630" y="1010" font-size="44" text-anchor="middle" fill="{BLUE}" stroke="#f3e8cc" stroke-width="10" paint-order="stroke">Reiterei</text></g>
        <g id="l-cav-r" opacity="0"><text class="lbl" x="1720" y="590" font-size="44" text-anchor="middle" fill="{RED}" stroke="#f3e8cc" stroke-width="10" paint-order="stroke">Reiterei</text></g>
        <g id="l-afr" opacity="0">
          <text class="lbl" x="760" y="1110" font-size="50" text-anchor="middle" fill="{RED}" stroke="#f3e8cc" stroke-width="10" paint-order="stroke">Afrikaner</text>
          <text class="lbl" x="1620" y="1110" font-size="50" text-anchor="middle" fill="{RED}" stroke="#f3e8cc" stroke-width="10" paint-order="stroke">Afrikaner</text>
        </g>
        <g id="l-rear" opacity="0"><text class="lbl" x="1190" y="1130" font-size="50" text-anchor="middle" fill="{RED}" stroke="#f3e8cc" stroke-width="10" paint-order="stroke">Reiterei</text></g>
      </svg>
    </div>
  </div>

  <div id="vignette" data-layout-allow-occlusion data-layout-ignore></div>

  <!-- HUD -->
  <div id="year-c" class="clip" data-start="0" data-duration="{DUR}" data-track-index="2" style="position:absolute;inset:0;pointer-events:none;">
    <div id="year" class="card"><div class="k">Sommer</div><div class="v">216 v.&nbsp;Chr.</div></div>
  </div>

  <div id="inset-c" class="clip" data-start="0" data-duration="{S[1]+0.6:.2f}" data-track-index="3" style="position:absolute;inset:0;pointer-events:none;">
    <div id="inset" class="card">
      <svg viewBox="0 0 {italy['W']} {italy['H']}">
        <defs><clipPath id="icl"><rect width="{italy['W']}" height="{italy['H']}"/></clipPath></defs>
        <rect width="{italy['W']}" height="{italy['H']}" fill="#9fb0ab" opacity="0.45"/>
        <g clip-path="url(#icl)">{italy_paths}</g>
        <circle id="ipulse" cx="{icx:.1f}" cy="{icy:.1f}" r="12" fill="none" stroke="{RED}" stroke-width="4"/>
        <circle cx="{icx:.1f}" cy="{icy:.1f}" r="8" fill="{RED}" stroke="#fff3d6" stroke-width="2.5"/>
      </svg>
      <div class="t">Cannae</div>
      <div class="s">Apulien · Süditalien</div>
    </div>
  </div>

  <div id="nums-c" class="clip" data-start="{T['num']-0.4:.2f}" data-duration="{S[2]+1.2-(T['num']-0.4):.2f}" data-track-index="3" style="position:absolute;inset:0;pointer-events:none;">
    <div id="nums" class="card">
      <div class="row" id="n1"><span class="chip" style="background:{BLUE}"></span><span>Rom: geschätzt rund 80.000 Mann</span></div>
      <div class="row" id="n2"><span class="chip" style="background:{RED}"></span><span>Hannibal: <span class="muted">weniger</span></span></div>
      <div class="src">Quelle: Polybios 3,113 · antike Schätzung</div>
    </div>
  </div>

  <div id="head-c" class="clip" data-start="{T['ring']:.2f}" data-duration="{DUR-T['ring']:.2f}" data-track-index="4" style="position:absolute;inset:0;pointer-events:none;">
    <div id="headline" class="card"><div class="v">Doppelte Umklammerung</div><div class="bar" id="hbar"></div></div>
  </div>

  <div id="src-c" class="clip" data-start="{T['ring']+0.4:.2f}" data-duration="{DUR-T['ring']-0.4:.2f}" data-track-index="3" style="position:absolute;inset:0;pointer-events:none;">
    <div id="source" class="card">Aufstellung nach Polybios 3,113–116 · Lage und Ausrichtung schematisch</div>
  </div>

  <div id="fadein" data-layout-allow-occlusion data-layout-ignore></div>

  <audio id="voice" class="clip" src="assets/stimme.wav" data-start="0" data-duration="{DUR}" data-track-index="10" data-volume="1"></audio>
  <audio id="bed" class="clip" src="assets/atmo.wav" data-start="0" data-duration="{DUR}" data-track-index="11" data-volume="1"></audio>
</div>

<script>
(function() {{
  const tl = gsap.timeline({{ paused: true }});
  const U = {json.dumps({k: [v[0], v[1]] for k, v in U.items()})};
  for (const k in U) gsap.set("#" + k, {{ x: U[k][0], y: U[k][1], transformOrigin: "50% 50%", opacity: 0, scaleY: 0.05 }});

  // ---------- Kamera (nie still)
  const W = document.getElementById("world");
  const cam = (scale, rx, fx, fy) => ({{ scale: scale, rotationX: rx, x: -(fx - 1200) * scale, y: -(fy - 750) * scale }});
  gsap.set(W, Object.assign({{ transformOrigin: "50% 50%", force3D: true }}, cam(0.74, 6, 1450, 760)));
  tl.to(W, Object.assign({{ duration: {S[1]:.2f}, ease: "power2.inOut" }}, cam(0.80, 20, 1260, 860)), 0);
  tl.to(W, Object.assign({{ duration: {S[2]-S[1]:.2f}, ease: "sine.inOut" }}, cam(0.84, 21, 1200, 870)), {S[1]:.2f});
  tl.to(W, Object.assign({{ duration: {S[3]-S[2]:.2f}, ease: "power2.inOut" }}, cam(0.98, 23, 1200, 880)), {S[2]:.2f});
  tl.to(W, Object.assign({{ duration: {T['ring']-S[3]:.2f}, ease: "sine.inOut" }}, cam(0.94, 22, 1215, 930)), {S[3]:.2f});
  tl.to(W, Object.assign({{ duration: {DUR-T['ring']:.2f}, ease: "power1.out" }}, cam(0.84, 19, 1195, 930)), {T['ring']:.2f});

  // ---------- 0–4 s: Karte baut sich auf
  tl.fromTo("#fadein", {{ opacity: 1 }}, {{ opacity: 0, duration: 0.9, ease: "power1.out" }}, 0);
  tl.to("#sea", {{ opacity: 1, duration: 1.4, ease: "power1.out" }}, 0.5);
  tl.to("#coast", {{ strokeDashoffset: 0, duration: 2.0, ease: "power2.inOut" }}, 0.3);
  tl.to("#terrain", {{ opacity: 1, duration: 1.6, ease: "power1.out" }}, 0.8);
  tl.to(["#river-b", "#river-f"], {{ strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }}, 0.8);
  tl.to("#riverlbl", {{ opacity: 1, duration: 0.6 }}, 2.4);
  tl.to("#town", {{ opacity: 1, duration: 0.7 }}, 2.2);
  tl.to(["#compass", "#scale"], {{ opacity: 0.9, duration: 0.8 }}, 2.6);
  tl.fromTo("#year", {{ opacity: 0, y: -30 }}, {{ opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }}, 0.7);
  tl.fromTo("#inset", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.7, ease: "power3.out" }}, 1.4);
  tl.fromTo("#ipulse", {{ attr: {{ r: 10 }}, opacity: 1 }}, {{ attr: {{ r: 34 }}, opacity: 0, duration: 1.1, repeat: 2, ease: "power1.out" }}, 1.8);
  tl.to("#inset", {{ opacity: 0, x: -40, duration: 0.5, ease: "power2.in" }}, {S[1]-0.3:.2f});

  // ---------- 4–10 s: Aufstellung
  const a = {S[1]-1.6:.2f};
  tl.to("#rom-inf", {{ opacity: 1, scaleY: 1, duration: 0.9, ease: "back.out(1.4)" }}, a + 0.1);
  tl.to(["#rom-cav-l", "#rom-cav-r"], {{ opacity: 1, scaleY: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.12 }}, a + 0.5);
  tl.to(["#cres-b", "#cres-f"], {{ opacity: 1, duration: 0.6 }}, a + 1.2);
  tl.fromTo("#cres-f", {{ strokeDashoffset: 300 }}, {{ strokeDashoffset: 0, duration: 1.0, ease: "power2.out" }}, a + 1.2);
  tl.to(["#afr-l", "#afr-r"], {{ opacity: 1, scaleY: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.1 }}, a + 1.7);
  tl.to(["#kar-cav-l", "#kar-cav-r"], {{ opacity: 1, scaleY: 1, duration: 0.7, ease: "back.out(1.6)", stagger: 0.1 }}, a + 2.0);
  tl.fromTo("#l-rom", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, a + 0.6);
  tl.fromTo("#l-kar", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, a + 1.6);
  tl.fromTo(["#l-cav-b", "#l-cav-r"], {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, stagger: 0.15 }}, a + 2.4);
  tl.fromTo("#nums", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "power3.out" }}, {T['num']-0.35:.2f});
  tl.fromTo("#n2", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {T['fewer']:.2f});
  tl.fromTo("#n1", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.01 }}, {T['num']-0.35:.2f});
  tl.to("#nums", {{ opacity: 0, x: -40, duration: 0.5, ease: "power2.in" }}, {S[2]+0.5:.2f});

  // ---------- 10–16 s: Plänkler, Reiterkampf, Halbmond wird eingedrückt
  const b = {S[2]:.2f};
  tl.to(["#l-rom", "#l-kar", "#l-cav-b", "#l-cav-r"], {{ opacity: 0, duration: 0.5 }}, b - 0.3);
  tl.fromTo("#skirm", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, b - 0.6);
  tl.fromTo(".sk-b", {{ y: 0 }}, {{ y: -10, duration: 0.25, repeat: 5, yoyo: true, ease: "sine.inOut", stagger: 0.03 }}, b - 0.5);
  tl.fromTo(".sk-r", {{ y: 0 }}, {{ y: 10, duration: 0.25, repeat: 5, yoyo: true, ease: "sine.inOut", stagger: 0.03 }}, b - 0.5);
  tl.to("#skirm", {{ opacity: 0, duration: 0.5 }}, b + 1.0);
  // Reiterei am Fluss
  tl.to("#a-cav-r .ab, #a-cav-r .af", {{ strokeDashoffset: 0, duration: 0.8, ease: "power3.out" }}, b + 0.6);
  tl.fromTo("#a-cav-r .ah", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, b + 1.2);
  tl.to("#kar-cav-r", {{ x: 1660, y: 900, duration: 1.4, ease: "power3.out" }}, b + 0.9);
  tl.to("#rom-cav-r", {{ x: 1740, y: 1280, opacity: 0, duration: 1.8, ease: "power2.in" }}, b + 1.3);
  tl.to("#a-cav-l .ab, #a-cav-l .af", {{ strokeDashoffset: 0, duration: 0.8, ease: "power3.out" }}, b + 0.9);
  tl.fromTo("#a-cav-l .ah", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, b + 1.5);
  tl.to("#kar-cav-l", {{ x: 720, y: 900, duration: 1.4, ease: "power3.out" }}, b + 1.2);
  tl.to("#rom-cav-l", {{ x: 560, y: 1260, opacity: 0, duration: 1.8, ease: "power2.in" }}, b + 1.6);
  tl.to(["#a-cav-r", "#a-cav-l"], {{ opacity: 0, duration: 0.5 }}, b + 3.2);
  // römisches Zentrum drückt
  tl.to("#a-push .ab, #a-push .af", {{ strokeDashoffset: 0, duration: 1.0, ease: "power2.out" }}, b + 1.4);
  tl.fromTo("#a-push .ah", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, b + 2.2);
  tl.to("#a-push", {{ y: -120, duration: 3.2, ease: "power2.inOut" }}, b + 1.6);
  tl.to("#rom-inf", {{ y: 855, duration: 3.2, ease: "power2.inOut" }}, b + 1.6);
  const cres = {{ c: 900 }};
  const setC = () => {{ const d = "M930,700 Q1190," + cres.c.toFixed(1) + " 1450,700";
      document.getElementById("cres-b").setAttribute("d", d); document.getElementById("cres-f").setAttribute("d", d); }};
  tl.to(cres, {{ c: 520, duration: 3.2, ease: "power2.inOut", onUpdate: setC }}, b + 1.6);
  tl.to("#a-push", {{ opacity: 0, duration: 0.5 }}, b + 4.6);

  // ---------- 16–23 s: Die Zange
  const c = {S[3]:.2f};
  tl.to("#a-afr-l .ab, #a-afr-l .af, #a-afr-r .ab, #a-afr-r .af", {{ strokeDashoffset: 0, duration: 1.0, ease: "power3.out" }}, c + 0.1);
  tl.fromTo("#a-afr-l .ah, #a-afr-r .ah", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, c + 0.9);
  tl.fromTo("#l-afr", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, c + 0.2);
  tl.to("#afr-l", {{ x: 852, y: 858, rotation: 90, scaleX: 1.55, duration: 1.8, ease: "power3.inOut" }}, c + 0.5);
  tl.to("#afr-r", {{ x: 1528, y: 858, rotation: -90, scaleX: 1.55, duration: 1.8, ease: "power3.inOut" }}, c + 0.5);
  tl.to("#l-afr", {{ opacity: 0, duration: 0.5 }}, c + 2.8);
  tl.to(["#a-afr-l", "#a-afr-r"], {{ opacity: 0, duration: 0.5 }}, {T['rear']+0.6:.2f});
  // Reiterei in den Rücken
  const r = {T['rear']:.2f};
  tl.to("#a-rear .ab, #a-rear .af", {{ strokeDashoffset: 0, duration: 1.3, ease: "power2.out" }}, r - 0.2);
  tl.fromTo("#a-rear .ah", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.2 }}, r + 0.9);
  tl.to("#kar-cav-r", {{ x: 1330, y: 1025, rotation: 0, duration: 1.4, ease: "power2.inOut" }}, r);
  tl.fromTo("#rear", {{ opacity: 0, scaleX: 0.1, transformOrigin: "100% 50%" }}, {{ opacity: 1, scaleX: 1, duration: 0.9, ease: "power3.out" }}, r + 0.9);
  tl.to("#kar-cav-r", {{ opacity: 0, duration: 0.4 }}, r + 1.3);
  tl.fromTo("#l-rear", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, r + 0.9);
  tl.to("#l-rear", {{ opacity: 0, duration: 0.4 }}, {T['ring']-0.1:.2f});
  tl.to("#a-rear", {{ opacity: 0, duration: 0.5 }}, {T['ring']-0.3:.2f});
  tl.to("#rom-inf", {{ scaleX: 0.95, scaleY: 0.93, duration: 2.0, ease: "power2.inOut" }}, r);

  // ---------- 23–30 s: Ring geschlossen
  const e = {T['ring']:.2f};
  tl.to("#ring", {{ strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }}, e);
  tl.fromTo("#ring-glow", {{ opacity: 0 }}, {{ opacity: 0.28, duration: 0.6, ease: "power2.out" }}, e + 1.0);
  tl.to("#ring-glow", {{ opacity: 0.05, duration: 1.0, ease: "power2.in" }}, e + 1.6);
  tl.fromTo("#ring", {{ strokeWidth: 12 }}, {{ strokeWidth: 20, duration: 0.6, ease: "power2.out", yoyo: true, repeat: 1 }}, e + 1.0);
  tl.fromTo("#headline", {{ opacity: 0, y: -24 }}, {{ opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }}, e + 0.2);
  tl.fromTo("#hbar", {{ scaleX: 0, transformOrigin: "0% 50%" }}, {{ scaleX: 1, duration: 0.8, ease: "power3.out" }}, e + 0.5);
  tl.fromTo("#source", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.6 }}, e + 0.6);
  tl.to("#scale", {{ opacity: 0, duration: 0.5 }}, e + 0.2);
  tl.to("#fadein", {{ opacity: 0, duration: 0.01 }}, {DUR-0.05});

  window.__timelines = window.__timelines || {{}};
  window.__timelines["main"] = tl;
}})();
</script>
</body>
</html>
"""
OUT.write_text(html)
print("geschrieben", OUT, T)
