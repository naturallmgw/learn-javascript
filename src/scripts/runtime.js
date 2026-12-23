// The code that runs inside a console lab's Web Worker (and in tools/check.mjs, inside a Node worker).
// It replaces console, keeps track of timers so it knows when the code has really finished, and
// runs a challenge's check after the learner's code.
import { inspect } from './inspect.js';

export const RUNTIME = `
const inspect = ${inspect.toString()};
const canon = (v) => typeof v === 'string' ? JSON.stringify(v) : inspect(v);
const _st = setTimeout, _ct = clearTimeout, _si = setInterval, _ci = clearInterval;
const pending = new Set();
let lines = 0, indent = '';
self.__logs = [];
const send = (k, s) => { if (k !== 'info') self.__logs.push(s); if (++lines > 400) { if (lines === 401) postMessage({ t: 'out', k: 'info', s: 'More than 400 lines printed. The rest are hidden.' }); return; } postMessage({ t: 'out', k, s: indent ? s.split('\\n').map((l) => indent + l).join('\\n') : s }); };
const fmt = (a) => a.map((x) => inspect(x)).join(' ');
let L0 = 0;
try { L0 = +(/<anonymous>:(\\d+):/.exec(new Function('return new Error().stack')()) || [0, 0])[1]; } catch (e) {}
const where = (e) => { const m = e && e.stack && /<anonymous>:(\\d+):(\\d+)/.exec(e.stack); if (!m || !L0) return ''; const n = +m[1] - L0 - OFFSET + 1; return n > 0 && n <= LINES ? ' (line ' + n + ')' : ''; };
let OFFSET = 0, LINES = 0;
const report = (e, pre) => send('error', (pre || 'Uncaught ') + (e instanceof Error ? e.name + ': ' + e.message + where(e) : inspect(e)));
const counts = {}, timers = {};
const con = {
  log: (...a) => send('log', fmt(a)), info: (...a) => send('log', fmt(a)), debug: (...a) => send('log', fmt(a)),
  warn: (...a) => send('warn', fmt(a)), error: (...a) => send('error', fmt(a)), dir: (x) => send('log', inspect(x)),
  assert: (ok, ...a) => { if (!ok) send('error', 'Assertion failed' + (a.length ? ': ' + fmt(a) : '')); },
  count: (l = 'default') => { counts[l] = (counts[l] || 0) + 1; send('log', l + ': ' + counts[l]); },
  countReset: (l = 'default') => { counts[l] = 0; },
  time: (l = 'default') => { timers[l] = performance.now(); },
  timeEnd: (l = 'default') => { if (l in timers) { send('log', l + ': ' + (performance.now() - timers[l]).toFixed(2) + ' ms'); delete timers[l]; } },
  timeLog: (l = 'default', ...a) => { if (l in timers) send('log', l + ': ' + (performance.now() - timers[l]).toFixed(2) + ' ms' + (a.length ? ' ' + fmt(a) : '')); },
  group: (...a) => { if (a.length) send('log', fmt(a)); indent += '  '; }, groupEnd: () => { indent = indent.slice(2); },
  table: (data) => {
    if (data === null || typeof data !== 'object') return send('log', inspect(data));
    const rows = Object.entries(data);
    const cols = [];
    for (const [, r] of rows) if (r && typeof r === 'object') for (const k of Object.keys(r)) if (!cols.includes(k)) cols.push(k);
    const prim = rows.some(([, r]) => r === null || typeof r !== 'object');
    const head = ['(index)', ...cols, ...(prim ? ['Values'] : [])];
    const body = rows.map(([i, r]) => [i, ...cols.map((c) => (r && typeof r === 'object' && c in r ? inspect(r[c], 1) : '')), ...(prim ? [r !== null && typeof r === 'object' ? '' : inspect(r, 1)] : [])]);
    const w = head.map((h, j) => Math.max(h.length, ...body.map((b) => String(b[j]).length)) + 2);
    const row = (cells) => '│' + cells.map((c, j) => { const s = String(c); const l = Math.floor((w[j] - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(w[j] - s.length - l); }).join('│') + '│';
    send('log', ['┌' + w.map((n) => '─'.repeat(n)).join('┬') + '┐', row(head), '├' + w.map((n) => '─'.repeat(n)).join('┼') + '┤', ...body.map(row), '└' + w.map((n) => '─'.repeat(n)).join('┴') + '┘'].join('\\n'));
  },
};
self.console = con;
self.setTimeout = (f, ms, ...a) => { const id = _st(() => { pending.delete(id); try { if (typeof f === 'function') f(...a); } catch (e) { report(e); } }, ms); pending.add(id); return id; };
self.clearTimeout = (id) => { pending.delete(id); _ct(id); };
self.setInterval = (f, ms, ...a) => { const id = _si(() => { try { f(...a); } catch (e) { report(e); } }, ms); pending.add(id); return id; };
self.clearInterval = (id) => { pending.delete(id); _ci(id); };
self.addEventListener('unhandledrejection', (e) => { e.preventDefault(); report(e.reason, 'Uncaught (in promise) '); });
const AsyncFunction = (async () => {}).constructor;
const settle = async () => { for (;;) { await new Promise((r) => _st(r, 0)); if (!pending.size) return; await new Promise((r) => _st(r, 15)); } };
onmessage = async (e) => {
  const { code, check, sloppy } = e.data;
  const head = (sloppy ? '' : '"use strict";\\n');
  OFFSET = head ? 1 : 0; LINES = code.split('\\n').length;
  const t0 = performance.now();
  let value, err = null;
  try {
    const body = head + code + '\\n;' + (check ? 'return (async () => {\\n' + check + '\\n})();' : '');
    const fn = new AsyncFunction(body);
    value = await fn();
  } catch (x) { err = x; report(x); }
  await settle();
  postMessage({ t: 'done', ms: performance.now() - t0, err: err ? (err instanceof Error ? err.name + ': ' + err.message : inspect(err)) : null, value: err || !check ? undefined : canon(value) });
};`;
