import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { C, CHAR_W, FONT, H, W, col } from "./theme";
import { img, tex, vid } from "./media";
import type { Spec, Word } from "./timeline";

export type SegInfo = { dur: number; words: Word[]; spec: Spec; i: number; ctx?: string; plated?: boolean };
export const SegCtx = createContext<SegInfo>({ dur: 60, words: [], spec: { t: "" }, i: 0 });

/* ---------- Kontext-Hintergrund: Footage/Foto passend zum Gesprochenen, farblich gegradet ---------- */
export const Footage: React.FC<{ tone?: string; src?: string | null; dim?: number }> = ({ tone = "black", src, dim = 1 }) => {
  const frame = useCurrentFrame();
  const { ctx, i, dur, plated } = useSeg();
  if (plated) return null;
  const key = src ?? ctx;
  if (!key) return null;
  const isImg = key.startsWith("img:");
  const p = isImg ? img(key.slice(4)) : vid(key.replace(/^vid:/, ""));
  if (!p) return null;
  const t = frame / Math.max(1, dur);
  const sc = 1.14 + t * 0.08;
  const px = Math.sin(i * 1.3) * 30 * t;
  const light = ["paper", "white", "yellow"].includes(tone);
  const duo = tone === "red" || tone === "green" || tone === "yellow";
  const filt = duo
    ? "grayscale(1) contrast(1.35) brightness(0.95)"
    : light
      ? "grayscale(1) contrast(0.85) brightness(1.2)"
      : tone === "blue" || tone === "navy"
        ? "grayscale(0.6) brightness(0.5) contrast(1.15)"
        : `brightness(${0.5 * dim + 0.05}) contrast(1.15) saturate(0.95)`;
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", filter: filt, transform: `scale(${sc}) translateX(${px}px)` };
  const start = Math.floor(random(`fs${i}`) * 60);
  if (duo) {
    const base: Record<string, string> = {
      red: "radial-gradient(ellipse at 50% 45%, #E3262C 0%, #8A0B11 100%)",
      green: "radial-gradient(ellipse at 50% 45%, #93D61A 0%, #477300 100%)",
      yellow: "radial-gradient(ellipse at 50% 45%, #FFD43B 0%, #CF9800 100%)",
    };
    const media = isImg ? <Img src={staticFile(p)} style={style} /> : <OffthreadVideo muted src={staticFile(p)} trimBefore={start} style={style} />;
    return (
      <AbsoluteFill style={{ background: base[tone], overflow: "hidden" }}>
        <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.75 }}>{media}</AbsoluteFill>
        <AbsoluteFill style={{ mixBlendMode: "multiply", opacity: 0.35 }}>{isImg ? <Img src={staticFile(p)} style={style} /> : null}</AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.35) 100%)" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {isImg ? <Img src={staticFile(p)} style={style} /> : <OffthreadVideo muted src={staticFile(p)} trimBefore={start} style={style} />}
      {(tone === "blue" || tone === "navy") && <AbsoluteFill style={{ background: "#1B3BB8", mixBlendMode: "multiply", opacity: 0.75 }} />}
      {light && <AbsoluteFill style={{ background: tone === "yellow" ? "#F4C20D" : "#ECE9E3", opacity: tone === "yellow" ? 0.25 : 0.74 }} />}
      {!light && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.1) 35%, rgba(0,0,0,0.1) 65%, rgba(0,0,0,0.55) 100%)" }} />}
      {!light && <Particles />}
    </AbsoluteFill>
  );
};

/** Schwebende Lichtpartikel (Bokeh) für Tiefe */
export const Particles: React.FC<{ n?: number; color?: string }> = ({ n = 22, color = "255,255,255" }) => {
  const frame = useCurrentFrame();
  const { i } = useSeg();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, k) => {
        const s = 4 + random(`ps${i}${k}`) * 16;
        const x = random(`px${i}${k}`) * 1080 + Math.sin(frame / 40 + k) * 20;
        const y = ((random(`py${i}${k}`) * 2100 - frame * (0.6 + random(`pv${k}`) * 1.6)) % 2100 + 2100) % 2100 - 90;
        return <div key={k} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: `rgba(${color},${0.12 + random(`po${k}`) * 0.3})`, filter: `blur(${s > 12 ? 3 : 1}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Light Leak (warme Lichtflecken, Screen-Blend) */
export const LightLeak: React.FC<{ len?: number; hue?: number }> = ({ len = 26, hue = 0 }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, Math.max(0, frame / len));
  const o = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: o * 0.85, filter: `hue-rotate(${hue}deg)` }}>
      <div style={{ position: "absolute", left: -400 + p * 900, top: -300 + p * 500, width: 1300, height: 1300, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,90,0.9) 0%, rgba(255,120,40,0.45) 35%, rgba(255,80,0,0) 70%)" }} />
      <div style={{ position: "absolute", right: -500 + p * 700, bottom: -200 + p * 300, width: 1100, height: 1500, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,240,200,0.8) 0%, rgba(255,160,80,0.35) 40%, rgba(255,100,0,0) 72%)" }} />
    </AbsoluteFill>
  );
};
export const useSeg = () => useContext(SegCtx);

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const norm = (s: string) => s.toLowerCase().replace(/[^0-9a-zäöüß]/g, "");

/** 0..1 Fortschritt mit Ease-Out ab Frame `start` über `len` Frames */
export const prog = (f: number, start: number, len: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [start, start + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Pop-In mit leichtem Überschwingen */
export const pop = (f: number, start: number, len = 7) =>
  interpolate(f, [start, start + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });

/** Zeitpunkte (Frames) für Anzeige-Wörter: passt auf gesprochene Wörter, sonst gleichmäßig verteilt */
export const wordFrames = (display: string[], words: Word[], dur: number, spread = 0.55): number[] => {
  const used = new Set<number>();
  const res: (number | null)[] = display.map((d) => {
    const n = norm(d);
    if (!n) return null;
    const k = words.findIndex((w, idx) => !used.has(idx) && (norm(w.w) === n || (n.length > 3 && norm(w.w).startsWith(n.slice(0, Math.max(4, n.length - 2))))));
    if (k >= 0) {
      used.add(k);
      return Math.max(0, words[k].f);
    }
    return null;
  });
  // Lücken: gleichmäßig zwischen bekannten Punkten
  const span = Math.max(8, Math.min(dur * spread, 45));
  let last = -1;
  return res.map((r, i) => {
    if (r !== null && r > last) {
      last = r;
      return r;
    }
    const v = i === 0 ? 0 : Math.max(last + 4, Math.round((span * i) / Math.max(1, display.length - 1)));
    last = v;
    return v;
  });
};

/** Schriftgröße so wählen, dass das längste Wort in maxW passt */
export const fitSize = (lines: string[], font: string, base: number, maxW = 940) => {
  const cw = CHAR_W[font] ?? 0.6;
  const longest = Math.max(...lines.map((l) => l.length), 1);
  return Math.min(base, maxW / (longest * cw));
};

export const fontOf = (f?: string) =>
  f === "anton" ? FONT.anton : f === "mono" || f === "gold" ? FONT.rubik : f === "inter" ? FONT.inter : f === "serif" ? FONT.serif : FONT.archivo;

/* ---------------- Hintergründe ---------------- */

const radial = (inner: string, outer: string) => `radial-gradient(ellipse at 50% 45%, ${inner} 0%, ${outer} 100%)`;

export const Bg: React.FC<{ bg?: string }> = ({ bg = "black" }) => {
  const frame = useCurrentFrame();
  const { ctx, spec, plated } = useSeg();
  if (plated) return null;
  const plain = ["paper", "black", "green", "red", "yellow", "blue", "navy", "dark", "white"].includes(bg);
  if (plain && ctx && !spec.noCtx) return <Footage tone={bg} />;
  if (bg.startsWith("img:")) {
    const p = img(bg.slice(4));
    return (
      <AbsoluteFill style={{ background: "#111" }}>
        {p && (
          <Img
            src={staticFile(p)}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.2) brightness(0.45)", transform: `scale(${1.08 + frame * 0.0008})` }}
          />
        )}
      </AbsoluteFill>
    );
  }
  if (bg.startsWith("vid:")) {
    const p = vid(bg.slice(4));
    return (
      <AbsoluteFill style={{ background: "#111" }}>
        {p && <OffthreadVideo muted src={staticFile(p)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.3) brightness(0.45)" }} />}
      </AbsoluteFill>
    );
  }
  if (bg === "paper") {
    const t = tex("tex_paper");
    return (
      <AbsoluteFill style={{ background: radial("#F4F2EE", "#CFCBC3") }}>
        {t && <Img src={staticFile(t)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.35, mixBlendMode: "multiply", filter: "grayscale(1)" }} />}
      </AbsoluteFill>
    );
  }
  if (bg === "wood" || bg === "cardboard") {
    const t = tex(bg === "wood" ? "tex_wood" : "tex_cardboard");
    return (
      <AbsoluteFill style={{ background: bg === "wood" ? radial("#6b4a2f", "#2a190e") : radial("#b48d5f", "#6d5233") }}>
        {t ? (
          <Img src={staticFile(t)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.8) contrast(1.1)" }} />
        ) : (
          <AbsoluteFill
            style={{
              background:
                bg === "wood"
                  ? "repeating-linear-gradient(90deg, rgba(0,0,0,0.0) 0px, rgba(0,0,0,0.0) 210px, rgba(0,0,0,0.55) 212px, rgba(0,0,0,0.0) 216px), repeating-linear-gradient(88deg, rgba(255,220,180,0.05) 0px, rgba(0,0,0,0.10) 3px, rgba(255,220,180,0.04) 9px, rgba(0,0,0,0.12) 17px, rgba(255,220,180,0.03) 26px), linear-gradient(180deg, #5a3a22, #3b2414 60%, #2a190e)"
                  : "linear-gradient(180deg, #b48d5f, #8a6a43)",
            }}
          />
        )}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
      </AbsoluteFill>
    );
  }
  const map: Record<string, string> = {
    black: radial("#262626", "#050505"),
    green: radial("#8FD414", "#4C7A00"),
    red: radial("#DE2A2F", "#7E0A0F"),
    yellow: radial("#FFD43B", "#D29A00"),
    blue: radial("#2A4BD1", "#0A1440"),
    navy: radial("#1B2D63", "#050B1E"),
    dark: radial("#1a1f1a", "#030403"),
    sky: "linear-gradient(180deg, #1F6FD1 0%, #4C9BEA 55%, #9CCBF5 100%)",
    white: radial("#FFFFFF", "#D9D9D9"),
  };
  return <AbsoluteFill style={{ background: map[bg] ?? map.black }} />;
};

export const Clouds: React.FC<{ seed?: number }> = ({ seed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(9).fill(0).map((_, i) => {
        const x = random(`cx${seed}${i}`) * 1300 - 150;
        const y = random(`cy${seed}${i}`) * 1700;
        const w = 380 + random(`cw${seed}${i}`) * 520;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + frame * (0.4 + random(`cs${i}`) * 0.6),
              top: y,
              width: w,
              height: w * 0.42,
              borderRadius: "50%",
              background: "radial-gradient(ellipse at 50% 60%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.6) 45%, rgba(255,255,255,0) 72%)",
              filter: "blur(6px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------- Overlays ---------------- */

export const Grain: React.FC<{ strength?: number }> = ({ strength = 0.06 }) => {
  const frame = useCurrentFrame();
  const n = (frame % 8) + 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Img src={staticFile(`fx/noise_${n}.png`)} style={{ width: "100%", height: "100%", opacity: strength, mixBlendMode: "overlay", imageRendering: "pixelated" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)" }} />
    </AbsoluteFill>
  );
};

export const Scanlines: React.FC<{ o?: number }> = ({ o = 0.12 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity: o,
      background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)",
    }}
  />
);

/** SVG-Filter für Richtungs-Unschärfe (Whip-Pans) */
export const BlurDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      {[4, 10, 20, 34, 50].map((s) => (
        <filter key={s} id={`hblur${s}`} x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur stdDeviation={`${s} 0`} />
        </filter>
      ))}
      {[4, 10, 20, 34, 50].map((s) => (
        <filter key={`v${s}`} id={`vblur${s}`} x="-5%" y="-20%" width="110%" height="140%">
          <feGaussianBlur stdDeviation={`0 ${s}`} />
        </filter>
      ))}
    </defs>
  </svg>
);

const blurStep = (v: number) => (v > 40 ? 50 : v > 25 ? 34 : v > 14 ? 20 : v > 6 ? 10 : v > 1.5 ? 4 : 0);

/** Eingangs-Übergang + leichte Kamerafahrt für jedes Segment */
export const Entry: React.FC<{ fx: string; children: React.ReactNode; drift?: number }> = ({ fx, children, drift = 0.05 }) => {
  const frame = useCurrentFrame();
  const { dur } = useSeg();
  const L = 7;
  const p = prog(frame, 0, L, Easing.out(Easing.exp));
  const driftS = 1 + interpolate(frame, [0, dur], [0, drift], { extrapolateRight: "clamp" });
  let transform = `scale(${driftS})`;
  let filter = "none";
  let extra: React.ReactNode = null;
  if (fx === "zoom") {
    const s = interpolate(p, [0, 1], [1.35, 1]);
    transform = `scale(${s * driftS})`;
    const b = (1 - p) * 18;
    filter = b > 0.3 ? `blur(${b}px)` : "none";
  } else if (fx === "zoomout") {
    const s = interpolate(p, [0, 1], [0.75, 1]);
    transform = `scale(${s * driftS})`;
    const b = (1 - p) * 14;
    filter = b > 0.3 ? `blur(${b}px)` : "none";
  } else if (fx === "whipL" || fx === "whipR") {
    const dir = fx === "whipL" ? 1 : -1;
    const x = (1 - p) * 520 * dir;
    transform = `translateX(${x}px) scale(${driftS})`;
    const st = blurStep((1 - p) * 60);
    filter = st ? `url(#hblur${st})` : "none";
  } else if (fx === "whipU" || fx === "whipD") {
    const dir = fx === "whipU" ? 1 : -1;
    const y = (1 - p) * 700 * dir;
    transform = `translateY(${y}px) scale(${driftS})`;
    const st = blurStep((1 - p) * 60);
    filter = st ? `url(#vblur${st})` : "none";
  } else if (fx === "flash") {
    const fl = interpolate(frame, [0, 2, 6], [1, 0.85, 0], { extrapolateRight: "clamp" });
    extra = <AbsoluteFill style={{ background: "white", opacity: fl }} />;
    transform = `scale(${interpolate(p, [0, 1], [1.12, 1]) * driftS})`;
  } else if (fx === "glitch") {
    if (frame < 8) {
      const j = (random(`g${frame}`) - 0.5) * 60;
      transform = `translateX(${j}px) scale(${driftS * 1.04})`;
      extra = (
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.7, transform: `translateX(${-j * 0.6}px)`, background: frame % 2 ? "rgba(255,0,40,0.25)" : "rgba(0,255,200,0.18)" }} />
      );
    }
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform, filter }}>{children}</AbsoluteFill>
      {extra}
    </AbsoluteFill>
  );
};

/** Kamera-Wackler nach einem Einschlag */
export const shakeAt = (frame: number, at: number, amp = 18, len = 10) => {
  const t = frame - at;
  if (t < 0 || t > len) return "translate(0px,0px)";
  const k = (1 - t / len) * amp;
  return `translate(${(random(`sx${frame}`) - 0.5) * 2 * k}px, ${(random(`sy${frame}`) - 0.5) * 2 * k}px)`;
};

/* ---------------- Stil-Elemente ---------------- */

/** Gelber Sticker mit gestrichelter Innenkante (wie "not because it wasn't enough") */
export const Sticker: React.FC<{ text: string; at?: number; y?: number; color?: string; size?: number; rot?: number }> = ({
  text,
  at = 6,
  y = 1180,
  color = "yellow",
  size = 58,
  rot = -2,
}) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at, 8);
  if (frame < at) return null;
  const words = text.split(" ");
  const bgc = color === "green" ? C.green : color === "red" ? C.red : color === "white" ? "#F7F5F0" : C.yellow;
  const fg = color === "red" ? "#fff" : "#141414";
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${s}) rotate(${rot + Math.sin(frame / 13) * 1.2}deg) translateY(${Math.sin(frame / 17) * 6}px)`,
      }}
    >
      <div
        style={{
          background: bgc,
          padding: "20px 34px 22px",
          borderRadius: 10,
          boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
          position: "relative",
          maxWidth: 900,
          textAlign: "center",
        }}
      >
        <div style={{ position: "absolute", inset: 8, border: `3px dashed ${color === "red" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.45)"}`, borderRadius: 6 }} />
        <span style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: size, color: fg, lineHeight: 1.08, letterSpacing: -1 }}>
          {words.map((w, i) => {
            const wp = prog(frame, at + 2 + i * 2.2, 5);
            return (
              <span key={i} style={{ opacity: wp, display: "inline-block", transform: `translateY(${(1 - wp) * 14}px)`, marginRight: "0.25em" }}>
                {w}
              </span>
            );
          })}
        </span>
      </div>
    </div>
  );
};

/** Rote gestrichelte Kritzel-Linie quer über Text (wie über "NVIDIA") */
export const Scribble: React.FC<{ at: number; width?: number; color?: string; y?: number; seed?: number; thick?: number }> = ({
  at,
  width = 900,
  color = C.red,
  y = 0,
  seed = 1,
  thick = 9,
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 12, Easing.inOut(Easing.cubic));
  const pts: string[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * width;
    const yy = 50 + (i % 2 ? -1 : 1) * (14 + random(`sc${seed}${i}`) * 22) + (i - n / 2) * -3;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${yy.toFixed(1)}`);
  }
  return (
    <div style={{ position: "absolute", left: (W - width) / 2, top: y, width, height: 100, clipPath: `inset(-40px ${(1 - p) * 100}% -40px -20px)` }}>
      <svg width={width} height={100} style={{ overflow: "visible" }}>
        <path d={pts.join(" ")} fill="none" stroke={color} strokeWidth={thick} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="38 20" />
      </svg>
    </div>
  );
};

/** Gestrichelter, gezeichneter Bogen-Pfeil + Beschriftung (wie "15 years later") */
export const DottedArrow: React.FC<{ at: number; x: number; y: number; text: string; flip?: boolean; color?: string }> = ({ at, x, y, text, flip = false, color = "#fff" }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 14);
  const tp = prog(frame, at + 8, 8);
  const d = flip ? "M 10 10 C 10 120, 120 170, 220 170" : "M 220 10 C 220 120, 110 170, 10 170";
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      <svg width={240} height={190} style={{ overflow: "visible" }}>
        <path d={d} fill="none" stroke={color} strokeWidth={4} strokeDasharray="3 12" strokeLinecap="round" opacity={0.9} pathLength={1} style={{ clipPath: `inset(0 ${flip ? (1 - p) * 100 : 0}% 0 ${flip ? 0 : (1 - p) * 100}%)` }} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 140,
          left: flip ? 240 : -20,
          transform: flip ? "none" : "translateX(-100%)",
          whiteSpace: "nowrap",
          fontFamily: FONT.inter,
          fontWeight: 600,
          fontSize: 54,
          color,
          opacity: tp,
          textShadow: "0 4px 18px rgba(0,0,0,0.6)",
          letterSpacing: -1,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Freisteller-/Objektbild mit Schatten */
export const CutImg: React.FC<{ src: string; style?: React.CSSProperties; shadow?: boolean }> = ({ src, style, shadow = true }) => (
  <Img src={staticFile(src)} style={{ filter: shadow ? "drop-shadow(0 30px 40px rgba(0,0,0,0.5))" : undefined, ...style }} />
);

/** Funkelnder Stern (wie am Geldumschlag) */
export const Sparkle: React.FC<{ x: number; y: number; at: number; size?: number; color?: string }> = ({ x, y, at, size = 120, color = C.yellow }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at, 8) * (1 + 0.08 * Math.sin((frame - at) / 4));
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${s}) rotate(${(frame - at) * 2}deg)` }}>
      <path d="M0 -48 C 6 -10, 10 -6, 48 0 C 10 6, 6 10, 0 48 C -6 10, -10 6, -48 0 C -10 -6, -6 -10, 0 -48 Z" fill={color} />
    </svg>
  );
};

/** Unregelmäßige "gerissene Papier"-Form als Polygon (Prozentwerte) */
export const tornPolygon = (seed: string, jag = 2.2, steps = 26) => {
  const pts: string[] = [];
  const edge = (fx: (t: number) => [number, number], side: string) => {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const [x, y] = fx(t);
      const j = (random(`${seed}${side}${i}`) - 0.5) * jag * 2;
      pts.push(`${(side === "l" || side === "r" ? x + j : x).toFixed(2)}% ${(side === "t" || side === "b" ? y + j : y).toFixed(2)}%`);
    }
  };
  edge((t) => [3 + t * 94, 3], "t");
  edge((t) => [97, 3 + t * 94], "r");
  edge((t) => [97 - t * 94, 97], "b");
  edge((t) => [3, 97 - t * 94], "l");
  return `polygon(${pts.join(",")})`;
};

export const textColorStyle = (c?: string): React.CSSProperties => {
  if (c === "gold")
    return {
      background: "linear-gradient(180deg, #FFF1A8 0%, #F7C934 45%, #C98A00 100%)",
      WebkitBackgroundClip: "text",
      color: "transparent",
      filter: "drop-shadow(0 4px 0 #6b4500) drop-shadow(0 10px 18px rgba(0,0,0,0.45))",
    };
  return { color: col(c) };
};

export const fullImg: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
export { H, W };

/** AE-Shape-Burst: radiale Linien + Ring beim Einschlag */
export const Burst: React.FC<{ at: number; color?: string; y?: number; size?: number }> = ({ at, color = "#fff", y = 0, size = 520 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 16) return null;
  const p = prog(frame, at, 14, Easing.out(Easing.cubic));
  const n = 14;
  return (
    <svg width={size * 2} height={size * 2} style={{ position: "absolute", left: -size, top: y - size, overflow: "visible", pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, k) => {
        const a = (k / n) * Math.PI * 2;
        const r0 = size * (0.25 + p * 0.55);
        const r1 = size * (0.32 + p * 0.68);
        return <line key={k} x1={size + Math.cos(a) * r0} y1={size + Math.sin(a) * r0} x2={size + Math.cos(a) * r1} y2={size + Math.sin(a) * r1} stroke={color} strokeWidth={10 * (1 - p) + 2} strokeLinecap="round" opacity={1 - p} />;
      })}
      <circle cx={size} cy={size} r={size * (0.2 + p * 0.8)} fill="none" stroke={color} strokeWidth={8 * (1 - p) + 1} opacity={(1 - p) * 0.8} />
    </svg>
  );
};

/** 3D-Extrusion für dicke Schrift (wie im Reel) */
export const extrude = (color: string, depth = 9) => {
  const sh: string[] = [];
  for (let k = 1; k <= depth; k++) sh.push(`${(k * 0.5).toFixed(1)}px ${k}px 0 ${color}`);
  sh.push(`0 ${depth + 14}px 34px rgba(0,0,0,0.55)`);
  return sh.join(", ");
};
