// Checks every lesson. Usage: node tools/check.mjs [slug ...]   (-v prints lab output)
// - frontmatter, sections, figure, quiz and exercises are present; figures exist
// - every console lab runs without an uncaught error (labs marked expect="error" must error)
// - every challenge: the answer passes, gives a non-empty result, and the starting code does not pass
// - page labs and page challenges run in jsdom the same way
// Console code runs in a Node worker thread with the same runtime as the site's Web Worker.
// jsdom and typescript are loaded from JSTOOLS (default /tmp/jstools/node_modules).
import fs from 'node:fs';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { RUNTIME } from '../src/scripts/runtime.js';
import { page } from '../src/scripts/page.js';
import { makeCompiler } from '../src/scripts/tscompile.js';
import { transformNode, nodeWorkerSource } from '../src/scripts/nodeenv.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '..');
const req = createRequire(path.join(process.env.JSTOOLS || '/tmp/jstools/node_modules', 'x.js'));
let JSDOM = null;
try { ({ JSDOM } = req('jsdom')); } catch (e) { console.log('(jsdom not found: page labs are not run)'); }

let tsCompile = null;
function compileTs(code) {
  if (!tsCompile) tsCompile = makeCompiler(req('typescript'), JSON.parse(fs.readFileSync(path.join(root, 'public/ts/es2023.json'), 'utf8')));
  return tsCompile(code);
}

const SHIM = `
const { parentPort } = require('node:worker_threads');
globalThis.self = globalThis;
globalThis.postMessage = (m) => parentPort.postMessage(m);
const handlers = [];
globalThis.addEventListener = (ev, fn) => { if (ev === 'unhandledrejection') handlers.push(fn); };
process.on('unhandledRejection', (reason) => handlers.forEach((fn) => fn({ reason, preventDefault() {} })));
// a browser-like Worker made from a Blob URL, so worker labs can be checked in Node
{
  const WT = require('node:worker_threads');
  const blobs = new Map(); let nb = 0;
  const NodeBlob = globalThis.Blob;
  globalThis.Blob = class extends NodeBlob { constructor(parts = [], opts) { super(parts, opts); this._src = parts.map((p) => (typeof p === 'string' ? p : '')).join(''); } };
  const mk = URL.createObjectURL;
  URL.createObjectURL = (b) => { const u = 'blob:check/' + ++nb; blobs.set(u, b._src ?? ''); return u; };
  globalThis.Worker = class {
    constructor(url) {
      const code = blobs.get(String(url)) ?? '';
      this.w = new WT.Worker("const { parentPort } = require('node:worker_threads'); globalThis.self = globalThis; globalThis.postMessage = (m, t) => parentPort.postMessage(m, t); parentPort.on('message', (d) => { if (typeof self.onmessage === 'function') self.onmessage({ data: d }); });\\n" + code, { eval: true });
      this.w.on('message', (d) => this.onmessage && this.onmessage({ data: d }));
      this.w.on('error', (e) => this.onerror && this.onerror(e));
      this.w.unref();
    }
    postMessage(d, t) { this.w.postMessage(d, t); }
    terminate() { this.w.terminate(); }
  };
}
`;
function runJs(code, { check, sloppy, limit = 8000 } = {}) {
  return new Promise((resolve) => {
    const w = new Worker(SHIM + RUNTIME + '\nparentPort.on("message", (d) => onmessage({ data: d }));', { eval: true });
    const out = [];
    const t = setTimeout(() => { w.terminate(); resolve({ out, err: 'timed out', stopped: true }); }, limit);
    w.on('message', (d) => { if (d.t === 'out') out.push(d); else { clearTimeout(t); w.terminate(); resolve({ ...d, out }); } });
    w.on('error', (e) => { clearTimeout(t); w.terminate(); out.push({ k: 'error', s: String(e) }); resolve({ out, err: String(e) }); });
    w.postMessage({ code, check, sloppy });
  });
}

const NODE_SRC = nodeWorkerSource() + `\nself.__loadSqlJs = async () => require(${JSON.stringify(path.join(process.env.JSTOOLS || '/tmp/jstools/node_modules', 'sql.js'))})();\n`;
export function runNode(code, { check, stdin, argv, env, limit = 12000 } = {}) {
  const t = transformNode(code);
  return new Promise((resolve) => {
    const w = new Worker(SHIM + RUNTIME + NODE_SRC + '\nparentPort.on("message", (d) => onmessage({ data: d }));', { eval: true });
    const out = [];
    const tm = setTimeout(() => { w.terminate(); resolve({ out, err: 'timed out', stopped: true }); }, limit);
    w.on('message', (d) => { if (d.t === 'out') out.push(d); else { clearTimeout(tm); w.terminate(); resolve({ ...d, out }); } });
    w.on('error', (e) => { clearTimeout(tm); w.terminate(); out.push({ k: 'error', s: String(e) }); resolve({ out, err: String(e) }); });
    w.postMessage({ code: t.code, check, node: { main: code, cjs: t.cjs, sqlite: t.sqlite, stdin, argv, env } });
  });
}
const nodeOpts = (a) => ({ stdin: typeof a.stdin !== 'string' ? undefined : a.stdin.replace(/\\n/g, '\n'), argv: typeof a.argv === 'string' ? a.argv.split(/\s+/).filter(Boolean) : [], env: typeof a.env === 'string' ? Object.fromEntries(a.env.split(/\s+/).filter(Boolean).map((kv) => kv.split('='))) : {} });

// React and Vue page labs can't run in jsdom (they load the libraries from esm.sh), so the checker
// compiles their JSX with Sucrase and asks Node to parse the result; behaviour is checked live.
function moduleSyntax(code, mode) {
  let out = code;
  if (mode === 'react') { try { out = req('sucrase').transform(code, { transforms: ['jsx'], jsxRuntime: 'automatic', production: true }).code; } catch (e) { return 'JSX: ' + e.message; } }
  const f = path.join(fs.mkdtempSync('/tmp/modchk-'), 'm.mjs');
  fs.writeFileSync(f, out);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  return r.status ? (r.stderr.split('\n').find((l) => /Error/.test(l)) || r.stderr).trim() : null;
}
function runPage(parts, limit = 6000) {
  return new Promise((resolve) => {
    if (!JSDOM) return resolve({ out: [], skipped: true });
    const out = [];
    let dom;
    const t = setTimeout(() => { try { dom.window.close(); } catch (e) {} resolve({ out, err: parts.check ? 'no result (timed out)' : null }); }, parts.check ? limit : 700);
    const html = page({ ...parts, id: 'x' });
    dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/', beforeParse(w) {
      w.addEventListener('message', (e) => {
        const d = e.data; if (!d || !d.__lab) return;
        if (d.done) { clearTimeout(t); setTimeout(() => { try { dom.window.close(); } catch (x) {} }, 0); resolve({ ...d, out }); }
        else out.push(d);
      });
      w.HTMLCanvasElement.prototype.getContext = function () { return null; };
      w.scrollTo = () => {};
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    } });
    dom.virtualConsole.on('jsdomError', (e) => out.push({ k: 'error', s: 'jsdom: ' + (e.message || e) }));
  });
}

const attrs = (s) => { const o = {}; for (const m of s.matchAll(/(\w+)=(?:"([^"]*)"|\{([^}]*)\})/g)) o[m[1]] = m[2] ?? m[3]; for (const m of s.matchAll(/\s(\w+)(?=\s|$)/g)) if (!(m[1] in o)) o[m[1]] = true; return o; };
const fences = (s) => [...s.matchAll(/```[\w-]*\n([\s\S]*?)\n```/g)].map((m) => m[1]);
const blocksOf = (src, tag) => [...src.matchAll(new RegExp(`<${tag}\\b((?:"[^"]*"|\\{[^}]*\\}|[^>"{])*)>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => ({ a: attrs(m[1]), code: fences(m[2]), line: src.slice(0, m.index).split('\n').length }));

const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const verbose = process.argv.includes('-v');
const dir = path.join(root, 'src/pages/lessons');
const figs = new Set(fs.readdirSync(path.join(root, 'src/figs')).map((f) => f.replace('.svg', '')));
const cur = fs.readFileSync(path.join(root, 'src/data/curriculum.js'), 'utf8');
let bad = 0, labs = 0, chs = 0, files = 0;
const show = (r) => r.out.map((o) => (o.k === 'error' ? '  ✕ ' : '  › ') + o.s).join('\n');

for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).sort()) {
  const slug = f.replace('.mdx', '');
  if (only.length && !only.includes(slug)) continue;
  files++;
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const err = (m) => { bad++; console.log(`✗ ${slug}: ${m}`); };
  const fm = /^---\n([\s\S]*?)\n---/.exec(src);
  if (!fm) { err('no frontmatter'); continue; }
  for (const k of ['title', 'track', 'module', 'meta', 'lede']) if (!new RegExp(`^${k}: `, 'm').test(fm[1])) err(`frontmatter has no ${k}`);
  const mod = /^module: (\w+)/m.exec(fm[1]);
  if (mod && !new RegExp(`\\['${mod[1]}',[^\\n]*'${slug}'\\]`).test(cur)) err(`curriculum row for ${mod[1]} doesn't name ${slug}`);
  for (const h of ['## The picture', '## Challenges', '## Check yourself', '## Exercises']) if (!src.includes(h)) err(`missing section ${h}`);
  for (const m of src.matchAll(/<Fig name="([^"]+)"/g)) if (!figs.has(m[1])) err(`figure ${m[1]} not drawn`);
  if (!/<Fig /.test(src)) err('no figure');
  const quiz = /<Quiz q=\{\[([\s\S]*?)\]\} \/>/.exec(src);
  if (!quiz) err('no quiz'); else {
    try { const q = new Function('return [' + quiz[1] + ']')(); for (const x of q) if (x.length !== 4 || !Array.isArray(x[1]) || !(x[2] >= 0 && x[2] < x[1].length)) err('bad quiz item: ' + x[0]); if (q.length < 5) err('quiz has fewer than 5 questions'); }
    catch (e) { err('quiz does not parse: ' + e.message); }
  }
  if ((src.match(/^### \d\. /gm) || []).length < 3) err('fewer than 3 exercises');
  for (const m of src.matchAll(/<(Fig|Callout)\b[^>]*\\"/g)) err(`\\" inside a ${m[1]} attribute (breaks the build)`);
  for (const m of src.matchAll(/^<(JsCh|DomCh|TsCh|NodeCh|Js|Dom|Ts|Node)\b.*$/gm)) if (!/^<\w+(\s+\w+(=("[^"]*"|\{[^}]*\}))?)*\s*\/?>$/.test(m[0])) err(`opening tag looks broken (a straight quote inside an attribute?): ${m[0].slice(0, 90)}`);
  for (const m of src.matchAll(/<code>[^<]*[{}][^<]*<\/code>/g)) err(`braces inside <code> break MDX; write &#123; &#125;: ${m[0].slice(0, 60)}`);
  const nlab = (src.match(/^<(Js|Dom|Ts|Node)\b/gm) || []).length;
  const ml = /· (\d+) labs? ·/.exec(fm[1]);
  if (!ml || +ml[1] !== nlab) err(`meta says ${ml ? ml[1] : 'no'} labs, lesson has ${nlab} (run bash tools/fixmeta.sh)`);
  const nch = (src.match(/<(JsCh|DomCh|TsCh|NodeCh)\b/g) || []).length;
  if (nch < 3) err(`only ${nch} challenges`);

  for (const b of blocksOf(src, 'Js')) {
    labs++;
    if (b.a.nocheck) continue;
    const r = await runJs(b.code[0] || '', { sloppy: b.a.mode === 'sloppy' });
    const failed = r.err || r.out.some((o) => o.k === 'error' && /^Uncaught/.test(o.s));
    if (b.a.expect === 'error') { if (!failed) err(`lab at line ${b.line} should show an error but didn't`); }
    else if (failed) err(`lab at line ${b.line}: ${r.err || r.out.find((o) => o.k === 'error').s}`);
    if (verbose) console.log(`-- ${slug}:${b.line}\n${show(r)}`);
  }
  for (const b of blocksOf(src, 'Node')) {
    labs++;
    if (b.a.nocheck) continue;
    const r = await runNode(b.code[0] || '', nodeOpts(b.a));
    const failed = r.err || r.out.some((o) => o.k === 'error' && /^Uncaught/.test(o.s));
    if (b.a.expect === 'error') { if (!failed) err(`Node lab at line ${b.line} should show an error but didn't`); }
    else if (failed) err(`Node lab at line ${b.line}: ${r.err || r.out.find((o) => o.k === 'error').s}`);
    if (verbose) console.log(`-- ${slug}:${b.line} (node)\n${show(r)}`);
  }
  for (const b of blocksOf(src, 'NodeCh')) {
    chs++;
    const names = (b.a.parts || 'start sol check').split(/\s+/);
    const p = Object.fromEntries(names.map((n, i) => [n, b.code[i]]));
    if (names.some((n) => p[n] === undefined)) { err(`Node challenge at line ${b.line} has ${b.code.length} code blocks, expected ${names.length}`); continue; }
    if (!b.a.ask) err(`Node challenge at line ${b.line} has no ask`);
    const o = nodeOpts(b.a);
    const pre = p.setup ? p.setup + '\n' : '';
    const want = await runNode(pre + p.sol, { ...o, check: p.check });
    if (want.err) { err(`Node answer fails at line ${b.line}: ${want.err}\n${show(want)}`); continue; }
    if (['[]', 'undefined', 'null', undefined].includes(want.value)) err(`empty Node answer at line ${b.line}: ${want.value}`);
    const got = await runNode(pre + p.start, { ...o, check: p.check });
    if (!got.err && got.value === want.value) err(`Node start already passes at line ${b.line}`);
    if (verbose) console.log(`-- ${slug}:${b.line} node answer ${want.value}\n   start: ${got.err || got.value}`);
  }
  for (const b of blocksOf(src, 'Ts')) {
    labs++;
    if (b.a.nocheck) continue;
    const c = compileTs(b.code[0] || '');
    const te = c.diags.map((d) => `line ${d.line}: ${d.message}`).join('; ');
    if (b.a.expect === 'error') { if (!c.diags.length) err(`TS lab at line ${b.line} should show a type error but has none`); }
    else if (c.diags.length) err(`TS lab at line ${b.line} has type errors: ${te}`);
    const r = await runJs(c.js);
    const failed = r.err || r.out.some((o) => o.k === 'error' && /^Uncaught/.test(o.s));
    if (failed && b.a.expect !== 'error') err(`TS lab at line ${b.line}: ${r.err || r.out.find((o) => o.k === 'error').s}`);
    if (verbose) console.log(`-- ${slug}:${b.line} (ts)${te ? '\n  types: ' + te : ''}\n${show(r)}`);
  }
  for (const b of blocksOf(src, 'TsCh')) {
    chs++;
    const names = (b.a.parts || 'start sol check').split(/\s+/);
    const p = Object.fromEntries(names.map((n, i) => [n, b.code[i]]));
    if (names.some((n) => p[n] === undefined)) { err(`TS challenge at line ${b.line} has ${b.code.length} code blocks, expected ${names.length}`); continue; }
    if (!b.a.ask) err(`TS challenge at line ${b.line} has no ask`);
    const cs = compileTs(p.sol);
    if (cs.diags.length) { err(`TS answer at line ${b.line} has type errors: ${cs.diags.map((d) => `line ${d.line}: ${d.message}`).join('; ')}`); continue; }
    const want = await runJs(cs.js, { check: p.check });
    if (want.err) { err(`TS answer fails at line ${b.line}: ${want.err}\n${show(want)}`); continue; }
    if (['[]', 'undefined', 'null', undefined].includes(want.value)) err(`empty TS answer at line ${b.line}: ${want.value}`);
    const c0 = compileTs(p.start);
    const got = await runJs(c0.js, { check: p.check });
    if (!c0.diags.length && !got.err && got.value === want.value) err(`TS start already passes at line ${b.line}`);
    if (verbose) console.log(`-- ${slug}:${b.line} ts answer ${want.value}\n   start: ${c0.diags.length ? c0.diags.length + ' type errors: ' + c0.diags.map((d) => d.message).join(' | ') : got.err || got.value}`);
  }
  for (const b of blocksOf(src, 'JsCh')) {
    chs++;
    const names = (b.a.parts || 'start sol check').split(/\s+/);
    const p = Object.fromEntries(names.map((n, i) => [n, b.code[i]]));
    if (names.some((n) => p[n] === undefined)) { err(`challenge at line ${b.line} has ${b.code.length} code blocks, expected ${names.length}`); continue; }
    if (!b.a.ask) err(`challenge at line ${b.line} has no ask`);
    const pre = p.setup ? p.setup + '\n;\n' : '';
    const want = await runJs(pre + p.sol, { check: p.check });
    if (want.err) { err(`answer fails at line ${b.line}: ${want.err}\n${show(want)}`); continue; }
    if (want.value === undefined || want.value === '[]' || want.value === 'undefined' || want.value === 'null') err(`empty answer at line ${b.line}: ${want.value}`);
    const got = await runJs(pre + p.start, { check: p.check });
    if (!got.err && got.value === want.value) err(`start already passes at line ${b.line}`);
    if (verbose) console.log(`-- ${slug}:${b.line} answer ${want.value}\n   start: ${got.err || got.value}`);
  }
  for (const b of blocksOf(src, 'Dom')) {
    labs++;
    if (b.a.mode) { const names = (b.a.parts || 'html js').split(/\s+/); const e = moduleSyntax(b.code[names.indexOf('js')] ?? '', b.a.mode); if (e) err(`${b.a.mode} lab at line ${b.line}: ${e}`); continue; }
    if (b.a.nocheck || !JSDOM) continue;
    const names = (b.a.parts || 'html js').split(/\s+/);
    const p = Object.fromEntries(names.map((n, i) => [n, b.code[i] ?? '']));
    const r = await runPage(p);
    const e = r.out.find((o) => o.k === 'error' && /^(Uncaught|jsdom)/.test(o.s));
    if (e) err(`page lab at line ${b.line}: ${e.s}`);
    if (verbose) console.log(`-- ${slug}:${b.line} (page)\n${show(r)}`);
  }
  for (const b of blocksOf(src, 'DomCh')) {
    chs++;
    if (b.a.mode) { const names = (b.a.parts || 'html start sol check').split(/\s+/); for (const part of ['start', 'sol']) { const e = moduleSyntax(b.code[names.indexOf(part)] ?? '', b.a.mode); if (e) err(`${b.a.mode} challenge ${part} at line ${b.line}: ${e}`); } if (!b.a.ask) err(`challenge at line ${b.line} has no ask`); if (names.length !== b.code.length) err(`challenge at line ${b.line} has ${b.code.length} code blocks, expected ${names.length}`); continue; }
    if (!JSDOM) continue;
    const names = (b.a.parts || 'html start sol check').split(/\s+/);
    const p = Object.fromEntries(names.map((n, i) => [n, b.code[i]]));
    if (names.some((n) => p[n] === undefined)) { err(`page challenge at line ${b.line} has ${b.code.length} code blocks, expected ${names.length}`); continue; }
    if (b.a.nocheck) continue;
    const want = await runPage({ html: p.html || '', css: p.css || '', js: p.sol, check: p.check });
    if (want.err || want.value === undefined) { err(`page answer fails at line ${b.line}: ${want.err}\n${show(want)}`); continue; }
    if (['[]', 'undefined', 'null', '""'].includes(want.value)) err(`empty page answer at line ${b.line}: ${want.value}`);
    const got = await runPage({ html: p.html || '', css: p.css || '', js: p.start, check: p.check });
    if (!got.err && got.value === want.value) err(`page start already passes at line ${b.line}`);
    if (verbose) console.log(`-- ${slug}:${b.line} page answer ${want.value}\n   start: ${got.err || got.value}`);
  }
}
console.log(`${files} lessons, ${labs} labs, ${chs} challenges checked, ${bad} problems`);
process.exit(bad ? 1 : 0);
