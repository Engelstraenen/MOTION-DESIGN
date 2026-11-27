import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { C, FONT } from "../theme";
import { cut, img, tex } from "../media";
import nvda from "../data/nvda.json";
import { Bg, CutImg, Footage, Sticker, clamp, pop, prog, shakeAt, useSeg } from "../fx";

const fmtPrice = (v: number) => "$" + v.toFixed(2).replace(".", ",");

/* ---------- Börsenchart ---------- */
export const Chart: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const rows = (nvda as [string, number][]).filter((r) => r[0] >= spec.from && r[0] <= spec.to);
  const vals = rows.map((r) => r[1]);
  const lo = Math.min(...vals) * 0.95;
  const hi = Math.max(...vals) * 1.04;
  const X0 = 70, X1 = 880, Y0 = 560, Y1 = 1500;
  const x = (i: number) => X0 + (i / Math.max(1, rows.length - 1)) * (X1 - X0);
  const y = (v: number) => Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0);
  const drawT = Math.min(Math.max(18, dur * 0.7), 75);
  const p = prog(frame, 3, drawT, Easing.inOut(Easing.cubic));
  const nVis = 1 + p * (rows.length - 1);
  const full = Math.floor(nVis);
  const frac = nVis - full;
  const pts: [number, number][] = [];
  for (let i = 0; i < Math.min(full, rows.length); i++) pts.push([x(i), y(vals[i])]);
  if (full < rows.length) {
    const a = vals[full - 1], b = vals[full];
    pts.push([x(full - 1 + frac), y(a + (b - a) * frac)]);
  }
  const head = pts[pts.length - 1];
  const headVal = full < rows.length ? vals[full - 1] + (vals[full] - vals[full - 1]) * frac : vals[vals.length - 1];
  const lineCol = spec.c === "green" ? "#8BE01A" : "#FF3B3B";
  const d = pts.map((pt, i) => `${i ? "L" : "M"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");
  const area = `${d} L${head[0].toFixed(1)},${Y1} L${X0},${Y1} Z`;
  const ticks = 5;
  const events: { d: string; l: string }[] = [
    { d: "2026-10-06", l: "Rekord" },
    { d: "2026-11-05", l: "−9,3 %" },
    { d: "2026-11-12", l: "Rücktritt" },
    { d: "2026-11-20", l: "−14 %" },
    { d: "2026-11-23", l: "+31,5 %" },
  ];
  const cam = 1 + p * 0.06;
  const months = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  const dateLbl = (s: string) => `${parseInt(s.slice(8, 10))}. ${months[parseInt(s.slice(5, 7)) - 1]}`;
  return (
    <AbsoluteFill>
      <Footage tone="black" dim={0.5} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(18,26,18,0.55) 0%, rgba(4,6,4,0.9) 75%)" }} />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${(head[0] / 1080) * 100}% ${(head[1] / 1920) * 100}%` }}>
        <svg width={1080} height={1920}>
          {new Array(ticks + 1).fill(0).map((_, k) => {
            const v = lo + ((hi - lo) * k) / ticks;
            return (
              <g key={k}>
                <line x1={X0} x2={X1} y1={y(v)} y2={y(v)} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
                <text x={X1} y={y(v) - 10} fill="rgba(255,255,255,0.35)" fontFamily={FONT.inter} fontSize={30} textAnchor="end">
                  {"$" + Math.round(v)}
                </text>
              </g>
            );
          })}
          <defs>
            <linearGradient id="ag" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={lineCol} stopOpacity={0.35} />
              <stop offset="100%" stopColor={lineCol} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#ag)" />
          <path d={d} fill="none" stroke={lineCol} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${lineCol})` }} />
          {events.map((e, k) => {
            const i = rows.findIndex((r) => r[0] === e.d);
            if (i < 0 || i > nVis - 1) return null;
            const ex = x(i), ey = y(vals[i]);
            const up = e.l.startsWith("+") || e.l === "Rekord";
            return (
              <g key={k} opacity={0.95}>
                <circle cx={ex} cy={ey} r={13} fill="#fff" />
                <text x={ex} y={up ? ey - 34 : ey + 60} fill="#fff" fontFamily={FONT.inter} fontWeight={800} fontSize={38} textAnchor="middle">
                  {e.l}
                </text>
              </g>
            );
          })}
          <text x={X0} y={Y1 + 70} fill="rgba(255,255,255,0.45)" fontFamily={FONT.inter} fontSize={32}>
            {dateLbl(rows[0][0])}
          </text>
          <text x={X1} y={Y1 + 70} fill="rgba(255,255,255,0.45)" fontFamily={FONT.inter} fontSize={32} textAnchor="end">
            {dateLbl(rows[Math.min(rows.length - 1, Math.max(0, full - 1))][0])}
          </text>
        </svg>
        {spec.tag && (
          <div
            style={{
              position: "absolute",
              left: head[0] > 620 ? head[0] - 330 : head[0] - 60,
              top: head[1] - 150,
              background: lineCol,
              color: "#081008",
              fontFamily: FONT.archivo,
              fontSize: 60,
              padding: "8px 22px",
              borderRadius: 12,
              boxShadow: `0 0 30px ${lineCol}88`,
            }}
          >
            {fmtPrice(headVal)}
          </div>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 190, left: 70, right: 70 }}>
        <div style={{ fontFamily: FONT.inter, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: -3, opacity: prog(frame, 0, 8) }}>{spec.title ?? "NVDA"}</div>
        <div style={{ fontFamily: FONT.inter, fontWeight: 600, fontSize: 40, color: "rgba(255,255,255,0.55)", marginTop: 6 }}>Nvidia-Aktie · Schlusskurse in US-Dollar</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Zeitungsausschnitt ---------- */
export const Head: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, i } = useSeg();
  const inP = prog(frame, 0, 12, Easing.out(Easing.back(1.1)));
  const rot = interpolate(inP, [0, 1], [-14, random(`hr${i}`) * 4 - 2]);
  const words: string[] = spec.h.split(" ");
  const hl: string[] = spec.hl ?? [];
  const hlWords = new Set(hl.flatMap((h: string) => h.split(" ")));
  const t = tex("tex_newsprint");
  const paper = spec.paper === "salmon" ? "#F3D9C6" : "#EFEBE2";
  const size = Math.min(96, 3400 / Math.max(28, spec.h.length));
  return (
    <AbsoluteFill>
      <Bg bg="black" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: 930,
            minHeight: 1120,
            background: paper,
            transform: `translateY(${(1 - inP) * 900}px) rotate(${rot}deg) scale(${1 + frame * 0.0012})`,
            boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
            padding: "60px 60px 50px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {t && <Img src={staticFile(t)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.22, mixBlendMode: "multiply" }} />}
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT.serif, fontWeight: 900, fontSize: 52, color: "#111", borderBottom: "4px solid #111", paddingBottom: 14 }}>
              <span>{spec.src}</span>
              <span style={{ fontFamily: FONT.inter, fontWeight: 600, fontSize: 32, alignSelf: "flex-end", color: "#444" }}>{spec.date}</span>
            </div>
            <div style={{ fontFamily: FONT.serif, fontWeight: 900, fontSize: size, lineHeight: 1.08, color: "#121212", marginTop: 40, letterSpacing: -1 }}>
              {words.map((w, k) => {
                const isHl = hlWords.has(w.replace(/[„“":,]/g, "")) || hl.some((h: string) => w.includes(h));
                const hp = prog(frame, 14 + k * 0.6, 10);
                return (
                  <span key={k} style={{ position: "relative", display: "inline-block", marginRight: "0.24em" }}>
                    {isHl && <span style={{ position: "absolute", left: -6, right: -6, top: "18%", bottom: "4%", background: C.yellow, transformOrigin: "left", transform: `scaleX(${hp})`, zIndex: 0, borderRadius: 4 }} />}
                    <span style={{ position: "relative" }}>{w}</span>
                  </span>
                );
              })}
            </div>
            <div style={{ marginTop: 50, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
              {[0, 1].map((col) => (
                <div key={col}>
                  {new Array(9).fill(0).map((_, k) => (
                    <div key={k} style={{ height: 16, marginBottom: 18, background: "rgba(0,0,0,0.18)", width: `${70 + random(`hl${i}${col}${k}`) * 30}%` }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10, fontFamily: FONT.inter, fontSize: 26, color: "#666" }}>Bericht laut {spec.src}</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Zitat-/Personenkarte ---------- */
export const Quote: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec } = useSeg();
  const pc = cut(spec.img);
  const pi = pc ? null : img(spec.img);
  return (
    <AbsoluteFill>
      <Bg bg="paper" />
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: FONT.archivo, fontSize: Math.min(150, 960 / (spec.q.length * 0.78)), color: C.red, transform: `scale(${pop(frame, 4, 8)})`, letterSpacing: -2 }}>
        {spec.q}
      </div>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
        {pc && <CutImg src={pc} style={{ height: 1280, maxWidth: 1080, objectFit: "contain", objectPosition: "bottom", filter: "grayscale(1) contrast(1.15) drop-shadow(0 30px 50px rgba(0,0,0,.45))", transform: `translateY(${(1 - prog(frame, 0, 14)) * 300}px) scale(${1 + frame * 0.0008})` }} />}
        {pi && (
          <div style={{ width: 820, height: 1050, marginBottom: 260, borderRadius: 20, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,.4)", transform: `translateY(${(1 - prog(frame, 0, 14)) * 300}px) rotate(-2deg)` }}>
            <Img src={staticFile(pi)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 25%", filter: "grayscale(1) contrast(1.15)" }} />
          </div>
        )}
        {!pc && !pi && (
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
            <div style={{ fontFamily: FONT.archivo, fontSize: Math.min(170, 980 / (spec.who.length * 0.66)), color: "#111", textAlign: "center", lineHeight: 0.95, letterSpacing: -3, transform: `scale(${pop(frame, 6, 9)})`, textShadow: "0.5px 1px 0 rgba(0,0,0,.15), 1px 2px 0 rgba(0,0,0,.15), 1.5px 3px 0 rgba(0,0,0,.15)" }}>
              {spec.who.split(" ").map((w: string, k: number) => (
                <div key={k}>{w.toUpperCase()}</div>
              ))}
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: pc || pi ? 1560 : 1300 }}>
        <Sticker text={pc || pi ? spec.who : spec.role ?? spec.who} at={8} y={0} />
      </div>
      {spec.role && (pc || pi) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1720, textAlign: "center", fontFamily: FONT.inter, fontWeight: 700, fontSize: 44, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.7)", opacity: prog(frame, 14, 8) }}>
          {spec.role}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Weltkarte ---------- */
const countries = (feature(world as any, (world as any).objects.countries) as any).features as any[];
const PLACES: Record<string, { ll: [number, number]; iso?: string }> = {
  Singapur: { ll: [103.82, 1.35], iso: "702" },
  Malaysia: { ll: [101.7, 3.6], iso: "458" },
  Thailand: { ll: [100.5, 14.5], iso: "764" },
  Indonesien: { ll: [113, -2.5], iso: "360" },
  Brasilien: { ll: [-50, -10], iso: "076" },
  China: { ll: [110, 33], iso: "156" },
  USA: { ll: [-98, 39], iso: "840" },
  Taiwan: { ll: [121, 23.7], iso: "158" },
};

export const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const focus = spec.focus ?? "world";
  const proj = geoMercator();
  if (focus === "asia") proj.center([106, 14]).scale(1350).translate([540, 1020]);
  else proj.center([10, 15]).scale(175).translate([540, 1000]);
  const path = geoPath(proj);
  const pins: string[] = spec.pins ?? [];
  const isos = new Set(pins.map((p) => PLACES[p]?.iso).filter(Boolean));
  const z = 1 + (frame / Math.max(1, dur)) * 0.12;
  const zoomIn = prog(frame, 0, 18);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z * interpolate(zoomIn, [0, 1], [0.85, 1])})` }}>
        <svg width={1080} height={1920}>
          {countries.map((c, k) => {
            const hit = isos.has(String(c.id).padStart(3, "0"));
            return <path key={k} d={path(c) ?? ""} fill={hit ? (spec.stop ? C.red : C.green) : "#2a3550"} stroke="#0b1324" strokeWidth={1.2} opacity={hit ? 0.55 + 0.45 * prog(frame, 6, 10) : 1} />;
          })}
          {pins.map((p, k) => {
            const pl = PLACES[p];
            if (!pl) return null;
            const xy = proj(pl.ll);
            if (!xy) return null;
            const at = 6 + k * 6;
            const s = pop(frame, at, 8);
            const ring = ((frame - at) % 30) / 30;
            return (
              <g key={k} transform={`translate(${xy[0]},${xy[1]})`}>
                {frame > at && <circle r={20 + ring * 60} fill="none" stroke={spec.stop ? C.red : C.yellow} strokeWidth={4} opacity={1 - ring} />}
                <circle r={16 * s} fill={spec.stop ? C.red : C.yellow} stroke="#000" strokeWidth={3} />
                <text x={k % 2 ? -28 : 28} y={-26} fontFamily={FONT.inter} fontWeight={800} fontSize={focus === "asia" ? 50 : 40} fill="#fff" textAnchor={k % 2 ? "end" : "start"} opacity={s} style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 8 }}>
                  {p}
                </text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
      {spec.title && (
        <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}>
          <span style={{ background: spec.stop ? C.red : C.yellow, color: spec.stop ? "#fff" : "#111", fontFamily: FONT.inter, fontWeight: 900, fontSize: 64, padding: "10px 30px", borderRadius: 10, letterSpacing: -1, display: "inline-block", transform: `scale(${pop(frame, 2, 8)}) rotate(-2deg)` }}>
            {spec.title}
          </span>
        </div>
      )}
      {spec.stop && frame > dur * 0.5 && (
        <div style={{ position: "absolute", top: 1450, left: 0, right: 0, textAlign: "center", transform: `scale(${interpolate(prog(frame, dur * 0.5, 6), [0, 1], [2.2, 1])}) rotate(-8deg)`, opacity: prog(frame, dur * 0.5, 4) }}>
          <span style={{ border: `12px solid ${C.red}`, color: C.red, fontFamily: FONT.archivo, fontSize: 150, padding: "0 40px", borderRadius: 18, background: "rgba(0,0,0,0.3)" }}>STOPP</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Kalenderblatt ---------- */
export const DateScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec } = useSeg();
  const flip = prog(frame, 0, 12, Easing.out(Easing.back(1.4)));
  const dark = ["black", "red", "navy"].includes(spec.bg);
  const target = parseInt(spec.d, 10);
  const roll = prog(frame, 2, 16, Easing.out(Easing.cubic));
  const shown = isNaN(target) ? spec.d : String(Math.max(1, Math.round(interpolate(roll, [0, 1], [Math.max(1, target - 9), target])))).padStart(2, "0");
  const rollBlur = (1 - roll) * 10;
  return (
    <AbsoluteFill>
      <Bg bg={spec.bg ?? "paper"} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", perspective: 1600 }}>
        <div style={{ width: 640, background: "#F7F5F0", borderRadius: 26, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.45)", transform: `rotateX(${(1 - flip) * -95}deg) rotate(${-3 + Math.sin(frame / 18) * 1.5}deg) scale(${1 + frame * 0.0009})`, transformOrigin: "50% 0%" }}>
          <div style={{ background: C.red, color: "#fff", fontFamily: FONT.archivo, fontSize: 96, textAlign: "center", padding: "22px 0" }}>{spec.m}</div>
          <div style={{ fontFamily: FONT.archivo, fontSize: 380, textAlign: "center", color: "#111", lineHeight: 1.1, filter: rollBlur > 0.5 ? `blur(${rollBlur}px)` : "none" }}>{shown}</div>
          <div style={{ fontFamily: FONT.inter, fontWeight: 700, fontSize: 56, textAlign: "center", color: "#666", paddingBottom: 30 }}>{spec.y}</div>
        </div>
        {spec.sub && (
          <div style={{ marginTop: 130, fontFamily: FONT.inter, fontWeight: 800, fontSize: 74, color: dark ? "#fff" : "#111", letterSpacing: -2, opacity: prog(frame, 10, 8), transform: `translateY(${(1 - prog(frame, 10, 8)) * 30}px)` }}>
            {spec.sub}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Stempel ---------- */
export const Stamps: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur, i } = useSeg();
  const items: string[] = spec.items;
  const single = spec.single || items.length === 1;
  const color = spec.c === "red" ? C.red : spec.c === "green" ? "#2f8f00" : C.red;
  const step = Math.max(5, Math.min(12, (dur * 0.5) / Math.max(1, items.length)));
  const wordAt = items.length * step + 6;
  const last = single ? 2 : (items.length - 1) * step + 2;
  const stamp = (text: string, at: number, size: number, rot: number, key: string | number, c = color) => {
    const p = prog(frame, at, 5, Easing.in(Easing.quad));
    if (frame < at) return null;
    return (
      <div key={key} style={{ transform: `scale(${interpolate(p, [0, 1], [2.4, 1])}) rotate(${rot}deg)`, opacity: clamp(p * 1.5), display: "inline-block", margin: 16 }}>
        <div
          style={{
            border: `${Math.max(6, size * 0.08)}px solid ${c}`,
            color: c,
            fontFamily: FONT.archivo,
            fontSize: size,
            padding: `${size * 0.1}px ${size * 0.28}px`,
            borderRadius: size * 0.15,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            WebkitMaskImage: "radial-gradient(circle at 30% 40%, #000 60%, rgba(0,0,0,0.75) 100%)",
          }}
        >
          {text}
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Bg bg={spec.bg ?? "paper"} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: shakeAt(frame, last + 5, 14, 8), padding: 40 }}>
        {single ? (
          stamp(items[0], 2, Math.min(150, 900 / (items[0].length * 0.85)), -8, "s")
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", maxWidth: 1000 }}>
            {items.map((t, k) => stamp(t, 2 + k * step, items.length > 3 ? 74 : 96, (random(`sr${i}${k}`) - 0.5) * 16, k, "#222"))}
          </div>
        )}
        {spec.sub && <div style={{ marginTop: 40, fontFamily: FONT.inter, fontWeight: 700, fontSize: 50, color: "#333", opacity: prog(frame, 10, 8) }}>{spec.sub}</div>}
      </AbsoluteFill>
      {spec.word && !single && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
          {stamp(spec.word, wordAt, Math.min(150, 960 / (spec.word.length * 0.85)), -10, "w", C.red)}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Vergleich (zwei Balken) ---------- */
const DeFlag: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column" }}>
    <div style={{ flex: 1, background: "#111" }} />
    <div style={{ flex: 1, background: "#DD0000" }} />
    <div style={{ flex: 1, background: "#FFCE00" }} />
  </div>
);

export const Vs: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec } = useSeg();
  const a = spec.a, b = spec.b;
  const mx = Math.max(a.v, b.v);
  const H = 980;
  const rev = spec.reveal ?? "both";
  const pa = rev === "b" ? 1 : prog(frame, 4, 18);
  const pb = rev === "a" ? 0 : prog(frame, rev === "b" ? 2 : 14, 20);
  const bar = (o: any, p: number, k: string, isB: boolean) => {
    const h = Math.max(14, (o.v / mx) * H * p);
    const bad = spec.bad === k;
    const colr = bad ? C.red : isB ? C.green : "#d9d9d9";
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", width: 380, height: 1300 }}>
        <div style={{ fontFamily: FONT.archivo, fontSize: 76, color: "#fff", marginBottom: 20, opacity: clamp(p * 2), letterSpacing: -2, whiteSpace: "nowrap" }}>{o.txt}</div>
        <div style={{ width: 300, height: h, background: colr, borderRadius: "14px 14px 0 0", position: "relative", overflow: "hidden", boxShadow: `0 0 40px ${colr}55` }}>
          {spec.flag && !isB && <DeFlag />}
        </div>
        <div style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: 46, color: "#fff", marginTop: 26, textAlign: "center", height: 120 }}>{o.l}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      <Bg bg="black" />
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: FONT.inter, fontWeight: 800, fontSize: 64, color: "#fff", letterSpacing: -2, opacity: prog(frame, 0, 8) }}>{spec.title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 230, display: "flex", justifyContent: "center", gap: 60, alignItems: "flex-end" }}>
        {bar(a, pa, "a", false)}
        {bar(b, pb, "b", true)}
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, bottom: 360, height: 4, background: "rgba(255,255,255,0.25)" }} />
    </AbsoluteFill>
  );
};

/* ---------- Ranking ---------- */
export const Rank: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const items: { l: string; hi?: boolean }[] = spec.items;
  const n = items.length;
  const hiIdx = items.findIndex((x) => x.hi);
  const moveP = prog(frame, Math.min(dur * 0.35, 24), 18, Easing.inOut(Easing.cubic));
  const rowH = 190;
  const top0 = 1000 - (n * rowH) / 2;
  return (
    <AbsoluteFill>
      <Bg bg="navy" />
      <div style={{ position: "absolute", top: 220, left: 60, right: 60, textAlign: "center", fontFamily: FONT.inter, fontWeight: 900, fontSize: 70, color: "#fff", letterSpacing: -2 }}>{spec.title}</div>
      {items.map((it, k) => {
        // Startposition: hervorgehobene Firma steht auf Platz 1, rutscht dann auf ihren Platz
        const startPos = k === hiIdx ? 0 : k < hiIdx ? k + 1 : k;
        const pos = interpolate(moveP, [0, 1], [startPos, k]);
        const app = prog(frame, 2 + k * 3, 8);
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 90,
              right: 90,
              top: top0 + pos * rowH,
              height: rowH - 30,
              borderRadius: 18,
              background: it.hi ? (moveP > 0.5 ? C.red : C.green) : "rgba(255,255,255,0.1)",
              display: "flex",
              alignItems: "center",
              padding: "0 40px",
              opacity: app,
              transform: `translateX(${(1 - app) * -200}px)`,
              boxShadow: it.hi ? "0 20px 50px rgba(0,0,0,0.4)" : undefined,
              zIndex: it.hi ? 2 : 1,
            }}
          >
            <span style={{ fontFamily: FONT.archivo, fontSize: 90, color: "#fff", width: 140 }}>{Math.round(pos) + 1}</span>
            <span style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: 80, color: "#fff", letterSpacing: -2 }}>{it.l}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Memo / Schreibmaschine ---------- */
export const Memo: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const lines: string[] = spec.lines;
  const total = lines.join("\n").length;
  const typeEnd = Math.min(dur * 0.6, 70);
  const n = Math.floor(prog(frame, 4, typeEnd, Easing.linear) * total);
  let used = 0;
  const shown = lines.map((l) => {
    const take = Math.max(0, Math.min(l.length, n - used));
    used += l.length + 1;
    return l.slice(0, take);
  });
  const inP = prog(frame, 0, 10);
  return (
    <AbsoluteFill>
      <Bg bg="black" />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 900, minHeight: 900, background: "#F5F2EA", padding: "80px 70px", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - inP) * 600}px) rotate(1.5deg) scale(${1 + frame * 0.001})`, position: "relative" }}>
          <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 34, color: "#777", marginBottom: 40 }}>— MEMO —</div>
          {shown.map((l, k) => (
            <div key={k} style={{ fontFamily: FONT.mono, fontSize: 58, color: "#151515", lineHeight: 1.35, minHeight: 78, fontWeight: k === lines.length - 1 ? 700 : 400 }}>
              {l}
              {k === shown.findIndex((s, j) => s.length < lines[j].length) && <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>▌</span>}
            </div>
          ))}
          {spec.stamp && (
            <div style={{ position: "absolute", right: 50, top: 50, border: `8px solid ${C.red}`, color: C.red, fontFamily: FONT.archivo, fontSize: 70, padding: "0 22px", transform: `rotate(12deg) scale(${pop(frame, 10, 6)})`, borderRadius: 10 }}>{spec.stamp}</div>
          )}
        </div>
      </AbsoluteFill>
      {spec.tr && <Sticker text={spec.tr} at={Math.round(typeEnd + 6)} y={1470} size={54} />}
    </AbsoluteFill>
  );
};

/* ---------- Mail / Social Post ---------- */
export const Post: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const inP = prog(frame, 0, 12, Easing.out(Easing.back(1.2)));
  const isMail = spec.kind === "mail";
  const av = cut(isMail ? "jensen_cut_2" : "trump_portrait");
  return (
    <AbsoluteFill>
      <Bg bg={isMail ? "black" : "blue"} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 940, background: "#fff", borderRadius: 34, padding: 50, boxShadow: "0 40px 90px rgba(0,0,0,0.5)", transform: `translateY(${(1 - inP) * 700}px) scale(${1 + frame * 0.0008})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 130, height: 130, borderRadius: "50%", background: "#ddd", overflow: "hidden", flexShrink: 0 }}>
              {av ? (
                <Img src={staticFile(av)} style={{ width: "100%", height: "160%", objectFit: "cover", objectPosition: "50% 0%" }} />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1d3a8a", color: "#fff", fontFamily: FONT.archivo, fontSize: 54 }}>
                  {spec.name.split(" ").filter((x: string) => /^[A-Z]/.test(x)).map((x: string) => x[0]).slice(0, 2).join("")}
                </div>
              )}
            </div>
            <div>
              <div style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: 52, color: "#111" }}>{spec.name}</div>
              <div style={{ fontFamily: FONT.inter, fontWeight: 500, fontSize: 38, color: "#666" }}>{spec.handle}</div>
            </div>
          </div>
          {isMail && <div style={{ marginTop: 40, fontFamily: FONT.inter, fontWeight: 600, fontSize: 36, color: "#888" }}>Betreff:</div>}
          <div style={{ marginTop: isMail ? 6 : 40, fontFamily: FONT.inter, fontWeight: isMail ? 800 : 500, fontSize: isMail ? 64 : 58, color: "#111", lineHeight: 1.25 }}>{spec.text}</div>
          <div style={{ marginTop: 36, fontFamily: FONT.inter, fontWeight: 500, fontSize: 34, color: "#888" }}>{spec.time}</div>
        </div>
      </AbsoluteFill>
      {isMail && (
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: FONT.archivo, fontSize: 110, color: "#fff", transform: `scale(${pop(frame, 8, 8)})` }}>
          ✉
        </div>
      )}
      {spec.tr && <Sticker text={spec.tr} at={Math.round(Math.min(dur * 0.45, 40))} y={1480} size={52} />}
    </AbsoluteFill>
  );
};

/* ---------- Kreislauf-Diagramm ---------- */
export const Loop: React.FC = () => {
  const frame = useCurrentFrame();
  const { dur } = useSeg();
  const cx = 540, cy = 980, R = 330;
  const a1 = prog(frame, 6, 16);
  const a2 = prog(frame, Math.max(20, dur * 0.45), 16);
  const node = (x: number, y: number, label: string, bg: string, fg: string, at: number) => (
    <div style={{ position: "absolute", left: x - 170, top: y - 170, width: 340, height: 340, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.archivo, fontSize: 64, color: fg, transform: `scale(${pop(frame, at, 8)})`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", textAlign: "center", lineHeight: 1 }}>
      {label}
    </div>
  );
  const arc = (top: boolean, p: number) => {
    const d = top ? `M ${cx - R + 40} ${cy - 160} C ${cx - 200} ${cy - 560}, ${cx + 200} ${cy - 560}, ${cx + R - 40} ${cy - 160}` : `M ${cx + R - 40} ${cy + 160} C ${cx + 200} ${cy + 560}, ${cx - 200} ${cy + 560}, ${cx - R + 40} ${cy + 160}`;
    return <path d={d} fill="none" stroke={top ? C.green : "#fff"} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="0.04 0.03" strokeDashoffset={-frame * 0.01} opacity={p} style={{ clipPath: `inset(0 ${top ? (1 - p) * 100 : 0}% 0 ${top ? 0 : (1 - p) * 100}%)` }} />;
  };
  const coins = new Array(5).fill(0).map((_, k) => {
    const t = ((frame * 0.012 + k / 5) % 1) * Math.PI * 2;
    return { x: cx + Math.cos(t) * (R + 40), y: cy + Math.sin(t) * (R + 130) };
  });
  return (
    <AbsoluteFill>
      <Bg bg="black" />
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", fontFamily: FONT.archivo, fontSize: 110, color: C.yellow }}>KREISLAUF?</div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {arc(true, a1)}
        {arc(false, a2)}
      </svg>
      {a2 > 0.9 &&
        coins.map((c, k) => (
          <div key={k} style={{ position: "absolute", left: c.x - 34, top: c.y - 34, width: 68, height: 68, borderRadius: "50%", background: C.gold, color: "#5a3d00", fontFamily: FONT.archivo, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(0,0,0,.5)" }}>
            $
          </div>
        ))}
      {node(cx - R + 30, cy, "NVIDIA", C.green, "#0b0b0b", 2)}
      {node(cx + R - 30, cy, "KUNDEN", "#F7F5F0", "#0b0b0b", 6)}
      <div style={{ position: "absolute", top: cy - 640, left: 0, right: 0, textAlign: "center", fontFamily: FONT.inter, fontWeight: 800, fontSize: 54, color: C.green, opacity: a1 }}>investiert Milliarden</div>
      <div style={{ position: "absolute", top: cy + 560, left: 0, right: 0, textAlign: "center", fontFamily: FONT.inter, fontWeight: 800, fontSize: 54, color: "#fff", opacity: a2 }}>kaufen Nvidia-Chips</div>
    </AbsoluteFill>
  );
};

/* ---------- Liste mit Icons ---------- */
const Icon: React.FC<{ i: string }> = ({ i }) => {
  const s = { width: 120, height: 120 };
  const stroke = { fill: "none", stroke: "#111", strokeWidth: 10, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === "down") return <svg {...s} viewBox="0 0 100 100"><path d="M50 15 V80 M25 58 L50 83 L75 58" {...stroke} stroke={C.red} /></svg>;
  if (i === "up") return <svg {...s} viewBox="0 0 100 100"><path d="M50 85 V20 M25 42 L50 17 L75 42" {...stroke} stroke={C.red} /></svg>;
  if (i === "chair") return <svg {...s} viewBox="0 0 100 100"><path d="M30 15 V55 H72 V15 M30 55 V88 M72 55 V88 M24 55 H78" {...stroke} /><text x="50" y="42" fontSize="30" textAnchor="middle" fontWeight="900">?</text></svg>;
  if (i === "person") return <svg {...s} viewBox="0 0 100 100"><circle cx="50" cy="32" r="17" {...stroke} /><path d="M18 88 C 22 62, 78 62, 82 88" {...stroke} /></svg>;
  if (i === "board") return <svg {...s} viewBox="0 0 100 100"><circle cx="28" cy="38" r="11" {...stroke} /><circle cx="72" cy="38" r="11" {...stroke} /><circle cx="50" cy="30" r="12" {...stroke} /><path d="M10 84 C 14 62, 42 62, 46 84 M54 84 C 58 62, 86 62, 90 84 M30 80 C 34 56, 66 56, 70 80" {...stroke} /></svg>;
  return <svg {...s} viewBox="0 0 100 100"><rect x="22" y="22" width="56" height="56" rx="6" {...stroke} /><path d="M35 10 V22 M50 10 V22 M65 10 V22 M35 78 V90 M50 78 V90 M65 78 V90 M10 35 H22 M10 50 H22 M10 65 H22 M78 35 H90 M78 50 H90 M78 65 H90" {...stroke} /><text x="50" y="60" fontSize="26" textAnchor="middle" fontWeight="900">KI</text></svg>;
};

export const List: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const items: { i: string; l: string }[] = spec.items;
  const step = Math.max(8, (dur * 0.6) / items.length);
  return (
    <AbsoluteFill>
      <Bg bg="paper" />
      <div style={{ position: "absolute", top: 250, left: 70, right: 70, fontFamily: FONT.archivo, fontSize: 80, color: "#111", lineHeight: 1.05, letterSpacing: -2, opacity: prog(frame, 0, 8) }}>{spec.title}</div>
      <div style={{ position: "absolute", top: 620, left: 70, right: 70 }}>
        {items.map((it, k) => {
          const p = pop(frame, 6 + k * step, 8);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 40, marginBottom: 70, transform: `scale(${p})`, transformOrigin: "left center", opacity: clamp(p * 2) }}>
              <div style={{ width: 180, height: 180, borderRadius: 30, background: k % 2 ? C.yellow : "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(0,0,0,0.2)" }}>
                <Icon i={it.i} />
              </div>
              <div style={{ fontFamily: FONT.inter, fontWeight: 900, fontSize: 78, color: "#111", letterSpacing: -2 }}>{it.l}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Wochenbalken ---------- */
const WEEKS = [-1.4, -7.2, -1.5, -3.0, -8.8, -12.7, -22.9];
export const Weeks: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const upto: number = spec.upto ?? 7;
  const step = Math.max(4, Math.min(9, (dur * 0.6) / upto));
  const maxH = 900;
  return (
    <AbsoluteFill>
      <Bg bg="black" />
      <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: FONT.archivo, fontSize: 130, color: C.red, letterSpacing: -2 }}>
          {Math.min(upto, Math.floor(prog(frame, 2, step * upto, Easing.linear) * upto) + 1)} WOCHEN
        </div>
        <div style={{ fontFamily: FONT.inter, fontWeight: 700, fontSize: 52, color: "#ddd" }}>{upto === 7 ? "in Folge im Minus – Rekord seit 2008" : "in Folge im Minus"}</div>
      </div>
      <div style={{ position: "absolute", top: 600, left: 60, right: 60, height: 4, background: "rgba(255,255,255,0.4)" }} />
      <div style={{ position: "absolute", top: 604, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
        {WEEKS.slice(0, upto).map((v, k) => {
          const p = prog(frame, 2 + k * step, 8);
          const h = (Math.abs(v) / 22.9) * maxH * p;
          const big = k === upto - 1;
          return (
            <div key={k} style={{ width: 110, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 100, height: h, background: big ? C.red : "#a3161b", borderRadius: "0 0 10px 10px", boxShadow: big ? `0 0 40px ${C.red}` : undefined }} />
              <div style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: big ? 46 : 34, color: "#fff", marginTop: 14, opacity: p, whiteSpace: "nowrap" }}>{v.toFixed(1).replace(".", ",")}%</div>
              <div style={{ fontFamily: FONT.inter, fontWeight: 600, fontSize: 30, color: "#888", marginTop: 6, opacity: p }}>W{k + 1}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
