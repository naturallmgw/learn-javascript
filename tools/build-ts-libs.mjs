// Bundles TypeScript's standard library type files (es2023 and everything it references) into
// public/ts/es2023.json, so the TypeScript labs can type-check in the browser.
// Run: node tools/build-ts-libs.mjs [path-to-typescript-package]
import fs from 'node:fs';
const dir = (process.argv[2] || (process.env.JSTOOLS || '/tmp/jstools/node_modules') + '/typescript') + '/lib/';
const out = {};
(function walk(name) {
  const file = `lib.${name}.d.ts`;
  if (out[file]) return;
  const text = fs.readFileSync(dir + file, 'utf8'); // kept whole, with Microsoft's licence notice
  out[file] = text;
  for (const m of text.matchAll(/reference lib="([^"]+)"/g)) walk(m[1]);
})('es2023');
fs.writeFileSync(new URL('../public/ts/es2023.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, 'files,', JSON.stringify(out).length, 'bytes');
