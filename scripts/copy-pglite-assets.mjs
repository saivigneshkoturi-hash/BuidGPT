#!/usr/bin/env node
/**
 * Nitro bundles PGLite's JS but not its WASM/data/extension files. Local
 * `vite preview` (and a deploy without DATABASE_URL) looks for those files
 * next to the bundled module and crashes without them.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "node_modules/@electric-sql/pglite/dist");
const destDirs = [
  join(root, ".vercel/output/functions/__server.func/_libs"),
  join(root, ".netlify/functions-internal/_libs"),
];

if (!existsSync(srcDir)) process.exit(0);

for (const destDir of destDirs) {
  if (!existsSync(destDir) && !existsSync(dirname(destDir))) continue;
  if (!existsSync(destDir)) mkdirSync(destDir, { recursive: true });
  for (const file of readdirSync(srcDir)) {
    if (!/\.(wasm|data|tar\.gz)$/.test(file)) continue;
    copyFileSync(join(srcDir, file), join(destDir, file));
    console.log(`[pglite] copied ${file} → ${destDir}`);
  }
}
