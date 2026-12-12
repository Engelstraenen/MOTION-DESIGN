# -*- coding: utf-8 -*-
"""Baukasten für die Szenen: Farben, Pergament, Beschriftungen (Pills), Pfeile,
HUD-Karten und die gemeinsamen JS-Helfer. Alle IDs bekommen ein Szenen-Präfix."""
import json, math, random

BLUE, BLUE_D, BLUE_L = "#2a5aa6", "#132f5e", "#dfe8f6"
BLUE_T = "#1d4a94"          # Textblau auf Pergament (Kontrast ≥ 6:1)
RED, RED_D, RED_T = "#b42a22", "#5e130e", "#9c1f18"
INK = "#3a2814"
PAPER = "#f6ecd2"

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def text_w(text, fs, bold=True):
    # grobe Breite für Inter Bold/Black
    w = 0
    for ch in text:
        w += 0.36 if ch in "il.,:;!|'·()" else 0.66 if ch.isupper() or ch in "mwMW" else 0.58
    return w * fs

def pill(pid, x, y, text, color=INK, fs=42, opacity=0, anchor="middle"):
    """Beschriftung mit heller Pergament-Plakette und dunklem Rand – immer lesbar."""
    w = text_w(text, fs) + fs * 0.9
    h = fs * 1.42
    x0 = x - w / 2 if anchor == "middle" else (x - w if anchor == "end" else x)
    return (f'<g id="{pid}" opacity="{opacity}">'
            f'<rect x="{x0:.0f}" y="{y - h*0.72:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{h*0.22:.0f}" '
            f'fill="{PAPER}" fill-opacity="0.94" stroke="{INK}" stroke-opacity="0.75" stroke-width="3"/>'
            f'<text x="{x0 + w/2:.0f}" y="{y:.0f}" font-family="Inter" font-weight="900" font-size="{fs}" '
            f'text-anchor="middle" fill="{color}">{esc(text)}</text></g>')

def arrow(aid, d, end, prev, color, dark, w=24):
    ang = math.degrees(math.atan2(end[1] - prev[1], end[0] - prev[0]))
    s = w / 24
    return (f'<g id="{aid}" opacity="0">'
            f'<path class="ab" d="{d}" pathLength="100" stroke="{dark}" stroke-width="{w+10}" fill="none" stroke-linecap="butt" stroke-dasharray="100 200" stroke-dashoffset="100"/>'
            f'<path class="af" d="{d}" pathLength="100" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="butt" stroke-dasharray="100 200" stroke-dashoffset="100"/>'
            f'<g class="ah" opacity="0" transform="translate({end[0]},{end[1]}) rotate({ang:.1f}) scale({s:.2f})"><path d="M-8,-34 L46,0 L-8,34 Z" fill="{color}" stroke="{dark}" stroke-width="5" stroke-linejoin="round"/></g>'
            f'</g>')

def poly_d(pts, smooth=True):
    """Catmull-Rom → kubische Bézier für weiche Routen."""
    if len(pts) < 3 or not smooth:
        return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d

def route_arrow(aid, pts, color, dark, w=20):
    return arrow(aid, poly_d(pts), pts[-1], pts[-2], color, dark, w)

CSS = """
#root { position: absolute; inset: 0; overflow: hidden; font-family: Inter, sans-serif; background: #b89a66; }
.stage { position: absolute; inset: 0; perspective: 1700px; perspective-origin: 50% 40%; }
.world { position: absolute; }
.world svg { width: 100%; height: 100%; display: block; }
.vig { position: absolute; inset: 0; pointer-events: none;
   background: radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(60,36,12,0.30) 86%, rgba(40,22,6,0.55) 100%); }
.hud { position: absolute; inset: 0; pointer-events: none; }
.card { position: absolute; background: rgba(246,236,210,0.95); border: 2px solid rgba(58,40,20,0.78);
   box-shadow: 0 0 0 6px rgba(246,236,210,0.55), 0 0 0 8px rgba(58,40,20,0.40), 0 14px 30px rgba(40,24,8,0.28); color: #3a2814; opacity: 0; }
.tr { right: 64px; top: 60px; width: 660px; padding: 20px 28px 18px; }
.tc { left: 50%; top: 60px; padding: 14px 36px 16px; text-align: center; }
.bl { left: 64px; bottom: 52px; padding: 10px 20px; font-size: 28px; font-weight: 700; }
.cc { left: 50%; top: 50%; padding: 40px 60px; text-align: center; }
.year { left: 64px; top: 60px; padding: 14px 28px 16px; opacity: 1; }
.year .k { font-size: 28px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; opacity: 0.78; }
.year .v { font-size: 70px; font-weight: 900; letter-spacing: -0.02em; line-height: 1; margin-top: 4px; white-space: nowrap; }
.h1 { font-size: 60px; font-weight: 900; letter-spacing: -0.015em; white-space: nowrap; }
.h2 { font-size: 40px; font-weight: 900; line-height: 1.15; }
.t3 { font-size: 32px; font-weight: 700; line-height: 1.25; margin-top: 8px; }
.src { font-size: 28px; font-weight: 700; opacity: 0.72; margin-top: 12px; }
.bar { height: 8px; background: #b42a22; margin-top: 8px; border-radius: 4px; }
.row { display: flex; align-items: center; gap: 16px; font-size: 36px; font-weight: 900; line-height: 1.2; margin-top: 10px; }
.chip { display: inline-block; width: 28px; height: 28px; border-radius: 4px; flex: none; }
.barbox { position: relative; height: 34px; background: rgba(58,40,20,0.10); border-radius: 4px; margin-top: 6px; overflow: hidden; }
.barfill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px; }
.barlbl { font-size: 30px; font-weight: 800; margin-top: 12px; }
"""

def card(cid, cls, inner, style=""):
    return f'<div id="{cid}" class="card {cls}" style="{style}">{inner}</div>'

JS_HELPERS = r"""
const tl = gsap.timeline({ paused: true });
const $ = (s) => P + s;
function cam(t, d, sc, rx, fx, fy, ease) {
  tl.to(W, { scale: sc, rotationX: rx, x: -(fx - WC[0]) * sc, y: -(fy - WC[1]) * sc, duration: d, ease: ease || "sine.inOut" }, t);
}
function camSet(sc, rx, fx, fy) {
  gsap.set(W, { transformOrigin: "50% 50%", force3D: true, scale: sc, rotationX: rx, x: -(fx - WC[0]) * sc, y: -(fy - WC[1]) * sc });
}
function show(id, t, d) { tl.to("#" + $(id), { opacity: 1, duration: d || 0.5, ease: "power1.out" }, t); }
function hide(id, t, d) { tl.to("#" + $(id), { opacity: 0, duration: d || 0.5, ease: "power1.in" }, t); }
function pulse(id, t, s) { tl.to("#" + $(id), { scale: s || 1.12, transformOrigin: "50% 50%", duration: 0.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, t); }
function draw(id, t, d, ease) {
  const g = "#" + $(id);
  tl.to(g, { opacity: 1, duration: 0.01 }, t);
  tl.to(g + " .ab, " + g + " .af", { strokeDashoffset: 0, duration: d, ease: ease || "power2.inOut" }, t);
  tl.to(g + " .ah", { opacity: 1, duration: 0.15 }, t + d * 0.92);
}
function cardIn(id, t, from) {
  const o = from === "l" ? { x: -40 } : from === "u" ? { y: -30 } : from === "z" ? { scale: 0.94 } : { x: 40 };
  tl.fromTo("#" + $(id), Object.assign({ opacity: 0 }, o), { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.55, ease: "power3.out", immediateRender: false }, t);
}
function cardOut(id, t) { tl.to("#" + $(id), { opacity: 0, duration: 0.4, ease: "power2.in" }, t); }
function setText(id, t, txt) { tl.set("#" + $(id), { innerHTML: txt }, t); }
function barTo(id, t, pct, d) { tl.to("#" + $(id), { width: pct + "%", duration: d || 1.0, ease: "power3.out" }, t); }
"""

def year_card(pfx, k, v):
    return card(f"{pfx}year", "year", f'<div class="k" id="{pfx}yk">{esc(k)}</div><div class="v" id="{pfx}yv">{esc(v)}</div>')
