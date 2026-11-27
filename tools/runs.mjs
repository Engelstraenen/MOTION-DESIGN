// Gibt die Hintergrund-Abschnitte (Runs) der ersten N Sekunden aus
import { build } from "esbuild";
import path from "path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = path.join(root, "out", "tl.cjs");
await build({ entryPoints: [path.join(root, "src/timeline.ts")], bundle: true, platform: "node", format: "cjs", outfile: out, loader: { ".json": "json" }, logLevel: "error" });
const { RUNS } = await import(out);
const lim = Number(process.argv[2] ?? 70) * 30;
for (const r of RUNS) if (r.from < lim) console.log(String(r.from).padStart(5), ((r.end - r.from) / 30).toFixed(1).padStart(5) + "s", r.plate.kind, r.plate.key, r.plate.tone);
console.log("runs total", RUNS.length);
