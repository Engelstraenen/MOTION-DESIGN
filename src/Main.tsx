import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { CHAPTERS, FPS, SEGMENTS, TOTAL_FRAMES, type Segment } from "./timeline";
import { BlurDefs, Grain, LightLeak, SegCtx } from "./fx";
import { FX_LEN, Trans, type Fx } from "./trans";
import { BackgroundTrack } from "./plates";
import { music, sfx, sfxVariants } from "./media";
import { Echo, End, Final, Kin, Neon, Num, Photo, Sky, Sun, Torn, Vid } from "./scenes/A";
import { Chart, DateScene, Head, List, Loop, MapScene, Memo, Post, Quote, Rank, Stamps, Vs, Weeks } from "./scenes/B";

const SCENES: Record<string, React.FC> = {
  kin: Kin, num: Num, photo: Photo, torn: Torn, vid: Vid, echo: Echo, sun: Sun, neon: Neon, sky: Sky, final: Final, end: End,
  chart: Chart, head: Head, quote: Quote, map: MapScene, date: DateScene, stamps: Stamps, vs: Vs, rank: Rank, memo: Memo, post: Post, loop: Loop, list: List, weeks: Weeks,
};

/* Übergang an jeder Schnittkante wählen (abhängig von der eingehenden Szene) */
const fxAt = (k: number): Fx => {
  if (k <= 0 || k >= SEGMENTS.length) return "cut";
  const nx = SEGMENTS[k];
  const pv = SEGMENTS[k - 1];
  if (nx.spec.fx === "cut") return "cut";
  if (nx.chapter !== pv.chapter) return "block";
  const cyc: Fx[] = ["push", "zoom", "pushUp", "whip", "spin", "pushR"];
  switch (nx.spec.t) {
    case "num":
      return nx.spec.shake || Math.abs(nx.spec.to) >= 9 ? "zoom" : cyc[k % cyc.length];
    case "echo":
      return "zoom";
    case "sun":
      return "iris";
    case "chart":
      return "pushUp";
    case "torn":
      return "pushDown";
    case "head":
    case "memo":
    case "post":
    case "date":
      return k % 2 ? "block" : "pushUp";
    case "kin":
      return nx.spec.bg === "red" ? "whip" : cyc[k % cyc.length];
    case "neon":
    case "final":
    case "end":
      return "zoom";
    default:
      return cyc[k % cyc.length];
  }
};
const FXS: Fx[] = SEGMENTS.map((_, k) => fxAt(k));

/* ---------- Sound-Design ---------- */
const pick = (prefix: string, i: number) => {
  const v = sfxVariants(prefix);
  return v.length ? v[i % v.length] : null;
};
const sfxFor = (s: Segment): { src: string; vol: number; at?: number }[] => {
  const out: { src: string | null; vol: number; at?: number }[] = [];
  const t = s.spec.t;
  const w = pick(s.i % 2 ? "whoosh" : "swoosh", s.i) ?? pick("whoosh", s.i);
  const big = (t === "num" && (Math.abs(s.spec.to) >= 9 || s.spec.shake)) || s.spec.shake;
  if (["kin", "echo", "sun", "sky", "chart", "vs", "rank", "list", "weeks", "map", "photo", "vid", "quote", "loop", "head", "post", "memo", "date"].includes(t)) out.push({ src: w, vol: 0.32 });
  if (t === "num") out.push({ src: w, vol: 0.3 }, { src: big ? pick("impact", s.i) : pick("pop", s.i), vol: big ? 0.5 : 0.35, at: 20 });
  if (t === "torn") out.push({ src: pick("paper", s.i) ?? w, vol: 0.5 });
  if (t === "stamps") out.push({ src: pick("stamp", 0) ?? pick("impact", s.i), vol: 0.5, at: 2 });
  if (t === "photo" && s.spec.duo === "red") out.push({ src: pick("impact", s.i + 1), vol: 0.45 });
  if (t === "photo" && !s.spec.duo) out.push({ src: sfx("camera_shutter"), vol: 0.25, at: 2 });
  if (t === "echo") out.push({ src: pick("glitch", s.i), vol: 0.3 });
  if (t === "neon") out.push({ src: pick("glitch", s.i), vol: 0.25 }, { src: pick("riser", s.i), vol: 0.25 });
  if (t === "sun" && s.spec.clock) out.push({ src: sfx("clock_tick"), vol: 0.35, at: 16 });
  if (t === "memo") out.push({ src: sfx("typewriter"), vol: 0.35, at: 4 });
  if (t === "post") out.push({ src: sfx("notification"), vol: 0.4, at: 6 });
  if (t === "map") out.push({ src: pick("pop", s.i), vol: 0.3, at: 8 });
  if (t === "date") out.push({ src: pick("impact", s.i), vol: 0.35, at: 6 });
  if (t === "kin" && s.spec.bg === "red") out.push({ src: pick("impact", s.i), vol: 0.35 });
  if (t === "sticker" || s.spec.sticker) out.push({ src: pick("pop", s.i + 1), vol: 0.3, at: 9 });
  if (t === "final") out.push({ src: pick("impact", 0), vol: 0.35 });
  return out.filter((x) => x.src) as { src: string; vol: number; at?: number }[];
};

const MUSIC_KEYS: Record<string, string[]> = {
  tense: ["tense", "suspense", "thriller", "dark"],
  drive: ["drive", "tech", "doc", "hip", "beat", "electro"],
  dark: ["dark", "drama", "piano", "emotional", "cinematic"],
  rise: ["rise", "uplift", "energ", "epic", "comeback"],
};
const musicFor = (key: string, idx: number) => {
  const all = music();
  if (!all.length) return null;
  const m = all.find((p) => MUSIC_KEYS[key]?.some((k) => p.toLowerCase().includes(k)));
  return m ?? all[idx % all.length];
};

const MusicBed: React.FC = () => {
  // zusammenhängende Kapitel mit gleicher Stimmung zu einem Block zusammenfassen
  const blocks: { key: string; from: number; to: number }[] = [];
  CHAPTERS.forEach((c, k) => {
    const from = Math.round((k === 0 ? 0 : c.offset - 0.3) * FPS);
    const to = k + 1 < CHAPTERS.length ? Math.round((CHAPTERS[k + 1].offset - 0.3) * FPS) : TOTAL_FRAMES;
    const last = blocks[blocks.length - 1];
    if (last && last.key === c.music) last.to = to;
    else blocks.push({ key: c.music, from, to });
  });
  return (
    <>
      {blocks.map((b, k) => {
        const src = musicFor(b.key, k);
        if (!src) return null;
        const len = b.to - b.from + 24;
        return (
          <Sequence key={k} from={b.from} durationInFrames={len}>
            <Audio
              src={staticFile(src)}
              loop
              volume={(f) => interpolate(f, [0, 18, len - 30, len], [0, 0.13, 0.13, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (k === 0 ? 1.15 : 1)}
            />
          </Sequence>
        );
      })}
    </>
  );
};

export const Main: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <BlurDefs />
      <BackgroundTrack />
      {SEGMENTS.map((s) => {
        const Scene = SCENES[s.spec.t] ?? Kin;
        return (
          <Sequence key={s.i} from={s.from} durationInFrames={s.dur + FX_LEN[FXS[s.i + 1] ?? "cut"]} premountFor={20}>
            <SegCtx.Provider value={{ dur: s.dur, words: s.words, spec: s.spec, i: s.i, ctx: s.ctx, plated: true }}>
              <Trans inFx={FXS[s.i]} outFx={FXS[s.i + 1] ?? "cut"} inT={FX_LEN[FXS[s.i]]} outT={FX_LEN[FXS[s.i + 1] ?? "cut"]} dur={s.dur} seed={s.i} still={s.spec.t === "chart"}>
                <Scene />
              </Trans>
            </SegCtx.Provider>
          </Sequence>
        );
      })}
      {SEGMENTS.filter((s, k) => s.spec.leak || (k > 0 && SEGMENTS[k - 1].chapter !== s.chapter)).map((s) => (
        <Sequence key={`leak${s.i}`} from={Math.max(0, s.from - 8)} durationInFrames={30}>
          <LightLeak len={30} hue={s.i % 3 === 0 ? 0 : s.i % 3 === 1 ? -20 : 25} />
        </Sequence>
      ))}
      <Grain />
      {CHAPTERS.map((c) => (
        <Sequence key={c.id} from={Math.round(c.offset * FPS)} durationInFrames={Math.ceil((c.duration + 0.5) * FPS)}>
          <Audio src={staticFile(c.file)} volume={1} />
        </Sequence>
      ))}
      <MusicBed />
      {SEGMENTS.flatMap((s) =>
        sfxFor(s).map((x, k) => (
          <Sequence key={`${s.i}-${k}`} from={s.from + (x.at ?? 0)} durationInFrames={Math.min(90, Math.max(20, s.dur))}>
            <Audio src={staticFile(x.src)} volume={x.vol} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};
