# -*- coding: utf-8 -*-
"""Kurze filmische Zwischenszenen (2,5D-Parallaxe, SVG): Alpenpass, Reiterei im Staub, Capua.
Ohne Blut, ohne Kampfszenen, keine Elefanten."""
import math, random
from kit import *

def _ridge(rnd, base, amp, n=48, w=2400, seed_shift=0):
    ph = [rnd.uniform(0, 6.28) for _ in range(4)]
    pts = []
    for i in range(n + 1):
        x = -240 + w * i / n
        y = base - amp * (0.55 * math.sin(x / 260 + ph[0]) + 0.3 * math.sin(x / 120 + ph[1]) + 0.15 * math.sin(x / 55 + ph[2]))
        y -= amp * 0.5 * max(0, math.sin(x / 400 + ph[3])) ** 3
        pts.append((x, y))
    return pts

def _poly(pts, bottom=1300):
    return "M" + " L".join(f"{x:.0f},{y:.0f}" for x, y in pts) + f" L{pts[-1][0]:.0f},{bottom} L{pts[0][0]:.0f},{bottom} Z"

FIG = ('<g class="{c}"><circle cx="0" cy="-34" r="7"/><path d="M-6,-27 L6,-27 L8,-4 L-8,-4 Z"/>'
       '<path d="M-6,-4 L-10,16 M6,-4 L10,16" stroke-width="5" stroke="{col}"/><path d="M9,-30 L14,-62" stroke-width="3" stroke="{col}"/></g>')
HORSE = ('<g class="{c}"><ellipse cx="0" cy="0" rx="40" ry="16"/>'
         '<path d="M28,-6 L48,-30 L60,-28 L64,-20 L50,-14 L40,6 Z"/>'
         '<path d="M-36,-4 Q-58,-6 -62,14 Q-50,2 -36,6 Z"/>'
         '<path d="M26,8 L46,30 M18,10 L30,34 M-24,8 L-44,30 M-30,6 L-34,34" stroke-width="6" stroke="{col}" stroke-linecap="round"/>'
         '<path d="M-6,-14 L6,-14 L8,-40 L-6,-40 Z"/><circle cx="1" cy="-48" r="8"/>'
         '<path d="M-10,-30 L58,-62" stroke-width="3.5" stroke="{col}"/><path d="M-4,-40 L-14,-58 L-4,-56 Z" fill="{flag}"/></g>')

def alpen(p):
    rnd = random.Random(15)
    layers = []
    cols = ["#c9d3dd", "#aab8c6", "#8c9caf", "#6f8196", "#53647a"]
    for i, (base, amp) in enumerate([(380, 260), (520, 240), (650, 200), (780, 160), (930, 120)]):
        pts = _ridge(rnd, base, amp)
        layers.append(f'<g class="{p}lay" data-i="{i}"><path d="{_poly(pts)}" fill="url(#{p}g{i})"/></g>')
    grads = "".join(f'<linearGradient id="{p}g{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/>'
                    f'<stop offset="{0.18 + i*0.03:.2f}" stop-color="#f4f6f8"/><stop offset="{0.30 + i*0.03:.2f}" stop-color="{c}"/><stop offset="1" stop-color="{c}"/></linearGradient>'
                    for i, c in enumerate(cols))
    ridge = _ridge(random.Random(3), 860, 40, 24)
    figs = "".join(f'<g transform="translate({-200 + i*46 + rnd.uniform(-8,8):.0f},{900 + rnd.uniform(-6,6):.0f})" fill="#2b2a2e">' + FIG.format(c=f"{p}fig", col="#2b2a2e") + '</g>' for i in range(30))
    snow = "".join(f'<circle class="{p}sn{k%3}" cx="{rnd.uniform(-100,2020):.0f}" cy="{rnd.uniform(-400,1000):.0f}" r="{rnd.uniform(2,5.5):.1f}" fill="#fff" opacity="{rnd.uniform(0.5,0.95):.2f}"/>' for k in range(140))
    html = f"""<div id="{p}alp" class="ovl" style="position:absolute;inset:0;opacity:0;overflow:hidden" data-layout-ignore>
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
    <defs>{grads}<linearGradient id="{p}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa3b8"/><stop offset="1" stop-color="#e3e7ea"/></linearGradient></defs>
    <rect width="1920" height="1080" fill="url(#{p}sky)"/>
    {''.join(layers[:4])}
    <g id="{p}col">{figs}</g>
    {layers[4]}
    <g id="{p}snow">{snow}</g>
    <rect width="1920" height="1080" fill="#eadbb6" opacity="0.12"/>
  </svg>
  <div class="card" id="{p}alp-c" style="left:64px;bottom:52px;padding:12px 22px;font-size:32px;font-weight:900">Alpen · 15 Tage <span style="font-weight:700;opacity:.72">· Polybios 3,56</span></div>
</div>"""
    js = f"""
function alpen(t0, t1) {{
  const d = t1 - t0;
  tl.to("#" + $("alp"), {{ opacity: 1, duration: 0.5 }}, t0);
  document.querySelectorAll("." + $("lay")).forEach((el) => {{ const i = +el.dataset.i;
    tl.fromTo(el, {{ x: 30 * (i + 1), y: 0 }}, {{ x: -40 * (i + 1), y: -6 * i, duration: d, ease: "none", immediateRender: false }}, t0); }});
  tl.fromTo("#" + $("col"), {{ x: -60 }}, {{ x: 260, duration: d, ease: "none", immediateRender: false }}, t0);
  tl.to("." + $("fig"), {{ y: -4, duration: 0.35, yoyo: true, repeat: Math.round(d / 0.35), ease: "sine.inOut", stagger: 0.05 }}, t0);
  [0, 1, 2].forEach((k) => tl.fromTo("." + $("sn" + k), {{ y: 0, x: 0 }}, {{ y: 260 + k * 140, x: -60 - k * 30, duration: d, ease: "none", immediateRender: false }}, t0));
  cardIn("alp-c", t0 + 0.6, "l");
  tl.to("#" + $("alp"), {{ opacity: 0, duration: 0.5 }}, t1 - 0.5);
}}"""
    return html, js

def reiterei(p):
    rnd = random.Random(4)
    hill = _ridge(rnd, 700, 60, 24)
    dust = "".join(f'<ellipse class="{p}du" cx="{rnd.uniform(0,1920):.0f}" cy="{rnd.uniform(620,860):.0f}" rx="{rnd.uniform(120,260):.0f}" ry="{rnd.uniform(40,90):.0f}" fill="#d9c49a" opacity="{rnd.uniform(0.35,0.6):.2f}"/>' for _ in range(16))
    riders = "".join(f'<g transform="translate({2000 + i*150 + rnd.uniform(-40,40):.0f},{760 + (i%3)*46 + rnd.uniform(-10,10):.0f}) scale({-1 * (0.9 + (i%3)*0.15):.2f},{0.9 + (i%3)*0.15:.2f})" fill="#4a1611">' + HORSE.format(c=f"{p}hr", col="#4a1611", flag=RED) + '</g>' for i in range(12))
    html = f"""<div id="{p}rei" class="ovl" style="position:absolute;inset:0;opacity:0;overflow:hidden" data-layout-ignore>
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="{p}rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c79f"/><stop offset="1" stop-color="#f0e4c6"/></linearGradient>
      <filter id="{p}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28"/></filter></defs>
    <rect width="1920" height="1080" fill="url(#{p}rs)"/>
    <path d="{_poly(hill)}" fill="#c2a877"/>
    <rect x="0" y="760" width="1920" height="320" fill="#b8996a"/>
    <g id="{p}riders">{riders}</g>
    <g id="{p}dust" filter="url(#{p}bl)">{dust}</g>
    <rect width="1920" height="1080" fill="#eadbb6" opacity="0.15"/>
  </svg>
  <div class="card" id="{p}rei-c" style="left:64px;bottom:52px;padding:12px 22px;font-size:32px;font-weight:900;color:{RED_T}">Hasdrubals Reiterei am Aufidus <span style="font-weight:700;opacity:.72;color:{INK}">· Polybios 3,115</span></div>
</div>"""
    js = f"""
function reiterei(t0, t1) {{
  const d = t1 - t0;
  tl.to("#" + $("rei"), {{ opacity: 1, duration: 0.5 }}, t0);
  tl.fromTo("#" + $("riders"), {{ x: 0 }}, {{ x: -2600, duration: d, ease: "none", immediateRender: false }}, t0);
  tl.to("." + $("hr"), {{ y: -10, duration: 0.18, yoyo: true, repeat: Math.round(d / 0.18), ease: "sine.inOut", stagger: 0.04 }}, t0);
  tl.fromTo("." + $("du"), {{ x: 0, scale: 1 }}, {{ x: -500, scale: 1.4, transformOrigin: "50% 50%", duration: d, ease: "none", stagger: 0.05, immediateRender: false }}, t0);
  cardIn("rei-c", t0 + 0.6, "l");
  tl.to("#" + $("rei"), {{ opacity: 0, duration: 0.5 }}, t1 - 0.5);
}}"""
    return html, js

def capua(p):
    rnd = random.Random(9)
    hills = _ridge(rnd, 760, 70, 30)
    bld = []
    x = 420
    while x < 1500:
        w = rnd.uniform(50, 110); h = rnd.uniform(60, 170)
        bld.append(f'<rect x="{x:.0f}" y="{700-h:.0f}" width="{w:.0f}" height="{h+40:.0f}" fill="#7a5a3a"/>')
        if rnd.random() < 0.3:
            bld.append(f'<path d="M{x-6:.0f},{700-h:.0f} L{x+w/2:.0f},{700-h-40:.0f} L{x+w+6:.0f},{700-h:.0f} Z" fill="#6a4c30"/>')
        x += w + rnd.uniform(4, 16)
    temple = ('<g transform="translate(900,470)" fill="#8a6a46"><path d="M-130,0 L0,-70 L130,0 Z"/><rect x="-125" y="0" width="250" height="16"/>'
              + "".join(f'<rect x="{-110 + i*44}" y="16" width="16" height="120"/>' for i in range(6)) + '<rect x="-135" y="136" width="270" height="18"/></g>')
    wall = '<rect x="380" y="690" width="1160" height="70" fill="#5f442a"/>' + "".join(f'<rect x="{380 + i*58}" y="676" width="30" height="20" fill="#5f442a"/>' for i in range(20))
    towers = "".join(f'<rect x="{x}" y="600" width="70" height="160" fill="#553c24"/><rect x="{x-6}" y="590" width="82" height="16" fill="#4a3420"/>' for x in (370, 760, 1130, 1500))
    flags = "".join(f'<g class="{p}flag" transform="translate({x+35},590)"><path d="M0,0 L0,-90" stroke="#3a2814" stroke-width="5"/><path d="M0,-90 L56,-76 L0,-60 Z" fill="{RED}"/></g>' for x in (370, 760, 1130, 1500))
    html = f"""<div id="{p}cap" class="ovl" style="position:absolute;inset:0;opacity:0;overflow:hidden" data-layout-ignore>
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="{p}cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a77a"/><stop offset="1" stop-color="#f1dfb8"/></linearGradient></defs>
    <rect width="1920" height="1080" fill="url(#{p}cs)"/>
    <g id="{p}cbg"><path d="{_poly(_ridge(random.Random(2), 620, 90, 30))}" fill="#b49a6e" opacity="0.7"/></g>
    <g id="{p}city">{temple}{''.join(bld)}{wall}{towers}{flags}</g>
    <g id="{p}cfg"><path d="{_poly(hills)}" fill="#8c7048"/></g>
    <rect width="1920" height="1080" fill="#eadbb6" opacity="0.12"/>
  </svg>
  <div class="card" id="{p}cap-c" style="left:64px;bottom:52px;padding:12px 22px;font-size:32px;font-weight:900">Capua (Kampanien) geht zu Hannibal über <span style="font-weight:700;opacity:.72">· Livius 23,7</span></div>
</div>"""
    js = f"""
function capua(t0, t1) {{
  const d = t1 - t0;
  tl.to("#" + $("cap"), {{ opacity: 1, duration: 0.5 }}, t0);
  tl.fromTo("#" + $("city"), {{ scale: 1, transformOrigin: "50% 70%" }}, {{ scale: 1.08, duration: d, ease: "none", immediateRender: false }}, t0);
  tl.fromTo("#" + $("cfg"), {{ x: 0 }}, {{ x: -80, duration: d, ease: "none", immediateRender: false }}, t0);
  tl.fromTo("#" + $("cbg"), {{ x: 0 }}, {{ x: 30, duration: d, ease: "none", immediateRender: false }}, t0);
  tl.fromTo("." + $("flag"), {{ y: 70, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 1.2, ease: "power2.out", stagger: 0.25, immediateRender: false }}, t0 + 0.8);
  cardIn("cap-c", t0 + 0.6, "l");
  tl.to("#" + $("cap"), {{ opacity: 0, duration: 0.5 }}, t1 - 0.5);
}}"""
    return html, js
