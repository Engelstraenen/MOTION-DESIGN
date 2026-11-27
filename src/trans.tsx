import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { C } from "./theme";

/* After-Effects-artige, überlappende Übergänge mit geschwindigkeitsabhängiger Bewegungsunschärfe.
   Jedes Segment kennt seinen Eingangs- (inFx) und Ausgangs-Übergang (outFx).
   Das ausgehende Segment läuft T Frames über die Schnittkante hinaus und bewegt sich synchron
   mit dem eingehenden Segment (das oben liegt). */

export type Fx = "push" | "pushR" | "pushUp" | "pushDown" | "whip" | "zoom" | "block" | "iris" | "spin" | "cut";

export const FX_LEN: Record<Fx, number> = { push: 10, pushR: 10, pushUp: 11, pushDown: 11, whip: 8, zoom: 12, block: 14, iris: 12, spin: 12, cut: 0 };

const IO = Easing.bezier(0.77, 0, 0.18, 1); // starkes Ease-In-Out wie AE "Easy Ease" (überzeichnet)
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IN = Easing.bezier(0.7, 0, 0.84, 0);

const ev = (e: (t: number) => number, p: number) => e(Math.min(1, Math.max(0, p)));
/** Geschwindigkeit (Ableitung) der Kurve bei p */
const vel = (e: (t: number) => number, p: number) => {
  const d = 0.02;
  return (ev(e, p + d) - ev(e, p - d)) / (2 * d);
};
const step = (v: number) => (v > 40 ? 50 : v > 25 ? 34 : v > 14 ? 20 : v > 6 ? 10 : v > 1.5 ? 4 : 0);
const hb = (px: number) => {
  const s = step(px);
  return s ? `url(#hblur${s})` : "none";
};
const vb = (px: number) => {
  const s = step(px);
  return s ? `url(#vblur${s})` : "none";
};

const BLOCK_COLORS = [C.green, C.red, C.yellow, "#111111", "#F4F1EA"];

type Look = { transform: string; filter: string; opacity: number; clip?: string; mask?: string; overlay?: React.ReactNode };

const look = (fx: Fx, p: number, side: "in" | "out", T: number, seed: number): Look => {
  const id: Look = { transform: "", filter: "none", opacity: 1 };
  if (fx === "cut" || p <= 0 && side === "out" || p >= 1 && side === "in") return id;
  const W = 1080, H = 1920;
  const pxPerFrame = (dist: number, e: (t: number) => number) => (vel(e, p) * dist) / Math.max(1, T);
  switch (fx) {
    case "push":
    case "pushR": {
      const dir = fx === "push" ? -1 : 1; // push: Inhalt wandert nach links
      const e = ev(IO, p);
      const x = side === "out" ? dir * e * W : -dir * (1 - e) * W;
      return { transform: `translateX(${x}px)`, filter: hb(pxPerFrame(W, IO) * 0.55), opacity: 1 };
    }
    case "pushUp":
    case "pushDown": {
      const dir = fx === "pushUp" ? -1 : 1;
      const e = ev(IO, p);
      const y = side === "out" ? dir * e * H : -dir * (1 - e) * H;
      return { transform: `translateY(${y}px)`, filter: vb(pxPerFrame(H, IO) * 0.45), opacity: 1 };
    }
    case "whip": {
      const e = ev(IO, p);
      const x = side === "out" ? -e * W * 1.2 : (1 - e) * W * 1.2;
      const rot = side === "out" ? -e * 6 : (1 - e) * 6;
      return { transform: `translateX(${x}px) rotate(${rot}deg)`, filter: hb(pxPerFrame(W * 1.2, IO) * 0.9), opacity: 1 };
    }
    case "zoom": {
      if (side === "out") {
        const e = ev(IN, p);
        const s = 1 + e * 2.2;
        return { transform: `scale(${s})`, filter: e > 0.05 ? `blur(${e * 22}px)` : "none", opacity: 1 - Math.min(1, Math.max(0, p / 0.5)) };
      }
      const e = ev(OUT, p);
      const s = interpolate(e, [0, 1], [0.55, 1]);
      return { transform: `scale(${s})`, filter: e < 0.97 ? `blur(${(1 - e) * 16}px)` : "none", opacity: Math.min(1, Math.max(0, (p - 0.2) / 0.35)) };
    }
    case "spin": {
      if (side === "out") {
        const e = ev(IN, p);
        return { transform: `rotate(${-e * 28}deg) scale(${1 - e * 0.35}) translateX(${-e * 300}px)`, filter: e > 0.05 ? `blur(${e * 14}px)` : "none", opacity: 1 - Math.min(1, Math.max(0, p / 0.5)) };
      }
      const e = ev(OUT, p);
      return { transform: `rotate(${(1 - e) * 28}deg) scale(${1 + (1 - e) * 0.5}) translateX(${(1 - e) * 300}px)`, filter: e < 0.97 ? `blur(${(1 - e) * 14}px)` : "none", opacity: Math.min(1, Math.max(0, (p - 0.2) / 0.35)) };
    }
    case "iris": {
      if (side === "out") {
        const e = ev(IO, p);
        const r = e * 1250;
        return { transform: `scale(${1 + e * 0.15})`, filter: "none", opacity: 1, mask: `radial-gradient(circle at 50% 50%, transparent ${r}px, black ${r + 2}px)` };
      }
      const e = ev(IO, p);
      const r = e * 1250;
      const ring = BLOCK_COLORS[seed % 3];
      return {
        transform: `scale(${1.12 - e * 0.12})`,
        filter: "none",
        opacity: 1,
        clip: `circle(${r}px at 50% 50%)`,
        overlay: e < 1 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={540} cy={960} r={r + 8} fill="none" stroke={ring} strokeWidth={26} />
            <circle cx={540} cy={960} r={Math.max(0, r - 40)} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
          </svg>
        ) : null,
      };
    }
    case "block": {
      // Farbpaneel fegt von links über das Bild, danach wird die neue Szene dahinter freigelegt
      if (side === "out") {
        const b = ev(IO, Math.max(0, (p - 0.5) / 0.5));
        const lead = p < 0.5 ? 0 : interpolate(b, [0, 1], [0, W]);
        return { transform: "", filter: "none", opacity: 1, clip: p < 0.5 ? undefined : `inset(0 0 0 ${lead}px)` };
      }
      const c1 = BLOCK_COLORS[seed % BLOCK_COLORS.length];
      const c2 = BLOCK_COLORS[(seed + 2) % BLOCK_COLORS.length];
      const a = ev(IO, Math.min(1, p / 0.5)); // Panel deckt ab
      const b = ev(IO, Math.max(0, (p - 0.5) / 0.5)); // Panel gibt frei
      const lead = interpolate(a, [0, 1], [-W, 0]) + interpolate(b, [0, 1], [0, W]);
      const lead2 = interpolate(ev(IO, Math.min(1, (p + 0.08) / 0.5)), [0, 1], [-W, 0]) + interpolate(ev(IO, Math.max(0, (p - 0.42) / 0.5)), [0, 1], [0, W]);
      const revealed = p < 0.5 ? 0 : lead; // Breite des freigelegten Bereichs links
      const blurPx = p < 0.5 ? vel(IO, p / 0.5) * W / (T * 0.5) : vel(IO, (p - 0.5) / 0.5) * W / (T * 0.5);
      return {
        transform: "",
        filter: "none",
        opacity: 1,
        clip: `inset(0 ${Math.max(0, W - revealed)}px 0 0)`,
        overlay: (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: lead2 - 60, width: W + 60, background: c2, filter: hb(blurPx * 0.5) }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: lead, width: W, background: c1, filter: hb(blurPx * 0.5) }} />
          </AbsoluteFill>
        ),
      };
    }
  }
  return id;
};

/** Kamera: sanfte 3D-Bewegung, damit nie etwas stillsteht */
const camera = (f: number, dur: number, seed: number) => {
  const t = f / 30;
  const ph = random(`cam${seed}`) * 6.28;
  const rx = Math.sin(t * 0.9 + ph) * 2.2;
  const ry = Math.cos(t * 0.7 + ph) * 2.8;
  const rz = Math.sin(t * 0.5 + ph) * 0.6;
  const s = 1.08 + interpolate(f, [0, Math.max(1, dur)], [0, 0.06], { extrapolateRight: "clamp" });
  const x = Math.sin(t * 0.6 + ph) * 10;
  const y = Math.cos(t * 0.5 + ph) * 8;
  return `perspective(1800px) translate(${x}px, ${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`;
};

export const Trans: React.FC<{ inFx: Fx; outFx: Fx; inT: number; outT: number; dur: number; seed: number; children: React.ReactNode; still?: boolean }> = ({
  inFx,
  outFx,
  inT,
  outT,
  dur,
  seed,
  children,
  still,
}) => {
  const f = useCurrentFrame();
  const pIn = inT > 0 ? f / inT : 1;
  const pOut = outT > 0 ? (f - dur) / outT : 0;
  const a = pIn < 1 ? look(inFx, pIn, "in", inT, seed) : null;
  const b = f >= dur && outT > 0 ? look(outFx, pOut, "out", outT, seed) : null;
  const tr = [b?.transform, a?.transform].filter(Boolean).join(" ");
  const filters = [a?.filter, b?.filter].filter((x) => x && x !== "none");
  const op = (a?.opacity ?? 1) * (b?.opacity ?? 1);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: tr || undefined, filter: filters.length ? filters.join(" ") : undefined, opacity: op, clipPath: a?.clip ?? b?.clip, WebkitMaskImage: b?.mask, maskImage: b?.mask }}>
        <AbsoluteFill style={{ transform: still ? undefined : camera(f, dur, seed), transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {a?.overlay}
    </AbsoluteFill>
  );
};
