import fs from "fs";
import path from "path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "public");
const out = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (fs.statSync(p).size > 0) out.push(path.relative(root, p));
  }
};
walk(root);
fs.writeFileSync(path.resolve(root, "..", "src", "data", "assetlist.json"), JSON.stringify(out.sort()));
console.log(out.length, "assets");
