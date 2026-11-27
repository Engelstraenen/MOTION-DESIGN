import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { C, FONT, col } from "../theme";
import { cut, img, vid } from "../media";
import { Globe, Prop, Wordmark3D } from "./Props";
import {
  Footage,
  extrude,
  Burst,
  Bg,
  Clouds,
  CutImg,
  DottedArrow,
  Scanlines,
  Scribble,
  Sparkle,
  Sticker,
  clamp,
  fitSize,
  fontOf,
  fullImg,
  pop,
  prog,
  shakeAt,
  textColorStyle,
  tornPolygon,
  useSeg,
  wordFrames,
} from "../fx";

const EXT: Record<string, string> = { green: "#2c4a00", red: "#6b0b10", white: "#3a3a3a", black: "rgba(0,0,0,0.16)", yellow: "#7a5c00", blue: "#0e1f80", gold: "#6b4500" };

/* ---------- Kinetic Typography ---------- */
export const Kin: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, words, dur } = useSeg();
  const disp: string[] = spec.w;
  const fkey = spec.f ?? "archivo";
  const ff = fontOf(fkey);
  const layout = spec.layout ?? "stack";
  const lines = layout === "line" ? [disp.join(" ")] : disp;
  const base = fkey === "anton" ? 290 : 240;
  const size = fitSize(lines, fkey === "gold" ? "gold" : fkey, base * (spec.size ?? 1), spec.person ? 920 : 990);
  const frames = wordFrames(disp, words, dur);
  const lastAt = frames[frames.length - 1] ?? 0;
  const person = cut(spec.person);
  const obj: string | null = spec.obj ?? null;
  const bgIsLight = ["paper", "yellow", "white", "green"].includes(spec.bg ?? "");
  const textCol = spec.c === "white" && bgIsLight ? "black" : spec.c;
  const shake = spec.shake ? shakeAt(frame, lastAt, 22, 12) : "none";
  const tilt = interpolate(frame, [0, dur], [6, 0], { extrapolateRight: "clamp" });
  const subAt = Math.min(dur - 10, lastAt + 6);
  const blockTop = person ? 160 : obj ? 260 : spec.sub ? 0 : 0;

  const renderWord = (wd: string, i: number) => {
    const at = frames[i];
    const L = 9;
    const p = prog(frame, at, L, Easing.out(Easing.back(1.7)));
    const pl = prog(frame, at, L, Easing.out(Easing.cubic));
    if (frame < at) return <span key={i} style={{ opacity: 0 }}>{wd} </span>;
    const v = frame - at < L ? Math.abs(prog(frame + 1, at, L, Easing.out(Easing.cubic)) - pl) * 260 : 0;
    const st = v > 25 ? 20 : v > 12 ? 10 : v > 4 ? 4 : 0;
    const float = Math.sin((frame - at) / 11 + i * 1.7) * 4;
    const fromDir = i % 2 === 0 ? 1 : -1;
    return (
      <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.12em 0.04em", margin: "-0.12em -0.04em", verticalAlign: "top" }}>
        <span
          style={{
            display: "inline-block",
            position: "relative",
            transform: `translateY(${(1 - p) * 115 * fromDir}%) rotate(${(1 - pl) * 5 * fromDir}deg) translateY(${float}px)`,
            filter: st ? `url(#vblur${st})` : "none",
            textShadow: textCol === "gold" ? undefined : extrude(EXT[textCol ?? "white"] ?? "#2a2a2a", bgIsLight ? 4 : 9),
            ...(textCol === "gold" ? textColorStyle("gold") : {}),
          }}
        >
          {wd}
          {spec.strike === i && <StrikeLine at={at + 8} />}
        </span>
      </span>
    );
  };

  return (
    <AbsoluteFill>
      <Bg bg={spec.bg ?? "black"} />
      <AbsoluteFill style={{ transform: shake }}>
        <AbsoluteFill
          style={{
            justifyContent: person || obj ? "flex-start" : "center",
            alignItems: "center",
            paddingTop: person ? 230 : obj ? 330 : blockTop,
            perspective: 1200,
          }}
        >
          <div
            style={{
              fontFamily: ff,
              fontSize: size,
              lineHeight: fkey === "anton" ? 0.98 : 0.95,
              textAlign: "center",
              textTransform: "uppercase",
              letterSpacing: fkey === "anton" ? 1 : -2,
              transform: `rotateX(${tilt}deg)`,
              ...(textCol === "gold" ? {} : textColorStyle(textCol)),
              textShadow: bgIsLight || textCol === "gold" ? undefined : "0 10px 40px rgba(0,0,0,0.35)",
            }}
          >
            {layout === "line"
              ? disp.map((d, i) => renderWord(d + (i < disp.length - 1 ? " " : ""), i))
              : disp.map((d, i) => (
                  <div key={i} style={{ position: "relative" }}>
                    {renderWord(d, i)}
                  </div>
                ))}
          </div>
          {spec.sub && !person && (
            <div
              style={{
                marginTop: 40,
                fontFamily: FONT.inter,
                fontWeight: 600,
                fontSize: 58,
                color: bgIsLight ? "#222" : "#f2f2f2",
                opacity: prog(frame, subAt, 8),
                transform: `translateY(${(1 - prog(frame, subAt, 8)) * 20}px)`,
                letterSpacing: -1,
              }}
            >
              {spec.sub}
            </div>
          )}
        </AbsoluteFill>
        {obj && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", justifyContent: "center" }}>
            <Prop
              id={obj}
              width={680}
              style={{
                transform: `translateY(${(1 - pop(frame, 3, 12)) * 500 + Math.sin(frame / 12) * 10}px) rotate(${Math.sin(frame / 20) * 3}deg)`,
              }}
            />
            <Sparkle x={760} y={60} at={14} />
          </div>
        )}
        {person && (
          <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
            <CutImg
              src={person}
              style={{
                height: 1250,
                maxWidth: 1080,
                objectFit: "contain",
                objectPosition: "bottom",
                transform: `translateY(${(1 - prog(frame, 0, 14)) * 300}px) scale(${1 + frame * 0.0009})`,
                filter: spec.bg === "red" ? "grayscale(1) contrast(1.15) drop-shadow(0 30px 50px rgba(0,0,0,0.5))" : "drop-shadow(0 30px 50px rgba(0,0,0,0.5))",
              }}
            />
          </AbsoluteFill>
        )}
        {person && spec.sub && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1580 }}>
            <Sticker text={spec.sub} at={subAt} y={0} />
          </div>
        )}
        {spec.crack && <Crack at={lastAt + 10} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const StrikeLine: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 8);
  return (
    <div
      style={{
        position: "absolute",
        left: "-4%",
        top: "48%",
        height: "0.12em",
        width: `${p * 108}%`,
        background: C.red,
        transform: "rotate(-4deg)",
        borderRadius: 8,
      }}
    />
  );
};

const Crack: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 10);
  if (frame < at) return null;
  const paths = [
    "M540 600 L520 760 L580 860 L540 1000 L600 1140 L560 1300",
    "M520 760 L380 820 L300 960",
    "M580 860 L720 900 L820 1040",
    "M540 1000 L440 1080",
    "M600 1140 L760 1220",
  ];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#0b0b0b" strokeWidth={10 - i} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - clamp(p * 1.3 - i * 0.1)} />
      ))}
    </svg>
  );
};

/* ---------- Großer Zähler ---------- */
const fmt = (v: number, dec: number, plain?: boolean) => {
  const s = Math.abs(v).toFixed(dec);
  const [a, b] = s.split(".");
  const ai = plain ? a : a.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (v < 0 ? "−" : "") + ai + (b ? "," + b : "");
};

export const Num: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const T = Math.min(Math.max(16, dur * 0.55), 40);
  const p = prog(frame, 2, T, Easing.out(Easing.quad));
  const v = interpolate(p, [0, 1], [Number(spec.from ?? 0), Number(spec.to)]);
  const text = `${spec.pre ?? ""}${fmt(v, spec.dec ?? 0, spec.plain)}${spec.suf ?? ""}`;
  const finalText = `${spec.pre ?? ""}${fmt(spec.to, spec.dec ?? 0, spec.plain)}${spec.suf ?? ""}`;
  const light = ["paper", "yellow", "white"].includes(spec.bg);
  const color = spec.tc ? col(spec.tc) : spec.c === "white" && light ? "#111" : col(spec.c);
  const size = Math.min(400 * (spec.size ?? 1), 1000 / (finalText.length * 0.6));
  const landed = 2 + T;
  const shake = spec.shake || (spec.c === "red" && Math.abs(spec.to) >= 10) ? shakeAt(frame, landed, 26, 12) : "none";
  const punch = 1 + 0.08 * Math.exp(-Math.max(0, frame - landed) / 4) * (frame >= landed ? 1 : 0);
  const person = cut(spec.person);
  const obj: string | null = spec.obj ?? null;
  const labelP = prog(frame, 4, 10);
  const burn = spec.burn ? prog(frame, landed, 30) : 0;
  return (
    <AbsoluteFill>
      <Bg bg={spec.bg ?? "black"} />
      <AbsoluteFill style={{ transform: shake }}>
        {person && (
          <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
            <CutImg src={person} style={{ height: 1150, objectFit: "contain", filter: "grayscale(1) contrast(1.1) drop-shadow(0 30px 50px rgba(0,0,0,.5))", transform: `translateY(${(1 - prog(frame, 0, 14)) * 300}px)` }} />
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{ justifyContent: person ? "flex-start" : obj ? "flex-start" : "center", alignItems: "center", paddingTop: person ? 260 : obj ? 430 : 0 }}>
          {spec.label && (
            <div style={{ fontFamily: FONT.inter, fontWeight: 700, fontSize: 56, color: light ? "#333" : "#ddd", opacity: labelP, marginBottom: 10, letterSpacing: -1, textTransform: "none" }}>
              {spec.label}
            </div>
          )}
          <div style={{ position: "relative", width: 0, height: 0 }}>
            <Burst at={landed} color={color} y={size * 0.55} />
          </div>
          <div
            style={{
              fontFamily: FONT.archivo,
              fontSize: size,
              color,
              transform: `scale(${punch})`,
              letterSpacing: -4,
              lineHeight: 1,
              textShadow: [
                frame >= landed && frame < landed + 7 ? `${(1 - (frame - landed) / 7) * 16}px 0 rgba(255,0,70,0.85), ${-(1 - (frame - landed) / 7) * 16}px 0 rgba(0,220,255,0.85)` : null,
                light ? extrude("rgba(0,0,0,0.18)", 5) : extrude(EXT[spec.c] ?? "#2a2a2a", 10),
                light ? null : `0 0 70px ${color}66`,
              ]
                .filter(Boolean)
                .join(", "),
              whiteSpace: "nowrap",
            }}
          >
            {text}
          </div>
          {spec.sub2 && (
            <div style={{ marginTop: 26, opacity: prog(frame, landed, 8) }}>
              <span style={{ background: C.yellow, color: "#111", fontFamily: FONT.inter, fontWeight: 800, fontSize: 64, padding: "8px 26px", borderRadius: 8 }}>{spec.sub2}</span>
            </div>
          )}
        </AbsoluteFill>
        {obj && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 980, display: "flex", justifyContent: "center" }}>
            <Prop
              id={obj}
              width={680}
              style={{
                opacity: 1 - burn,
                filter: burn ? `blur(${burn * 18}px) sepia(${burn}) saturate(3) hue-rotate(-30deg) drop-shadow(0 30px 40px rgba(0,0,0,.5))` : "drop-shadow(0 30px 40px rgba(0,0,0,.5))",
                transform: `translateY(${(1 - pop(frame, 4, 12)) * 600 + Math.sin(frame / 10) * 8 - burn * 120}px) scale(${1 - burn * 0.2})`,
              }}
            />
            {!spec.burn && <Sparkle x={780} y={60} at={landed} />}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Foto mit Ken Burns, Duotone, Headline, Sticker ---------- */
export const Photo: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur, plated } = useSeg();
  const p = plated ? null : img(spec.img);
  const kb = spec.kb ?? "in";
  const t = frame / Math.max(1, dur);
  const s = kb === "out" ? 1.22 - t * 0.14 : 1.06 + t * 0.14;
  const x = kb === "left" ? 40 - t * 80 : kb === "right" ? -40 + t * 80 : 0;
  const filt = spec.bw || spec.duo ? "grayscale(1) contrast(1.25) brightness(0.95)" : "contrast(1.08) saturate(1.05)";
  const redFlash = spec.duo === "red" ? interpolate(frame, [0, 3, 10, Math.max(11, dur - 1)], [0.9, 0.75, 0.55, 0.5], { extrapolateRight: "clamp" }) : 0;
  const topText: string | undefined = spec.top;
  const topWords = topText ? topText.split(" ") : [];
  return (
    <AbsoluteFill>
      {plated ? null : p ? <Img src={staticFile(p)} style={{ ...fullImg, objectPosition: spec.pos ?? "50% 30%", transform: `scale(${s}) translateX(${x}px)`, filter: filt }} /> : <Footage tone="black" dim={1.4} />}
      {!plated && spec.duo === "red" && <AbsoluteFill style={{ background: C.red, mixBlendMode: "multiply", opacity: redFlash }} />}
      {!plated && spec.duo === "green" && <AbsoluteFill style={{ background: C.green, mixBlendMode: "multiply", opacity: 0.55 }} />}
      {!plated && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />}
      {topText && (
        <div style={{ position: "absolute", top: 150, left: 40, right: 40, textAlign: "center", lineHeight: 0.92 }}>
          {topWords.map((w, i) => {
            const at = 3 + i * 5;
            const pp = pop(frame, at, 7);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: 24,
                  fontFamily: FONT.archivo,
                  fontSize: Math.min(200, 980 / (Math.max(...topWords.map((x) => x.length)) * 0.8)),
                  color: col(spec.topC ?? "red"),
                  transform: `scale(${pp})`,
                  textShadow: "0 10px 30px rgba(0,0,0,0.35)",
                  textTransform: "uppercase",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      )}
      {spec.sticker && <Sticker text={spec.sticker} at={topText ? 14 : 8} y={1240} color={spec.stickerC ?? "yellow"} />}
    </AbsoluteFill>
  );
};

/* ---------- Foto im gerissenen Papier auf Holz ---------- */
export const Torn: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur, i } = useSeg();
  const p = img(spec.img);
  const inP = prog(frame, 0, 12, Easing.out(Easing.back(1.2)));
  const poly = tornPolygon(`t${i}`, 2.4);
  const poly2 = tornPolygon(`t${i}`, 2.0);
  const cam = 1 + (frame / Math.max(1, dur)) * 0.08;
  const hasTitle = !!spec.title;
  return (
    <AbsoluteFill>
      <Bg bg={spec.bg ?? "wood"} />
      <AbsoluteFill style={{ transform: `scale(${cam})` }}>
        <div
          style={{
            position: "absolute",
            left: 130,
            top: hasTitle ? 560 : 360,
            width: 820,
            height: 1020,
            transform: `translateY(${(1 - inP) * 260}px) rotate(${interpolate(inP, [0, 1], [-10, -3])}deg) scale(${interpolate(inP, [0, 1], [0.8, 1])})`,
            filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.6))",
          }}
        >
          <div style={{ position: "absolute", inset: -22, background: "#f1ede4", clipPath: poly2 }} />
          <div style={{ position: "absolute", inset: 0, clipPath: poly, overflow: "hidden", background: "#222" }}>
            {p && <Img src={staticFile(p)} style={{ ...fullImg, objectPosition: "50% 25%", filter: "contrast(1.08)" }} />}
          </div>
        </div>
        {hasTitle && (
          <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center" }}>
            <div
              style={{
                fontFamily: FONT.archivo,
                fontSize: Math.min(230, 960 / (spec.title.length * 0.8)),
                color: "#F4F1EA",
                letterSpacing: -2,
                transform: `rotate(-4deg) scale(${pop(frame, 6, 8)})`,
                textShadow: "0 12px 30px rgba(0,0,0,0.5)",
              }}
            >
              {spec.title}
            </div>
            <Scribble at={16} width={Math.min(1000, spec.title.length * 120)} y={-10} seed={i} />
          </div>
        )}
        {spec.label && <DottedArrow at={10} x={560} y={hasTitle ? 1480 : 1350} text={spec.label} flip={false} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Footage mit Grain, Untertitel und Chip ---------- */
export const Vid: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur, i, plated } = useSeg();
  const p = plated ? null : vid(spec.v);
  const s = 1.08 + (frame / Math.max(1, dur)) * 0.1;
  const capWords: string[] = (spec.cap ?? "").split(" ").filter(Boolean);
  const start = Math.floor(random(`vs${i}`) * 3 * 30);
  return (
    <AbsoluteFill>
      {plated ? null : p ? (
        <OffthreadVideo
          muted
          src={staticFile(p)}
          trimBefore={start}
          style={{ ...fullImg, transform: `scale(${s})`, filter: spec.bw ? "grayscale(1) contrast(1.3) brightness(0.8)" : "contrast(1.12) saturate(0.9) brightness(0.85)" }}
        />
      ) : (
        <Bg bg="black" />
      )}
      {!plated && spec.tint && <AbsoluteFill style={{ background: col(spec.tint), mixBlendMode: "multiply", opacity: 0.6 }} />}
      {!plated && <Scanlines o={0.1} />}
      {!plated && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7) 100%)" }} />}
      {capWords.length > 0 && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1390, textAlign: "center" }}>
          <div style={{ fontFamily: FONT.inter, fontWeight: 600, fontSize: 64, color: "#fff", letterSpacing: -1, lineHeight: 1.12, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>
            {capWords.map((w, k) => {
              const wp = prog(frame, 4 + k * 3, 6);
              return (
                <span key={k} style={{ opacity: wp, filter: wp < 1 ? `blur(${(1 - wp) * 8}px)` : "none", display: "inline-block", marginRight: "0.26em" }}>
                  {w}
                </span>
              );
            })}
          </div>
          {spec.chip && (
            <div style={{ marginTop: 26, display: "flex", justifyContent: "center", opacity: prog(frame, 10, 8) }}>
              <div style={{ border: "2px solid rgba(255,255,255,0.8)", background: "rgba(255,255,255,0.12)", padding: "6px 22px", borderRadius: 6, fontFamily: FONT.inter, fontWeight: 600, fontSize: 34, color: "#fff", minWidth: 220, textAlign: "left" }}>
                {spec.chip}
              </div>
            </div>
          )}
        </div>
      )}
      {spec.sticker && <Sticker text={spec.sticker} at={8} y={1200} />}
    </AbsoluteFill>
  );
};

/* ---------- Echo-Text ("< here's what nobody says >") ---------- */
export const Echo: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const big: string = spec.big;
  const rows = 9;
  const size = Math.min(230, 1500 / (big.length * 0.62));
  const center = prog(frame, Math.min(dur * 0.45, 30), 8);
  const smallWords = (spec.small ?? "").split(" ");
  const accent = spec.c === "red" ? C.red : C.green;
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <Footage tone="black" dim={0.55} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(10,10,10,0.35) 0%, rgba(5,5,5,0.85) 80%)" }} />
      {new Array(rows).fill(0).map((_, r) => {
        const d = r - Math.floor(rows / 2);
        if (d === 0) return null;
        const dir = r % 2 ? 1 : -1;
        const x = dir * (frame * 6 + r * 90) - 200;
        const op = interpolate(Math.abs(d), [1, 4], [0.5, 0.12]);
        const bl = Math.abs(d) * 3.5;
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              top: 960 + d * size * 0.95 - size / 2,
              left: x % 400,
              whiteSpace: "nowrap",
              fontFamily: FONT.inter,
              fontWeight: 900,
              fontSize: size,
              color: "#bdbdbd",
              opacity: op * prog(frame, 0, 10),
              filter: `blur(${bl}px)`,
              letterSpacing: -4,
            }}
          >
            {`${big} ${big} ${big} ${big}`}
          </div>
        );
      })}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ position: "relative", fontFamily: FONT.inter, fontWeight: 500, fontSize: 64, color: "#fff", letterSpacing: -1, opacity: 1 - center * 0.85, transform: `scale(${1 - center * 0.2})` }}>
          <span style={{ opacity: 0.9 }}>{"< "}</span>
          {smallWords.map((w: string, k: number) => {
            const wp = prog(frame, 2 + k * 3, 5);
            return (
              <span key={k} style={{ opacity: wp, marginRight: "0.22em", display: "inline-block" }}>
                {w}
              </span>
            );
          })}
          <span style={{ opacity: prog(frame, 2 + smallWords.length * 3, 4) }}>{">"}</span>
          <svg width={520} height={40} style={{ position: "absolute", left: "50%", marginLeft: -200, top: 74, overflow: "visible" }}>
            <path
              d="M 0 20 C 120 6, 260 30, 420 12"
              stroke={accent}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - prog(frame, 8, 12)}
              style={{ filter: `drop-shadow(0 0 10px ${accent})` }}
            />
          </svg>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONT.inter,
            fontWeight: 900,
            fontSize: size,
            color: spec.c === "red" ? C.red : "#fff",
            letterSpacing: -4,
            opacity: center,
            transform: `scale(${interpolate(center, [0, 1], [1.6, 1])})`,
            filter: center < 1 ? `blur(${(1 - center) * 20}px)` : "none",
            textShadow: "0 0 50px rgba(0,0,0,0.8)",
            whiteSpace: "nowrap",
          }}
        >
          {big}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Sonnenstrahlen + Kreis (+ Uhr) ---------- */
export const Sun: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const rayCol = spec.c === "red" ? C.red : C.yellow;
  const rot = frame * 0.6;
  const circP = pop(frame, 0, 10);
  const clockAt = spec.clock ? Math.max(14, dur * 0.55) : 99999;
  const clockP = prog(frame, clockAt, 10);
  const l1: string[] = (spec.l1 ?? "").split(" ");
  const l2: string[] = (spec.l2 ?? "").split(" ");
  const maxLen = Math.max(spec.l1?.length ?? 0, spec.l2?.length ?? 0);
  const fs1 = Math.min(120, 620 / Math.max(6, (spec.l1?.length ?? 6) * 0.5));
  const fs2 = Math.min(76, 640 / Math.max(8, (spec.l2?.length ?? 8) * 0.5));
  const R = maxLen > 22 ? 470 : 380;
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <Footage tone="black" dim={0.6} />
      {new Array(40).fill(0).map((_, k) => (
        <div key={k} style={{ position: "absolute", left: random(`st${k}`) * 1080, top: random(`sty${k}`) * 1920, width: 3, height: 3, borderRadius: 3, background: "#fff", opacity: 0.25 + random(`sto${k}`) * 0.4 }} />
      ))}
      <AbsoluteFill style={{ transform: `rotate(${rot}deg) scale(${circP})` }}>
        {new Array(8).fill(0).map((_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 540 - 90,
              top: 960,
              width: 180,
              height: 1400,
              background: rayCol,
              transformOrigin: "50% 0%",
              transform: `rotate(${k * 45 + 22}deg)`,
              clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)",
              filter: "blur(1.5px)",
            }}
          />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: R * 2,
            height: R * 2,
            borderRadius: "50%",
            background: rayCol,
            transform: `scale(${circP})`,
            boxShadow: clockP > 0 ? `0 0 0 ${18 * clockP}px #2b2b2b` : undefined,
            position: "relative",
          }}
        >
          {clockP > 0 && <ClockFace p={clockP} frame={frame - clockAt} R={R} />}
          <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 1 - clockP, padding: 50, textAlign: "center" }}>
            <div style={{ fontFamily: FONT.inter, fontWeight: 800, fontSize: fs1, lineHeight: 1.02, letterSpacing: -3 }}>
              {l1.map((w, k) => {
                const wp = prog(frame, 3 + k * 4, 6);
                return (
                  <span key={k} style={{ display: "inline-block", marginRight: "0.2em", opacity: wp, color: k === l1.length - 1 ? "#2236D9" : "#fff", WebkitTextStroke: k === l1.length - 1 ? "0" : "2px #1a1a1a", transform: `translateY(${(1 - wp) * 20}px)` }}>
                    {w}
                  </span>
                );
              })}
            </div>
            <div style={{ fontFamily: FONT.inter, fontWeight: 500, fontSize: fs2, color: "#1a2bb8", marginTop: 8, letterSpacing: -1 }}>
              {l2.map((w, k) => {
                const wp = prog(frame, 3 + l1.length * 4 + k * 3, 6);
                return (
                  <span key={k} style={{ display: "inline-block", marginRight: "0.22em", opacity: wp }}>
                    {w}
                  </span>
                );
              })}
            </div>
          </AbsoluteFill>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ClockFace: React.FC<{ p: number; frame: number; R: number }> = ({ p, frame, R }) => {
  const hand = (len: number, ang: number, w: number, c: string) => (
    <div style={{ position: "absolute", left: R - w / 2, top: R - len, width: w, height: len, background: c, transformOrigin: "50% 100%", transform: `rotate(${ang}deg)`, borderRadius: w }} />
  );
  return (
    <AbsoluteFill style={{ opacity: p }}>
      {new Array(12).fill(0).map((_, k) => {
        const a = ((k + 1) / 12) * Math.PI * 2;
        return (
          <div key={k} style={{ position: "absolute", left: R + Math.sin(a) * R * 0.78 - 40, top: R - Math.cos(a) * R * 0.78 - 40, width: 80, height: 80, textAlign: "center", fontFamily: FONT.inter, fontWeight: 500, fontSize: 64, color: "#3a2f00" }}>
            {k + 1}
          </div>
        );
      })}
      {hand(R * 0.55, frame * 9, 14, "#2a2a2a")}
      {hand(R * 0.72, frame * 40, 8, "#2a2a2a")}
      {hand(R * 0.78, frame * 120, 4, C.red)}
    </AbsoluteFill>
  );
};

/* ---------- Neon-Titel ---------- */
export const Neon: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec } = useSeg();
  const c = spec.c === "red" ? C.red : spec.c === "white" ? "#ffffff" : "#B7F33A";
  const flick = frame < 14 ? (random(`n${frame}`) > 0.35 ? 1 : 0.25) : 1;
  const l2Words: string[] = (spec.l2 ?? "").split(" ");
  const small = !!spec.small;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <Footage tone="black" dim={0.8} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${c}33 0%, rgba(7,7,7,0.55) 65%)` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      {spec.l1 && (
        <div style={{ fontFamily: FONT.inter, fontWeight: 900, fontSize: Math.min(170, 980 / (spec.l1.length * 0.6)), color: c, opacity: flick, letterSpacing: -4, textShadow: `0 0 12px ${c}, 0 0 40px ${c}, 0 0 90px ${c}88`, textAlign: "center" }}>
          {spec.l1}
        </div>
      )}
      <div style={{ fontFamily: FONT.inter, fontWeight: small ? 600 : 500, fontSize: small ? 72 : 60, color: "#f2f2f2", marginTop: 20, letterSpacing: -1, textShadow: small ? `0 0 24px ${c}` : "none" }}>
        {l2Words.map((w, k) => {
          const wp = prog(frame, (spec.l1 ? 10 : 2) + k * 3, 6);
          return (
            <span key={k} style={{ opacity: wp, display: "inline-block", marginRight: "0.24em", filter: wp < 1 ? `blur(${(1 - wp) * 8}px)` : "none" }}>
              {w}
            </span>
          );
        })}
      </div>
      {small && (
        <svg width={600} height={40} style={{ marginTop: 10 }}>
          <path d="M 20 20 C 160 4, 340 34, 580 14" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - prog(frame, 12, 14)} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />
        </svg>
      )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Himmel + Gebäude + Globus ("THE MOST VALUABLE COMPANY ON EARTH") ---------- */
export const Sky: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur, words } = useSeg();
  const disp: string[] = spec.l.split(" ");
  const frames = wordFrames(disp, words, dur, 0.5);
  const bld = cut(spec.obj);
  const globe = !!spec.globe;
  const rise = prog(frame, 4, 22, Easing.out(Easing.cubic));
  const lines: string[][] = [];
  disp.forEach((w) => {
    const cur = lines[lines.length - 1];
    if (cur && cur.length === 1 && cur[0].length <= 3 && (cur[0] + " " + w).length <= 9) cur.push(w);
    else lines.push([w]);
  });
  const maxLine = Math.max(...lines.map((l) => l.join(" ").length));
  let idx = -1;
  return (
    <AbsoluteFill>
      <Bg bg="sky" />
      {!useSeg().plated && <SkyFootage />}
      <div style={{ position: "absolute", top: 150, left: 40, right: 40, textAlign: "center", lineHeight: 1.05 }}>
        {lines.map((ln, li) => (
          <div key={li}>
            {ln.map((w) => {
              idx++;
              const at = frames[idx];
              const wp = prog(frame, at, 7);
              return (
                <span
                  key={idx}
                  style={{
                    display: "inline-block",
                    marginRight: 18,
                    fontFamily: FONT.archivo,
                    fontSize: Math.min(150, 900 / (maxLine * 0.8)),
                    opacity: wp,
                    transform: `translateY(${(1 - wp) * 20}px) scale(${interpolate(wp, [0, 1], [1.3, 1])})`,
                    filter: wp < 1 ? `blur(${(1 - wp) * 10}px)` : "none",
                    ...textColorStyle("gold"),
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      {globe && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `translateY(${(1 - rise) * 700}px)` }}>
            <Globe size={820} />
          </div>
        </div>
      )}
      {bld ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: globe ? 720 : 900, display: "flex", justifyContent: "center" }}>
          <CutImg src={bld} style={{ width: 700, maxHeight: 560, objectFit: "contain", transform: `translateY(${(1 - rise) * 900}px)` }} />
        </div>
      ) : spec.obj ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", transform: `translateY(${(1 - prog(frame, 8, 16, Easing.out(Easing.back(1.4)))) * 900}px)` }}>
          <Wordmark3D size={200} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- Schlussfrage ---------- */
export const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, words, dur } = useSeg();
  const w1: string[] = spec.l1.split(" ");
  const w2: string[] = spec.l2.split(" ");
  const all = [...w1, ...w2];
  const fr = wordFrames(all, words, dur, 0.7);
  const money = true;
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <Footage tone="black" dim={0.6} />
      <div style={{ position: "absolute", top: 640, left: 60, right: 60, textAlign: "center", fontFamily: FONT.inter, color: "#f4f4f4", letterSpacing: -2 }}>
        <div style={{ fontWeight: 700, fontSize: 84, lineHeight: 1.1 }}>
          {w1.map((w, k) => (
            <span key={k} style={{ display: "inline-block", marginRight: "0.22em", opacity: prog(frame, fr[k], 6), filter: frame < fr[k] + 6 ? `blur(${(1 - prog(frame, fr[k], 6)) * 10}px)` : "none" }}>
              {w}
            </span>
          ))}
        </div>
        <div style={{ fontWeight: 500, fontSize: 70, lineHeight: 1.15, marginTop: 14 }}>
          {w2.map((w, k) => (
            <span key={k} style={{ display: "inline-block", marginRight: "0.22em", opacity: prog(frame, fr[w1.length + k], 6), color: w.startsWith("vertraut") ? C.green : undefined }}>
              {w}
            </span>
          ))}
        </div>
      </div>
      {money && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center", filter: "blur(2px) grayscale(0.7)", opacity: 0.85 }}>
          <Prop id="money_stack" width={820} style={{ transform: `translateY(${(1 - prog(frame, 4, 20)) * 500}px)` }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- Abspann ---------- */
export const End: React.FC = () => {
  const frame = useCurrentFrame();
  const { spec, dur } = useSeg();
  const out = interpolate(frame, [dur - 20, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <Footage tone="black" dim={0.5} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${C.green}33 0%, rgba(5,5,5,0.6) 65%)` }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: FONT.inter, fontWeight: 900, fontSize: 96, color: "#B7F33A", whiteSpace: "nowrap", letterSpacing: -4, textShadow: `0 0 14px ${C.green}, 0 0 50px ${C.green}` }}>{spec.l1}</div>
      <div style={{ fontFamily: FONT.inter, fontWeight: 600, fontSize: 44, color: "#eee", marginTop: 30, opacity: prog(frame, 8, 10) }}>{spec.l2}</div>
      <div style={{ fontFamily: FONT.inter, fontWeight: 500, fontSize: 30, color: "#999", marginTop: 26, maxWidth: 860, textAlign: "center", lineHeight: 1.4, opacity: prog(frame, 14, 10) }}>{spec.l3}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Echter Wolkenhimmel aus Footage, blau gegradet */
const SkyFootage: React.FC = () => {
  const frame = useCurrentFrame();
  const p = vid("sky");
  if (!p) return <Clouds seed={3} />;
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile(p)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.55) contrast(1.1) saturate(1.4)", transform: `scale(${1.15 + frame * 0.0015})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0f5fd6 0%, #3a8ff0 50%, #8fc6f7 100%)", mixBlendMode: "color", opacity: 0.85 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,80,200,0.35) 0%, rgba(255,255,255,0) 60%)" }} />
    </AbsoluteFill>
  );
};
