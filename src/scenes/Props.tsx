import React from "react";
import { random, useCurrentFrame } from "remotion";
import { geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import { C, FONT } from "../theme";
import { cut } from "../media";
import { CutImg } from "../fx";

const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
const GRAT = geoGraticule10();

/* ---------- Drehende Weltkugel (echte Kartendaten) ---------- */
export const Globe: React.FC<{ size?: number; speed?: number; tilt?: number }> = ({ size = 760, speed = 0.7, tilt = -18 }) => {
  const frame = useCurrentFrame();
  const R = size / 2 - 6;
  const proj = geoOrthographic().scale(R).translate([size / 2, size / 2]).rotate([-20 - frame * speed, tilt]).clipAngle(90);
  const path = geoPath(proj);
  const id = `g${size}`;
  return (
    <svg width={size} height={size} style={{ overflow: "visible", filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.45))" }}>
      <defs>
        <radialGradient id={`${id}o`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#5fb2ff" />
          <stop offset="55%" stopColor="#1b5fc4" />
          <stop offset="100%" stopColor="#0a2357" />
        </radialGradient>
        <radialGradient id={`${id}h`} cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="40%" stopColor="rgba(255,255,255,0.08)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.45)" />
        </radialGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9bd45a" />
          <stop offset="60%" stopColor="#4f9a2e" />
          <stop offset="100%" stopColor="#c9b27a" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={R} fill={`url(#${id}o)`} />
      <path d={path(GRAT) ?? ""} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} />
      <path d={path(LAND) ?? ""} fill={`url(#${id}l)`} stroke="rgba(0,40,0,0.35)" strokeWidth={1.2} />
      <circle cx={size / 2} cy={size / 2} r={R} fill={`url(#${id}h)`} />
      <circle cx={size / 2} cy={size / 2} r={R + 4} fill="none" stroke="rgba(160,210,255,0.35)" strokeWidth={8} />
    </svg>
  );
};

/* ---------- GPU-Karte (3D-Look, drehende Lüfter) ---------- */
export const GpuCard: React.FC<{ width?: number }> = ({ width = 700 }) => {
  const frame = useCurrentFrame();
  const h = width * 0.42;
  const fan = (cx: number, k: number) => (
    <g transform={`translate(${cx} ${h * 0.47})`}>
      <circle r={h * 0.3} fill="#111" stroke="#2c2c2c" strokeWidth={6} />
      <g transform={`rotate(${frame * 24 + k * 30})`}>
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} transform={`rotate(${i * 40})`} d={`M 0 0 C ${h * 0.08} ${-h * 0.08}, ${h * 0.2} ${-h * 0.12}, ${h * 0.27} ${-h * 0.04} L ${h * 0.05} ${h * 0.02} Z`} fill="#3a3a3a" />
        ))}
        <circle r={h * 0.07} fill={C.green} />
      </g>
    </g>
  );
  return (
    <div style={{ perspective: 1400 }}>
      <svg
        width={width}
        height={h + 40}
        viewBox={`0 0 ${width} ${h + 40}`}
        style={{ overflow: "visible", transform: `rotateY(${-18 + Math.sin(frame / 30) * 6}deg) rotateX(12deg)`, filter: "drop-shadow(0 40px 40px rgba(0,0,0,0.55))" }}
      >
        <defs>
          <linearGradient id="gpuBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b3b3b" />
            <stop offset="100%" stopColor="#141414" />
          </linearGradient>
          <linearGradient id="gpuGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#b8860b" />
            <stop offset="50%" stopColor="#ffd75e" />
            <stop offset="100%" stopColor="#b8860b" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={width} height={h} rx={22} fill="url(#gpuBody)" stroke="#555" strokeWidth={3} />
        <rect x={width * 0.04} y={h * 0.88} width={width * 0.6} height={h * 0.16} fill="url(#gpuGold)" />
        {new Array(24).fill(0).map((_, i) => (
          <rect key={i} x={width * 0.05 + i * width * 0.024} y={h * 0.9} width={width * 0.012} height={h * 0.12} fill="#8a6a00" />
        ))}
        <path d={`M ${width * 0.02} ${h * 0.12} L ${width * 0.98} ${h * 0.12}`} stroke={C.green} strokeWidth={8} />
        <path d={`M ${width * 0.45} ${h * 0.12} L ${width * 0.55} ${h * 0.85}`} stroke={C.green} strokeWidth={10} />
        {fan(width * 0.25, 0)}
        {fan(width * 0.75, 1)}
        <rect x={width - 26} y={-10} width={26} height={h + 20} rx={6} fill="#9a9a9a" />
      </svg>
    </div>
  );
};

/* ---------- Dollar-Bündel ---------- */
const Bill: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.43;
  return (
    <svg width={w} height={h} viewBox="0 0 430 185">
      <defs>
        <linearGradient id="billG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e4ead6" />
          <stop offset="100%" stopColor="#c4cfae" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="430" height="185" rx="6" fill="url(#billG)" stroke="#7d8b67" strokeWidth="3" />
      <rect x="12" y="12" width="406" height="161" rx="4" fill="none" stroke="#6b7a58" strokeWidth="4" strokeDasharray="2 3" />
      <ellipse cx="215" cy="92" rx="52" ry="64" fill="#cbd4b8" stroke="#56653f" strokeWidth="4" />
      <circle cx="215" cy="78" r="22" fill="#78866a" />
      <path d="M 180 140 C 185 108, 245 108, 250 140 Z" fill="#78866a" />
      <circle cx="320" cy="92" r="26" fill="none" stroke="#3f7a3a" strokeWidth="5" />
      <text x="30" y="52" fontFamily={FONT.archivo} fontSize="38" fill="#3e4c2e">100</text>
      <text x="400" y="170" textAnchor="end" fontFamily={FONT.archivo} fontSize="38" fill="#3e4c2e">100</text>
      <text x="100" y="110" fontFamily={FONT.archivo} fontSize="58" fill="#4f6136">$</text>
    </svg>
  );
};

export const MoneyStack: React.FC<{ width?: number }> = ({ width = 640 }) => {
  const frame = useCurrentFrame();
  const n = 9;
  const bh = width * 0.43;
  return (
    <div style={{ position: "relative", width, height: bh + n * 14 + 60, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.5))" }}>
      {new Array(n).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: (random(`mb${i}`) - 0.5) * 18, top: (n - i) * 14, transform: `rotate(${(random(`mr${i}`) - 0.5) * 3}deg)` }}>
          <Bill w={width} />
        </div>
      ))}
      {/* Banderole */}
      <div style={{ position: "absolute", left: width * 0.42, top: 0, width: width * 0.14, height: bh + 14, background: "linear-gradient(90deg,#d9b44a,#f5dc84,#d9b44a)", borderRadius: 4, boxShadow: "0 0 10px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT.archivo, fontSize: width * 0.035, color: "#6b4f00", transform: "rotate(-90deg)", whiteSpace: "nowrap" }}>$ 10.000</div>
      </div>
      {/* fliegende Scheine oben */}
      {new Array(3).fill(0).map((_, i) => {
        const t = frame / 30 + i * 0.7;
        return (
          <div key={`f${i}`} style={{ position: "absolute", left: width * (0.1 + i * 0.3), top: -80 - Math.sin(t * 2) * 30, transform: `rotate(${-20 + i * 18 + Math.sin(t * 3) * 10}deg) scale(0.55)`, opacity: 0.95 }}>
            <Bill w={width * 0.6} />
          </div>
        );
      })}
    </div>
  );
};

/* ---------- 3D-Wortmarke als "Gebäude" auf dem Globus ---------- */
export const Wordmark3D: React.FC<{ text?: string; size?: number }> = ({ text = "NVIDIA", size = 170 }) => {
  const layers = 14;
  return (
    <div style={{ position: "relative", fontFamily: FONT.archivo, fontSize: size, letterSpacing: -4, lineHeight: 1 }}>
      {new Array(layers).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: i * 1.2, top: i * 2.2, color: i === layers - 1 ? "transparent" : `rgb(${30 + i * 2},${70 + i * 4},${0})`, whiteSpace: "nowrap" }}>
          {text}
        </div>
      ))}
      <div style={{ position: "relative", color: C.green, whiteSpace: "nowrap", background: "linear-gradient(180deg,#b8ff3a 0%,#76B900 60%,#4c7a00 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{text}</div>
    </div>
  );
};

/** Freisteller-Bild, sonst prozedurales Prop */
export const Prop: React.FC<{ id: string; width: number; style?: React.CSSProperties }> = ({ id, width, style }) => {
  const c = cut(id);
  if (c) return <CutImg src={c} style={{ width, maxHeight: width, objectFit: "contain", ...style }} />;
  if (id === "money_stack") return <div style={style}><MoneyStack width={width} /></div>;
  if (id === "gpu_cut" || id.startsWith("gpu")) return <div style={style}><GpuCard width={width} /></div>;
  if (id === "earth_globe") return <div style={style}><Globe size={width} /></div>;
  if (id === "nvidia_hq_1" || id === "wordmark") return <div style={style}><Wordmark3D size={width / 4.2} /></div>;
  return null;
};
