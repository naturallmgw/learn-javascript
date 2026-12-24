// Console labs (.js-lab) and auto-checked challenges (.js-ch).
// A lab's starting code is the code block written inside it in the lesson, so the page still
// shows the code without JavaScript. Code runs in a Web Worker: an endless loop can't freeze the
// page, and the worker waits for timers and promises to finish before saying "Done".
import { $, $$, esc, editorKeys, chNum, blocks, makeEditor } from './util.js';
import { RUNTIME } from './runtime.js';

const url = URL.createObjectURL(new Blob([RUNTIME], { type: 'text/javascript' }));

export function runJs(code, { check, sloppy, limit = 8000, onOut, node, workerUrl = url } = {}) {
  return new Promise((resolve) => {
    const w = new Worker(workerUrl);
    const out = [];
    const timer = setTimeout(() => {
      w.terminate();
      const s = `Stopped after ${limit / 1000} seconds. A loop or timer was still running.`;
      out.push({ k: 'error', s }); onOut && onOut({ k: 'error', s });
      resolve({ out, err: s, stopped: true });
    }, limit);
    w.onmessage = (e) => {
      const d = e.data;
      if (d.t === 'out') { out.push(d); onOut && onOut(d); return; }
      clearTimeout(timer); w.terminate(); resolve({ ...d, out });
    };
    w.onerror = (e) => { e.preventDefault(); clearTimeout(timer); w.terminate(); const s = 'SyntaxError: ' + (e.message || 'the code could not be read').replace(/^Uncaught (SyntaxError: )?/, ''); out.push({ k: 'error', s }); onOut && onOut({ k: 'error', s }); resolve({ out, err: s }); };
    w.postMessage({ code, check, sloppy, node });
  });
}

// Syntax errors are reported by the worker's own error event in some browsers and by
// the AsyncFunction constructor in others; both end up in the console box.
export function consoleBox(box) {
  let first = true;
  return {
    clear(msg = '') { box.innerHTML = msg ? `<span class="cnt">${esc(msg)}</span>` : ''; first = true; },
    add({ k, s }) {
      if (first) { box.innerHTML = ''; first = false; }
      const d = document.createElement('div'); d.className = 'cl ' + k; d.textContent = s; box.appendChild(d);
    },
    note(s) { if (first) { box.innerHTML = ''; first = false; } const d = document.createElement('div'); d.className = 'cl cnt'; d.textContent = s; box.appendChild(d); },
  };
}

$$('.js-lab').forEach((el) => {
  const [start = 'console.log("Hello!")'] = blocks(el);
  const title = el.dataset.title || 'Try it';
  el.innerHTML = `<div class="lab-h"><span class="lab-t">${esc(title)}</span><span class="lab-k">JavaScript · runs in your browser</span></div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run ▸</button><button type="button" class="b rs">Reset code</button><span class="hint">Ctrl + Enter runs</span></div>
<div class="con" aria-live="polite" aria-label="Console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), start, 'JavaScript code');
  const box = consoleBox($('.con', el));
  const go = async () => {
    box.clear('Running…');
    const r = await runJs(ed.value, { sloppy: el.dataset.mode === 'sloppy', onOut: (o) => box.add(o) });
    if (!r.out.length) box.clear('Done. Nothing was logged.');
    else if (!r.stopped) box.note(`Done in ${r.ms < 1 ? 'under 1' : Math.round(r.ms)} ms`);
  };
  if (el.dataset.auto !== 'no') go(); else box.clear('Press Run.');
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { ed.value = start; ed.focus(); };
  editorKeys(ed.ta, go);
});

$$('.js-ch').forEach((el) => {
  const names = (el.dataset.parts || 'start sol check').split(/\s+/);
  const got = blocks(el);
  const p = Object.fromEntries(names.map((n, i) => [n, got[i] ?? '']));
  el.innerHTML = `<div class="ch-h"><span class="ch-n">Challenge ${chNum(el)}</span><span class="ch-ok">Solved ✓</span></div>
<div class="ch-ask">${el.dataset.askHtml}</div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run and check ▸</button><button type="button" class="b sol">Show an answer</button><button type="button" class="b rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="con" aria-label="Console output"></div>`;
  const ed = makeEditor($('.lab-ed', el), p.start, 'Your code');
  const box = consoleBox($('.con', el));
  const v = $('.verdict', el);
  const pre = p.setup ? p.setup + '\n;\n' : '';
  let want = null;
  const go = async () => {
    box.clear('Checking…'); v.textContent = ''; v.className = 'verdict';
    if (want === null) want = (await runJs(pre + p.sol, { check: p.check })).value;
    const r = await runJs(pre + ed.value, { check: p.check, onOut: (o) => box.add(o) });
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
