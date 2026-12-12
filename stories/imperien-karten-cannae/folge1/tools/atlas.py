# -*- coding: utf-8 -*-
"""Atlas-Karte (Mittelmeer, Natural Earth 50m) im Pergament-Stil."""
import json, math, random, pathlib
from kit import *

A = json.loads((pathlib.Path(__file__).parent / "atlas.json").read_text())
VB = (0, 0, A["W"], A["H"])
WC = (A["W"] / 2, A["H"] / 2)
PL = A["places"]
LN = A["lines"]

def mountains(pts, rnd, spacing=26, size=15, spread=34):
    out = []
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(L / spacing))
        for k in range(n):
            t = k / n
            for row in range(2):
                x = x0 + (x1 - x0) * t + rnd.uniform(-spread, spread) * 0.5
                y = y0 + (y1 - y0) * t + rnd.uniform(-spread, spread) * 0.5 + (row - 0.5) * spread * 0.7
                s = size * rnd.uniform(0.75, 1.25)
                out.append(f"M{x-s:.1f},{y+s*0.55:.1f}L{x:.1f},{y-s*0.6:.1f}L{x+s:.1f},{y+s*0.55:.1f}M{x:.1f},{y-s*0.6:.1f}L{x+s*0.35:.1f},{y+s*0.55:.1f}")
    return "".join(out)

def place_dot(pid, key, r=11, color=INK):
    x, y = PL[key]
    return f'<g id="{pid}" opacity="0"><circle cx="{x}" cy="{y}" r="{r+5}" fill="{PAPER}"/><circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/></g>'

def battle_mark(pid, key, color=RED, s=18):
    x, y = PL[key]
    return (f'<g id="{pid}" opacity="0" stroke-linecap="round"><circle cx="{x}" cy="{y}" r="{s*1.5}" fill="{PAPER}" stroke="{INK}" stroke-width="3"/>'
            f'<path d="M{x-s*0.8},{y-s*0.8}L{x+s*0.8},{y+s*0.8}M{x+s*0.8},{y-s*0.8}L{x-s*0.8},{y+s*0.8}" stroke="{color}" stroke-width="7"/></g>')

def world_svg(p, seed=7, extra=""):
    rnd = random.Random(seed)
    land = A["land"]
    alps = mountains(LN["alps"], rnd, 22, 14, 40)
    apen = mountains(LN["apennines"], rnd, 30, 11, 22)
    rivers = "".join(f'<path d="{poly_d(LN[k])}" fill="none" stroke="#5f8186" stroke-width="{w}" stroke-linecap="round" opacity="0.9"/>'
                     for k, w in [("rhone", 4), ("po", 4.5), ("ebro", 3.5), ("trebia", 3), ("ofanto", 3)])
    reg = A["regions"]
    regions = (f'<g clip-path="url(#{p}landClip)">'
               f'<g id="{p}reg-rom" opacity="0">' + "".join(f'<path d="{reg[k]}" fill="{BLUE}" fill-opacity="0.30" stroke="{BLUE_D}" stroke-width="3" stroke-dasharray="14 8"/>' for k in ("rom_it", "rom_sic", "rom_sar")) + '</g>'
               f'<g id="{p}reg-kaf" opacity="0"><path d="{reg["kar_afr"]}" fill="{RED}" fill-opacity="0.30" stroke="{RED_D}" stroke-width="3" stroke-dasharray="14 8"/></g>'
               f'<g id="{p}reg-kes" opacity="0"><path d="{reg["kar_esp"]}" fill="{RED}" fill-opacity="0.30" stroke="{RED_D}" stroke-width="3" stroke-dasharray="14 8"/></g>'
               f'</g>')
    topo = lambda x, y, t, fs=40, ang=0, op=0.75: (f'<text font-family="EB Garamond, serif" font-style="italic" fill="{INK}" font-size="{fs}" opacity="{op}" '
                                                   f'transform="translate({x},{y}) rotate({ang})" text-anchor="middle">{t}</text>')
    seas = (topo(1250, 1200, "Mare Internum · Mittelmeer", 46, 0, 0.55) + topo(2180, 760, "Adria", 40, 38, 0.6) +
            topo(1700, 1100, "Tyrrhenisches Meer", 34, 0, 0.55))
    return f"""
  <defs><clipPath id="{p}landClip"><path d="{land}"/></clipPath></defs>
  <image href="assets/pergament.jpg" x="0" y="0" width="{A['W']}" height="{A['H']}" preserveAspectRatio="none"/>
  <rect width="{A['W']}" height="{A['H']}" fill="#7f9592" opacity="0.20"/>
  <g fill="none" stroke="{INK}" stroke-linejoin="round">
    <path d="{land}" stroke-width="40" opacity="0.06"/><path d="{land}" stroke-width="24" opacity="0.10"/><path d="{land}" stroke-width="12" opacity="0.16"/>
  </g>
  <path d="{land}" fill="#efe1bd" fill-opacity="0.82" stroke="none"/>
  <image href="assets/pergament.jpg" x="0" y="0" width="{A['W']}" height="{A['H']}" preserveAspectRatio="none" clip-path="url(#{p}landClip)" opacity="0.55"/>
  {regions}
  <path d="{land}" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
  <g fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.65">
    <path d="{alps}"/><path d="{apen}" opacity="0.8"/></g>
  {rivers}
  {seas}
  {extra}
"""

def world_div(p, inner):
    return (f'<div class="stage"><div class="world" id="{p}world" data-layout-ignore style="left:{(1920-VB[2])/2}px;top:{(1080-VB[3])/2}px;width:{VB[2]}px;height:{VB[3]}px">'
            f'<svg viewBox="{" ".join(map(str, VB))}" xmlns="http://www.w3.org/2000/svg">{inner}</svg></div></div>')

def js():
    return f"const WC = {list(WC)};\n"
