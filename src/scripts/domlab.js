// Page labs (.dom-lab) and page challenges (.dom-ch). The HTML, CSS and JavaScript written in
// the lesson run as a real page inside a sandboxed frame; console output comes back to the
// console box below it. The frame can't reach this site, your storage or your cookies.
import { $, $$, esc, editorKeys, chNum, blocks, makeEditor } from './util.js';
import { page } from './page.js';
import { consoleBox } from './labs.js';

let seq = 0;
const routes = new Map();
window.addEventListener('message', (e) => {
  const d = e.data; if (!d || typeof d !== 'object' || !d.__lab) return;
  const r = routes.get(d.__lab); if (r && e.source === r.win()) r.fn(d);
});

function frameRun(frame, parts, onMsg, limit = 12000) {
  return new Promise((resolve) => {
    const id = 'lab' + ++seq;
    let t;
    routes.set(id, { win: () => frame.contentWindow, fn: (d) => { if (d.done) { clearTimeout(t); routes.delete(id); resolve(d); } else onMsg && onMsg(d); } });
    if (parts.check) t = setTimeout(() => { routes.delete(id); resolve({ err: `No result after ${limit / 1000} seconds. Is something still running?` }); }, limit);
    frame.srcdoc = page({ ...parts, id, dark: document.documentElement.dataset.theme === 'dark' });
    if (!parts.check) resolve({});
  });
}
const mkFrame = (h) => { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.setAttribute('title', 'Result'); f.style.height = (h || 220) + 'px'; return f; };

function tabs(el, parts, langs) {
  const names = { html: 'HTML', css: 'CSS', js: 'JavaScript', start: 'JavaScript' };
  const bar = document.createElement('div'); bar.className = 'tabs'; bar.setAttribute('role', 'tablist');
  const eds = {};
  const host = $('.lab-ed', el);
  langs.forEach((k, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = names[k]; b.dataset.k = k;
    bar.appendChild(b);
    const pane = document.createElement('div'); pane.className = 'pane'; pane.dataset.k = k; host.appendChild(pane);
    eds[k] = makeEditor(pane, parts[k] || '', names[k] + ' code', k === 'start' ? 'js' : k);
  });
  host.before(bar);
  const show = (k) => { $$('button', bar).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k))); $$('.pane', host).forEach((p) => (p.hidden = p.dataset.k !== k)); };
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(b.dataset.k); eds[b.dataset.k].value = eds[b.dataset.k].value; } });
  show(langs.includes('start') ? 'start' : langs.includes('js') ? 'js' : langs[0]);
  return eds;
}

$$('.dom-lab').forEach((el) => {
  const names = (el.dataset.parts || 'html js').split(/\s+/);
  const got = blocks(el);
  const p = Object.fromEntries(names.map((n, i) => [n, got[i] ?? '']));
  el.innerHTML = `<div class="lab-h"><span class="lab-t">${esc(el.dataset.title || 'Try it')}</span><span class="lab-k">${el.dataset.mode === 'react' ? 'React · ' : el.dataset.mode === 'vue' ? 'Vue · ' : ''}A live page · edit any tab</span></div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run ▸</button><button type="button" class="b rs">Reset code</button><span class="hint">Ctrl + Enter runs</span></div>
<div class="preview"></div><div class="con" aria-live="polite" aria-label="Console output"></div>`;
  const eds = tabs(el, p, names);
  const frame = mkFrame(el.dataset.height); $('.preview', el).appendChild(frame);
  const box = consoleBox($('.con', el));
  const go = () => { box.clear('Console: nothing logged yet.'); frameRun(frame, { mode: el.dataset.mode, html: eds.html ? eds.html.value : '', css: eds.css ? eds.css.value : '', js: eds.js ? eds.js.value : '' }, (d) => box.add(d)); };
  go();
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { for (const k of names) eds[k].value = p[k] || ''; go(); };
  Object.values(eds).forEach((ed) => editorKeys(ed.ta, go));
});

$$('.dom-ch').forEach((el) => {
  const names = (el.dataset.parts || 'html start sol check').split(/\s+/);
  const got = blocks(el);
  const p = Object.fromEntries(names.map((n, i) => [n, got[i] ?? '']));
  el.innerHTML = `<div class="ch-h"><span class="ch-n">Challenge ${chNum(el)}</span><span class="ch-ok">Solved ✓</span></div>
<div class="ch-ask">${el.dataset.askHtml}</div>
<div class="lab-ed"></div>
<div class="lab-bar"><button type="button" class="b go run">Run and check ▸</button><button type="button" class="b sol">Show an answer</button><button type="button" class="b rs">Start over</button><span class="hint">Ctrl + Enter</span></div>
<p class="verdict" aria-live="polite"></p><div class="preview"></div><div class="con" aria-label="Console output"></div>`;
  const editable = names.filter((n) => n === 'html' || n === 'css' || n === 'start');
  const eds = tabs(el, p, editable);
  const frame = mkFrame(el.dataset.height); $('.preview', el).appendChild(frame);
  const hidden = mkFrame(10); hidden.className = 'hid'; hidden.setAttribute('aria-hidden', 'true'); hidden.tabIndex = -1; el.appendChild(hidden);
  const box = consoleBox($('.con', el));
  const v = $('.verdict', el);
  const val = (k) => (eds[k] ? eds[k].value : p[k] || '');
  let want = null, wantFor = null;
  const go = async () => {
    box.clear('Checking…'); v.textContent = ''; v.className = 'verdict';
    const key = val('html') + '\u0000' + val('css');
    if (want === null || wantFor !== key) { want = (await frameRun(hidden, { mode: el.dataset.mode, html: p.html || '', css: p.css || '', js: p.sol, check: p.check })).value; wantFor = key; }
    box.clear('Console: nothing logged yet.');
    const r = await frameRun(frame, { mode: el.dataset.mode, html: val('html'), css: val('css'), js: val('start'), check: p.check }, (d) => box.add(d));
    const ok = !r.err && r.value === want;
    if (!r.err) box.note('Check result: ' + r.value);
    v.className = 'verdict ' + (ok ? 'good' : 'bad');
    v.textContent = ok ? 'Correct. Your page passes the check.' : r.err ? 'The check hit an error: ' + r.err : `Not yet. The check expected ${want}`;
    el.classList.toggle('solved', ok);
  };
  frameRun(frame, { mode: el.dataset.mode, html: p.html || '', css: p.css || '', js: p.start || '' }, (d) => box.add(d));
  box.clear('Console: nothing logged yet.');
  $('.run', el).onclick = go;
  $('.rs', el).onclick = () => { for (const k of editable) eds[k].value = p[k] || ''; v.textContent = ''; el.classList.remove('solved'); frameRun(frame, { mode: el.dataset.mode, html: p.html || '', css: p.css || '', js: p.start || '' }, (d) => box.add(d)); box.clear(); };
  $('.sol', el).onclick = () => { eds.start.value = p.sol; go(); };
  Object.values(eds).forEach((ed) => editorKeys(ed.ta, go));
});
