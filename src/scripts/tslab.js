// TypeScript labs (.ts-lab) and challenges (.ts-ch). The real TypeScript compiler runs in its
// own Web Worker: it type-checks the code against the ES2023 library, reports type errors with
// line numbers, and produces JavaScript, which then runs in the usual console worker.
// The compiler (about 3 MB) is downloaded from jsDelivr the first time a lab runs.
import { $, $$, esc, editorKeys, chNum, blocks, makeEditor } from './util.js';
import { makeCompiler } from './tscompile.js';
import { runJs, consoleBox } from './labs.js';

const TS_URL = 'https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/typescript.js';
const LIBS_URL = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'ts/es2023.json', location.href).href;

const WORKER = `importScripts(${JSON.stringify(TS_URL)});
const makeCompiler = ${makeCompiler.toString()};
let compile = null;
onmessage = async (e) => {
  const { id, code, libsUrl } = e.data;
  try {
    if (!compile) compile = makeCompiler(ts, await (await fetch(libsUrl)).json());
    postMessage({ id, ...compile(code) });
  } catch (err) {
    postMessage({ id, fail: String((err && err.message) || err) });
  }
};`;

let worker = null, seq = 0, ready = false;
const waiting = new Map();
function tsc(code) {
  if (!worker) {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })));
    worker.onmessage = (e) => { ready = true; const r = waiting.get(e.data.id); waiting.delete(e.data.id); r && r(e.data); };
    worker.onerror = (e) => {
      e.preventDefault();
      for (const r of waiting.values()) r({ fail: "The TypeScript compiler couldn't be loaded. Check your connection and try again." });
      waiting.clear(); worker = null;
    };
  }
  return new Promise((resolve) => { const id = ++seq; waiting.set(id, resolve); worker.postMessage({ id, code, libsUrl: LIBS_URL }); });
}

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const loading = () => (ready ? 'Checking types…' : 'Loading the TypeScript compiler (only the first time)…');
function showDiags(box, diags) {
  for (const d of diags) box.add({ k: 'error', s: `Type error, line ${d.line}: ${d.message}` });
}

$$('.ts-lab').forEach((el) => {
  const [start = 'const greeting: string = "Hello";\nconsole.log(greeting);'] = blocks(el);
  el.innerHTML = `<div class="lab-h"><span class="lab-t">${esc(el.dataset.title || 'Try it')}</span><span class="lab-k">TypeScript · checked and run in your browser</span></div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Check and run ▸</button><button type="button" class="b rs">Reset code</button><span class="hint">Ctrl + Enter runs</span></div>
<div class="con" aria-live="polite" aria-label="Type errors and console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), start, 'TypeScript code', 'js');
  const box = consoleBox($('.con', el));
  const go = async () => {
    box.clear(loading());
    const c = await tsc(ed.value);
    if (c.fail) { box.clear(); box.add({ k: 'error', s: c.fail }); return; }
    box.clear();
    showDiags(box, c.diags);
    box.note(c.diags.length ? `${plural(c.diags.length, 'type error')}. The JavaScript still runs, as it would after tsc:` : 'No type errors. Running the JavaScript:');
    const r = await runJs(c.js, { onOut: (o) => box.add(o) });
    if (!r.stopped) box.note(`Done in ${r.ms < 1 ? 'under 1' : Math.round(r.ms ?? 0)} ms`);
  };
  if (el.dataset.auto === 'yes') go(); else box.clear('Press Check and run to type-check this code and run it.');
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ed.value = start; ed.focus(); };
  editorKeys(ed.ta, go);
});

$$('.ts-ch').forEach((el) => {
  const names = (el.dataset.parts || 'start sol check').split(/\s+/);
  const got = blocks(el);
  const p = Object.fromEntries(names.map((n, i) => [n, got[i] ?? '']));
  el.innerHTML = `<div class="ch-h"><span class="ch-n">Challenge ${chNum(el)}</span><span class="ch-ok">Solved ✓</span></div>
<div class="ch-ask">${el.dataset.askHtml}</div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Check ▸</button><button type="button" class="b sol">Show an answer</button><button type="button" class="b rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="con" aria-label="Type errors and console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), p.start, 'Your TypeScript', 'js');
  const box = consoleBox($('.con', el));
  const v = $('.verdict', el);
  let want = null;
  const go = async () => {
    box.clear(loading()); v.textContent = ''; v.className = 'verdict';
    if (want === null) { const s = await tsc(p.sol); if (!s.fail) want = (await runJs(s.js, { check: p.check })).value; }
    const c = await tsc(ed.value);
    if (c.fail) { box.clear(); box.add({ k: 'error', s: c.fail }); return; }
    box.clear('Console: nothing logged yet.');
    showDiags(box, c.diags);
    const r = await runJs(c.js, { check: p.check, onOut: (o) => box.add(o) });
    if (!r.err) box.note('Check result: ' + (r.value ?? 'undefined'));
    const ok = !c.diags.length && !r.err && r.value === want;
    v.className = 'verdict ' + (ok ? 'good' : 'bad');
    v.textContent = ok ? 'Correct. No type errors, and your code passes the check.'
      : c.diags.length ? `Not yet: fix the ${plural(c.diags.length, 'type error')} first.`
      : r.err ? 'There is an error. Fix it and run again.' : `Not yet. The check expected ${want}`;
    el.classList.toggle('solved', ok);
  };
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ed.value = p.start; v.textContent = ''; box.clear(); el.classList.remove('solved'); };
  $('.sol', el).onclick = () => { ed.value = p.sol; go(); };
  editorKeys(ed.ta, go);
});
