#!/usr/bin/env python3
"""Baut das HyperFrames-Projekt film/ (index.html + compositions/*.html) aus
tts_lines.json und voice/timing.json. Aufruf aus folge1/:  python3 tools/build_film.py"""
import json, pathlib, re, shutil, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *
import battle as B
import atlas as AT
import overlays as OV

HERE = pathlib.Path(".").resolve()
FILM = HERE / "film"
(FILM / "compositions").mkdir(parents=True, exist_ok=True)
(FILM / "assets").mkdir(parents=True, exist_ok=True)
for f in ("pergament.jpg", "gsap.min.js"):
    src = HERE.parent / "kartentest" / "assets" / f
    if not (FILM / "assets" / f).exists():
        shutil.copy(src, FILM / "assets" / f)

LINES = json.load(open("tts_lines.json"))
TM = json.load(open("voice/timing.json"))
CH = TM["chapters"]
TOTAL = TM["total"]

def bjs(p, start):
    j = B.js(p, start)
    assert "const WC = [1200, 750]" in j
    return j.replace("const WC = [1200, 750]", "const WC = [1060, 750]")

PILL_RE = re.compile(r'<g id="[^"]*-p-[^"]*" opacity="[^"]*"><rect[^>]*/><text[^>]*>.*?</text></g>')
def atlas_svg(p, extra):
    """Beschriftungen immer zuoberst: Pfeile und Linien laufen unter den Plaketten."""
    pills = PILL_RE.findall(extra)
    return AT.world_svg(p, extra=PILL_RE.sub("", extra) + "".join(pills))

class Ctx:
    def __init__(self, ci):
        self.ci = ci
        self.t0 = CH[ci]["start"]
        self.dur = CH[ci]["end"] - CH[ci]["start"]
        self.ids = [l for l in LINES if l["chapter"] == ci]
    def line(self, key):
        """key: Index im Kapitel oder Textanfang."""
        if isinstance(key, int):
            return self.ids[key]
        for l in self.ids:
            if l["text"].startswith(key):
                return l
        raise KeyError(f"Kapitel {self.ci}: kein Satz beginnt mit {key!r}")
    def T(self, key, frac=0.0):
        l = self.line(key)
        s = TM["lines"][l["id"]]
        return round(s["start"] - self.t0 + s["dur"] * frac, 3)
    def E(self, key):
        return self.T(key, 1.0)

def scene(cid, ctx, body, script, title=None):
    """Schreibt compositions/<cid>.html."""
    chap = ""
    if title:
        chap = card(f"{cid}-chap", "tc", f'<div style="font-size:28px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;opacity:.75">Kapitel {ctx.ci}</div><div class="h1" style="font-size:50px;white-space:normal;line-height:1.1">{esc(title)}</div><div class="bar"></div>', "max-width:940px")
        script += f'\ncardIn("chap", 0.15, "u"); cardOut("chap", {max(2.6, min(4.0, ctx.T(0) + 2.4)):.2f});\n'
    body = re.sub(r"transform:translate(X)?\((-50%)(,-50%)?\);?", "", body)
    drift = f"""
document.querySelectorAll('[id^="{cid}-"].card.cc').forEach(e => gsap.set(e, {{ xPercent: -50, yPercent: -50 }}));
document.querySelectorAll('[id^="{cid}-"].card.tc').forEach(e => gsap.set(e, {{ xPercent: -50 }}));
gsap.set(W.parentElement, {{ x: -14, y: 6 }});
tl.to(W.parentElement, {{ x: 14, y: -6, duration: 4.0, ease: "sine.inOut", yoyo: true, repeat: {max(1, int(ctx.dur / 4.0) - 1)} }}, 0);
"""
    script = drift + script
    html = f"""<template>
<style>{CSS}</style>
<div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080">
{body.replace('</div><!--hud-->', chap + '</div><!--hud-->')}
</div>
<script>
(function() {{
const P = "{cid}-";
const W = document.getElementById(P + "world");
{JS_HELPERS}
{script}
window.__timelines = window.__timelines || {{}};
window.__timelines["{cid}"] = tl;
}})();
</script>
</template>
"""
    (FILM / "compositions" / f"{cid}.html").write_text(html)

def hud(p, inner, year_k, year_v):
    return f'<div class="vig" data-layout-ignore></div><div class="hud">{year_card(p, year_k, year_v)}{inner}</div><!--hud-->'

def src_line(p, key, text):
    return card(f"{p}{key}", "bl", esc(text))

def num_card(p, key, title, rows, source, width=600):
    r = "".join(f'<div class="row"><span class="chip" style="background:{c}"></span><span>{esc(t)}</span></div>' for c, t in rows)
    return card(f"{p}{key}", "tr", f'<div class="h2">{esc(title)}</div>{r}<div class="src">{esc(source)}</div>', f"width:{width}px")

def text_card(p, key, cls, inner, style=""):
    return card(f"{p}{key}", cls, inner, style)

# =====================================================================================
# Kapitel 0 – Hook
def s_hook():
    c = Ctx(0); p = "hook-"
    hudh = (text_card(p, "title", "cc", '<div style="font-size:34px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;opacity:.75">Imperien &amp; Karten · Folge 1</div>'
                      '<div style="font-size:120px;font-weight:900;letter-spacing:-0.02em;line-height:1.05">Cannae</div><div class="h2" style="font-size:52px">216 v. Chr.</div><div class="bar" style="margin-top:16px"></div>',
                      "left:800px")
            + num_card(p, "cmp", "Zwei Heere", [(BLUE, "Rom: das größte Heer seiner Zeit"), (RED, "Karthago: weniger Fußsoldaten")], "Polybios 3,107; 3,113–114")
            + text_card(p, "q", "tc", '<div class="h1">Kleiner schließt größer ein?</div><div class="bar"></div>', "transform:translateX(-50%)")
            + src_line(p, "srcl", "Aufstellung nach Polybios 3,113–116 · Lage und Ausrichtung schematisch"))
    body = B.world_div(p, B.world_svg(p)) + hud(p, hudh, "Sommer", "216 v. Chr.")
    a, b3 = c.T(0), c.T(3)
    js = bjs(p, "hidden") + f"""
camSet(0.86, 12, 1400, 840);
cam(0, {c.T(3):.2f}, 0.92, 20, 1390, 880);
grow(["rinf", "rcr", "rcl"], {a + 0.8:.2f}); cresShow({a + 1.6:.2f}); grow(["afl", "afr", "num", "has"], {a + 2.0:.2f}, 0.1);
show("l-rom", {c.T(1, 0.2):.2f}); cardIn("cmp", {c.T(1, 0.3):.2f});
show("l-karth", {c.T(2, 0.2):.2f});
hide("l-rom", {b3:.2f}); hide("l-karth", {b3:.2f}); cardOut("cmp", {b3:.2f});
phasePush({b3 + 0.1:.2f}, 1.4); phaseFlank({b3 + 1.2:.2f}, 1.3);
draw("a-fast", {b3 + 2.0:.2f}, 1.0); mv("has", {b3 + 2.0:.2f}, 1.0, {{ x: 1330, y: 1025 }});
mv("num", {b3 + 1.6:.2f}, 1.2, {{ x: 420, y: 1240, opacity: 0 }}); mv("rcl", {b3 + 1.2:.2f}, 1.2, {{ x: 520, y: 1260, opacity: 0 }}); mv("rcr", {b3 + 1.0:.2f}, 1.2, {{ x: 1760, y: 1280, opacity: 0 }});
rearBar({b3 + 2.8:.2f}); mv("has", {b3 + 3.0:.2f}, 0.3, {{ opacity: 0 }}); hide("a-fast", {b3 + 3.4:.2f}); ring({b3 + 3.0:.2f});
cam({b3:.2f}, {c.T(4) - b3:.2f}, 0.96, 22, 1390, 900);
cardIn("q", {c.T(4):.2f}, "u"); ringPulse({c.T(4, 0.4):.2f}); cardOut("q", {c.E(4) + 0.2:.2f});
cardIn("srcl", {b3 + 3.4:.2f}, "l"); cardOut("srcl", {c.T(5):.2f});
cam({c.T(4):.2f}, {c.dur - c.T(4):.2f}, 0.84, 16, 1395, 880);
tl.to("#" + $("world"), {{ filter: "brightness(0.85)", duration: 0.6 }}, {c.T(5) - 0.2:.2f}); cardIn("title", {c.T(5):.2f}, "z");
cardOut("title", {c.T(6, 0.4):.2f}); tl.to("#" + $("world"), {{ filter: "brightness(1)", duration: 0.6 }}, {c.T(6, 0.4):.2f});
tl.to("#" + $("yv"), {{ opacity: 0, duration: 0.25, yoyo: true, repeat: 1 }}, {c.T(6, 0.3):.2f}); setText("yv", {c.T(6, 0.3) + 0.25:.2f}, "218 v. Chr."); setText("yk", {c.T(6, 0.3) + 0.25:.2f}, "zurück nach");
"""
    scene("hook", c, body, js)

# =====================================================================================
# Kapitel 1 – Vorgeschichte (Atlas)
def s_vorgeschichte():
    c = Ctx(1); p = "vorgeschichte-"; PL = AT.PL
    ex = (pill(p + "p-rom", PL["rom"][0], PL["rom"][1] - 40, "Rom", BLUE_T, 52) + AT.place_dot(p + "d-rom", "rom", 12, BLUE_D)
          + pill(p + "p-kar", PL["karthago"][0], PL["karthago"][1] + 90, "Karthago", RED_T, 52) + AT.place_dot(p + "d-kar", "karthago", 12, RED_D)
          + pill(p + "p-nk", PL["neukarthago"][0] - 40, PL["neukarthago"][1] + 90, "Neukarthago (Cartagena)", RED_T, 42) + AT.place_dot(p + "d-nk", "neukarthago", 12, RED_D)
          + route_arrow(p + "a-it", [PL["neukarthago"], (1000, 900), (1350, 760), (1700, 820)], RED, RED_D, 20)
          + pill(p + "p-rh", AT.LN["rhone"][2][0] - 120, AT.LN["rhone"][2][1], "Rhone", INK, 40)
          + pill(p + "p-alp", 1560, 470, "Alpen", INK, 46)
          + pill(p + "p-sp", 600, 1000, "Spanien", INK, 44)
          + pill(p + "p-it", 1940, 760, "Italien", INK, 44))
    hudh = (num_card(p, "leg", "Farben der Karte", [(BLUE, "Rom"), (RED, "Karthago")], "Machtbereiche um 218 v. Chr. – stark vereinfacht", 560)
            + text_card(p, "krieg", "tc", '<div class="h1">Zweiter Punischer Krieg</div><div class="bar"></div>', "transform:translateX(-50%)")
            + text_card(p, "q-panel", "cc", f"""
<div style="display:flex;gap:50px;align-items:stretch;text-align:left">
 <div id="{p}q-pol" style="width:620px;opacity:0"><div class="h2" style="font-size:54px">Polybios</div><div class="t3">griechischer Geschichtsschreiber</div>
   <div class="t3" id="{p}q-pol2" style="opacity:0">nahe am Kreis der Scipionen</div><div class="t3" id="{p}q-pol3" style="opacity:0">nutzt u. a. eine Inschrift Hannibals</div></div>
 <div id="{p}q-ne" style="font-size:110px;font-weight:900;align-self:center;opacity:0;color:{RED_T}">≠</div>
 <div id="{p}q-liv" style="width:620px;opacity:0"><div class="h2" style="font-size:54px">Livius</div><div class="t3">römischer Geschichtsschreiber</div>
   <div class="t3">großer zeitlicher Abstand · römische Sicht</div><div class="t3" id="{p}q-liv2" style="opacity:0">nennt oft mehrere Überlieferungen</div></div>
</div>
<div id="{p}q-span" style="opacity:0;margin-top:34px;text-align:left">
 <div class="barlbl">Umstrittene Zahl → Spanne, „geschätzt“, mit Quelle</div>
 <div class="barbox" style="height:40px"><div class="barfill" style="left:30%;width:40%;background:repeating-linear-gradient(90deg,{RED} 0 14px,#c9584f 14px 22px)"></div></div>
 <div style="display:flex;justify-content:space-between;font-size:28px;font-weight:800;margin-top:6px"><span style="margin-left:27%">Quelle A</span><span style="margin-right:27%">Quelle B</span></div>
</div>""", "transform:translate(-50%,-50%);width:1500px")
            + src_line(p, "srcl", "Kartengrundlage: Natural Earth · Machtbereiche schematisch"))
    body = AT.world_div(p, atlas_svg(p, ex)) + hud(p, hudh, "um", "220 v. Chr.")
    PLr, PLk, PLn = PL["rom"], PL["karthago"], PL["neukarthago"]
    js = AT.js() + f"""
camSet(0.66, 8, 1450, 1000);
cam(0, {c.T(5):.2f}, 0.70, 10, 1500, 1020);
show("reg-rom", {c.T(1):.2f}, 1.0); show("d-rom", {c.T(1, 0.2):.2f}); show("p-rom", {c.T(1, 0.3):.2f}); show("p-it", {c.T(1, 0.5):.2f});
show("reg-kaf", {c.T(2):.2f}, 1.0); show("d-kar", {c.T(2, 0.2):.2f}); show("p-kar", {c.T(2, 0.3):.2f});
cardIn("leg", {c.T(3):.2f}); cardIn("srcl", {c.T(4):.2f}, "l"); cardOut("leg", {c.E(4) + 0.4:.2f});
cam({c.T(5):.2f}, {c.T(7) - c.T(5):.2f}, 0.95, 12, {PLn[0] + 380:.0f}, {PLn[1] - 220:.0f});
show("reg-kes", {c.T(5):.2f}, 1.0); show("p-sp", {c.T(5, 0.3):.2f});
show("d-nk", {c.T(6):.2f}); show("p-nk", {c.T(6, 0.2):.2f}); pulse("d-nk", {c.T(6, 0.5):.2f}, 1.4);
tl.to("#" + $("yv"), {{ opacity: 0, duration: 0.2, yoyo: true, repeat: 1 }}, {c.T(6, 0.55):.2f}); setText("yv", {c.T(6, 0.55) + 0.2:.2f}, "218 v. Chr."); setText("yk", {c.T(6, 0.55) + 0.2:.2f}, "Jahr");
cam({c.T(7):.2f}, {c.T(9) - c.T(7):.2f}, 0.72, 10, 1450, 980);
draw("a-it", {c.T(7):.2f}, 1.8); cardIn("krieg", {c.T(8):.2f}, "u"); cardOut("krieg", {c.E(8) + 0.8:.2f});
cardOut("srcl", {c.T(9) - 0.2:.2f});
// Quellen
tl.to("#" + $("world"), {{ filter: "blur(6px) brightness(0.85)", duration: 0.6 }}, {c.T(9):.2f});
cardIn("q-panel", {c.T(9, 0.3):.2f}, "z");
tl.to("#" + $("q-pol"), {{ opacity: 1, duration: 0.5 }}, {c.T(10, 0.3):.2f}); tl.to("#" + $("q-liv"), {{ opacity: 0.35, duration: 0.5 }}, {c.T(10, 0.6):.2f});
tl.to("#" + $("q-pol"), {{ scale: 1.03, duration: 0.4, yoyo: true, repeat: 1 }}, {c.T(11):.2f});
tl.to("#" + $("q-pol2"), {{ opacity: 1, duration: 0.5 }}, {c.T(12):.2f}); tl.to("#" + $("q-pol3"), {{ opacity: 1, duration: 0.5 }}, {c.T(13):.2f});
tl.to("#" + $("q-liv"), {{ opacity: 1, duration: 0.5 }}, {c.T(14):.2f}); tl.to("#" + $("q-liv2"), {{ opacity: 1, duration: 0.5 }}, {c.T(15):.2f});
tl.to("#" + $("q-ne"), {{ opacity: 1, duration: 0.5 }}, {c.T(16, 0.4):.2f});
tl.to("#" + $("q-span"), {{ opacity: 1, duration: 0.6 }}, {c.T(17):.2f});
tl.fromTo("#" + $("q-span") + " .barfill", {{ scaleX: 0.1 }}, {{ scaleX: 1, duration: 1.0, ease: "power3.out", immediateRender: false }}, {c.T(17, 0.2):.2f});
cardOut("q-panel", {c.T(19) - 0.3:.2f}); tl.to("#" + $("world"), {{ filter: "blur(0px) brightness(1)", duration: 0.6 }}, {c.T(19) - 0.3:.2f});
cam({c.T(9):.2f}, {c.T(19) - c.T(9):.2f}, 0.74, 10, 1400, 1000);
cam({c.T(19):.2f}, {c.dur - c.T(19):.2f}, 0.86, 12, 1150, 880);
pulse("d-nk", {c.T(19, 0.4):.2f}, 1.4);
show("p-rh", {c.T(20, 0.3):.2f}); show("p-alp", {c.T(20, 0.6):.2f});
"""
    scene("vorgeschichte", c, body, js, CHAPTER_TITLES[1])

# =====================================================================================
# Kapitel 2 – Alpen
def s_alpen():
    c = Ctx(2); p = "alpen-"; PL = AT.PL; LN = AT.LN
    route = LN["hannibal_route"]
    ex = (AT.place_dot(p + "d-nk", "neukarthago", 12, RED_D) + pill(p + "p-nk", PL["neukarthago"][0] - 40, PL["neukarthago"][1] + 90, "Neukarthago", RED_T, 42)
          + route_arrow(p + "a-route", route, RED, RED_D, 22)
          + pill(p + "p-rh", PL["rhone_x"][0] - 140, PL["rhone_x"][1] + 10, "Rhone", INK, 40)
          + pill(p + "p-alp", 1500, 470, "Alpen", INK, 46)
          + pill(p + "p-po", 1600, 640, "Po-Ebene", INK, 40)
          + AT.place_dot(p + "d-lac", "lacinium", 12, INK) + pill(p + "p-lac", PL["lacinium"][0], PL["lacinium"][1] + 80, "Kap Lacinium (Inschrift)", INK, 38)
          + f'<g id="{p}army" opacity="0"><circle cx="{PL["rhone_x"][0]}" cy="{PL["rhone_x"][1]}" r="46" fill="{RED}" stroke="{RED_D}" stroke-width="6"/></g>'
          + f'<g id="{p}army2" opacity="0"><circle cx="{PL["turin"][0]}" cy="{PL["turin"][1]}" r="32" fill="{RED}" stroke="{RED_D}" stroke-width="6"/></g>')
    bars = f"""<div class="h2">Hannibals Heer nach Polybios</div>
<div class="barlbl">an der Rhone (3,60)</div>
<div class="barbox"><div class="barfill" id="{p}b1" style="width:0%;background:{RED}"></div></div>
<div style="font-size:30px;font-weight:800">ca. 38.000 Fuß · über 8.000 Reiter</div>
<div id="{p}b2w" style="opacity:0"><div class="barlbl">bei Ankunft in Italien (3,56)</div>
<div class="barbox"><div class="barfill" id="{p}b2" style="width:0%;background:{RED}"></div></div>
<div style="font-size:30px;font-weight:800">12.000 Afrikaner + 8.000 Iberer zu Fuß · höchstens 6.000 Reiter</div></div>
<div id="{p}b3" style="opacity:0;font-size:36px;font-weight:900;margin-top:14px;color:{RED_T}">≈ 46.000 → höchstens 26.000 · etwa die Hälfte verloren</div>
<div class="src">Polybios 3,56; 3,60 · Summen gerundet</div>"""
    ov_html, ov_js = OV.alpen(p)
    hudh = (num_card(p, "mon", "Der Marsch", [(RED, "Neukarthago → Italien: rund 5 Monate")], "Polybios 3,56")
            + card(f"{p}bars", "tr", bars, "width:780px")
            + num_card(p, "liv", "Livius 21,38", [(INK, "Angaben seiner Quellen: 20.000 bis 100.000 Fußsoldaten")], "Quellen „völlig uneinig“ – Zahlen mit Vorsicht", 720)
            + src_line(p, "srcl", "Route vereinfacht · Kartengrundlage: Natural Earth")
            + ov_html)
    body = AT.world_div(p, atlas_svg(p, ex)) + hud(p, hudh, "Jahr", "218 v. Chr.")
    rx, ry = PL["rhone_x"]; tx, ty = PL["turin"]
    js = AT.js() + ov_js + f"""
camSet(0.86, 12, 1150, 900);
show("d-nk", 0.2); show("p-nk", 0.4);
cardIn("mon", {c.T(0, 0.3):.2f}); cardOut("mon", {c.E(0) + 0.3:.2f});
alpen({c.T(1) - 0.2:.2f}, {c.E(1) + 0.4:.2f});
cardIn("srcl", {c.T(2):.2f}, "l");
draw("a-route", {c.T(2):.2f}, {max(3.0, c.E(2) - c.T(2)):.2f}, "power1.inOut");
cam({c.T(2):.2f}, {c.E(2) - c.T(2):.2f}, 0.82, 12, 1100, 760);
show("p-rh", {c.T(2, 0.45):.2f}); show("p-alp", {c.T(2, 0.7):.2f}); show("p-po", {c.T(2, 0.9):.2f});
cam({c.T(3):.2f}, {c.T(5) - c.T(3):.2f}, 1.0, 14, {(rx + tx) / 2 + 540:.0f}, {(ry + ty) / 2 + 60:.0f});
show("army", {c.T(4):.2f}); cardIn("bars", {c.T(4):.2f}); barTo("b1", {c.T(4, 0.3):.2f}, 92);
tl.to("#" + $("b2w"), {{ opacity: 1, duration: 0.4 }}, {c.T(5):.2f}); barTo("b2", {c.T(5, 0.3):.2f}, 52, 1.4);
tl.to("#" + $("army"), {{ scale: 0.6, transformOrigin: "50% 50%", x: {tx - rx:.0f}, y: {ty - ry:.0f}, duration: 2.0, ease: "power2.inOut" }}, {c.T(5, 0.2):.2f});
tl.to("#" + $("b3"), {{ opacity: 1, duration: 0.5 }}, {c.T(6):.2f}); pulse("army", {c.T(6, 0.4):.2f}, 1.3);
pulse("bars", {c.T(7, 0.1):.2f}, 1.03);
cardOut("bars", {c.T(8) - 0.2:.2f});
cam({c.T(8):.2f}, {c.T(9) - c.T(8):.2f}, 0.92, 12, {PL['lacinium'][0] - 350:.0f}, {PL['lacinium'][1] - 330:.0f});
show("d-lac", {c.T(8, 0.3):.2f}); show("p-lac", {c.T(8, 0.45):.2f}); pulse("d-lac", {c.T(8, 0.6):.2f}, 1.5);
cardIn("liv", {c.T(9):.2f}); pulse("liv", {c.T(10, 0.1):.2f}, 1.03); cardOut("liv", {c.T(11) - 0.1:.2f});
cam({c.T(11):.2f}, {c.dur - c.T(11):.2f}, 1.05, 14, {tx + 150:.0f}, {ty + 80:.0f});
pulse("army", {c.T(11, 0.6):.2f}, 1.4);
"""
    scene("alpen", c, body, js, CHAPTER_TITLES[2])

# =====================================================================================
# Kapitel 3 – Trebia, Trasimenischer See, 216
def s_trebia():
    c = Ctx(3); p = "trebia-"; PL = AT.PL; LN = AT.LN
    tz = PL["trasimeno"]
    ex = (AT.battle_mark(p + "m-treb", "trebia") + pill(p + "p-treb", PL["trebia"][0] - 10, PL["trebia"][1] - 60, "Trebia · 218 v. Chr.", RED_T, 38)
          + f'<ellipse id="{p}lake" cx="{tz[0]}" cy="{tz[1]}" rx="34" ry="26" fill="#9fb4b4" stroke="{INK}" stroke-width="3" opacity="0"/>'
          + AT.battle_mark(p + "m-tras", "trasimeno") + pill(p + "p-tras", tz[0] - 60, tz[1] + 12, "Trasimenischer See · 217 v. Chr.", RED_T, 36, anchor="end")
          + route_arrow(p + "a-r1", LN["route_italy"][:6], RED, RED_D, 18)
          + route_arrow(p + "a-r2", LN["route_italy"][5:], RED, RED_D, 18)
          + route_arrow(p + "a-rom", LN["rome_army"], BLUE, BLUE_D, 18)
          + f'<path id="{p}fab" d="{poly_d([(x + 30, y + 40) for x, y in LN["route_italy"][5:9]])}" fill="none" stroke="{BLUE}" stroke-width="10" stroke-dasharray="4 18" stroke-linecap="round" opacity="0"/>'
          + AT.place_dot(p + "d-rom", "rom", 12, BLUE_D) + pill(p + "p-rom", PL["rom"][0] - 20, PL["rom"][1] + 75, "Rom", BLUE_T, 42)
          + AT.place_dot(p + "d-can", "cannae", 12, INK) + pill(p + "p-can", PL["cannae"][0] + 20, PL["cannae"][1] - 60, "Cannae (Vorräte)", INK, 38)
          + pill(p + "p-auf", PL["cannae"][0] - 60, PL["cannae"][1] + 85, "Aufidus (Ofanto)", INK, 34)
          + pill(p + "p-apu", 2150, 900, "Apulien", INK, 38))
    leg = "".join(f'<span class="{p}lg" style="display:inline-block;width:52px;height:52px;margin:6px;border-radius:4px;background:{BLUE};border:3px solid {BLUE_D};opacity:0"></span>' for _ in range(8))
    allies = "".join(f'<span class="{p}al" style="display:inline-block;width:52px;height:52px;margin:6px;border-radius:4px;background:#7fa0d6;border:3px solid {BLUE_D};opacity:0"></span>' for _ in range(8))
    hudh = (num_card(p, "tras", "Trasimenischer See, 217", [(BLUE, "etwa 15.000 römische Gefallene")], "Polybios 3,84")
            + num_card(p, "fab", "Neue Taktik", [(BLUE, "Quintus Fabius Maximus: hinhalten statt Schlacht")], "Britannica (Q5)")
            + card(f"{p}leg", "tr", f'<div class="h2">216 v. Chr.: 8 Legionen</div><div>{leg}</div><div id="{p}alw" style="opacity:0"><div class="barlbl">+ Bundesgenossen</div><div>{allies}</div></div><div class="src">„nie zuvor“ · Polybios 3,107</div>', "width:720px")
            + num_card(p, "kons", "Konsuln 216 v. Chr.", [(BLUE, "Lucius Aemilius Paullus"), (BLUE, "Gaius Terentius Varro")], "Oberbefehl täglich im Wechsel · Polybios 3,110")
            + src_line(p, "srcl", "Trebia: Britannica (Q5) · Wege vereinfacht · Kartengrundlage: Natural Earth"))
    body = AT.world_div(p, atlas_svg(p, ex)) + hud(p, hudh, "Jahr", "218 v. Chr.")
    js = AT.js() + f"""
camSet(0.95, 12, 1500, 760);
cam(0, {c.T(1):.2f}, 1.25, 14, {PL['trebia'][0] + 120:.0f}, {PL['trebia'][1] + 120:.0f});
draw("a-r1", {c.T(0):.2f}, {c.E(5) - c.T(0):.2f}, "none");
show("m-treb", {c.T(1, 0.3):.2f}); show("p-treb", {c.T(1, 0.4):.2f}); pulse("m-treb", {c.T(2):.2f}, 1.4);
cardIn("srcl", {c.T(1, 0.5):.2f}, "l"); cardOut("srcl", {c.T(4):.2f});
cam({c.T(3):.2f}, {c.T(4) - c.T(3):.2f}, 1.25, 14, {tz[0] + 120:.0f}, {tz[1] + 60:.0f});
tl.to("#" + $("yv"), {{ opacity: 0, duration: 0.2, yoyo: true, repeat: 1 }}, {c.T(3, 0.2):.2f}); setText("yv", {c.T(3, 0.2) + 0.2:.2f}, "217 v. Chr.");
show("lake", {c.T(3, 0.2):.2f}); show("m-tras", {c.T(3, 0.5):.2f}); show("p-tras", {c.T(3, 0.6):.2f});
cardIn("tras", {c.T(4):.2f}); cardOut("tras", {c.T(6) + 0.3:.2f});
cam({c.T(5):.2f}, {c.T(7) - c.T(5):.2f}, 1.05, 12, 1680, 720);
pulse("m-treb", {c.T(6):.2f}, 1.4); pulse("m-tras", {c.T(6, 0.3):.2f}, 1.4);
cardIn("fab", {c.T(7):.2f}); show("fab", {c.T(8, 0.2):.2f}, 1.0); cardOut("fab", {c.E(9):.2f});
tl.to("#" + $("yv"), {{ opacity: 0, duration: 0.2, yoyo: true, repeat: 1 }}, {c.T(10, 0.2):.2f}); setText("yv", {c.T(10, 0.2) + 0.2:.2f}, "216 v. Chr.");
hide("fab", {c.T(10):.2f});
cam({c.T(10):.2f}, {c.T(14) - c.T(10):.2f}, 1.0, 12, 1900, 900);
cardIn("leg", {c.T(11):.2f});
tl.to("." + $("lg"), {{ opacity: 1, duration: 0.25, stagger: 0.18 }}, {c.T(11, 0.2):.2f});
show("d-rom", {c.T(12):.2f}); show("p-rom", {c.T(12, 0.1):.2f});
tl.to("#" + $("alw"), {{ opacity: 1, duration: 0.3 }}, {c.T(13):.2f}); tl.to("." + $("al"), {{ opacity: 1, duration: 0.25, stagger: 0.15 }}, {c.T(13, 0.1):.2f});
cardOut("leg", {c.T(14) - 0.2:.2f}); cardIn("kons", {c.T(14):.2f}); cardOut("kons", {c.E(15) + 0.2:.2f});
cam({c.T(16):.2f}, {c.dur - c.T(16):.2f}, 1.35, 14, {PL['cannae'][0] - 120:.0f}, {PL['cannae'][1] - 40:.0f});
draw("a-r2", {c.T(16):.2f}, 2.2); show("d-can", {c.T(16, 0.6):.2f}); show("p-can", {c.T(16, 0.7):.2f}); show("p-apu", {c.T(16, 0.4):.2f});
draw("a-rom", {c.T(17):.2f}, 1.6); show("p-auf", {c.T(17, 0.4):.2f}); pulse("d-can", {c.T(17, 0.7):.2f}, 1.5);
"""
    scene("trebia", c, body, js, CHAPTER_TITLES[3])

# =====================================================================================
# Kapitel 4 – Aufstellung (Schlachtfeld)
def s_aufstellung():
    c = Ctx(4); p = "aufstellung-"
    str_card = f"""<div class="h2">Stärke (antike Angaben)</div>
<div class="barlbl" style="color:{BLUE_T}">Rom: geschätzt 80.000–87.000 Mann</div>
<div class="barbox"><div class="barfill" id="{p}sb1" style="width:0%;background:{BLUE}"></div><div class="barfill" id="{p}sb1r" style="left:80%;width:0%;background:repeating-linear-gradient(90deg,{BLUE} 0 10px,#7fa0d6 10px 18px)"></div></div>
<div id="{p}sr2" style="opacity:0"><div class="barlbl" style="color:{BLUE_T}">Rom: etwas mehr als 6.000 Reiter</div>
<div class="barbox"><div class="barfill" id="{p}sb2" style="width:0%;background:{BLUE}"></div></div></div>
<div id="{p}sr3" style="opacity:0"><div class="barlbl" style="color:{RED_T}">Karthago: ca. 40.000 Fußsoldaten</div>
<div class="barbox"><div class="barfill" id="{p}sb3" style="width:0%;background:{RED}"></div></div>
<div class="barlbl" style="color:{RED_T}">Karthago: ca. 10.000 Reiter</div>
<div class="barbox"><div class="barfill" id="{p}sb4" style="width:0%;background:{RED}"></div></div></div>
<div class="src">Polybios 3,113–114 · Livius 22,36; 22,46</div>"""
    hudh = (num_card(p, "date", "Sommer 216 v. Chr.", [(INK, "nach röm. Kalender: 2. August")], "Britannica (Q5) · Datum astronomisch unsicher")
            + card(f"{p}str", "tr", str_card, "width:720px")
            + num_card(p, "dir", "Blickrichtung der Römer", [(BLUE, "Polybios 3,114: nach Süden"), (BLUE, "Livius 22,46: nach Norden")], "Widerspruch – hier nicht entschieden", 640)
            + num_card(p, "wind", "Wind „Vulturnus“", [(INK, "bläst den Römern Staub ins Gesicht")], "nach Livius 22,46", 620)
            + card(f"{p}sum", "tr", f'<div class="h2">Zusammengefasst</div><div class="row"><span class="chip" style="background:{BLUE}"></span><span>Rom: mehr Fußsoldaten, tiefe Mitte</span></div>'
                   f'<div class="row"><span class="chip" style="background:{RED}"></span><span>Karthago: mehr Reiter, vorgewölbte Mitte, starke Flanken</span></div><div class="src">Polybios 3,113–114</div>', "width:760px")
            + src_line(p, "srcl", "Aufstellung nach Polybios 3,113–114 · Lage und Ausrichtung schematisch"))
    body = B.world_div(p, B.world_svg(p)) + hud(p, hudh, "Sommer", "216 v. Chr.")
    js = bjs(p, "hidden") + f"""
camSet(0.88, 18, 1410, 900);
cam(0, {c.T(3):.2f}, 0.90, 20, 1395, 880);
cardIn("date", {c.T(0, 0.2):.2f}); cardOut("date", {c.E(0) + 0.3:.2f});
show("area", {c.T(1):.2f}); tl.to("#" + $("area"), {{ rotation: 4, transformOrigin: "50% 50%", duration: 3, ease: "sine.inOut" }}, {c.T(1):.2f}); hide("area", {c.E(2):.2f});
pulse("riverlbl", {c.T(2, 0.3):.2f}, 1.08); pulse("town", {c.T(2, 0.6):.2f}, 1.1);
grow(["rinf"], {c.T(3):.2f}); cardIn("str", {c.T(3):.2f}); barTo("sb1", {c.T(3, 0.3):.2f}, 80); tl.to("#" + $("sb1r"), {{ width: "7%", duration: 0.8, ease: "power2.out" }}, {c.T(3, 0.7):.2f});
grow(["rcr", "rcl"], {c.T(4):.2f}); tl.to("#" + $("sr2"), {{ opacity: 1, duration: 0.3 }}, {c.T(4):.2f}); barTo("sb2", {c.T(4, 0.2):.2f}, 6.5);
tl.to("#" + $("sr3"), {{ opacity: 1, duration: 0.3 }}, {c.T(5):.2f}); barTo("sb3", {c.T(5, 0.2):.2f}, 40); barTo("sb4", {c.T(5, 0.5):.2f}, 10.5);
cresShow({c.T(5, 0.2):.2f}); grow(["afl", "afr", "num", "has"], {c.T(5, 0.3):.2f}, 0.1);
pulse("str", {c.T(6, 0.2):.2f}, 1.03); tl.to("#" + $("sb4"), {{ opacity: 0.6, duration: 0.3, yoyo: true, repeat: 3 }}, {c.T(6, 0.4):.2f});
pulse("str", {c.T(7, 0.3):.2f}, 1.02); cardOut("str", {c.T(8):.2f});
cardIn("srcl", {c.T(8):.2f}, "l");
show("l-tief", {c.T(8, 0.2):.2f}); pulse("rinf", {c.T(8, 0.4):.2f}, 1.04);
tl.to("." + $("rir3") + ", ." + $("rir2"), {{ opacity: 0.75, duration: 0.4, yoyo: true, repeat: 1 }}, {c.T(9, 0.3):.2f});
hide("l-tief", {c.T(10):.2f}); show("l-rcr", {c.T(10, 0.2):.2f}); show("l-rcl", {c.T(10, 0.5):.2f});
cam({c.T(11):.2f}, {c.T(16) - c.T(11):.2f}, 0.94, 21, 1395, 820);
hide("l-rcr", {c.T(11):.2f}); hide("l-rcl", {c.T(11):.2f});
show("l-kar", {c.T(12, 0.2):.2f}); tl.to(CR, {{ c: 940, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut", onUpdate: setC }}, {c.T(12, 0.5):.2f});
tl.to(CR, {{ c: 930, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut", onUpdate: setC }}, {c.T(13, 0.2):.2f});
show("l-afl", {c.T(14, 0.1):.2f}); show("l-afr", {c.T(14, 0.2):.2f}); pulse("afl", {c.T(14, 0.4):.2f}); pulse("afr", {c.T(14, 0.4):.2f});
show("l-has", {c.T(15, 0.3):.2f}); show("l-num", {c.T(15, 0.6):.2f}); pulse("has", {c.T(15, 0.35):.2f}); pulse("num", {c.T(15, 0.65):.2f});
pulse("compass", {c.T(16, 0.2):.2f}, 1.3);
cardIn("dir", {c.T(17):.2f}); cardOut("dir", {c.E(18) + 0.2:.2f}); pulse("srcl", {c.T(18, 0.3):.2f}, 1.04);
cam({c.T(16):.2f}, {c.T(20) - c.T(16):.2f}, 0.90, 19, 1390, 880);
cardIn("wind", {c.T(19):.2f}); show("wind", {c.T(19, 0.1):.2f});
tl.fromTo("." + $("wl"), {{ x: 0 }}, {{ x: 120, duration: {max(2.0, c.E(19) - c.T(19)):.2f}, ease: "none", stagger: 0.1, immediateRender: false }}, {c.T(19, 0.1):.2f});
hide("wind", {c.E(19):.2f}); cardOut("wind", {c.E(19) + 0.2:.2f});
hide("l-kar", {c.T(20):.2f}); hide("l-afl", {c.T(20):.2f}); hide("l-afr", {c.T(20):.2f}); hide("l-has", {c.T(20):.2f}); hide("l-num", {c.T(20):.2f});
cardIn("sum", {c.T(20):.2f}); cardOut("sum", {c.T(22) - 0.1:.2f});
cam({c.T(20):.2f}, {c.dur - c.T(20):.2f}, 0.92, 21, 1385, 890);
show("l-rom", {c.T(22):.2f}); pulse("rinf", {c.T(22, 0.4):.2f}, 1.05);
"""
    scene("aufstellung", c, body, js, CHAPTER_TITLES[4])

# =====================================================================================
# Kapitel 5 – Umklammerung
def s_umklammerung():
    c = Ctx(5); p = "umklammerung-"
    phases = "".join(f'<span id="{p}ph{i}" style="display:inline-block;padding:8px 18px;margin:0 6px;border-radius:8px;border:3px solid #3a2814;font-size:32px;font-weight:900;opacity:.35">{i} {t}</span>'
                     for i, t in [(1, "Fluss"), (2, "Mitte"), (3, "Flanken"), (4, "Rücken")])
    ov_html, ov_js = OV.reiterei(p)
    hudh = (card(f"{p}phases", "tc", phases, "transform:translateX(-50%);top:60px;padding:12px 18px")
            + text_card(p, "dbl", "tc", '<div class="h1">Doppelte Umklammerung</div><div class="bar"></div>', "transform:translateX(-50%);top:150px")
            + num_card(p, "paul", "Konsul L. Aemilius Paullus", [(BLUE, "fällt in der Schlacht")], "Polybios 3,116 · Livius 22,49", 640)
            + num_card(p, "varr", "Konsul G. Terentius Varro", [(BLUE, "entkommt nach Venusia")], "Polybios 3,116 · Livius 22,49", 640)
            + num_card(p, "deut", "Deutung", [(INK, "tiefe Aufstellung: viele ohne Kontakt zum Gegner – vermutlich")], "Einordnung, keine Quellenangabe", 640)
            + src_line(p, "srcl", "Ablauf nach Polybios 3,115–116 · Livius 22,47–48 · schematisch")
            + ov_html)
    body = B.world_div(p, B.world_svg(p)) + hud(p, hudh, "Sommer", "216 v. Chr.")
    def ph(i, t):
        return "".join(f'tl.to("#" + $("ph{k}"), {{ opacity: {1 if k == i else (0.55 if k < i else 0.35)}, backgroundColor: "{"rgba(180,42,34,0.18)" if k == i else "rgba(0,0,0,0)"}", duration: 0.3 }}, {t:.2f});\n' for k in range(1, 5))
    js = bjs(p, "deploy") + ov_js + f"""
cresShow(0); camSet(0.90, 20, 1390, 880);
cam(0, {c.T(2):.2f}, 0.92, 21, 1400, 870);
cardIn("phases", {c.T(0, 0.5):.2f}, "u"); cardIn("srcl", {c.T(0, 0.6):.2f}, "l");
show("l-sk", {c.T(1):.2f}); skirm({c.T(1):.2f}, {max(2.0, c.E(1) - c.T(1)):.2f}); hide("l-sk", {c.E(1):.2f});
{ph(1, c.T(2))}
cam({c.T(2):.2f}, {c.T(6) - c.T(2):.2f}, 0.96, 22, 1430, 860);
reiterei({c.T(3) - 0.2:.2f}, {c.E(3) + 0.5:.2f});
draw("a-cav", {c.T(4):.2f}, 0.9, "power3.out"); mv("has", {c.T(4, 0.2):.2f}, 1.4, {{ x: 1660, y: 900 }}, "power3.out");
mv("rcr", {c.T(4, 0.4):.2f}, 1.8, {{ x: 1740, y: 1280, opacity: 0 }}, "power2.in"); show("l-has", {c.T(4, 0.2):.2f}); hide("a-cav", {c.E(4) + 0.3:.2f});
tl.to("#" + $("l-has"), {{ x: -60, y: 220, duration: 1.4, ease: "power3.out" }}, {c.T(4, 0.2):.2f});
show("flank", {c.T(5):.2f}); tl.to("#" + $("flank"), {{ opacity: 0.4, duration: 0.4, yoyo: true, repeat: 3 }}, {c.T(5, 0.3):.2f}); hide("flank", {c.E(5) + 0.2:.2f}); hide("l-has", {c.E(5):.2f});
{ph(2, c.T(6))}
cam({c.T(6):.2f}, {c.T(12) - c.T(6):.2f}, 0.95, 22, 1390, 850);
draw("a-push", {c.T(7):.2f}, 1.0); draw("a-push2", {c.T(7):.2f}, 1.0); show("l-kar", {c.T(7, 0.2):.2f});
mv("rinf", {c.T(7, 0.3):.2f}, {c.E(7) - c.T(7, 0.3):.2f}, {{ y: 930 }}); tl.to(["#" + $("a-push"), "#" + $("a-push2")], {{ y: -45, duration: {c.E(7) - c.T(7, 0.3):.2f}, ease: "power2.inOut" }}, {c.T(7, 0.3):.2f});
cres(780, {c.T(8):.2f}, {c.E(8) - c.T(8):.2f}); mv("rinf", {c.T(8):.2f}, {c.E(8) - c.T(8):.2f}, {{ y: 900 }});
tl.to(["#" + $("a-push"), "#" + $("a-push2")], {{ y: -75, duration: {c.E(8) - c.T(8):.2f}, ease: "power2.inOut" }}, {c.T(8):.2f});
hide("l-kar", {c.T(9):.2f});
cres(700, {c.T(9):.2f}, 1.0); cres(520, {c.T(9) + 1.0:.2f}, {max(1.2, c.E(9) - c.T(9) - 1.0):.2f}); mv("rinf", {c.T(9):.2f}, {c.E(9) - c.T(9):.2f}, {{ y: 855 }});
tl.to(["#" + $("a-push"), "#" + $("a-push2")], {{ y: -120, duration: {c.E(9) - c.T(9):.2f}, ease: "power2.inOut" }}, {c.T(9):.2f});
hide("a-push", {c.E(9):.2f}); hide("a-push2", {c.E(9):.2f});
tl.to("#" + $("pocket"), {{ opacity: 0.22, duration: 0.6 }}, {c.T(10, 0.3):.2f}); hide("pocket", {c.E(10) + 0.3:.2f});
show("l-rom", {c.T(11):.2f}); pulse("rinf", {c.T(11, 0.4):.2f}, 1.03); hide("l-rom", {c.E(11):.2f});
{ph(3, c.T(12))}
show("l-afl", {c.T(13, 0.1):.2f}); show("l-afr", {c.T(13, 0.2):.2f}); pulse("afl", {c.T(13, 0.4):.2f}); pulse("afr", {c.T(13, 0.4):.2f});
cam({c.T(13):.2f}, {c.T(16) - c.T(13):.2f}, 0.97, 22, 1395, 880);
hide("l-afl", {c.T(15):.2f}); hide("l-afr", {c.T(15):.2f});
draw("a-afl", {c.T(15):.2f}, 1.0, "power3.out"); draw("a-afr", {c.T(15):.2f}, 1.0, "power3.out"); phaseFlank({c.T(15, 0.2):.2f}, 1.8);
show("l-afl2", {c.T(15) + 2.0:.2f}); show("l-afr2", {c.T(15) + 2.0:.2f});
hide("a-afl", {c.T(16):.2f}); hide("a-afr", {c.T(16):.2f});
{ph(4, c.T(16))}
hide("l-afl2", {c.T(17):.2f}); hide("l-afr2", {c.T(17):.2f});
cam({c.T(16):.2f}, {c.T(20) - c.T(16):.2f}, 0.93, 20, 1380, 920);
draw("a-has1", {c.T(17):.2f}, {max(1.8, c.E(17) - c.T(17)):.2f});
tl.to("#" + $("has"), {{ keyframes: [{{ x: 1650, y: 1130 }}, {{ x: 1200, y: 1190 }}, {{ x: 860, y: 1080 }}], duration: {max(2.0, c.E(17) - c.T(17)):.2f}, ease: "power1.inOut" }}, {c.T(17, 0.1):.2f});
show("l-rcl", {c.T(18):.2f}); draw("a-flee", {c.T(18, 0.2):.2f}, 1.0); mv("rcl", {c.T(18, 0.3):.2f}, 1.6, {{ x: 520, y: 1240, opacity: 0 }}, "power2.in"); hide("l-rcl", {c.T(18, 0.6):.2f});
mv("num", {c.T(18, 0.4):.2f}, 1.8, {{ x: 380, y: 1300, opacity: 0 }}, "power2.in"); hide("a-flee", {c.E(18):.2f}); hide("a-has1", {c.E(18):.2f});
draw("a-has2", {c.T(19):.2f}, 0.9); mv("has", {c.T(19, 0.1):.2f}, 1.0, {{ x: 1130, y: 1030 }}); rearBar({c.T(19, 0.5):.2f}); mv("has", {c.T(19, 0.7):.2f}, 0.3, {{ opacity: 0 }}); hide("a-has2", {c.E(19):.2f});
show("l-rear", {c.T(19, 0.8):.2f});
ring({c.T(20):.2f}); show("l-karth", {c.T(20, 0.3):.2f}); show("l-afl2", {c.T(20, 0.5):.2f}); show("l-afr2", {c.T(20, 0.5):.2f});
tl.to("#" + $("rinf"), {{ scaleX: 0.95, scaleY: 0.93, duration: 1.6, ease: "power2.inOut" }}, {c.T(20):.2f});
cam({c.T(20):.2f}, {c.T(24) - c.T(20):.2f}, 0.90, 19, 1390, 905);
ringPulse({c.T(21, 0.3):.2f});
cardOut("phases", {c.T(22) - 0.2:.2f}); cardIn("dbl", {c.T(22):.2f}, "u");
cardIn("phases", {c.T(23):.2f}, "u"); [1, 2, 3, 4].forEach((k, i) => tl.to("#" + $("ph" + k), {{ opacity: 1, backgroundColor: "rgba(180,42,34,0.18)", duration: 0.3 }}, {c.T(23):.2f} + i * {max(0.6, (c.E(23) - c.T(23)) / 4):.2f}));
cardOut("dbl", {c.T(23) - 0.1:.2f});
cardOut("phases", {c.T(24) - 0.1:.2f});
cardIn("deut", {c.T(24):.2f}); tl.to("." + $("rir1") + ", ." + $("rir2"), {{ opacity: 0.55, duration: 0.8 }}, {c.T(24, 0.3):.2f}); cardOut("deut", {c.E(24) + 0.2:.2f});
tl.to("." + $("rir1") + ", ." + $("rir2"), {{ opacity: 1, duration: 0.6 }}, {c.E(24) + 0.3:.2f});
cardIn("paul", {c.T(25):.2f}); cardOut("paul", {c.T(26) - 0.1:.2f}); cardIn("varr", {c.T(26):.2f}); cardOut("varr", {c.dur - 0.5:.2f});
cam({c.T(24):.2f}, {c.dur - c.T(24):.2f}, 0.86, 17, 1395, 900);
"""
    scene("umklammerung", c, body, js, CHAPTER_TITLES[5])

# =====================================================================================
# Kapitel 6 – Folgen
def s_folgen():
    c = Ctx(6); p = "folgen-"; PL = AT.PL; LN = AT.LN
    ex = (AT.battle_mark(p + "m-can", "cannae") + pill(p + "p-can", PL["cannae"][0] + 40, PL["cannae"][1] - 60, "Cannae", INK, 40)
          + AT.place_dot(p + "d-rom", "rom", 12, BLUE_D) + pill(p + "p-rom", PL["rom"][0] - 20, PL["rom"][1] - 50, "Rom", BLUE_T, 44)
          + route_arrow(p + "a-rom", [PL["cannae"], (2000, 930), (1900, 900), (PL["rom"][0] + 40, PL["rom"][1] + 6)], RED, RED_D, 16)
          + f'<circle id="{p}c-cap" cx="{PL["capua"][0]}" cy="{PL["capua"][1]}" r="16" fill="{BLUE}" stroke="{INK}" stroke-width="4" opacity="0"/>'
          + pill(p + "p-cap", PL["capua"][0] - 30, PL["capua"][1] + 70, "Capua (Kampanien)", INK, 38)
          + f'<path id="{p}w-sud" d="M{PL["capua"][0]-60},{PL["capua"][1]-40} Q{PL["capua"][0]+60},{PL["capua"][1]-90} {PL["cannae"][0]},{PL["cannae"][1]-20} L{PL["cannae"][0]+40},{PL["cannae"][1]+70} Q{PL["capua"][0]+100},{PL["capua"][1]+110} {PL["capua"][0]-50},{PL["capua"][1]+40} Z" fill="{RED}" opacity="0"/>')
    loss = f"""<div class="h2">Römische Tote – nur Schätzungen</div>
<div class="barlbl">Polybios 3,117: ca. 70.000</div><div class="barbox"><div class="barfill" id="{p}l1" style="width:0%;background:{BLUE}"></div></div>
<div class="barlbl">Livius 22,49: rund 48.000</div><div class="barbox"><div class="barfill" id="{p}l2" style="width:0%;background:{BLUE}"></div></div>
<div id="{p}lsp" style="opacity:0;font-size:38px;font-weight:900;margin-top:14px;color:{BLUE_T}">geschätzt ca. 48.000–70.000</div>
<div id="{p}lgef" style="opacity:0"><div class="barlbl">Gefangene: mehrere Tausend bis ca. 10.000</div>
<div style="font-size:28px;font-weight:700" id="{p}lg1" class="lgx">· Polybios 3,117: ca. 10.000 – im Lager, nicht in der Schlacht</div>
<div style="font-size:28px;font-weight:700;opacity:0" id="{p}lg2">· Livius 22,49: 3.000 Fußsoldaten + 1.500 Reiter in der Schlacht</div></div>
<div id="{p}lkar" style="opacity:0"><div class="barlbl" style="color:{RED_T}">Karthagische Tote: ca. 5.700–8.000</div><div style="font-size:28px;font-weight:700">Polybios 3,117 · Livius 22,52</div></div>"""
    tlx = [(218, "Aufbruch"), (217, "Trasimen. See"), (216, "Cannae"), (201, "Kriegsende")]
    def tick(y, n, pos, align):
        tr = {"l": "translateX(-100%)", "c": "translateX(-50%)", "r": "translateX(0)"}[align]
        ta = {"l": "right", "c": "center", "r": "left"}[align]
        lbl = f'<div style="font-size:30px;font-weight:900;white-space:nowrap">{y} v. Chr.</div><div style="font-size:28px;font-weight:700;white-space:nowrap">{n}</div>'
        if pos == "o":
            inner = f'<div style="position:absolute;bottom:20px;{"right" if align=="l" else "left"}:0;text-align:{ta};transform:{"none" if align!="c" else "translateX(-50%)"}">{lbl}</div>'
        else:
            inner = f'<div style="position:absolute;top:44px;left:0;transform:translateX(-50%);text-align:center">{lbl}</div>'
        return (f'<div class="{p}tk" style="position:absolute;left:{(218 - y) / 17 * 100:.1f}%;top:-12px;width:0;height:34px;opacity:0">'
                f'<div style="position:absolute;left:-3px;width:6px;height:34px;background:#3a2814"></div>{inner}</div>')
    timeline = tick(218, "Aufbruch", "o", "l") + tick(217, "Trasimen. See", "u", "c") + tick(216, "Cannae", "o", "r") + tick(201, "Kriegsende", "o", "l")
    ov_html, ov_js = OV.capua(p)
    hudh = (card(f"{p}loss", "tr", loss + '<div class="src">umstritten – Spanne aus beiden Hauptquellen</div>', "width:780px")
            + num_card(p, "schw", "Einordnung", [(BLUE, "eine der schwersten Niederlagen Roms")], "Britannica (Q5)", 640)
            + text_card(p, "quote", "cc", f'<div style="font-size:30px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;opacity:.72">Überliefert bei Livius 22,51</div>'
                        f'<div style="font-size:56px;font-weight:900;line-height:1.2;margin-top:18px;max-width:1300px">„Zu siegen verstehst du, Hannibal –<br>den Sieg zu nutzen, verstehst du nicht.“</div>'
                        f'<div class="t3" style="margin-top:18px">Maharbal, Hannibals Reiterführer</div><div id="{p}qtag" class="t3" style="opacity:0;color:{RED_T}">Wortlaut nicht gesichert</div>', "transform:translate(-50%,-50%)")
            + num_card(p, "pol", "Polybios 3,118", [(BLUE, "Rom verliert die Hoffnung, Italien zu behaupten …"), (BLUE, "… und erholt sich doch")], "Polybios 3,118", 720)
            + card(f"{p}tline", "cc", f'<div class="h2" style="margin-bottom:40px">Der Zweite Punische Krieg</div><div style="position:relative;width:1300px;height:150px;margin-top:110px">'
                   f'<div style="position:absolute;left:0;right:0;top:0;height:10px;background:#3a2814;border-radius:5px"></div>{timeline}</div>'
                   f'<div id="{p}twin" style="opacity:0;font-size:40px;font-weight:900;color:{BLUE_T};margin-top:10px">201 v. Chr.: Rom siegt</div><div class="src">Britannica (Q5)</div>', "transform:translate(-50%,-50%);padding:40px 70px")
            + src_line(p, "srcl", "Kartengrundlage: Natural Earth · Abfall Capuas: Livius 23,7")
            + ov_html)
    body = AT.world_div(p, atlas_svg(p, ex)) + hud(p, hudh, "Jahr", "216 v. Chr.")
    js = AT.js() + ov_js + f"""
camSet(1.25, 14, {PL['cannae'][0] + 380:.0f}, {PL['cannae'][1] - 60:.0f});
show("m-can", 0.3); show("p-can", 0.5);
cam(0, {c.T(7):.2f}, 1.32, 15, {PL['cannae'][0] + 420:.0f}, {PL['cannae'][1] - 40:.0f});
cardIn("loss", {c.T(0, 0.3):.2f}); barTo("l1", {c.T(1, 0.15):.2f}, 70); barTo("l2", {c.T(1, 0.6):.2f}, 48);
tl.to("#" + $("lsp"), {{ opacity: 1, duration: 0.4 }}, {c.T(2):.2f});
tl.to("#" + $("lgef"), {{ opacity: 1, duration: 0.4 }}, {c.T(3):.2f}); tl.to("#" + $("lg1"), {{ opacity: 1, duration: 0.3 }}, {c.T(4):.2f}); tl.to("#" + $("lg2"), {{ opacity: 1, duration: 0.3 }}, {c.T(5):.2f});
tl.to("#" + $("lkar"), {{ opacity: 1, duration: 0.4 }}, {c.T(6):.2f}); cardOut("loss", {c.T(7) + 0.3:.2f});
tl.to("#" + $("world"), {{ filter: "brightness(0.9) saturate(0.7)", duration: 1.0 }}, {c.T(7):.2f}); tl.to("#" + $("world"), {{ filter: "brightness(1) saturate(1)", duration: 1.0 }}, {c.T(8):.2f});
cardIn("schw", {c.T(8):.2f}); cardOut("schw", {c.E(8) + 0.3:.2f});
cam({c.T(9) - 0.6:.2f}, 1.6, 0.95, 12, 1890, 990, "power2.inOut");
show("d-rom", {c.T(9, 0.2):.2f}); show("p-rom", {c.T(9, 0.3):.2f});
tl.to("#" + $("world"), {{ filter: "brightness(0.82)", duration: 0.6 }}, {c.T(10):.2f}); cardIn("quote", {c.T(10, 0.3):.2f}, "z"); hide("p-can", {c.T(10, 0.2):.2f}, 0.3); hide("p-rom", {c.T(10, 0.2):.2f}, 0.3); hide("m-can", {c.T(10, 0.2):.2f}, 0.3); hide("d-rom", {c.T(10, 0.2):.2f}, 0.3);
tl.to("#" + $("world"), {{ filter: "brightness(1)", duration: 0.6 }}, {c.T(11) - 0.3:.2f}); cardOut("quote", {c.T(11) - 0.4:.2f}); show("p-can", {c.T(11) - 0.3:.2f}); show("p-rom", {c.T(11) - 0.3:.2f}); show("m-can", {c.T(11) - 0.3:.2f}); show("d-rom", {c.T(11) - 0.3:.2f});
draw("a-rom", {c.T(11, 0.1):.2f}, 1.6);
tl.to("#" + $("world"), {{ filter: "brightness(0.82)", duration: 0.6 }}, {c.T(12):.2f}); cardIn("quote", {c.T(12, 0.1):.2f}, "z"); hide("p-can", {c.T(12):.2f}, 0.3); hide("p-rom", {c.T(12):.2f}, 0.3); hide("m-can", {c.T(12):.2f}, 0.3); hide("d-rom", {c.T(12):.2f}, 0.3);
tl.to("#" + $("qtag"), {{ opacity: 1, duration: 0.4 }}, {c.T(13):.2f}); cardOut("quote", {c.T(14) - 0.3:.2f}); show("p-can", {c.T(14) - 0.2:.2f}); show("p-rom", {c.T(14) - 0.2:.2f}); show("m-can", {c.T(14) - 0.2:.2f}); show("d-rom", {c.T(14) - 0.2:.2f}); tl.to("#" + $("world"), {{ filter: "brightness(1)", duration: 0.6 }}, {c.T(14) - 0.3:.2f});
hide("a-rom", {c.T(14):.2f});
cam({c.T(14):.2f}, {c.T(17) - c.T(14):.2f}, 1.35, 14, {PL['capua'][0] + 40:.0f}, {PL['capua'][1] - 20:.0f});
show("c-cap", {c.T(14, 0.3):.2f}); show("p-cap", {c.T(14, 0.4):.2f}); cardIn("srcl", {c.T(14, 0.5):.2f}, "l");
capua({c.T(15) - 0.2:.2f}, {c.E(15) + 0.6:.2f});
tl.to("#" + $("c-cap"), {{ fill: "{RED}", duration: 0.6 }}, {c.E(15) + 0.4:.2f});
tl.to("#" + $("w-sud"), {{ opacity: 0.22, duration: 1.0 }}, {c.T(16, 0.2):.2f});
cardIn("pol", {c.T(17):.2f}); cardOut("pol", {c.E(18) + 0.2:.2f});
show("reg-rom", {c.T(18, 0.3):.2f}, 1.0);
cam({c.T(17):.2f}, {c.T(19) - c.T(17):.2f}, 0.95, 12, 1900, 900);
cardOut("srcl", {c.T(19) - 0.2:.2f});
tl.to("#" + $("world"), {{ filter: "blur(5px) brightness(0.88)", duration: 0.6 }}, {c.T(19):.2f}); cardIn("tline", {c.T(19, 0.1):.2f}, "z");
tl.to("." + $("tk"), {{ opacity: 1, duration: 0.35, stagger: 0.45 }}, {c.T(19, 0.15):.2f}); tl.to("#" + $("twin"), {{ opacity: 1, duration: 0.4 }}, {c.T(19, 0.75):.2f});
"""
    scene("folgen", c, body, js, CHAPTER_TITLES[6])

# =====================================================================================
# Kapitel 7 – Schluss + Teaser + Endscreen
def s_schluss():
    c = Ctx(7); p = "schluss-"; PL = AT.PL
    ex_atlas = (AT.place_dot(p + "d-kon", "konstantinopel", 14, INK)
                + f'<circle id="{p}k-ring" cx="{PL["konstantinopel"][0]}" cy="{PL["konstantinopel"][1]}" r="80" pathLength="100" fill="none" stroke="{RED}" stroke-width="10" stroke-dasharray="100 200" stroke-dashoffset="100" opacity="0"/>'
                + pill(p + "p-kon", PL["konstantinopel"][0] + 40, PL["konstantinopel"][1] + 150, "Konstantinopel · 1453", INK, 48, anchor="end"))
    atlas_layer = AT.world_div(p + "t", atlas_svg(p + "t", ex_atlas)).replace('class="stage"', f'class="stage" id="{p}teaser" style="opacity:0;background:#d9c9a3"')
    chips = "".join(f'<div id="{p}m{i}" style="opacity:0;font-size:44px;font-weight:900;margin-top:10px">{i}. {t}</div>' for i, t in [(1, "Mitte gibt nach"), (2, "Flanken schwenken ein"), (3, "Reiterei schließt den Ring")])
    end = f"""<div id="{p}end" style="position:absolute;inset:0;opacity:0;background:#eadbb6 url(assets/pergament.jpg) center/cover" data-layout-ignore>
  <div id="{p}endttl" style="position:absolute;left:0;right:0;top:110px;text-align:center;color:#3a2814">
    <div style="font-size:34px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;opacity:.75">Imperien &amp; Karten</div>
    <div style="font-size:84px;font-weight:900">Danke fürs Zuschauen</div><div class="bar" style="width:340px;margin:12px auto 0"></div></div>
  <div style="position:absolute;left:0;right:0;top:470px;text-align:center;color:#3a2814">
    <div style="font-size:30px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;opacity:.75">Nächste Folge</div>
    <div style="font-size:64px;font-weight:900;margin-top:8px">Konstantinopel 1453</div></div>
  <div style="position:absolute;left:64px;bottom:52px;font-size:28px;font-weight:700;color:#3a2814;opacity:.8">Quellen in der Videobeschreibung · Karten schematisch · Stimme KI-generiert</div>
</div>"""
    hudh = (card(f"{p}merk", "tr", f'<div class="h2">Merksatz</div>{chips}<div class="src">nach Polybios 3,115–116</div>', "width:720px")
            + text_card(p, "f2", "tc", '<div style="font-size:30px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;opacity:.75">Nächste Folge</div><div class="h1">Konstantinopel 1453</div><div class="bar"></div>', "transform:translateX(-50%)")
            + text_card(p, "qb", "bl", "Quellen &amp; Literatur: Videobeschreibung"))
    body = B.world_div(p, B.world_svg(p)) + atlas_layer + hud(p, hudh, "Sommer", "216 v. Chr.").replace('</div><!--hud-->', end + '</div><!--hud-->')
    tz = PL["konstantinopel"]
    js = bjs(p, "deploy") + f"""
cresShow(0); camSet(0.86, 18, 1395, 890);
cam(0, {c.T(4):.2f}, 0.92, 21, 1390, 890);
const TW = document.getElementById(P + "tworld");
const t2 = {c.T(2):.2f}, d2 = {max(3.0, c.E(2) - c.T(2)):.2f};
phasePush(t2, d2 * 0.33); phaseFlank(t2 + d2 * 0.33, d2 * 0.3);
draw("a-fast", t2 + d2 * 0.62, d2 * 0.25); mv("has", t2 + d2 * 0.62, d2 * 0.25, {{ x: 1330, y: 1025 }});
mv("num", t2 + d2 * 0.5, 1.0, {{ x: 420, y: 1240, opacity: 0 }}); mv("rcl", t2 + d2 * 0.4, 1.0, {{ x: 520, y: 1260, opacity: 0 }}); mv("rcr", t2 + d2 * 0.3, 1.0, {{ x: 1760, y: 1280, opacity: 0 }});
rearBar(t2 + d2 * 0.85); mv("has", t2 + d2 * 0.9, 0.3, {{ opacity: 0 }}); hide("a-fast", t2 + d2 + 0.3); ring(t2 + d2 * 0.9);
cardIn("merk", {c.T(1, 0.3):.2f}); tl.to("#" + $("m1"), {{ opacity: 1, duration: 0.3 }}, t2); tl.to("#" + $("m2"), {{ opacity: 1, duration: 0.3 }}, t2 + d2 * 0.33); tl.to("#" + $("m3"), {{ opacity: 1, duration: 0.3 }}, t2 + d2 * 0.62);
ringPulse({c.T(3, 0.5):.2f}); pulse("merk", {c.T(3, 0.2):.2f}, 1.03); cardOut("merk", {c.T(4) - 0.2:.2f});
// Teaser
gsap.set(TW, {{ transformOrigin: "50% 50%", scale: 0.66, rotationX: 8, x: -(1500 - 1700) * 0.66, y: -(1000 - 1100) * 0.66 }});
tl.to("#" + $("teaser"), {{ opacity: 1, duration: 0.8 }}, {c.T(4) - 0.4:.2f});
tl.to(W, {{ opacity: 0, duration: 0.3 }}, {c.T(4) + 0.4:.2f});
tl.to("#" + $("yv"), {{ opacity: 0, duration: 0.2, yoyo: true, repeat: 1 }}, {c.T(4, 0.5):.2f}); setText("yv", {c.T(4, 0.5) + 0.2:.2f}, "1453"); setText("yk", {c.T(4, 0.5) + 0.2:.2f}, "Folge 2");
tl.to(TW, {{ scale: 1.3, rotationX: 14, x: -({min(tz[0], 3400 - 960 / 1.3 - 40):.0f} - 1700) * 1.3, y: -({tz[1]:.0f} - 1100) * 1.3, duration: {max(3.0, c.E(5) - c.T(4)):.2f}, ease: "power2.inOut" }}, {c.T(4):.2f});
show("d-kon", {c.T(4, 0.6):.2f}); show("p-kon", {c.T(4, 0.7):.2f}); cardIn("f2", {c.T(4, 0.5):.2f}, "u");
tl.to("#" + $("k-ring"), {{ opacity: 1, duration: 0.01 }}, {c.T(5, 0.3):.2f}); tl.to("#" + $("k-ring"), {{ strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }}, {c.T(5, 0.3):.2f});
tl.to(TW, {{ scale: 1.36, duration: {c.dur - c.E(5):.2f}, ease: "none" }}, {c.E(5):.2f});
cardIn("qb", {c.T(6):.2f}, "l"); cardOut("qb", {c.E(6) + 0.6:.2f}); cardOut("f2", {c.T(7):.2f});
tl.to("#" + $("end"), {{ opacity: 1, duration: 0.8 }}, {TM['endscreen'] - c.t0 - 0.6:.2f});
tl.fromTo("#" + $("end"), {{ backgroundSize: "100%" }}, {{ backgroundSize: "112%", duration: {c.dur - (TM['endscreen'] - c.t0) + 0.6:.2f}, ease: "none", immediateRender: false }}, {TM['endscreen'] - c.t0 - 0.6:.2f});
tl.fromTo("#" + $("endttl"), {{ y: 0 }}, {{ y: 14, duration: 3, ease: "sine.inOut", yoyo: true, repeat: 3, immediateRender: false }}, {TM['endscreen'] - c.t0:.2f});
"""
    scene("schluss", c, body, js)

# =====================================================================================
sys.path.insert(0, str(HERE))
from script_data import CHAPTERS
CHAPTER_TITLES = [ch["title"] for ch in CHAPTERS]

def index():
    hosts = []
    ids = ["hook", "vorgeschichte", "alpen", "trebia", "aufstellung", "umklammerung", "folgen", "schluss"]
    for i, cid in enumerate(ids):
        st, en = CH[i]["start"], CH[i]["end"]
        hosts.append(f'<div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{st:.3f}" '
                     f'data-duration="{en - st:.3f}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>')
    html = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<script src="assets/gsap.min.js"></script>
<style>* {{ margin: 0; padding: 0; box-sizing: border-box; }} html, body {{ width: 1920px; height: 1080px; overflow: hidden; background: #b89a66; }}
#root {{ position: relative; width: 1920px; height: 1080px; overflow: hidden; }}</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL:.3f}" data-width="1920" data-height="1080">
  {chr(10).join(hosts)}
  <audio id="mix" class="clip" src="assets/mix.wav" data-start="0" data-duration="{TOTAL:.3f}" data-track-index="10" data-volume="1"></audio>
</div>
<script>
  window.__timelines = window.__timelines || {{}};
  window.__timelines["main"] = gsap.timeline({{ paused: true }});
</script>
</body>
</html>
"""
    (FILM / "index.html").write_text(html)
    (FILM / "hyperframes.json").write_text(json.dumps({"paths": {"blocks": "compositions", "components": "compositions/components", "assets": "assets"}, "media": {"autoProxy": True}}, indent=2))
    (FILM / "meta.json").write_text(json.dumps({"id": "imperien-karten-folge1", "name": "Imperien & Karten Folge 1: Cannae"}))
    (FILM / "package.json").write_text(json.dumps({"name": "imperien-karten-folge1", "private": True}, indent=2))

if __name__ == "__main__":
    only = sys.argv[1:]
    fns = dict(hook=s_hook, vorgeschichte=s_vorgeschichte, alpen=s_alpen, trebia=s_trebia, aufstellung=s_aufstellung,
               umklammerung=s_umklammerung, folgen=s_folgen, schluss=s_schluss)
    for k, f in fns.items():
        if not only or k in only:
            f()
    index()
    print("gebaut:", FILM, "Dauer", TOTAL, "s")
