// The Loop: shared behaviour for every page. Theme, progress (stations visited), copy buttons,
// quizzes, the map search, and loading the labs only on pages that have them.
import { $, $$, esc } from './util.js';

const root = document.documentElement;
const KEY = 'js-done';
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- theme ----
const tg = $('#theme');
const setLabel = () => tg && tg.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
setLabel();
tg && tg.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = t;
  try { localStorage.setItem('js-theme', t); } catch (e) {}
  const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0f131a' : '#f6f4ef';
  setLabel();
});

// ---- progress ----
let done = new Set(store.get(KEY, []));
function paint() {
  $$('.done[data-m]').forEach((b) => {
    const on = done.has(b.dataset.m);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? (b.dataset.on || 'Visited ✓') : (b.dataset.off || 'Mark visited');
  });
  $$('[data-st]').forEach((s) => s.classList.toggle('vis', done.has(s.dataset.st)));
  $$('.lineprog[data-t]').forEach((p) => {
    const ids = p.dataset.ids.split(' ');
    const n = ids.filter((id) => done.has(id)).length;
    $('.pt', p).textContent = `${n} of ${ids.length} visited`;
    $('.bar i', p).style.width = (100 * n / ids.length) + '%';
  });
  const all = $('#allprog');
  if (all) { const n = $$('.stn[data-st]').filter((s) => done.has(s.dataset.st)).length; all.textContent = n; }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.done[data-m]'); if (!b) return;
  const id = b.dataset.m; done.has(id) ? done.delete(id) : done.add(id);
  store.set(KEY, [...done]); paint();
});
window.addEventListener('storage', (e) => { if (e.key === KEY) { done = new Set(store.get(KEY, [])); paint(); } });
paint();

// ---- home page: open a line when a station link is followed, and search ----
function reveal(hash, smooth) {
  if (!hash || hash.length < 2) return;
  const el = document.getElementById(decodeURIComponent(hash.slice(1))); if (!el) return;
  const d = el.closest('details.line') || (el.matches('details.line') ? el : null);
  if (d && !d.open) d.open = true;
  requestAnimationFrame(() => {
    el.scrollIntoView({ behavior: smooth && !calm ? 'smooth' : 'auto', block: el.classList.contains('stn') ? 'center' : 'start' });
    if (el.classList.contains('stn')) { el.classList.remove('fresh'); void el.offsetWidth; el.classList.add('fresh'); }
  });
}
if ($('.routes')) {
  reveal(location.hash, false);
  window.addEventListener('hashchange', () => reveal(location.hash, true));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const h = a.getAttribute('href'); if (h.length < 2) return;
    if (document.getElementById(h.slice(1))) { e.preventDefault(); history.pushState(null, '', h); reveal(h, true); }
  });
  $('#openall') && ($('#openall').onclick = () => $$('details.line').forEach((d) => (d.open = true)));
  $('#closeall') && ($('#closeall').onclick = () => $$('details.line').forEach((d) => (d.open = false)));
  const q = $('#find');
  if (q) {
    const count = $('#findn');
    const run = () => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      $$('details.line').forEach((d) => {
        let any = false;
        $$('.stn', d).forEach((s) => { const ok = words.every((w) => s.dataset.find.includes(w)); s.hidden = !ok; if (ok) { any = true; n++; } });
        d.hidden = !any;
        if (words.length && any) d.open = true;
      });
      count.textContent = words.length ? (n ? `${n} station${n === 1 ? '' : 's'} match` : 'No stations match. Try another word.') : '';
    };
    q.addEventListener('input', run);
  }
}

// ---- copy buttons on code blocks (not the ones inside labs) ----
$$('.prose pre.astro-code').forEach((pre) => {
  if (pre.closest('.js-lab, .js-ch, .dom-lab, .dom-ch, .ts-lab, .ts-ch, .node-lab, .node-ch')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
  b.addEventListener('click', () => {
    const ok = () => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText($('code', pre).innerText).then(ok, () => {});
  });
  pre.appendChild(b);
});

// ---- quizzes ----
$$('.quiz[data-json]').forEach((el) => {
  const qs = JSON.parse(el.dataset.json);
  let right = 0, answered = 0;
  const md = (s) => esc(s).replace(/``\s?([\s\S]*?)\s?``|`([^`]+)`/g, (m, a, b) => '<code>' + (a ?? b) + '</code>');
  el.innerHTML = qs.map((q, i) => `<div class="qq" data-i="${i}"><p class="q"><span class="qn">${i + 1}</span>${md(q[0])}</p><div class="opts">${q[1].map((o, j) => `<button type="button" data-j="${j}">${md(o)}</button>`).join('')}</div><p class="fb" aria-live="polite"></p></div>`).join('') + '<p class="qscore" aria-live="polite"></p>';
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.opts button'); if (!b || b.disabled) return;
    const box = b.closest('.qq'), q = qs[+box.dataset.i], j = +b.dataset.j;
    $$('button', box).forEach((x, k) => { x.disabled = true; if (k === q[2]) x.classList.add('right'); });
    if (j !== q[2]) b.classList.add('wrong'); else right++;
    answered++;
    $('.fb', box).innerHTML = `<b>${j === q[2] ? 'Right.' : 'Not quite.'}</b> ${md(q[3])}`;
    if (answered === qs.length) $('.qscore', el).textContent = `You got ${right} of ${qs.length}.` + (right === qs.length ? ' Every one. Mark this station visited.' : ' Read the explanations, then try the challenges again.');
  });
});

// ---- the loop in the home page hero: a train going round the event loop ----
const loop = $('#loopsvg');
if (loop && !calm) loop.classList.add('run');

// ---- labs, loaded only where a page has them ----
if ($('.js-lab, .js-ch')) import('./labs.js');
if ($('.dom-lab, .dom-ch')) import('./domlab.js');
if ($('.ts-lab, .ts-ch')) import('./tslab.js');
if ($('.node-lab, .node-ch')) import('./nodelab.js');

// ---- YouTube: load the player only when the reader presses play ----
$$('.video[data-yt]').forEach((v) => {
  const btn = $('.yt-face', v);
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.dataset.yt) + '?autoplay=1&rel=0';
    f.title = btn.getAttribute('aria-label').replace(/^Play the video: /, '');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    btn.replaceWith(f);
    f.focus();
  });
});
