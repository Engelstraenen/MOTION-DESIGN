import React from "react";
import { AbsoluteFill, Easing, Img, Loop, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { RUNS, type Plate, type Run } from "./timeline";
import { img, tex, vid } from "./media";
import viddur from "./data/viddur.json";
import { C } from "./theme";

/* Durchgehende Hintergrund-Ebene: gleiche Clips laufen ohne Schnitt weiter,
   Themenwechsel werden weich überblendet (Zoom-Dissolve). */

const FADE = 9;
const VD = viddur as Record<string, number>;

/** Video, das synchron zur globalen Zeit läuft und sich bei Bedarf wiederholt */
const LoopVideo: React.FC<{ src: string; globalStart: number; style: React.CSSProperties }> = ({ src, globalStart, style }) => {
  const len = Math.max(30, VD[src] ?? 300);
  const off = ((globalStart % len) + len) % len;
  return (
    <AbsoluteFill>
      <Sequence from={-off} layout="none">
        <Loop durationInFrames={len} layout="none">
          <OffthreadVideo muted src={staticFile(src)} style={style} />
        </Loop>
      </Sequence>
    </AbsoluteFill>
  );
};

const radial = (a: string, b: string) => `radial-gradient(ellipse at 50% 45%, ${a} 0%, ${b} 100%)`;
const COLOR: Record<string, string> = {
  black: radial("#262626", "#050505"),
  dark: radial("#1a1f1a", "#030403"),
  green: radial("#93D61A", "#477300"),
  red: radial("#E3262C", "#8A0B11"),
  yellow: radial("#FFD43B", "#CF9800"),
  blue: radial("#2A4BD1", "#0A1440"),
  navy: radial("#1B2D63", "#050B1E"),
  paper: radial("#F4F2EE", "#CFCBC3"),
  white: radial("#FFFFFF", "#D9D9D9"),
};

const PlateView: React.FC<{ plate: Plate; globalStart: number; len: number }> = ({ plate, globalStart, len }) => {
  const f = useCurrentFrame();
  const t = f / Math.max(1, len);
  // langsame, durchgehende Kamerafahrt über den ganzen Abschnitt
  const camS = 1.08 + t * 0.1;
  const camX = Math.sin(globalStart * 0.013) * 40 * (t - 0.5);
  const tone = plate.tone;
  const media = (style: React.CSSProperties) => {
    const key = plate.key;
    if (plate.kind === "img" || key.startsWith("img:")) {
      const p = img(key.replace(/^img:/, ""));
      return p ? <Img src={staticFile(p)} style={style} /> : null;
    }
    const p = vid(key.replace(/^vid:/, ""));
    return p ? <LoopVideo src={p} globalStart={globalStart} style={style} /> : null;
  };
  const base: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  const wrap = (child: React.ReactNode, extra?: React.CSSProperties) => (
    <AbsoluteFill style={{ transform: `scale(${camS}) translateX(${camX}px)`, ...extra }}>{child}</AbsoluteFill>
  );

  if (plate.kind === "color") return <AbsoluteFill style={{ background: COLOR[tone] ?? COLOR.black }} />;
  if (plate.kind === "wood" || plate.kind === "paperTex") {
    const tx = tex(plate.kind === "wood" ? "tex_wood" : "tex_paper");
    return (
      <AbsoluteFill style={{ background: plate.kind === "wood" ? "linear-gradient(180deg, #5a3a22, #3b2414 60%, #2a190e)" : COLOR.paper }}>
        {tx ? (
          wrap(<Img src={staticFile(tx)} style={base} />)
        ) : plate.kind === "wood" ? (
          <AbsoluteFill
            style={{
              transform: `scale(${camS})`,
              background:
                "repeating-linear-gradient(90deg, rgba(0,0,0,0.0) 0px, rgba(0,0,0,0.0) 210px, rgba(0,0,0,0.55) 212px, rgba(0,0,0,0.0) 216px), repeating-linear-gradient(88deg, rgba(255,220,180,0.05) 0px, rgba(0,0,0,0.10) 3px, rgba(255,220,180,0.04) 9px, rgba(0,0,0,0.12) 17px, rgba(255,220,180,0.03) 26px), linear-gradient(180deg, #5a3a22, #3b2414 60%, #2a190e)",
            }}
          />
        ) : null}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
      </AbsoluteFill>
    );
  }
  if (plate.kind === "sky") {
    const p = vid("sky");
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1F6FD1 0%, #4C9BEA 55%, #9CCBF5 100%)" }}>
        {p && wrap(<LoopVideo src={p} globalStart={globalStart} style={{ ...base, filter: "brightness(1.55) contrast(1.1) saturate(1.4)" }} />)}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0f5fd6 0%, #3a8ff0 50%, #8fc6f7 100%)", mixBlendMode: "color", opacity: 0.85 }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,80,200,0.35) 0%, rgba(255,255,255,0) 60%)" }} />
      </AbsoluteFill>
    );
  }
  if (plate.kind === "vid") {
    const filt = plate.bw ? "grayscale(1) contrast(1.3) brightness(0.8)" : "contrast(1.12) saturate(0.9) brightness(0.85)";
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {wrap(media({ ...base, filter: filt }))}
        {plate.tint && <AbsoluteFill style={{ background: C[plate.tint] ?? plate.tint, mixBlendMode: "multiply", opacity: 0.6 }} />}
        <AbsoluteFill style={{ opacity: 0.08, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)" }} />
      </AbsoluteFill>
    );
  }
  if (plate.kind === "img") {
    const kb = plate.kb ?? "in";
    const s = kb === "out" ? 1.22 - t * 0.14 : 1.06 + t * 0.14;
    const x = kb === "left" ? 40 - t * 80 : kb === "right" ? -40 + t * 80 : 0;
    const filt = plate.bw ? "grayscale(1) contrast(1.25) brightness(0.95)" : "contrast(1.08) saturate(1.05)";
    const redFlash = plate.duo === "red" ? interpolate(f, [FADE, FADE + 3, FADE + 10], [0.9, 0.75, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    return (
      <AbsoluteFill style={{ background: "#111" }}>
        <AbsoluteFill style={{ transform: `scale(${s}) translateX(${x}px)` }}>{media({ ...base, objectPosition: "50% 30%", filter: filt })}</AbsoluteFill>
        {plate.duo === "red" && <AbsoluteFill style={{ background: C.red, mixBlendMode: "multiply", opacity: redFlash }} />}
        {plate.duo === "green" && <AbsoluteFill style={{ background: C.green, mixBlendMode: "multiply", opacity: 0.55 }} />}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />
      </AbsoluteFill>
    );
  }
  // ctx: Kontext-Footage, gegradet nach Ton
  const light = ["paper", "white", "yellow"].includes(tone);
  const duo = tone === "red" || tone === "green" || tone === "yellow";
  const dim = plate.dim;
  if (duo) {
    return (
      <AbsoluteFill style={{ background: COLOR[tone], overflow: "hidden" }}>
        <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.75 }}>{wrap(media({ ...base, filter: "grayscale(1) contrast(1.35) brightness(0.95)" }))}</AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.35) 100%)" }} />
      </AbsoluteFill>
    );
  }
  const filt = light
    ? "grayscale(1) contrast(0.85) brightness(1.2)"
    : tone === "blue" || tone === "navy"
      ? "grayscale(0.6) brightness(0.5) contrast(1.15)"
      : `brightness(${0.5 * dim + 0.05}) contrast(1.15) saturate(0.95)`;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {wrap(media({ ...base, filter: filt }))}
      {(tone === "blue" || tone === "navy") && <AbsoluteFill style={{ background: "#1B3BB8", mixBlendMode: "multiply", opacity: 0.75 }} />}
      {light && <AbsoluteFill style={{ background: "#ECE9E3", opacity: 0.74 }} />}
      {!light && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.1) 65%, rgba(0,0,0,0.55) 100%)" }} />}
    </AbsoluteFill>
  );
};

const RunLayer: React.FC<{ run: Run; first: boolean; len: number; gStart: number }> = ({ run, first, len, gStart }) => {
  const f = useCurrentFrame();
  const fadeIn = first ? 1 : interpolate(f, [0, FADE * 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const zoomIn = first ? 1 : interpolate(f, [0, FADE * 2], [1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const blur = first ? 0 : (1 - fadeIn) * 10;
  return (
    <AbsoluteFill style={{ opacity: fadeIn, transform: `scale(${zoomIn})`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>
      <PlateView plate={run.plate} globalStart={gStart} len={len} />
    </AbsoluteFill>
  );
};

export const BackgroundTrack: React.FC = () => (
  <>
    {RUNS.map((r, k) => {
      const first = k === 0;
      const from = first ? 0 : r.from - FADE;
      const len = r.end - from + FADE + 2;
      return (
        <Sequence key={`run${k}`} from={from} durationInFrames={len} premountFor={30}>
          <RunLayer run={r} first={first} len={len} gStart={from} />
        </Sequence>
      );
    })}
  </>
);
