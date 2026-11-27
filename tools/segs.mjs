// listet Segmente mit Startframe (für Test-Stills)
import fs from "fs";
const t = JSON.parse(fs.readFileSync(new URL("../src/data/timing.json", import.meta.url)));
const s = JSON.parse(fs.readFileSync(new URL("../src/script.json", import.meta.url)));
const FPS = 30, out = [];
s.forEach((ch, ci) => ch.beats.forEach((b, bi) => b.v.forEach((v) => {
  const ws = t.chapters[ci].beats[bi].words; const at = v.at ?? 0;
  const st = (ws[Math.min(at, ws.length - 1)].t + t.chapters[ci].offset - 0.1);
  out.push({ f: Math.max(0, Math.round(st * FPS)), t: v.t, txt: b.say.slice(0, 40) });
})));
out.sort((a, b) => a.f - b.f);
out.forEach((o, i) => { o.end = i + 1 < out.length ? out[i + 1].f : Math.ceil(t.total * FPS); });
fs.writeFileSync(new URL("../segs.json", import.meta.url), JSON.stringify(out));
console.log(out.length);
