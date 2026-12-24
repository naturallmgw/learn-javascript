// Node.js labs (.node-lab) and challenges (.node-ch). The code runs in a Web Worker with a small
// imitation of Node (nodeenv.js): import from "node:fs/promises", "node:http" and the rest works,
// against an in-memory folder of sample files that starts fresh on every run.
import { $, $$, esc, editorKeys, chNum, blocks, makeEditor } from './util.js';
import { RUNTIME } from './runtime.js';
import { runJs, consoleBox } from './labs.js';
import { transformNode, nodeWorkerSource } from './nodeenv.js';

const SQLJS = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'sqljs/', location.href).href;
const SRC = RUNTIME + nodeWorkerSource() + `
self.__loadSqlJs = async (n) => { if (!self.initSqlJs) importScripts(n.sqljs + 'sql-wasm.js'); return initSqlJs({ locateFile: (f) => n.sqljs + f }); };
`;
const nodeUrl = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }));

const optsOf = (el) => ({
  argv: (el.dataset.argv || '').split(/\s+/).filter(Boolean),
  stdin: el.dataset.stdin === undefined ? undefined : el.dataset.stdin.replace(/\\n/g, '\n'),
  env: Object.fromEntries((el.dataset.env || '').split(/\s+/).filter(Boolean).map((kv) => [kv.slice(0, kv.indexOf('=')), kv.slice(kv.indexOf('=') + 1)])),
});

export function runNode(code, { argv, stdin, env, ...rest } = {}) {
  const t = transformNode(code);
  return runJs(t.code, { ...rest, limit: t.sqlite ? 30000 : 15000, workerUrl: nodeUrl, node: { main: code, cjs: t.cjs, sqlite: t.sqlite, stdin, argv, env, sqljs: SQLJS } });
}

const runLine = (o) => {
  const bits = [];
  if (o.argv.length || Object.keys(o.env).length) bits.push(`Runs as: ${Object.entries(o.env).map(([k, v]) => `${k}=${v} `).join('')}node main.js${o.argv.length ? ' ' + o.argv.join(' ') : ''}`);
  if (o.stdin !== undefined) bits.push(`Typed input: ${o.stdin.split('\n').filter(Boolean).join(' ⏎ ')}`);
  return bits.length ? `<div class="lab-run">${bits.map(esc).join('<br>')}</div>` : '';
};

$$('.node-lab').forEach((el) => {
  const [start = 'console.log(process.version)'] = blocks(el);
  const o = optsOf(el);
  el.innerHTML = `<div class="lab-h"><span class="lab-t">${esc(el.dataset.title || 'Try it')}</span><span class="lab-k">Node.js · runs in your browser</span></div>
${runLine(o)}<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run ▸</button><button type="button" class="b rs">Reset code</button><span class="hint">Ctrl + Enter runs</span></div>
<div class="con" aria-live="polite" aria-label="Console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), start, 'Node.js code');
  const box = consoleBox($('.con', el));
  const go = async () => {
    box.clear(/['"](node:)?sqlite['"]/.test(ed.value) ? 'Loading SQLite and running…' : 'Running…');
    const r = await runNode(ed.value, { ...o, onOut: (x) => box.add(x) });
    if (!r.out.length) box.clear('Done. Nothing was logged.');
    else if (!r.stopped) box.note(`Done in ${r.ms < 1 ? 'under 1' : Math.round(r.ms)} ms`);
  };
  if (el.dataset.auto !== 'no') go(); else box.clear('Press Run.');
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ed.value = start; ed.focus(); };
  editorKeys(ed.ta, go);
});

$$('.node-ch').forEach((el) => {
  const names = (el.dataset.parts || 'start sol check').split(/\s+/);
  const got = blocks(el);
  const p = Object.fromEntries(names.map((n, i) => [n, got[i] ?? '']));
  const o = optsOf(el);
  el.innerHTML = `<div class="ch-h"><span class="ch-n">Challenge ${chNum(el)}</span><span class="ch-ok">Solved ✓</span></div>
<div class="ch-ask">${el.dataset.askHtml}</div>
${runLine(o)}<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run and check ▸</button><button type="button" class="b sol">Show an answer</button><button type="button" class="b rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="con" aria-label="Console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), p.start, 'Your Node.js code');
  const box = consoleBox($('.con', el));
  const v = $('.verdict', el);
  let want = null;
  const pre = p.setup ? p.setup + '\n' : '';
  const go = async () => {
    box.clear('Checking…'); v.textContent = ''; v.className = 'verdict';
    if (want === null) want = (await runNode(pre + p.sol, { ...o, check: p.check })).value;
    const r = await runNode(pre + ed.value, { ...o, check: p.check, onOut: (x) => box.add(x) });
    const ok = !r.err && r.value === want;
    if (!r.err) box.note('Check result: ' + (r.value ?? 'undefined'));
    v.className = 'verdict ' + (ok ? 'good' : 'bad');
    v.textContent = ok ? 'Correct. Your code passes the check.' : r.err ? 'There is an error. Fix it and run again.' : `Not yet. The check expected ${want}`;
    el.classList.toggle('solved', ok);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ed.value = p.start; v.textContent = ''; box.clear(); el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ed.value = p.sol; go(); };
  editorKeys(ed.ta, go);
});
