// Rendert Test-Stills: node tools/stills.mjs <outdir> <frame,frame,...> [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "path";
import fs from "fs";
const [, , outdir, framesArg, scaleArg] = process.argv;
const frames = framesArg.split(",").map(Number);
const scale = Number(scaleArg ?? 0.4);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
fs.mkdirSync(outdir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl: "swangle" } });
const composition = await selectComposition({ serveUrl, id: "NvidiaCrash", puppeteerInstance: browser, browserExecutable });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: path.join(outdir, `f${String(f).padStart(6, "0")}.png`), scale, puppeteerInstance: browser, browserExecutable });
  console.log("frame", f, Date.now() - t0, "ms");
}
await browser.close({ silent: true });
