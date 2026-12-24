// Runs every Node lab (and each Node challenge's answer) twice: in the site's Node imitation and in
// real Node, in a temporary folder with the same sample files, then shows where the output differs.
// Usage: node tools/check-node.mjs [slug ...]   Differences in timings, random values and dates are expected.
process.exitCode = 0;
const realExit = process.exit;
process.exit = () => {};
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
const argv = process.argv.slice(2);
process.argv.splice(2, process.argv.length, 'zz-none');
const { runNode } = await import('./check.mjs');
const { NODE_SEED, transformNode } = await import('../src/scripts/nodeenv.js');
process.exit = realExit;

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'src/pages/lessons');
const fences = (s) => [...s.matchAll(/```[\w-]*\n([\s\S]*?)\n```/g)].map((m) => m[1]);
const attrs = (s) => { const o = {}; for (const m of s.matchAll(/(\w+)=(?:"([^"]*)"|\{([^}]*)\})/g)) o[m[1]] = m[2] ?? m[3]; for (const m of s.replace(/"[^"]*"/g, '').matchAll(/\s(\w+)(?=\s|$)/g)) if (!(m[1] in o)) o[m[1]] = true; return o; };
const blocks = (src, tag) => [...src.matchAll(new RegExp(`<${tag}\\b((?:"[^"]*"|\\{[^}]*\\}|[^>"{])*)>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => ({ a: attrs(m[1]), code: fences(m[2]), line: src.slice(0, m.index).split('\n').length }));

function realRun(code, a) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nlab-'));
  const app = path.join(tmp, 'app');
  for (const [k, v] of Object.entries(NODE_SEED)) { const f = path.join(app, k); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof v === 'function' ? v() : v); }
  const cjs = transformNode(code).cjs;
  const main = path.join(app, cjs ? 'main.cjs' : 'main.js');
  fs.writeFileSync(main, code);
  const r = spawnSync(process.execPath, ['--no-warnings', main, ...(a.argv ? a.argv.split(/\s+/).filter(Boolean) : [])], { cwd: app, input: a.stdin ? a.stdin.replace(/\\n/g, '\n') : '', encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_ENV: 'development', ...(a.env ? Object.fromEntries(a.env.split(/\s+/).filter(Boolean).map((kv) => kv.split('='))) : {}) } });
  fs.rmSync(tmp, { recursive: true, force: true });
  const fix = (s) => s.split(app).join('/app').split(tmp).join('').replace(/\[ /g, '[').replace(/ \]/g, ']');
  return { out: fix((r.stdout || '') + (r.stderr ? '\n[stderr]\n' + r.stderr : '')).trimEnd(), code: r.status };
}
const only = argv.filter((x) => !x.startsWith('-'));
let n = 0, diff = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort()) {
  const slug = f.replace('.mdx', '');
  if (only.length && !only.includes(slug)) continue;
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const items = [...blocks(src, 'Node').map((b) => ({ ...b, code: b.code[0] })), ...blocks(src, 'NodeCh').map((b) => { const names = (b.a.parts || 'start sol check').split(/\s+/); return { ...b, code: (names.includes('setup') ? b.code[names.indexOf('setup')] + '\n' : '') + b.code[names.indexOf('sol')], ch: true }; })];
  for (const b of items) {
    if (b.a.noreal) continue;
    n++;
    const sim = await runNode(b.code, { stdin: typeof b.a.stdin !== 'string' ? undefined : b.a.stdin.replace(/\\n/g, '\n'), argv: typeof b.a.argv === 'string' ? b.a.argv.split(/\s+/).filter(Boolean) : [], env: typeof b.a.env === 'string' ? Object.fromEntries(b.a.env.split(/\s+/).map((kv) => kv.split('='))) : {} });
    const s = sim.out.filter((o) => o.k !== 'info').map((o) => o.s).join('\n').trimEnd();
    const r = realRun(b.code, b.a);
    const same = s === r.out.replace(/\n\[stderr\]\n[\s\S]*$/, '').trimEnd() && !/\[stderr\]/.test(r.out);
    if (!same) {
      diff++;
      console.log(`\n≠ ${slug}:${b.line}${b.ch ? ' (challenge answer)' : ''}`);
      const A = s.split('\n'), B = r.out.split('\n');
      for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) console.log(`  line ${i + 1}\n    lab:  ${A[i] ?? '(none)'}\n    node: ${B[i] ?? '(none)'}`);
    }
  }
}
console.log(`\n${n} Node programs compared, ${diff} with differences`);
