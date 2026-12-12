# -*- coding: utf-8 -*-
"""Schlachtfeldkarte Cannae (schematisch) mit Einheiten, Zuständen und Pfeilen."""
import math, random, json
from kit import *

VB = (-500, -350, 3400, 2200)
WC = (1200, 750)          # Weltmitte in Kartenkoordinaten
COAST = "M1150,-360 C1350,-200 1600,60 1900,180 S2350,430 2500,560 S2800,760 2920,820"
RIVER = "M1680,1860 C1720,1600 1920,1420 1920,1200 S1780,920 1840,760 S2040,500 2100,300 S2160,250 2190,230"
CANNAE = (2060, 760)

def _hachure_hill(rnd, cx, cy, r, n=46):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.uniform(-0.05, 0.05)
        r0, r1 = r * rnd.uniform(0.45, 0.6), r * rnd.uniform(0.9, 1.08)
        out.append(f"M{cx+r0*math.cos(a):.1f},{cy+r0*0.62*math.sin(a):.1f}L{cx+r1*math.cos(a):.1f},{cy+r1*0.62*math.sin(a):.1f}")
    return "".join(out)

def _field(rnd, cx, cy, w, h, ang):
    out, ca, sa = [], math.cos(ang), math.sin(ang)
    for k in range(int(h / 11)):
        off = -h / 2 + k * 11
        x0, x1 = -w / 2 + rnd.uniform(0, 18), w / 2 - rnd.uniform(0, 18)
        p0 = (cx + x0 * ca - off * sa, cy + x0 * sa + off * ca)
        p1 = (cx + x1 * ca - off * sa, cy + x1 * sa + off * ca)
        out.append(f"M{p0[0]:.0f},{p0[1]:.0f}L{p1[0]:.0f},{p1[1]:.0f}")
    return "".join(out)

def _unit(cols, rows, w, h, fill, stroke, gap=6, cls=""):
    cw, ch = (w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows
    r = [f'<rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="6" fill="{stroke}" opacity="0.35" transform="translate(5,7)"/>']
    for j in range(rows):
        for c in range(cols):
            k = f' class="{cls}r{j}"' if cls else ""
            r.append(f'<rect{k} x="{-w/2 + c*(cw+gap):.1f}" y="{-h/2 + j*(ch+gap):.1f}" width="{cw:.1f}" height="{ch:.1f}" rx="3" fill="{fill}" stroke="{stroke}" stroke-width="3"/>')
    return "".join(r)

# Zustände: Position/Drehung/Skalierung/Deckkraft je Einheit
HIDE = dict(opacity=0, scaleY=0.05)
STATES = {
  "deploy": {
    "rinf": dict(x=1190, y=975, rotation=0, scaleX=1, scaleY=1, opacity=1),
    "rcr": dict(x=1630, y=920, opacity=1, scaleY=1), "rcl": dict(x=770, y=920, opacity=1, scaleY=1),
    "afl": dict(x=835, y=650, rotation=0, scaleX=1, scaleY=1, opacity=1), "afr": dict(x=1545, y=650, rotation=0, scaleX=1, scaleY=1, opacity=1),
    "num": dict(x=640, y=655, opacity=1, scaleY=1), "has": dict(x=1720, y=655, opacity=1, scaleY=1, rotation=0),
  },
}
UNITS = {
  "rinf": (10, 4, 580, 250, BLUE, BLUE_D, "ri"),
  "rcr": (3, 1, 140, 70, BLUE, BLUE_D, ""), "rcl": (3, 1, 160, 70, BLUE, BLUE_D, ""),
  "afl": (3, 1, 150, 70, RED, RED_D, ""), "afr": (3, 1, 150, 70, RED, RED_D, ""),
  "num": (3, 1, 160, 66, RED, RED_D, ""), "has": (3, 1, 140, 66, RED, RED_D, ""),
}

def world_svg(p, seed=216, sea_label=False):
    rnd = random.Random(seed)
    hills = [(2330, 1420, 110), (120, 300, 150), (-120, 560, 110), (250, 1450, 140), (520, 1650, 100),
             (2550, 1500, 130), (1250, 1640, 90), (-200, 1200, 120), (2620, 1000, 100)]
    fields = [(400, 900, 260, 160, -0.35), (600, 1250, 220, 140, 0.25), (1500, 1380, 260, 120, -0.15), (300, 650, 200, 120, 0.4),
              (2350, 1300, 200, 130, 0.3), (1000, 400, 240, 120, 0.1), (1500, 300, 200, 110, -0.3), (-150, 900, 200, 150, -0.2),
              (900, 1450, 220, 110, 0.35), (2550, 900, 160, 120, -0.4)]
    hp = "".join(f'<path d="{_hachure_hill(rnd, *h)}"/>' for h in hills)
    fp = "".join(f'<path d="{_field(rnd, *f)}"/>' for f in fields)
    town = "".join(f'<rect x="{CANNAE[0]+dx-w/2}" y="{CANNAE[1]+dy-h/2}" width="{w}" height="{h}"/>'
                   for dx, dy, w, h in [(-34, -6, 26, 20), (-4, -14, 30, 24), (28, -4, 24, 18), (-18, 16, 28, 18), (14, 18, 22, 16)])
    town += f'<rect x="{CANNAE[0]-6}" y="{CANNAE[1]-52}" width="14" height="36"/>'
    units = "".join(f'<g id="{p}{k}">{_unit(*v[:6], cls=(p + v[6]) if len(v) > 6 else "")}</g>' for k, v in UNITS.items())
    sk = []
    for i in range(16):
        x = 960 + i * 31 + rnd.uniform(-6, 6)
        sk.append(f'<circle class="{p}skb" cx="{x:.0f}" cy="{825 + rnd.uniform(-6,6):.0f}" r="9" fill="{BLUE}" stroke="{BLUE_D}" stroke-width="2.5"/>')
        sk.append(f'<circle class="{p}skr" cx="{x+14:.0f}" cy="{788 + rnd.uniform(-6,6):.0f}" r="9" fill="{RED}" stroke="{RED_D}" stroke-width="2.5"/>')
    arrows = "".join([
        arrow(f"{p}a-cav", "M1720,705 Q1725,790 1676,850", (1676, 850), (1700, 815), RED, RED_D),
        arrow(f"{p}a-num", "M640,705 Q648,800 722,858", (722, 858), (690, 835), RED, RED_D),
        arrow(f"{p}a-push", "M1540,1090 L1540,900", (1540, 900), (1540, 950), BLUE, BLUE_D, 22),
        arrow(f"{p}a-push2", "M840,1090 L840,900", (840, 900), (840, 950), BLUE, BLUE_D, 22),
        arrow(f"{p}a-afl", "M790,700 Q770,830 842,930", (842, 930), (812, 895), RED, RED_D),
        arrow(f"{p}a-afr", "M1590,700 Q1610,830 1538,930", (1538, 930), (1568, 895), RED, RED_D),
        arrow(f"{p}a-has1", "M1680,975 C1660,1210 1000,1230 845,1050", (845, 1050), (900, 1120), RED, RED_D, 26),
        arrow(f"{p}a-flee", "M760,960 Q700,1100 560,1210", (560, 1210), (620, 1170), BLUE, BLUE_D, 18),
        arrow(f"{p}a-has2", "M860,1030 Q1000,1060 1130,1040", (1130, 1040), (1080, 1050), RED, RED_D, 26),
        arrow(f"{p}a-fast", "M1700,1000 C1720,1150 1440,1110 1250,1030", (1250, 1030), (1320, 1062), RED, RED_D, 26),
    ])
    sea_lbl = (f'<text font-family="EB Garamond, serif" font-style="italic" fill="{INK}" x="2380" y="120" font-size="58" letter-spacing="10" opacity="0.7" transform="rotate(24 2380 120)">Adriatisches Meer</text>' if sea_label else "")
    lbl = lambda k, x, y, t, c, fs=42: pill(f"{p}{k}", x, y, t, c, fs)
    labels = "".join([
        lbl("l-rom", 1190, 1190, "Römer", BLUE_T, 50), lbl("l-kar", 1190, 598, "Kelten & Spanier", RED_T, 42),
        lbl("l-karth", 1190, 598, "Karthager", RED_T, 50),
        lbl("l-afl", 835, 598, "Afrikaner", RED_T), lbl("l-afr", 1545, 598, "Afrikaner", RED_T),
        lbl("l-afl2", 690, 880, "Afrikaner", RED_T), lbl("l-afr2", 1690, 880, "Afrikaner", RED_T),
        lbl("l-rcr", 1630, 1010, "Römische Reiter", BLUE_T, 36), lbl("l-rcl", 770, 1010, "Bundesgenossen", BLUE_T, 36),
        lbl("l-has", 1720, 770, "Hasdrubal", RED_T, 38), lbl("l-num", 640, 770, "Numider", RED_T, 38),
        lbl("l-rear", 1190, 1180, "Reiterei", RED_T), lbl("l-sk", 1190, 742, "Plänkler", INK, 34),
        lbl("l-tief", 1190, 1190, "tief gestaffelt", BLUE_T, 42),
    ])
    return f"""
  <defs><clipPath id="{p}seaClip"><path d="{COAST} L3000,820 L3000,-400 L1100,-400 Z"/></clipPath></defs>
  <image href="assets/pergament.jpg" x="{VB[0]}" y="{VB[1]}" width="{VB[2]}" height="{VB[3]}" preserveAspectRatio="none"/>
  <g id="{p}sea">
    <path d="{COAST} L3000,820 L3000,-400 L1100,-400 Z" fill="#7d8f8c" opacity="0.22"/>
    <g clip-path="url(#{p}seaClip)" fill="none" stroke="{INK}" stroke-linecap="round">
      <path d="{COAST}" transform="translate(16,-22)" stroke-width="3" opacity="0.45"/>
      <path d="{COAST}" transform="translate(34,-46)" stroke-width="2.4" opacity="0.32"/>
      <path d="{COAST}" transform="translate(56,-74)" stroke-width="2" opacity="0.22"/>
    </g>{sea_lbl}
  </g>
  <path d="{COAST}" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
  <g fill="none" stroke="{INK}" stroke-linecap="round">
    <g stroke-width="2.2" opacity="0.30">{fp}</g><g stroke-width="3.2" opacity="0.55">{hp}</g>
  </g>
  <path d="{RIVER}" fill="none" stroke="{INK}" stroke-width="34" stroke-linecap="round" opacity="0.85"/>
  <path d="{RIVER}" fill="none" stroke="#9fb4b4" stroke-width="24" stroke-linecap="round"/>
  <g id="{p}riverlbl"><text font-family="EB Garamond, serif" font-style="italic" fill="{INK}" font-size="54" x="1895" y="1010">Aufidus (Ofanto)</text></g>
  <g id="{p}town"><g fill="{INK}" opacity="0.85">{town}</g>
    <text font-family="EB Garamond, serif" font-style="italic" font-weight="600" fill="{INK}" x="{CANNAE[0]}" y="{CANNAE[1]+92}" font-size="66" text-anchor="middle">Cannae</text></g>
  <g id="{p}compass" transform="translate(2170,1250)">
    <circle r="80" fill="{PAPER}" fill-opacity="0.6" stroke="{INK}" stroke-width="3" opacity="0.8"/>
    <path d="M0,-66 L18,0 L0,10 L-18,0 Z" fill="{INK}"/>
    <path d="M0,66 L18,0 L0,-10 L-18,0 Z" fill="none" stroke="{INK}" stroke-width="3"/>
    <text x="0" y="-96" font-family="Inter" font-weight="900" font-size="48" text-anchor="middle" fill="{INK}">N</text>
  </g>
  <ellipse id="{p}area" cx="1230" cy="880" rx="900" ry="560" fill="none" stroke="{INK}" stroke-width="6" stroke-dasharray="26 18" opacity="0"/>
  <g id="{p}wind" opacity="0" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round">
    {''.join(f'<path class="{p}wl" d="M{x},{y} q40,-18 80,0 t80,0" transform="rotate(90 {x} {y})"/>' for x, y in [(1000,480),(1150,430),(1300,500),(1420,450),(1080,560),(1250,540)])}
  </g>
  <g id="{p}sk" opacity="0">{''.join(sk)}</g>
  <path id="{p}cres-b" d="M930,700 Q1190,900 1450,700" fill="none" stroke="{RED_D}" stroke-width="80" opacity="0"/>
  <path id="{p}cres-f" d="M930,700 Q1190,900 1450,700" fill="none" stroke="{RED}" stroke-width="66" stroke-dasharray="40 7" opacity="0"/>
  <path id="{p}pocket" d="M960,700 Q1190,520 1420,700 Z" fill="{RED}" opacity="0"/>
  <rect id="{p}rear" x="935" y="996" width="510" height="58" rx="6" fill="{RED}" stroke="{RED_D}" stroke-width="5" opacity="0"/>
  {units}
  <rect id="{p}flank" x="1470" y="840" width="40" height="270" rx="10" fill="none" stroke="{RED}" stroke-width="8" stroke-dasharray="16 10" opacity="0"/>
  <rect id="{p}ring-glow" x="765" y="540" width="850" height="575" rx="70" fill="none" stroke="{RED}" stroke-width="40" opacity="0"/>
  <rect id="{p}ring" x="765" y="540" width="850" height="575" rx="70" pathLength="100" fill="none" stroke="{RED}" stroke-width="12" stroke-dasharray="100 200" stroke-dashoffset="100" opacity="0"/>
  {arrows}
  {labels}
"""

def world_div(p, inner):
    return (f'<div class="stage"><div class="world" id="{p}world" data-layout-ignore style="left:{(1920-VB[2])/2}px;top:{(1080-VB[3])/2}px;width:{VB[2]}px;height:{VB[3]}px">'
            f'<svg viewBox="{" ".join(map(str, VB))}" xmlns="http://www.w3.org/2000/svg">{inner}</svg></div></div>')

def js(p, start="hidden"):
    """JS: Einheiten initialisieren, Zustandswechsel und Halbmond-Steuerung."""
    init = {}
    for k, v in STATES["deploy"].items():
        d = dict(v)
        if start == "hidden":
            d.update(HIDE)
        init[k] = d
    return f"""
const WC = {list(WC)};
const U = {json.dumps(init)};
for (const k in U) gsap.set("#" + $(k), Object.assign({{ transformOrigin: "50% 50%" }}, U[k]));
const DEP = {json.dumps(STATES['deploy'])};
function grow(ids, t, st) {{ ids.forEach((k, i) => tl.to("#" + $(k), Object.assign({{}}, DEP[k], {{ duration: 0.8, ease: "back.out(1.5)" }}), t + (st || 0.12) * i)); }}
function mv(k, t, d, props, ease) {{ tl.to("#" + $(k), Object.assign({{ duration: d, ease: ease || "power2.inOut" }}, props), t); }}
const CR = {{ c: 900 }};
const setC = () => {{ const d = "M930,700 Q1190," + CR.c.toFixed(1) + " 1450,700";
  document.getElementById($("cres-b")).setAttribute("d", d); document.getElementById($("cres-f")).setAttribute("d", d); }};
function cres(c, t, d) {{ tl.to(CR, {{ c: c, duration: d, ease: "power2.inOut", onUpdate: setC }}, t); }}
function cresShow(t) {{ tl.to(["#" + $("cres-b"), "#" + $("cres-f")], {{ opacity: 1, duration: 0.6 }}, t);
  tl.fromTo("#" + $("cres-f"), {{ strokeDashoffset: 300 }}, {{ strokeDashoffset: 0, duration: 1.0, ease: "power2.out", immediateRender: false }}, t); }}
function skirm(t, d) {{ show("sk", t, 0.3);
  tl.to("." + $("skb"), {{ y: -10, duration: 0.25, repeat: Math.max(1, Math.round(d / 0.5) * 2 - 1), yoyo: true, ease: "sine.inOut", stagger: 0.03 }}, t);
  tl.to("." + $("skr"), {{ y: 10, duration: 0.25, repeat: Math.max(1, Math.round(d / 0.5) * 2 - 1), yoyo: true, ease: "sine.inOut", stagger: 0.03 }}, t);
  hide("sk", t + d, 0.5); }}
function ring(t) {{ tl.to("#" + $("ring"), {{ opacity: 1, duration: 0.01 }}, t);
  tl.to("#" + $("ring"), {{ strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }}, t);
  tl.to("#" + $("ring-glow"), {{ opacity: 0.25, duration: 0.6, ease: "power2.out" }}, t + 1.0);
  tl.to("#" + $("ring-glow"), {{ opacity: 0.06, duration: 1.0, ease: "power2.in" }}, t + 1.6); }}
function ringPulse(t) {{ tl.to("#" + $("ring"), {{ strokeWidth: 20, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }}, t);
  tl.to("#" + $("ring-glow"), {{ opacity: 0.3, duration: 0.5, yoyo: true, repeat: 1 }}, t); }}
// fertige Bewegungsfolgen
function phaseFlank(t, d) {{ mv("afl", t, d, {{ x: 852, y: 858, rotation: 90, scaleX: 1.55 }}, "power3.inOut");
  mv("afr", t, d, {{ x: 1528, y: 858, rotation: -90, scaleX: 1.55 }}, "power3.inOut"); }}
function phasePush(t, d) {{ mv("rinf", t, d, {{ y: 855 }}); cres(520, t, d); }}
function rearBar(t) {{ tl.fromTo("#" + $("rear"), {{ opacity: 0, scaleX: 0.1, transformOrigin: "0% 50%" }}, {{ opacity: 1, scaleX: 1, duration: 0.9, ease: "power3.out", immediateRender: false }}, t); }}
"""
