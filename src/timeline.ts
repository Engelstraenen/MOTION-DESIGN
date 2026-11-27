import script from "./script.json";
import timing from "./data/timing.json";
import { has as _has } from "./media";

export const FPS = 30;
const LEAD = 0.1; // Schnitt leicht vor dem Wort

export type Word = { w: string; f: number }; // f = Frame relativ zum Segmentstart
export type Spec = { t: string; [k: string]: any };
export type Segment = {
  i: number;
  from: number;
  dur: number;
  spec: Spec;
  words: Word[];
  chapter: string;
  music: string;
  beatText: string;
  ctx?: string;
};

type Timing = {
  chapters: { id: string; file: string; offset: number; duration: number; beats: { words: { w: string; t: number }[] }[] }[];
  total: number;
};

const T = timing as Timing;
const S = script as { id: string; music: string; beats: { say: string; v: Spec[] }[] }[];

export const TOTAL_FRAMES = Math.ceil(T.total * FPS);
export const CHAPTERS = T.chapters.map((c, i) => ({ ...c, music: S[i].music }));

function build(): Segment[] {
  const raw: { start: number; spec: Spec; chapter: string; music: string; beatText: string }[] = [];
  const allWords: { w: string; t: number }[] = [];
  S.forEach((ch, ci) => {
    const tc = T.chapters[ci];
    ch.beats.forEach((b, bi) => {
      const words = tc.beats[bi].words.map((w) => ({ w: w.w, t: w.t + tc.offset }));
      allWords.push(...words);
      b.v.forEach((spec, vi) => {
        const at = spec.at ?? 0;
        const wt = words[Math.min(at, words.length - 1)]?.t ?? tc.offset;
        let start = wt - LEAD;
        if (ci === 0 && bi === 0 && vi === 0) start = 0;
        raw.push({ start, spec, chapter: ch.id, music: ch.music, beatText: b.say });
      });
    });
  });
  raw.sort((a, b) => a.start - b.start);
  const segs: Segment[] = [];
  raw.forEach((r, i) => {
    const from = Math.max(0, Math.round(r.start * FPS));
    const nextStart = i + 1 < raw.length ? Math.round(raw[i + 1].start * FPS) : TOTAL_FRAMES;
    const dur = Math.max(6, nextStart - from);
    const words = allWords
      .filter((w) => w.t * FPS >= from - 2 && w.t * FPS < from + dur)
      .map((w) => ({ w: w.w, f: Math.round(w.t * FPS) - from }));
    segs.push({ i, from, dur, spec: r.spec, words, chapter: r.chapter, music: r.music, beatText: r.beatText });
  });
  return segs;
};

export const SEGMENTS: Segment[] = build();

/* Kontext-Hintergrund je Segment: Footage passend zum gerade Gesprochenen */
const RULES: [RegExp, string[]][] = [
  [/rekord|wertvollst|gipfel|perfekt|gold/i, ["gold", "money3"]],
  [/chip|grafik|gpu|prozessor|schaufel/i, ["chip", "chip2", "server3"]],
  [/rechenzentr|ki-modell|server|künstlich|\bki\b|openai|meta\b/i, ["datacenter", "datacenter2", "server3", "network2"]],
  [/trump|präsident|washington|regierung|finanzminister|handelsministerium|kongress|repräsentantenhaus|wahl|midterm|demokrat/i, ["capitol", "whitehouse", "america"]],
  [/sec\b|s\. e\. c|börsenaufsicht|ermittl|anklage|bilanz|untersuchung|geheimdienst|spion/i, ["alarm", "press", "typing"]],
  [/affäre|untreu|mail|mitarbeiter|vorstand|ceo|rücktritt|chefsessel|nachfolge|kress|huang|gründer|bessent/i, ["press", "boardroom", "typing"]],
  [/singapur|china|export|liefer|malaysia|thailand|indonesien|brasilien/i, ["port", "worlddust"]],
  [/zins|inflation|notenbank|fed\b|rating|kreditwürdig/i, ["money2", "ticker", "watch"]],
  [/explodiert|comeback|zurück|feiern|euphorie|plus|größte/i, ["rocket", "fireworks", "gold"]],
  [/prozent|stürzt|fällt|verliert|absturz|crash|minus|verlust|knall|angst|risiko|schlimmst|weg\b|hälfte|riss/i, ["chart_red", "chart_red2", "redtunnel", "ticker"]],
  [/billion|milliard|dollar|geld|umsatz|börsenwert|rückkauf|investiert|kapital/i, ["money3", "money2", "counting", "money"]],
  [/wall street|anleger|investor|analys|goldman|börse|aktie|nasdaq|bernstein/i, ["wallstreet", "analysts", "trader", "nycstreet", "ticker"]],
  [/europa|infineon|asml|deutsch/i, ["europe", "crowd"]],
  [/woche|später|frist|morgen|abend|tag\b/i, ["watch", "clock"]],
  [/vertrauen|frage|welt|mann|person/i, ["crowd", "network2", "worlddust"]],
];
const CTX_TYPES = new Set(["kin", "num", "echo", "neon", "vs", "rank", "list", "weeks", "stamps", "date", "quote", "loop", "head", "memo", "post", "sun", "final", "end", "chart", "photo"]);
const used: Record<string, number> = {};
let lastCtx = "";
for (const s of SEGMENTS) {
  if (!CTX_TYPES.has(s.spec.t)) continue;
  if (s.spec.ctx) {
    s.ctx = s.spec.ctx;
    lastCtx = s.spec.ctx;
    continue;
  }
  const own = s.words.map((w) => w.w).join(" ");
  let opts: string[] | null = null;
  for (const [re, o] of RULES) if (re.test(own)) { opts = o; break; }
  if (!opts) for (const [re, o] of RULES) if (re.test(s.beatText)) { opts = o; break; }
  if (!opts) opts = ["nyc", "network2", "worlddust"];
  const key = opts.join("|");
  let k = used[key] ?? 0;
  let pick = opts.includes(lastCtx) ? lastCtx : opts[k % opts.length];
  used[key] = k + 1;
  s.ctx = pick;
  lastCtx = pick;
}


/* ---------- Durchgehende Hintergrund-Ebene ("Plates") ---------- */
export type Plate = { kind: "ctx" | "vid" | "img" | "sky" | "wood" | "paperTex" | "color"; key: string; tone: string; dim: number; bw?: boolean; duo?: string; kb?: string; tint?: string };
const PLAIN = new Set(["paper", "black", "green", "red", "yellow", "blue", "navy", "dark", "white"]);
const DIM: Record<string, number> = { echo: 0.55, sun: 0.6, neon: 0.8, final: 0.6, end: 0.5, chart: 0.5, head: 0.9 };
const imgExists = (id: string) => ["jpg", "jpeg", "png", "webp"].some((e) => _has(`img/${id}.${e}`));
export const plateFor = (s: Segment): Plate => {
  const sp = s.spec;
  const t = sp.t;
  if (t === "vid") return { kind: "vid", key: sp.v, tone: "black", dim: 1, bw: !!sp.bw, tint: sp.tint };
  if (t === "photo" && sp.img && imgExists(sp.img)) return { kind: "img", key: sp.img, tone: "black", dim: 1, bw: !!(sp.bw || sp.duo), duo: sp.duo, kb: sp.kb ?? "in" };
  if (t === "sky") return { kind: "sky", key: "sky", tone: "sky", dim: 1 };
  if (t === "torn") return { kind: sp.bg === "paper" ? "paperTex" : "wood", key: sp.bg ?? "wood", tone: sp.bg ?? "wood", dim: 1 };
  if (t === "map") return { kind: "color", key: "navy", tone: "navy", dim: 1 };
  const bg: string = sp.bg ?? "black";
  if (typeof bg === "string" && (bg.startsWith("img:") || bg.startsWith("vid:"))) return { kind: "ctx", key: bg, tone: "black", dim: 0.85 };
  const tone = PLAIN.has(bg) ? bg : "black";
  if (s.ctx && !sp.noCtx) return { kind: "ctx", key: s.ctx, tone: ["echo", "sun", "neon", "final", "end", "chart", "head", "memo", "post"].includes(t) ? "black" : tone, dim: DIM[t] ?? 1 };
  return { kind: "color", key: tone, tone, dim: 1 };
};
const sig = (p: Plate) => `${p.kind}|${p.key}|${p.tone}|${p.dim}|${p.bw}|${p.duo}|${p.kb}|${p.tint}`;

export type Run = { plate: Plate; from: number; end: number; idx: number };
export const RUNS: Run[] = [];
for (const s of SEGMENTS) {
  const p = plateFor(s);
  const last = RUNS[RUNS.length - 1];
  if (last && sig(last.plate) === sig(p)) last.end = s.from + s.dur;
  else RUNS.push({ plate: p, from: s.from, end: s.from + s.dur, idx: RUNS.length });
}
