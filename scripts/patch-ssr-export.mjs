import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function walk(dir, out = []) {
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const path = join(dir, name);
    let st;
    try {
      st = statSync(path);
    } catch {
      continue;
    }
    if (st.isDirectory()) walk(path, out);
    else if (name.endsWith(".mjs") || name.endsWith(".js")) out.push(path);
  }
  return out;
}

const roots = [".netlify/functions-internal", ".vercel/output/functions"];
let patched = 0;
for (const root of roots) {
  for (const file of walk(root)) {
    const source = readFileSync(file, "utf8");
    if (!source.includes("ssr_exports as ") || /\b(?:var|let|const|function)\s+ssr_exports\b/.test(source)) continue;
    const next = `var ssr_exports = {};\n${source}`;
    writeFileSync(file, next);
    patched += 1;
    console.log(`[patch-ssr] defined missing ssr_exports in ${file}`);
  }
}
if (!patched) console.log("[patch-ssr] nothing to patch");
