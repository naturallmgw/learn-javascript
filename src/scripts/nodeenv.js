// A small imitation of Node.js for the Brown line's labs. It runs inside a lab's Web Worker (and in
// tools/check.mjs), so lessons can use real Node code: import from "node:fs/promises", "node:path",
// "node:events", "node:stream", "node:readline", "node:http", "node:util", "node:crypto",
// "node:sqlite", "node:test" and a few more, with an in-memory file system that starts with some
// sample files. Only the parts the lessons use are here; tools/check-node.mjs runs every lab in
// real Node too, to keep the two in step.
// Keep nodeEnv self-contained: its source text is copied into the worker.

// Rewrites ES module syntax into something an AsyncFunction body can run, keeping line numbers.
export function transformNode(code) {
  let cjs = /\brequire\s*\(/.test(code) && !/^\s*import\s/m.test(code);
  const names = (spec) => spec.replace(/\s+as\s+/g, ': ');
  let out = code.replace(/^([ \t]*)import\s+([\s\S]*?)\s+from\s+(['"])([^'"]+)\3;?/gm, (m, ind, what, q, mod) => {
    const nl = '\n'.repeat((m.match(/\n/g) || []).length);
    const M = `__node(${JSON.stringify(mod)})`;
    what = what.trim();
    let s;
    const def = /^([A-Za-z_$][\w$]*)\s*(?:,\s*([\s\S]+))?$/.exec(what);
    if (what.startsWith('* as ')) s = `const ${what.slice(5).trim()} = ${M};`;
    else if (what.startsWith('{')) s = `const ${names(what.replace(/\s+/g, ' '))} = ${M};`;
    else if (def) {
      s = `const ${def[1]} = ${M}.default;`;
      if (def[2]) s += def[2].trim().startsWith('*') ? ` const ${def[2].trim().slice(5).trim()} = ${M};` : ` const ${names(def[2].replace(/\s+/g, ' '))} = ${M};`;
    } else s = m;
    return ind + s + nl;
  });
  out = out.replace(/^([ \t]*)import\s+(['"])([^'"]+)\2;?/gm, (m, ind, q, mod) => `${ind}__node(${JSON.stringify(mod)});`);
  out = out.replace(/\bimport\.meta\b/g, '__importMeta');
  out = out.replace(/\bawait\s+import\s*\(/g, 'await __dynImport(');
  const exp = [];
  out = out.replace(/^([ \t]*)export\s+default\s+/gm, (m, ind) => { exp.push('default: __default'); return ind + 'const __default = '; });
  out = out.replace(/^([ \t]*)export\s+((?:async\s+)?function\*?\s*([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*)|class\s+([A-Za-z_$][\w$]*))/gm, (m, ind, decl, f, v, c) => { exp.push(f || v || c); return ind + decl; });
  out = out.replace(/^([ \t]*)export\s*\{([^}]*)\};?/gm, (m, ind, list) => { for (const part of list.split(',').map((x) => x.trim()).filter(Boolean)) { const [a, b] = part.split(/\s+as\s+/); exp.push(b ? `${b}: ${a}` : a); } return ind; });
  return { code: out, cjs, sqlite: /['"](node:)?sqlite['"]/.test(code), exports: exp };
}

export function nodeEnv(cfg) {
  const inspect = cfg.inspect;
  const CWD = '/app';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const _setTimeout = self.setTimeout;
  const later = (fn) => Promise.resolve().then(fn);

  // ---------- Buffer ----------
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  class Buffer extends Uint8Array {
    static from(x, e) {
      if (typeof x === 'string') {
        if (e === 'hex') { const b = new Buffer(x.length >> 1); for (let i = 0; i < b.length; i++) b[i] = parseInt(x.substr(i * 2, 2), 16); return b; }
        if (e === 'base64' || e === 'base64url') { const s = atob(x.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '') + '==='.slice((x.length + 3) % 4)); const b = new Buffer(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
        if (e === 'latin1' || e === 'binary' || e === 'ascii') { const b = new Buffer(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i) & 255; return b; }
        const u = enc.encode(x); const b = new Buffer(u.length); b.set(u); return b;
      }
      if (x instanceof ArrayBuffer) return new Buffer(x);
      const b = new Buffer(x.length); b.set(x); return b;
    }
    static alloc(n, fill = 0) { const b = new Buffer(n); b.fill(typeof fill === 'string' ? fill.charCodeAt(0) : fill); return b; }
    static concat(list, total) { total ??= list.reduce((n, b) => n + b.length, 0); const b = new Buffer(total); let o = 0; for (const x of list) { b.set(x.subarray(0, total - o), o); o += x.length; if (o >= total) break; } return b; }
    static byteLength(s, e) { return typeof s === 'string' ? Buffer.from(s, e).length : s.byteLength; }
    static isBuffer(b) { return b instanceof Buffer; }
    toString(e = 'utf8', start = 0, end = this.length) {
      const v = this.subarray(start, end);
      if (e === 'hex') return [...v].map((n) => n.toString(16).padStart(2, '0')).join('');
      if (e === 'base64' || e === 'base64url') {
        let s = '';
        for (let i = 0; i < v.length; i += 3) {
          const n = (v[i] << 16) | ((v[i + 1] ?? 0) << 8) | (v[i + 2] ?? 0);
          s += B64[n >> 18] + B64[(n >> 12) & 63] + (i + 1 < v.length ? B64[(n >> 6) & 63] : '=') + (i + 2 < v.length ? B64[n & 63] : '=');
        }
        return e === 'base64url' ? s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : s;
      }
      if (e === 'latin1' || e === 'binary' || e === 'ascii') return String.fromCharCode(...v);
      return dec.decode(v);
    }
    equals(o) { return this.length === o.length && this.every((x, i) => x === o[i]); }
    toJSON() { return { type: 'Buffer', data: [...this] }; }
  }
  const toBuf = (x, e) => (x instanceof Uint8Array ? (x instanceof Buffer ? x : Buffer.from(x)) : Buffer.from(String(x), e));

  // ---------- events ----------
  class EventEmitter {
    constructor() { this._ev = new Map(); this._max = 10; }
    on(n, f) { this._ev.has(n) || this._ev.set(n, []); this._ev.get(n).push(f); if (n !== 'newListener') this.emit?.call(this, 'newListener', n, f) ; return this; }
    addListener(n, f) { return this.on(n, f); }
    prependListener(n, f) { this._ev.has(n) || this._ev.set(n, []); this._ev.get(n).unshift(f); return this; }
    once(n, f) { const w = (...a) => { this.off(n, w); f.apply(this, a); }; w.listener = f; return this.on(n, w); }
    off(n, f) { const l = this._ev.get(n); if (l) { const i = l.findLastIndex((x) => x === f || x.listener === f); if (i >= 0) l.splice(i, 1); if (!l.length) this._ev.delete(n); } return this; }
    removeListener(n, f) { return this.off(n, f); }
    removeAllListeners(n) { n === undefined ? this._ev.clear() : this._ev.delete(n); return this; }
    emit(n, ...a) {
      const l = this._ev.get(n);
      if (!l || !l.length) {
        if (n === 'error') { const e = a[0] instanceof Error ? a[0] : Object.assign(new Error('Unhandled error. (' + inspect(a[0]) + ')'), { code: 'ERR_UNHANDLED_ERROR' }); throw e; }
        return false;
      }
      for (const f of [...l]) f.apply(this, a);
      return true;
    }
    listenerCount(n) { return (this._ev.get(n) || []).length; }
    listeners(n) { return (this._ev.get(n) || []).map((f) => f.listener || f); }
    eventNames() { return [...this._ev.keys()]; }
    setMaxListeners(n) { this._max = n; return this; }
    getMaxListeners() { return this._max; }
  }
  EventEmitter.prototype.on = (function (on) { return function (n, f) { this._ev ??= new Map(); return on.call(this, n, f); }; })(EventEmitter.prototype.on);
  for (const k of ['emit', 'off', 'listenerCount', 'listeners', 'eventNames', 'removeAllListeners', 'prependListener']) {
    const orig = EventEmitter.prototype[k];
    EventEmitter.prototype[k] = function (...a) { this._ev ??= new Map(); return orig.apply(this, a); };
  }
  // newListener is rarely used; keep emit simple
  EventEmitter.prototype.on = function (n, f) { this._ev ??= new Map(); this._ev.has(n) || this._ev.set(n, []); this._ev.get(n).push(f); return this; };
  EventEmitter.EventEmitter = EventEmitter;
  EventEmitter.once = (em, n) => new Promise((res, rej) => {
    const ok = (...a) => { em.off('error', bad); res(a); };
    const bad = (e) => { em.off(n, ok); rej(e); };
    em.once(n, ok); if (n !== 'error') em.once('error', bad);
  });
  EventEmitter.on = (em, n) => {
    const q = [], w = []; let err = null;
    em.on(n, (...a) => (w.length ? w.shift().res({ value: a, done: false }) : q.push(a)));
    em.on('error', (e) => { err = e; while (w.length) w.shift().rej(e); });
    return { [Symbol.asyncIterator]() { return this; }, next() { if (q.length) return Promise.resolve({ value: q.shift(), done: false }); if (err) return Promise.reject(err); return new Promise((res, rej) => w.push({ res, rej })); }, return() { return Promise.resolve({ done: true }); } };
  };
  EventEmitter.default = EventEmitter;
  EventEmitter.defaultMaxListeners = 10;

  // ---------- path (POSIX) ----------
  const norm = (p) => {
    const abs = p.startsWith('/'); const out = [];
    for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') { if (out.length && out.at(-1) !== '..') out.pop(); else if (!abs) out.push('..'); } else out.push(s); }
    const r = (abs ? '/' : '') + out.join('/');
    return r || (abs ? '/' : '.');
  };
  const path = {
    sep: '/', delimiter: ':',
    normalize: (p) => { const n = norm(p); return p.endsWith('/') && n !== '/' ? n + '/' : n; },
    join: (...a) => { const j = a.filter((x) => x !== '').join('/'); return j ? path.normalize(j) : '.'; },
    resolve: (...a) => { let r = ''; for (let i = a.length - 1; i >= 0 && !r.startsWith('/'); i--) if (a[i]) r = a[i] + (r ? '/' + r : ''); if (!r.startsWith('/')) r = process.cwd() + (r ? '/' + r : ''); return norm(r); },
    isAbsolute: (p) => p.startsWith('/'),
    dirname: (p) => { if (!p) return '.'; const s = p.replace(/\/+$/, '') || '/'; const i = s.lastIndexOf('/'); return i < 0 ? '.' : i === 0 ? '/' : s.slice(0, i); },
    basename: (p, ext) => { const b = p.replace(/\/+$/, '').split('/').pop() || ''; return ext && b.endsWith(ext) && b !== ext ? b.slice(0, -ext.length) : b; },
    extname: (p) => { const b = path.basename(p); const i = b.lastIndexOf('.'); return i <= 0 ? '' : b.slice(i); },
    relative: (from, to) => { const f = path.resolve(from).split('/').filter(Boolean), t = path.resolve(to).split('/').filter(Boolean); let i = 0; while (i < f.length && i < t.length && f[i] === t[i]) i++; return [...Array(f.length - i).fill('..'), ...t.slice(i)].join('/'); },
    parse: (p) => { const root = p.startsWith('/') ? '/' : ''; const base = path.basename(p); const ext = path.extname(p); const dir = p.includes('/') ? path.dirname(p) : ''; return { root, dir, base, ext, name: ext ? base.slice(0, -ext.length) : base }; },
    format: (o) => { const base = o.base || (o.name || '') + (o.ext ? (o.ext.startsWith('.') ? '' : '.') + o.ext : ''); const dir = o.dir || o.root || ''; return dir ? (dir === o.root ? dir + base : dir + '/' + base) : base; },
    toNamespacedPath: (p) => p,
    matchesGlob: (p, g) => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\/?/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0000/g, '(?:.*/)?') + '$').test(p),
  };
  path.posix = path; path.default = path;

  // ---------- process ----------
  let stdoutPart = '', stderrPart = '';
  const writeOut = (k, s) => {
    if (k === 'log') { stdoutPart += s; const parts = stdoutPart.split('\n'); stdoutPart = parts.pop(); for (const l of parts) cfg.send('log', l); }
    else { stderrPart += s; const parts = stderrPart.split('\n'); stderrPart = parts.pop(); for (const l of parts) cfg.send('error', l); }
  };
  const flush = () => { if (stdoutPart) { cfg.send('log', stdoutPart); stdoutPart = ''; } if (stderrPart) { cfg.send('error', stderrPart); stderrPart = ''; } };
  const t0 = performance.now();
  const process = new EventEmitter();
  Object.assign(process, {
    argv: ['/usr/local/bin/node', '/app/main.js', ...(cfg.argv || [])],
    argv0: 'node', execArgv: [], execPath: '/usr/local/bin/node',
    env: { NODE_ENV: 'development', HOME: '/home/learner', USER: 'learner', SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'en_US.UTF-8', ...(cfg.env || {}) },
    platform: 'linux', arch: 'x64', pid: 4242, ppid: 4200, title: 'node',
    version: 'v24.11.0', versions: { node: '24.11.0', v8: '13.6.233.10-node.29', uv: '1.51.0', modules: '137' },
    release: { name: 'node', lts: 'Krypton' },
    exitCode: undefined,
    cwd: () => cwd, chdir: (d) => { const p = path.resolve(d); if (!vol.has(p) || vol.get(p).type !== 'dir') throw fsErr('ENOENT', 'chdir', process.cwd() + ' -> \'' + d); cwd = p; },
    exit: (c) => { if (c !== undefined) process.exitCode = c; flush(); throw { __exit: process.exitCode ?? 0 }; },
    nextTick: (f, ...a) => queueMicrotask(() => f(...a)),
    uptime: () => 3.2 + (performance.now() - t0) / 1000,
    hrtime: Object.assign((prev) => { const ns = BigInt(Math.round((performance.now() + 1e6) * 1e6)); const s = Number(ns / 1000000000n), n = Number(ns % 1000000000n); return prev ? [s - prev[0], n - prev[1]] : [s, n]; }, { bigint: () => BigInt(Math.round((performance.now() + 1e6) * 1e6)) }),
    memoryUsage: Object.assign(() => ({ rss: 45875200, heapTotal: 6406144, heapUsed: 5102368, external: 1720421, arrayBuffers: 10515 }), { rss: () => 45875200 }),
    cpuUsage: () => ({ user: 38000, system: 9000 }),
    emitWarning: (w) => cfg.send('error', '(node:4242) Warning: ' + (w.message || w)),
    stdout: Object.assign(new EventEmitter(), { write: (s, e, cb) => { writeOut('log', typeof s === 'string' ? s : toBuf(s).toString()); (typeof e === 'function' ? e : cb)?.(); return true; }, isTTY: false, columns: 80, rows: 24 }),
    stderr: Object.assign(new EventEmitter(), { write: (s, e, cb) => { writeOut('err', typeof s === 'string' ? s : toBuf(s).toString()); (typeof e === 'function' ? e : cb)?.(); return true; }, isTTY: false }),
  });
  let cwd = CWD;

  // ---------- os ----------
  const os = {
    EOL: '\n', platform: () => 'linux', type: () => 'Linux', arch: () => 'x64', release: () => '6.8.0-48-generic', machine: () => 'x86_64',
    hostname: () => 'learner-pc', homedir: () => '/home/learner', tmpdir: () => '/tmp', endianness: () => 'LE',
    userInfo: () => ({ uid: 1000, gid: 1000, username: 'learner', homedir: '/home/learner', shell: '/bin/bash' }),
    cpus: () => Array.from({ length: 4 }, () => ({ model: 'Virtual CPU @ 2.40GHz', speed: 2400, times: { user: 1, nice: 0, sys: 1, idle: 9, irq: 0 } })),
    availableParallelism: () => 4, totalmem: () => 8589934592, freemem: () => 5368709120, uptime: () => 86400, loadavg: () => [0.42, 0.37, 0.3],
    networkInterfaces: () => ({ lo: [{ address: '127.0.0.1', family: 'IPv4', internal: true }] }),
  };
  os.default = os;

  // ---------- file system ----------
  const vol = new Map(); // absolute path -> { type: 'dir' } | { type: 'file', data: Uint8Array | (() => Uint8Array) }
  const now = () => new Date();
  const MSG = { ENOENT: 'no such file or directory', EEXIST: 'file already exists', EISDIR: 'illegal operation on a directory', ENOTDIR: 'not a directory', ENOTEMPTY: 'directory not empty', EACCES: 'permission denied' };
  const ERRNO = { ENOENT: -2, EEXIST: -17, EISDIR: -21, ENOTDIR: -20, ENOTEMPTY: -39, EACCES: -13 };
  function fsErr(code, syscall, p, dest) {
    const e = new Error(`${code}: ${MSG[code]}, ${syscall}${p !== undefined ? ` '${p}'` : ''}${dest !== undefined ? ` -> '${dest}'` : ''}`);
    e.errno = ERRNO[code]; e.code = code; e.syscall = syscall; if (p !== undefined) e.path = p; if (dest !== undefined) e.dest = dest;
    return e;
  }
  const P = (p) => path.resolve(p instanceof URL ? p.pathname : String(p));
  const mkparents = (abs) => { const parts = abs.split('/').filter(Boolean); let cur = ''; for (const s of parts.slice(0, -1)) { cur += '/' + s; if (!vol.has(cur)) vol.set(cur, { type: 'dir', mtime: now() }); } };
  const put = (abs, data) => { mkparents(abs); vol.set(abs, { type: 'file', data, mtime: now() }); };
  const getData = (n) => (typeof n.data === 'function' ? (n.data = n.data()) : n.data);
  const children = (abs) => { const pre = abs === '/' ? '/' : abs + '/'; const out = []; for (const k of vol.keys()) if (k.startsWith(pre) && k.length > pre.length && !k.slice(pre.length).includes('/')) out.push(k.slice(pre.length)); return out.sort(); };
  const parentOk = (abs, syscall, p) => { const d = path.dirname(abs); const n = vol.get(d); if (!n) throw fsErr('ENOENT', syscall, p); if (n.type !== 'dir') throw fsErr('ENOTDIR', syscall, p); };
  const encOf = (o) => (typeof o === 'string' ? o : o && o.encoding) || null;
  const out = (buf, o) => { const e = encOf(o); return e ? buf.toString(e) : buf; };
  class Stats {
    constructor(n, abs) { const d = n.type === 'file' ? getData(n) : null; this.dev = 2049; this.mode = n.type === 'dir' ? 16877 : 33188; this.nlink = 1; this.uid = 1000; this.gid = 1000; this.size = d ? d.length : 4096; this.blksize = 4096; this.ino = abs.length * 7919; this.mtimeMs = +n.mtime; this.mtime = n.mtime; this.ctime = n.mtime; this.birthtime = n.mtime; this.atime = n.mtime; this._t = n.type; }
    isFile() { return this._t === 'file'; } isDirectory() { return this._t === 'dir'; } isSymbolicLink() { return false; }
  }
  class Dirent { constructor(name, parentPath, type) { this.name = name; this.parentPath = parentPath; this.path = parentPath; this._t = type; } isFile() { return this._t === 'file'; } isDirectory() { return this._t === 'dir'; } isSymbolicLink() { return false; } }
  const S = {
    readFile(p, o) { const abs = P(p); const n = vol.get(abs); if (!n) throw fsErr('ENOENT', 'open', String(p)); if (n.type === 'dir') throw fsErr('EISDIR', 'read', undefined) ; return out(toBuf(getData(n)), o); },
    writeFile(p, data, o) { const abs = P(p); if (vol.get(abs)?.type === 'dir') throw fsErr('EISDIR', 'open', String(p)); parentOk(abs, 'open', String(p)); put(abs, toBuf(typeof data === 'string' ? data : data, encOf(o) || 'utf8')); },
    appendFile(p, data, o) { const abs = P(p); const n = vol.get(abs); if (!n) return S.writeFile(p, data, o); const add = toBuf(data, encOf(o) || 'utf8'); put(abs, Buffer.concat([toBuf(getData(n)), add])); },
    readdir(p, o = {}) {
      const abs = P(p); const n = vol.get(abs); if (!n) throw fsErr('ENOENT', 'scandir', String(p)); if (n.type !== 'dir') throw fsErr('ENOTDIR', 'scandir', String(p));
      const list = [];
      const queue = [[abs, '']];
      while (queue.length) { const [dir, rel] = queue.shift(); for (const c of children(dir)) { const full = dir === '/' ? '/' + c : dir + '/' + c; const t = vol.get(full).type; list.push(o.withFileTypes ? new Dirent(c, dir, t) : rel + c); if (o.recursive && t === 'dir') queue.push([full, rel + c + '/']); } }
      return list;
    },
    mkdir(p, o = {}) {
      const abs = P(p); const n = vol.get(abs);
      if (n) { if (o.recursive && n.type === 'dir') return undefined; throw fsErr('EEXIST', 'mkdir', String(p)); }
      if (o.recursive) { const parts = abs.split('/').filter(Boolean); let cur = '', first; for (const s of parts) { cur += '/' + s; if (!vol.has(cur)) { vol.set(cur, { type: 'dir', mtime: now() }); first ??= cur; } else if (vol.get(cur).type !== 'dir') throw fsErr('ENOTDIR', 'mkdir', String(p)); } return first; }
      parentOk(abs, 'mkdir', String(p)); vol.set(abs, { type: 'dir', mtime: now() }); return undefined;
    },
    stat(p) { const abs = P(p); const n = vol.get(abs); if (!n) throw fsErr('ENOENT', 'stat', String(p)); return new Stats(n, abs); },
    access(p) { if (!vol.has(P(p))) throw fsErr('ENOENT', 'access', String(p)); },
    unlink(p) { const abs = P(p); const n = vol.get(abs); if (!n) throw fsErr('ENOENT', 'unlink', String(p)); if (n.type === 'dir') throw fsErr('EISDIR', 'unlink', String(p)); vol.delete(abs); },
    rmdir(p) { const abs = P(p); const n = vol.get(abs); if (!n) throw fsErr('ENOENT', 'rmdir', String(p)); if (n.type !== 'dir') throw fsErr('ENOTDIR', 'rmdir', String(p)); if (children(abs).length) throw fsErr('ENOTEMPTY', 'rmdir', String(p)); vol.delete(abs); },
    rm(p, o = {}) {
      const abs = P(p); const n = vol.get(abs);
      if (!n) { if (o.force) return; throw fsErr('ENOENT', 'stat', String(p)); }
      if (n.type === 'dir') { if (!o.recursive) { const e = new Error(`Path is a directory: rm returned EISDIR (is a directory) ${String(p)}`); e.code = 'ERR_FS_EISDIR'; throw e; } for (const k of [...vol.keys()]) if (k.startsWith(abs + '/')) vol.delete(k); }
      vol.delete(abs);
    },
    rename(a, b) { const A = P(a), Bp = P(b); const n = vol.get(A); if (!n) throw fsErr('ENOENT', 'rename', String(a), String(b)); parentOk(Bp, 'rename', String(a)); for (const k of [...vol.keys()]) if (k === A || k.startsWith(A + '/')) { const v = vol.get(k); vol.delete(k); vol.set(Bp + k.slice(A.length), v); } },
    copyFile(a, b) { const n = vol.get(P(a)); if (!n) throw fsErr('ENOENT', 'copyfile', String(a), String(b)); parentOk(P(b), 'copyfile', String(a)); put(P(b), toBuf(getData(n))); },
    exists(p) { return vol.has(P(p)); },
  };
  const fsp = {};
  for (const k of ['readFile', 'writeFile', 'appendFile', 'readdir', 'mkdir', 'stat', 'access', 'unlink', 'rmdir', 'rm', 'rename', 'copyFile']) fsp[k] = async (...a) => { await null; return S[k](...a); };
  fsp.lstat = fsp.stat;
  fsp.cp = async (a, b, o = {}) => { const A = P(a), Bp = P(b); const n = vol.get(A); if (!n) throw fsErr('ENOENT', 'lstat', String(a)); if (n.type === 'file') return S.copyFile(a, b); if (!o.recursive) { const e = new Error(`Recursive option is required to copy a directory: cp returned EISDIR (${String(a)} is a directory (not copied)) ${String(a)}`); e.code = 'ERR_FS_EISDIR'; throw e; } for (const [k, v] of [...vol]) if (k === A || k.startsWith(A + '/')) { const t = Bp + k.slice(A.length); mkparents(t); vol.set(t, v.type === 'dir' ? { type: 'dir', mtime: now() } : { type: 'file', data: toBuf(getData(v)), mtime: now() }); } };
  fsp.open = async (p, flags = 'r') => {
    const abs = P(p);
    if (flags.startsWith('r') && !vol.has(abs)) throw fsErr('ENOENT', 'open', String(p));
    if (flags.startsWith('w')) S.writeFile(p, '');
    if (flags.startsWith('a') && !vol.has(abs)) S.writeFile(p, '');
    const fh = {
      fd: 20 + vol.size, readFile: (o) => fsp.readFile(p, o), writeFile: (d, o) => fsp.writeFile(p, d, o), appendFile: (d, o) => fsp.appendFile(p, d, o),
      write: async (d) => { S.appendFile(p, d); return { bytesWritten: toBuf(d).length }; }, stat: () => fsp.stat(p), close: async () => {},
      readLines: () => rl.createInterface({ input: fsMod.createReadStream(p) }), createReadStream: (o) => fsMod.createReadStream(p, o),
      [Symbol.asyncDispose]: async () => {},
    };
    return fh;
  };
  fsp.watch = async function* () { await new Promise(() => {}); };
  fsp.constants = { F_OK: 0, R_OK: 4, W_OK: 2, X_OK: 1 };
  fsp.default = fsp;

  const fsMod = {
    promises: fsp, constants: fsp.constants,
    existsSync: (p) => S.exists(p),
    readFileSync: S.readFile, writeFileSync: S.writeFile, appendFileSync: S.appendFile, readdirSync: S.readdir, mkdirSync: S.mkdir, statSync: S.stat, lstatSync: S.stat,
    unlinkSync: S.unlink, rmSync: S.rm, rmdirSync: S.rmdir, renameSync: S.rename, copyFileSync: S.copyFile, accessSync: S.access,
    createReadStream(p, o = {}) {
      if (typeof o === 'string') o = { encoding: o };
      const hwm = o.highWaterMark || 65536; let pos = o.start || 0, data = null;
      const r = new Readable({ encoding: o.encoding, highWaterMark: hwm, read() {
        if (!data) { const n = vol.get(P(p)); if (!n) { this.destroy(fsErr('ENOENT', 'open', String(p))); return; } data = toBuf(getData(n)); }
        const end = Math.min(data.length, o.end !== undefined ? o.end + 1 : data.length);
        if (pos >= end) { this.push(null); return; }
        const chunk = data.subarray(pos, Math.min(pos + hwm, end)); pos += chunk.length; this.bytesRead = pos;
        this.push(Buffer.from(chunk));
      } });
      r.path = String(p); r.bytesRead = 0;
      return r;
    },
    createWriteStream(p, o = {}) {
      if (typeof o === 'string') o = { encoding: o };
      const abs = P(p);
      try { if (o.flags === 'a') { if (!vol.has(abs)) S.writeFile(p, ''); } else S.writeFile(p, ''); } catch (e) { const w = new Writable(); later(() => w.destroy(e)); return w; }
      const w = new Writable({ highWaterMark: o.highWaterMark || 16384, write(chunk, e, cb) { const n = vol.get(abs); n.data = Buffer.concat([toBuf(getData(n)), toBuf(chunk)]); this.bytesWritten += chunk.length; cb(); } });
      w.path = String(p); w.bytesWritten = 0;
      return w;
    },
    watch: () => Object.assign(new EventEmitter(), { close() {} }),
  };
  for (const k of ['readFile', 'writeFile', 'appendFile', 'readdir', 'mkdir', 'stat', 'unlink', 'rm', 'rename', 'copyFile', 'access']) fsMod[k] = (...a) => { const cb = a.pop(); later(() => { let r, e = null; try { r = S[k](...a); } catch (x) { e = x; } cb(e, r); }); };
  fsMod.default = fsMod;

  // ---------- streams ----------
  class Readable extends EventEmitter {
    constructor(o = {}) {
      super();
      this._buf = []; this._done = false; this._err = null; this._wake = null; this._reading = false;
      this.readableObjectMode = !!(o.objectMode || o.readableObjectMode); this._enc = o.encoding || null;
      this.readableHighWaterMark = o.highWaterMark ?? (this.readableObjectMode ? 16 : 65536);
      this.readableEnded = false; this.destroyed = false; this._flowing = false; this._paused = false;
      if (o.read) this._read = o.read; if (o.destroy) this._destroy = o.destroy;
      if (o.signal) o.signal.addEventListener('abort', () => this.destroy(Object.assign(new Error('The operation was aborted'), { name: 'AbortError', code: 'ABORT_ERR' })));
    }
    _read() {}
    push(c) {
      if (this._done) return false;
      if (c === null) this._done = true;
      else { if (!this.readableObjectMode && typeof c === 'string') c = Buffer.from(c); this._buf.push(c); }
      const w = this._wake; this._wake = null; w && w();
      return this._buf.length < (this.readableObjectMode ? this.readableHighWaterMark : 16);
    }
    unshift(c) { this._buf.unshift(c); }
    setEncoding(e) { this._enc = e; return this; }
    get readableLength() { return this._buf.length; }
    destroy(err) {
      if (this.destroyed) return this; this.destroyed = true; this._done = true;
      if (err) this._err = err;
      const w = this._wake; this._wake = null; w && w();
      this._destroy?.(err || null, () => {});
      later(() => { if (err && (this.listenerCount('error') || !this._iterating)) this.emit('error', err); this.emit('close'); });
      return this;
    }
    async _next() {
      for (;;) {
        if (this._err) throw this._err;
        if (this._buf.length) {
          let v = this._buf.shift();
          if (this._enc && v instanceof Uint8Array) v = toBuf(v).toString(this._enc);
          return { value: v, done: false };
        }
        if (this._done) return { value: undefined, done: true };
        const p = new Promise((r) => (this._wake = r));
        if (!this._reading) {
          this._reading = true;
          try { const r = this._read(this.readableHighWaterMark); if (r && r.then) await r; } catch (e) { this.destroy(e); }
          this._reading = false;
        }
        if (!this._buf.length && !this._done && !this._err) await p;
      }
    }
    _ended() { if (!this.readableEnded) { this.readableEnded = true; later(() => { this.emit('end'); this.emit('close'); }); } }
    [Symbol.asyncIterator]() {
      this._iterating = true;
      return {
        next: async () => { const r = await this._next(); if (r.done) this._ended(); return r; },
        return: async () => { if (!this._done) this.destroy(); return { done: true, value: undefined }; },
        [Symbol.asyncIterator]() { return this; },
      };
    }
    on(n, f) {
      super.on(n, f);
      if (n === 'data' && !this._flowing) { this._flowing = true; later(() => this._flow()); }
      if (n === 'readable' && !this._flowing) { this._flowing = true; later(() => this._flow(true)); }
      return this;
    }
    async _flow(readable) {
      try {
        for (;;) {
          if (this._paused) await new Promise((r) => (this._resume = r));
          const r = await this._next(); if (r.done) break;
          if (readable) { this._buf.unshift(r.value); this.emit('readable'); this._buf.length && this._buf.shift(); } else this.emit('data', r.value);
        }
        this._ended();
      } catch (e) { if (!this._errored) { this._errored = true; this.emit('error', e); } }
    }
    pause() { this._paused = true; return this; }
    resume() { this._paused = false; const r = this._resume; this._resume = null; r && r(); if (!this._flowing) { this._flowing = true; later(() => this._flow()); } return this; }
    isPaused() { return this._paused; }
    pipe(dest, o = {}) {
      (async () => {
        for await (const c of this) if (dest.write(c) === false) await new Promise((r) => dest.once('drain', r));
        if (o.end !== false) dest.end();
      })().catch((e) => dest.destroy?.(e));
      dest.emit?.('pipe', this);
      return dest;
    }
    async toArray() { const a = []; for await (const c of this) a.push(c); return a; }
    map(fn) { const src = this; return Readable.from((async function* () { for await (const c of src) yield await fn(c); })()); }
    filter(fn) { const src = this; return Readable.from((async function* () { for await (const c of src) if (await fn(c)) yield c; })()); }
    static from(it, o = {}) {
      if (typeof it === 'string' || it instanceof Uint8Array) it = [it];
      const g = (it[Symbol.asyncIterator] || it[Symbol.iterator]).call(it);
      return new Readable({ objectMode: true, ...o, async read() { try { const { value, done } = await g.next(); this.push(done ? null : value); } catch (e) { this.destroy(e); } } });
    }
  }
  class Writable extends EventEmitter {
    constructor(o = {}) {
      super(); this._wInit(o);
      if (o.write) this._write = o.write; if (o.final) this._final = o.final; if (o.destroy) this._destroy = o.destroy;
    }
    _wInit(o) { this._q = []; this._busy = false; this._ending = false; this._finishing = false; this.writableFinished = false; this.writableEnded = false; this.writableObjectMode = !!(o.objectMode || o.writableObjectMode); this.writableHighWaterMark = o.highWaterMark ?? (this.writableObjectMode ? 16 : 16384); this._len = 0; this.writableNeedDrain = false; this.destroyed = false; this._decode = o.decodeStrings !== false; }
    _write(c, e, cb) { cb(); }
    write(chunk, e, cb) {
      if (typeof e === 'function') { cb = e; e = undefined; }
      if (this._ending) { const err = Object.assign(new Error('write after end'), { code: 'ERR_STREAM_WRITE_AFTER_END' }); later(() => { cb?.(err); this.emit('error', err); }); return false; }
      if (!this.writableObjectMode && typeof chunk === 'string' && this._decode) chunk = Buffer.from(chunk, e);
      this._q.push([chunk, cb]); this._len += this.writableObjectMode ? 1 : chunk.length;
      this._pump();
      const ok = this._len < this.writableHighWaterMark;
      if (!ok) this.writableNeedDrain = true;
      return ok;
    }
    get writableLength() { return this._len; }
    _pump() {
      if (this._busy || this.destroyed) return;
      const item = this._q.shift();
      if (!item) {
        if (this.writableNeedDrain && !this._ending) { this.writableNeedDrain = false; later(() => this.emit('drain')); }
        if (this._ending && !this._finishing) this._finish();
        return;
      }
      this._busy = true;
      const [c, cb] = item; let called = false;
      const done = (err) => {
        if (called) return; called = true; this._busy = false; this._len -= this.writableObjectMode ? 1 : c.length;
        if (err) { cb?.(err); this.destroy(err); return; }
        cb?.(); later(() => this._pump());
      };
      try { this._write(c, this.writableObjectMode || typeof c !== 'object' ? 'utf8' : 'buffer', done); } catch (e) { done(e); }
    }
    end(chunk, e, cb) {
      if (typeof chunk === 'function') { cb = chunk; chunk = undefined; } else if (typeof e === 'function') { cb = e; e = undefined; }
      if (chunk !== undefined && chunk !== null) this.write(chunk, e);
      this._ending = true; this.writableEnded = true;
      if (cb) this.once('finish', cb);
      this._pump();
      return this;
    }
    _finish() {
      this._finishing = true;
      const done = (err) => { if (err) return this.destroy(err); this.writableFinished = true; later(() => { this.emit('finish'); if (!(this instanceof Readable)) this.emit('close'); }); };
      if (this._final) { try { this._final(done); } catch (e) { done(e); } } else done();
    }
    destroy(err) {
      if (this.destroyed) return this; this.destroyed = true;
      this._destroy?.(err || null, () => {});
      later(() => { if (err) this.emit('error', err); this.emit('close'); });
      return this;
    }
    cork() {} uncork() {}
  }
  class Duplex extends Readable {
    constructor(o = {}) { super(o); this._wInit({ ...o, objectMode: o.objectMode || o.writableObjectMode }); if (o.write) this._write = o.write; if (o.final) this._final = o.final; }
  }
  for (const k of ['_wInit', 'write', '_pump', 'end', '_finish', 'cork', 'uncork']) Duplex.prototype[k] = Writable.prototype[k];
  Object.defineProperty(Duplex.prototype, 'writableLength', Object.getOwnPropertyDescriptor(Writable.prototype, 'writableLength'));
  class Transform extends Duplex {
    constructor(o = {}) { super(o); if (o.transform) this._transform = o.transform; if (o.flush) this._flush = o.flush; }
    _transform(c, e, cb) { cb(null, c); }
    _write(c, e, cb) { this._transform(c, e, (err, data) => { if (data !== undefined && data !== null) this.push(data); cb(err); }); }
    _final(cb) {
      const end = (err, data) => { if (err) return cb(err); if (data !== undefined && data !== null) this.push(data); this.push(null); cb(); };
      if (this._flush) this._flush(end); else end();
    }
  }
  class PassThrough extends Transform {}
  const isReadable = (s) => s && typeof s[Symbol.asyncIterator] === 'function';
  async function pipelineP(...s) {
    let opts = {}; if (s.length && s.at(-1) && typeof s.at(-1) === 'object' && !isReadable(s.at(-1)) && !(s.at(-1) instanceof EventEmitter) && !Array.isArray(s.at(-1))) opts = s.pop();
    let it = s[0];
    if (typeof it === 'function') it = it();
    const errs = [];
    for (const mid of s.slice(1, -1)) {
      if (typeof mid === 'function') it = mid(it, opts);
      else {
        const src = it;
        (async () => { try { for await (const c of src) if (mid.write(c) === false) await new Promise((r) => mid.once('drain', r)); mid.end(); } catch (e) { errs.push(e); mid.destroy(e); } })();
        it = mid;
      }
    }
    const last = s.at(-1);
    if (typeof last === 'function') return await last(it, opts);
    await new Promise((res, rej) => {
      let failed = false;
      const bad = (e) => { if (!failed) { failed = true; rej(e); } };
      last.once('error', bad);
      last.once('finish', () => res());
      (async () => {
        try { for await (const c of it) if (last.write(c) === false) await new Promise((r) => last.once('drain', r)); last.end(); }
        catch (e) { bad(errs[0] || e); last.destroy(); }
      })();
    });
  }
  const finishedP = (s) => new Promise((res, rej) => { s.once('error', rej); s.once(s instanceof Readable && !(s instanceof Duplex) ? 'end' : 'finish', res); });
  const stream = { Readable, Writable, Duplex, Transform, PassThrough, Stream: EventEmitter, pipeline: (...a) => { const cb = typeof a.at(-1) === 'function' && !(a.at(-1) instanceof EventEmitter) && a.length > 2 ? a.pop() : null; const p = pipelineP(...a); if (cb) p.then(() => cb(), cb); return a.at(-1); }, finished: (s, cb) => finishedP(s).then(() => cb(), cb), promises: { pipeline: pipelineP, finished: finishedP } };
  stream.default = stream;
  const streamPromises = { pipeline: pipelineP, finished: finishedP, default: { pipeline: pipelineP, finished: finishedP } };

  // ---------- readline ----------
  const stdinLines = cfg.stdin === undefined ? null : String(cfg.stdin);
  process.stdin = Readable.from(stdinLines ? [Buffer.from(stdinLines)] : []);
  process.stdin.isTTY = false; process.stdin.setRawMode = () => {};
  const rl = {
    createInterface(o) {
      const input = o.input || o;
      const it = new EventEmitter();
      const lines = []; const waiting = []; let ended = false, closed = false;
      const give = (l) => { if (waiting.length) waiting.shift()(l); else lines.push(l); };
      (async () => {
        let part = ''; const d = new TextDecoder();
        try {
          for await (const c of input) {
            part += typeof c === 'string' ? c : d.decode(c, { stream: true });
            const ps = part.split(/\r?\n/); part = ps.pop();
            for (const l of ps) { give(l); it.emit('line', l); await null; }
          }
          part += d.decode();
          if (part) { give(part); it.emit('line', part); }
        } catch (e) { it.emit('error', e); }
        ended = true; while (waiting.length) waiting.shift()(null); if (!closed) { closed = true; it.emit('close'); }
      })();
      it.output = o.output; it.terminal = false;
      it.close = () => { if (!closed) { closed = true; ended = true; later(() => it.emit('close')); } };
      it.question = (q, opt, cb) => { if (typeof opt === 'function') cb = opt; o.output?.write(q); const p = lines.length ? Promise.resolve(lines.shift()) : ended ? Promise.resolve('') : new Promise((r) => waiting.push(r)); p.then((a) => { const ans = a ?? ''; process.stdout.write(ans + '\n'); cb ? cb(ans) : null; }); return p.then((a) => a ?? ''); };
      it.setPrompt = (p) => { it._prompt = p; }; it.prompt = () => o.output?.write(it._prompt ?? '> ');
      it.write = () => {}; it.pause = () => it; it.resume = () => it;
      it[Symbol.asyncIterator] = () => ({ next: () => lines.length ? Promise.resolve({ value: lines.shift(), done: false }) : ended ? Promise.resolve({ done: true }) : new Promise((r) => waiting.push((l) => r(l === null ? { done: true } : { value: l, done: false }))), return: async () => ({ done: true }), [Symbol.asyncIterator]() { return this; } });
      return it;
    },
  };
  const rlPromises = { createInterface: (o) => { const i = rl.createInterface(o); const q = i.question; i.question = (s) => q(s); return i; } };
  rl.promises = rlPromises; rl.default = rl; rlPromises.default = rlPromises;

  // ---------- util ----------
  const util = {
    inspect: (v, o) => inspect(v, 0),
    format: (f, ...a) => { if (typeof f !== 'string') return [f, ...a].map((x) => inspect(x)).join(' '); let i = 0; const s = f.replace(/%[sdifjoO%]/g, (m) => { if (m === '%%') return '%'; if (i >= a.length) return m; const v = a[i++]; if (m === '%d' || m === '%i') return String(m === '%i' ? parseInt(v) : Number(v)); if (m === '%f') return String(parseFloat(v)); if (m === '%j') return JSON.stringify(v); if (m === '%s') return typeof v === 'string' ? v : inspect(v, 1); return inspect(v, 1); }); return [s, ...a.slice(i).map((x) => inspect(x))].join(' '); },
    promisify: (fn) => (...a) => new Promise((res, rej) => fn(...a, (e, v) => (e ? rej(e) : res(v)))),
    callbackify: (fn) => (...a) => { const cb = a.pop(); fn(...a).then((v) => cb(null, v), cb); },
    isDeepStrictEqual: (a, b) => deepEq(a, b, true),
    types: { isPromise: (p) => p instanceof Promise, isDate: (d) => d instanceof Date, isRegExp: (r) => r instanceof RegExp },
    styleText: (fmt, text) => text,
    stripVTControlCharacters: (s) => s.replace(/\u001b\[[0-9;]*m/g, ''),
    deprecate: (fn) => fn,
    TextEncoder, TextDecoder,
    parseEnv: (s) => { const o = {}; for (const line of s.split(/\r?\n/)) { const m = /^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*?)\s*$/.exec(line); if (!m || line.trim().startsWith('#')) continue; let v = m[2]; const q = /^(['"`])([\s\S]*)\1$/.exec(v); if (q) v = q[1] === '"' ? q[2].replace(/\\n/g, '\n') : q[2]; else v = v.replace(/\s+#.*$/, ''); o[m[1]] = v; } return o; },
    parseArgs(conf = {}) {
      const { options = {}, strict = true, allowPositionals = !strict } = conf;
      const args = conf.args ?? process.argv.slice(2);
      const values = Object.create(null), positionals = [];
      const short = {}; for (const [k, o] of Object.entries(options)) if (o.short) short[o.short] = k;
      const E = (code, msg) => Object.assign(new TypeError(msg), { code });
      const set = (name, val, raw) => {
        const o = options[name];
        if (!o) { if (strict) throw E('ERR_PARSE_ARGS_UNKNOWN_OPTION', `Unknown option '${raw}'${raw.startsWith('--') ? '' : ''}`); values[name] = val ?? true; return; }
        if (o.type === 'boolean' && val !== undefined && strict) throw E('ERR_PARSE_ARGS_INVALID_OPTION_VALUE', `Option '${o.short ? '-' + o.short + ', ' : ''}--${name}' does not take an argument`);
        if (o.type === 'string' && (val === undefined) && strict) throw E('ERR_PARSE_ARGS_INVALID_OPTION_VALUE', `Option '${o.short ? '-' + o.short + ', ' : ''}--${name} <value>' argument missing`);
        const v = o.type === 'boolean' ? true : val;
        if (o.multiple) (values[name] ??= []).push(v); else values[name] = v;
      };
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (a === '--') { positionals.push(...args.slice(i + 1)); break; }
        if (a.startsWith('--')) {
          const eq = a.indexOf('='); const name = eq > 0 ? a.slice(2, eq) : a.slice(2);
          let val = eq > 0 ? a.slice(eq + 1) : undefined;
          if (val === undefined && options[name]?.type === 'string' && i + 1 < args.length && !args[i + 1].startsWith('-')) val = args[++i];
          else if (val === undefined && options[name]?.type === 'string' && i + 1 < args.length) val = args[++i];
          set(name, val, eq > 0 ? a.slice(0, eq) : a);
        } else if (a.startsWith('-') && a.length > 1) {
          const letters = a.slice(1);
          for (let j = 0; j < letters.length; j++) {
            const name = short[letters[j]] ?? letters[j];
            if (options[name]?.type === 'string') { const rest = letters.slice(j + 1); set(name, rest || (i + 1 < args.length ? args[++i] : undefined), '-' + letters[j]); break; }
            set(name, undefined, '-' + letters[j]);
          }
        } else {
          if (strict && !allowPositionals) throw E('ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL', `Unexpected argument '${a}'. This command does not take positional arguments`);
          positionals.push(a);
        }
      }
      for (const [k, o] of Object.entries(options)) if (o.default !== undefined && !(k in values)) values[k] = o.default;
      return { values, positionals };
    },
  };
  util.promisify.custom = Symbol.for('nodejs.util.promisify.custom');
  util.default = util;

  function deepEq(a, b, strict) {
    if (strict ? Object.is(a, b) : a == b) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
    if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
    if (a instanceof Date) return +a === +b;
    if (a instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && deepEq(v, b.get(k), strict));
    if (a instanceof Set) return a.size === b.size && [...a].every((v) => b.has(v));
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k], strict));
  }

  // ---------- assert ----------
  class AssertionError extends Error {
    constructor(o) { super(o.message); this.name = 'AssertionError'; this.code = 'ERR_ASSERTION'; this.actual = o.actual; this.expected = o.expected; this.operator = o.operator; this.generatedMessage = !o.custom; }
  }
  const fail = (custom, def, actual, expected, operator) => { if (custom instanceof Error) throw custom; throw new AssertionError({ message: custom ?? def, actual, expected, operator, custom: custom !== undefined }); };
  const show = (v) => inspect(v, 1);
  const matches = (e, exp) => {
    if (!exp) return true;
    if (typeof exp === 'function' && exp.prototype !== undefined && e instanceof exp) return true;
    if (exp instanceof RegExp) return exp.test(String(e?.message ?? e));
    if (typeof exp === 'function') return exp(e) === true;
    if (typeof exp === 'object') return Object.keys(exp).every((k) => (exp[k] instanceof RegExp ? exp[k].test(e[k]) : deepEq(e[k], exp[k], true)));
    return false;
  };
  const mkAssert = (strict) => {
    const A = (v, m) => { if (!v) fail(m, 'The expression evaluated to a falsy value:\n\n  assert(' + show(v) + ')\n', v, true, '=='); };
    A.ok = A;
    A.equal = (a, b, m) => { if (strict ? !Object.is(a, b) : a != b) fail(m, `Expected values to be strictly equal:\n\n${show(a)} !== ${show(b)}\n`, a, b, strict ? 'strictEqual' : '=='); };
    A.strictEqual = (a, b, m) => { if (!Object.is(a, b)) fail(m, `Expected values to be strictly equal:\n\n${show(a)} !== ${show(b)}\n`, a, b, 'strictEqual'); };
    A.notEqual = (a, b, m) => { if (strict ? Object.is(a, b) : a == b) fail(m, `Expected "actual" to be strictly unequal to: ${show(b)}`, a, b, 'notStrictEqual'); };
    A.notStrictEqual = A.notEqual;
    A.deepEqual = (a, b, m) => { if (!deepEq(a, b, strict)) fail(m, `Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ ${show(a)}\n- ${show(b)}\n`, a, b, 'deepStrictEqual'); };
    A.deepStrictEqual = (a, b, m) => { if (!deepEq(a, b, true)) fail(m, `Expected values to be strictly deep-equal:\n+ actual - expected\n\n+ ${show(a)}\n- ${show(b)}\n`, a, b, 'deepStrictEqual'); };
    A.notDeepEqual = (a, b, m) => { if (deepEq(a, b, strict)) fail(m, `Expected "actual" not to be strictly deep-equal to: ${show(b)}`, a, b, 'notDeepStrictEqual'); };
    A.notDeepStrictEqual = A.notDeepEqual;
    A.throws = (fn, exp, m) => { if (typeof exp === 'string') { m = exp; exp = undefined; } try { fn(); } catch (e) { if (!matches(e, exp)) throw e; return; } fail(m, 'Missing expected exception.', undefined, exp, 'throws'); };
    A.doesNotThrow = (fn, m) => { try { fn(); } catch (e) { fail(typeof m === 'string' ? m : undefined, `Got unwanted exception.\nActual message: "${e.message}"`, e, undefined, 'doesNotThrow'); } };
    A.rejects = async (p, exp, m) => { if (typeof exp === 'string') { m = exp; exp = undefined; } try { await (typeof p === 'function' ? p() : p); } catch (e) { if (!matches(e, exp)) throw e; return; } fail(m, 'Missing expected rejection.', undefined, exp, 'rejects'); };
    A.doesNotReject = async (p, m) => { try { await (typeof p === 'function' ? p() : p); } catch (e) { fail(m, `Got unwanted rejection.\nActual message: "${e.message}"`, e, undefined, 'doesNotReject'); } };
    A.match = (s, re, m) => { if (!re.test(s)) fail(m, `The input did not match the regular expression ${re}. Input:\n\n${show(s)}\n`, s, re, 'match'); };
    A.doesNotMatch = (s, re, m) => { if (re.test(s)) fail(m, `The input was expected to not match the regular expression ${re}. Input:\n\n${show(s)}\n`, s, re, 'doesNotMatch'); };
    A.fail = (m = 'Failed') => fail(m, m);
    A.AssertionError = AssertionError;
    A.strict = null; A.default = A;
    return A;
  };
  const assert = mkAssert(false), assertStrict = mkAssert(true);
  assert.strict = assertStrict; assertStrict.strict = assertStrict;

  // ---------- node:test ----------
  const testRoot = { name: '', tests: [], hooks: { before: [], after: [], beforeEach: [], afterEach: [] }, parent: null, depth: -1 };
  let curSuite = testRoot, testsScheduled = false;
  const stats = { pass: 0, fail: 0, skip: 0, todo: 0, suites: 0, tests: 0, t0: 0 };
  const schedule = () => { if (!testsScheduled) { testsScheduled = true; cfg.afterMain(runAllTests); } };
  const addTest = (kind) => (name, o, fn) => {
    if (typeof name === 'function') { fn = name; name = fn.name || '<anonymous>'; o = {}; }
    if (typeof o === 'function') { fn = o; o = {}; }
    const t = { kind, name, fn, opts: o || {}, tests: [], hooks: { before: [], after: [], beforeEach: [], afterEach: [] }, parent: curSuite, depth: curSuite.depth + 1 };
    curSuite.tests.push(t);
    if (kind === 'suite') { const prev = curSuite; curSuite = t; try { fn?.(); } finally { curSuite = prev; } }
    schedule();
    return Promise.resolve();
  };
  const ms = (t) => (performance.now() - t).toFixed(6).replace(/(\.\d{6}).*/, '$1').replace(/^(\d+\.\d{2})\d*$/, (m, a) => a);
  const fmtMs = (t) => { const d = performance.now() - t; return d < 1 ? d.toFixed(3) : d.toFixed(2); };
  const indentOf = (d) => '  '.repeat(Math.max(0, d));
  async function runHooks(s, kind, ctx) { const chain = []; for (let x = s; x; x = x.parent) chain.unshift(x); if (kind === 'afterEach') chain.reverse(); for (const x of chain) for (const h of x.hooks[kind]) await h(ctx); }
  async function runNode(t) {
    const pad = indentOf(t.depth);
    if (t.kind === 'suite') {
      stats.suites++;
      cfg.send('log', `${pad}▶ ${t.name}`);
      const s0 = performance.now();
      for (const h of t.hooks.before) await h();
      for (const c of t.tests) await runNode(c);
      for (const h of t.hooks.after) await h();
      const failed = t.tests.some((c) => c.failed);
      t.failed = failed;
      cfg.send(failed ? 'error' : 'log', `${pad}${failed ? '✖' : '✔'} ${t.name} (${fmtMs(s0)}ms)`);
      return;
    }
    stats.tests++;
    if (t.opts.skip || t.opts.todo) { stats[t.opts.skip ? 'skip' : 'todo']++; cfg.send('log', `${pad}﹣ ${t.name} (0.1ms) # ${t.opts.skip ? 'SKIP' : 'TODO'}`); return; }
    const t1 = performance.now();
    const ctx = {
      name: t.name, sub: [],
      test: (n, o, f) => { if (typeof o === 'function') { f = o; o = {}; } const c = { kind: 'test', name: n, fn: f, opts: o || {}, tests: [], hooks: { before: [], after: [], beforeEach: [], afterEach: [] }, parent: t, depth: t.depth + 1 }; t.tests.push(c); return runNode(c); },
      diagnostic: (m) => cfg.send('log', `${pad}  ℹ ${m}`), skip: () => { t.skipped = true; }, todo: () => {}, assert: assertStrict,
      mock: mock,
    };
    let err = null;
    try {
      await runHooks(t.parent, 'beforeEach', ctx);
      if (t.fn.length >= 2) await new Promise((res, rej) => t.fn(ctx, (e) => (e ? rej(e) : res())));
      else await t.fn(ctx);
      await runHooks(t.parent, 'afterEach', ctx);
    } catch (e) { err = e; }
    if (!err && t.tests.some((c) => c.failed)) err = new Error(`${t.tests.filter((c) => c.failed).length} subtest failed`);
    if (err) {
      t.failed = true; stats.fail++;
      cfg.send('error', `${pad}✖ ${t.name} (${fmtMs(t1)}ms)`);
      const msg = err instanceof Error ? (err.name === 'AssertionError' ? 'AssertionError [ERR_ASSERTION]: ' : err.name + ': ') + err.message : inspect(err);
      for (const l of msg.split('\n')) cfg.send('error', `${pad}  ${l}`);
    } else { stats.pass++; cfg.send('log', `${pad}✔ ${t.name} (${fmtMs(t1)}ms)`); }
  }
  async function runAllTests() {
    const t0x = performance.now();
    for (const h of testRoot.hooks.before) await h();
    for (const t of testRoot.tests) await runNode(t);
    for (const h of testRoot.hooks.after) await h();
    cfg.send('log', `ℹ tests ${stats.tests}`); cfg.send('log', `ℹ suites ${stats.suites}`); cfg.send('log', `ℹ pass ${stats.pass}`); cfg.send(stats.fail ? 'error' : 'log', `ℹ fail ${stats.fail}`);
    cfg.send('log', 'ℹ cancelled 0'); cfg.send('log', `ℹ skipped ${stats.skip}`); cfg.send('log', `ℹ todo ${stats.todo}`);
    cfg.send('log', `ℹ duration_ms ${(performance.now() - t0x).toFixed(3)}`);
    if (stats.fail) process.exitCode = 1;
  }
  const hook = (kind) => (fn) => curSuite.hooks[kind].push(fn);
  const mock = {
    fn(impl = () => {}) { const calls = []; const f = function (...a) { let r, e; try { r = impl.apply(this, a); } catch (x) { e = x; calls.push({ arguments: a, error: x, this: this }); throw x; } calls.push({ arguments: a, result: r, this: this }); return r; }; f.mock = { calls, callCount: () => calls.length, mockImplementation: (i) => { impl = i; }, resetCalls: () => { calls.length = 0; } }; return f; },
    method(obj, name, impl) { const orig = obj[name]; const f = mock.fn(impl || orig); obj[name] = f; f.mock.restore = () => { obj[name] = orig; }; return f; },
    timers: { enable() {}, tick() {}, reset() {} },
    restoreAll() {}, reset() {},
  };
  const testMod = Object.assign(addTest('test'), { test: addTest('test'), it: addTest('test'), describe: addTest('suite'), suite: addTest('suite'), before: hook('before'), after: hook('after'), beforeEach: hook('beforeEach'), afterEach: hook('afterEach'), mock });
  testMod.default = testMod.test;

  // ---------- crypto (SHA-256, HMAC, PBKDF2, scrypt) ----------
  const K = new Uint32Array([0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
  function sha256(msg) {
    const l = msg.length, n = ((l + 9 + 63) >> 6) << 6; const m = new Uint8Array(n); m.set(msg); m[l] = 0x80;
    const bits = l * 8; m[n - 4] = bits >>> 24; m[n - 3] = (bits >>> 16) & 255; m[n - 2] = (bits >>> 8) & 255; m[n - 1] = bits & 255; m[n - 5] = Math.floor(bits / 2 ** 32) & 255;
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]); const W = new Uint32Array(64);
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) { const a = W[i - 15], b = W[i - 2]; W[i] = (W[i - 16] + (((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)) + W[i - 7] + (((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10))) | 0; }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const r = new Buffer(32); for (let i = 0; i < 8; i++) { r[i * 4] = H[i] >>> 24; r[i * 4 + 1] = (H[i] >>> 16) & 255; r[i * 4 + 2] = (H[i] >>> 8) & 255; r[i * 4 + 3] = H[i] & 255; }
    return r;
  }
  const hmac = (key, msg) => { let k = key.length > 64 ? sha256(key) : key; const kk = new Uint8Array(64); kk.set(k); const ip = new Uint8Array(64 + msg.length), op = new Uint8Array(96); for (let i = 0; i < 64; i++) { ip[i] = kk[i] ^ 0x36; op[i] = kk[i] ^ 0x5c; } ip.set(msg, 64); op.set(sha256(ip), 64); return sha256(op); };
  const algo = (a) => { if (String(a).toLowerCase().replace('-', '') !== 'sha256') { const e = new Error(`Digest method not supported`); e.code = 'ERR_CRYPTO_INVALID_DIGEST'; throw e; } };
  const bin = (x) => (typeof x === 'string' ? Buffer.from(x) : toBuf(x));
  function pbkdf2(pw, salt, iter, len) {
    pw = bin(pw); salt = bin(salt); const out = new Buffer(len); let pos = 0;
    for (let blk = 1; pos < len; blk++) {
      const s = new Uint8Array(salt.length + 4); s.set(salt); s[salt.length] = blk >>> 24; s[salt.length + 1] = (blk >>> 16) & 255; s[salt.length + 2] = (blk >>> 8) & 255; s[salt.length + 3] = blk & 255;
      let u = hmac(pw, s); const t = new Uint8Array(u);
      // speed: precompute HMAC pads once
      const kk = new Uint8Array(64); kk.set(pw.length > 64 ? sha256(pw) : pw);
      const ip = new Uint8Array(96), op = new Uint8Array(96); for (let i = 0; i < 64; i++) { ip[i] = kk[i] ^ 0x36; op[i] = kk[i] ^ 0x5c; }
      for (let i = 1; i < iter; i++) { ip.set(u, 64); op.set(sha256(ip), 64); u = sha256(op); for (let j = 0; j < 32; j++) t[j] ^= u[j]; }
      out.set(t.subarray(0, Math.min(32, len - pos)), pos); pos += 32;
    }
    return out;
  }
  function scrypt(pw, salt, len, o = {}) {
    const N = o.N ?? o.cost ?? 16384, r = o.r ?? o.blockSize ?? 8, p = o.p ?? o.parallelization ?? 1;
    const B = pbkdf2(pw, salt, 1, 128 * r * p);
    const X = new Uint32Array(32 * r), V = new Uint32Array(32 * r * N), Y = new Uint32Array(32 * r), T = new Uint32Array(16), x = new Uint32Array(16);
    const R = (a, b) => (a << b) | (a >>> (32 - b));
    const salsa = (b) => { x.set(b); for (let i = 0; i < 8; i += 2) {
      x[4] ^= R(x[0] + x[12], 7); x[8] ^= R(x[4] + x[0], 9); x[12] ^= R(x[8] + x[4], 13); x[0] ^= R(x[12] + x[8], 18);
      x[9] ^= R(x[5] + x[1], 7); x[13] ^= R(x[9] + x[5], 9); x[1] ^= R(x[13] + x[9], 13); x[5] ^= R(x[1] + x[13], 18);
      x[14] ^= R(x[10] + x[6], 7); x[2] ^= R(x[14] + x[10], 9); x[6] ^= R(x[2] + x[14], 13); x[10] ^= R(x[6] + x[2], 18);
      x[3] ^= R(x[15] + x[11], 7); x[7] ^= R(x[3] + x[15], 9); x[11] ^= R(x[7] + x[3], 13); x[15] ^= R(x[11] + x[7], 18);
      x[1] ^= R(x[0] + x[3], 7); x[2] ^= R(x[1] + x[0], 9); x[3] ^= R(x[2] + x[1], 13); x[0] ^= R(x[3] + x[2], 18);
      x[6] ^= R(x[5] + x[4], 7); x[7] ^= R(x[6] + x[5], 9); x[4] ^= R(x[7] + x[6], 13); x[5] ^= R(x[4] + x[7], 18);
      x[11] ^= R(x[10] + x[9], 7); x[8] ^= R(x[11] + x[10], 9); x[9] ^= R(x[8] + x[11], 13); x[10] ^= R(x[9] + x[8], 18);
      x[12] ^= R(x[15] + x[14], 7); x[13] ^= R(x[12] + x[15], 9); x[14] ^= R(x[13] + x[12], 13); x[15] ^= R(x[14] + x[13], 18); }
      for (let i = 0; i < 16; i++) b[i] = (b[i] + x[i]) | 0; };
    const blockMix = () => { T.set(X.subarray((2 * r - 1) * 16, 2 * r * 16)); for (let i = 0; i < 2 * r; i++) { for (let j = 0; j < 16; j++) T[j] ^= X[i * 16 + j]; salsa(T); Y.set(T, ((i & 1) * r + (i >> 1)) * 16); } X.set(Y); };
    for (let q = 0; q < p; q++) {
      const off = 128 * r * q;
      for (let i = 0; i < 32 * r; i++) X[i] = B[off + i * 4] | (B[off + i * 4 + 1] << 8) | (B[off + i * 4 + 2] << 16) | (B[off + i * 4 + 3] << 24);
      for (let i = 0; i < N; i++) { V.set(X, i * 32 * r); blockMix(); }
      for (let i = 0; i < N; i++) { const j = X[(2 * r - 1) * 16] & (N - 1); for (let k = 0; k < 32 * r; k++) X[k] ^= V[j * 32 * r + k]; blockMix(); }
      for (let i = 0; i < 32 * r; i++) { B[off + i * 4] = X[i] & 255; B[off + i * 4 + 1] = (X[i] >>> 8) & 255; B[off + i * 4 + 2] = (X[i] >>> 16) & 255; B[off + i * 4 + 3] = X[i] >>> 24; }
    }
    return pbkdf2(pw, B, 1, len);
  }
  const digestOut = (b, e) => (e ? b.toString(e) : b);
  const nodeCrypto = {
    createHash(a) { algo(a); const parts = []; const h = { update(d, e) { parts.push(Buffer.from(typeof d === 'string' ? Buffer.from(d, e) : d)); return h; }, digest: (e) => digestOut(sha256(Buffer.concat(parts)), e) }; return h; },
    createHmac(a, key) { algo(a); const parts = []; const h = { update(d, e) { parts.push(Buffer.from(typeof d === 'string' ? Buffer.from(d, e) : d)); return h; }, digest: (e) => digestOut(hmac(bin(key), Buffer.concat(parts)), e) }; return h; },
    hash: (a, d, e = 'hex') => { algo(a); return digestOut(sha256(bin(d)), e); },
    randomBytes: (n, cb) => { const b = new Buffer(n); crypto.getRandomValues(b); if (cb) { later(() => cb(null, b)); return; } return b; },
    randomUUID: () => crypto.randomUUID(),
    randomInt: (a, b) => { if (b === undefined) { b = a; a = 0; } return a + Math.floor(Math.random() * (b - a)); },
    timingSafeEqual: (a, b) => { if (a.length !== b.length) { const e = new RangeError('Input buffers must have the same byte length'); e.code = 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH'; throw e; } let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; },
    pbkdf2Sync: (pw, salt, it, len, dig) => { algo(dig); return pbkdf2(pw, salt, it, len); },
    pbkdf2: (pw, salt, it, len, dig, cb) => { algo(dig); _setTimeout(() => { let r, e = null; try { r = pbkdf2(pw, salt, it, len); } catch (x) { e = x; } cb(e, r); }, 0); },
    scryptSync: (pw, salt, len, o) => scrypt(pw, salt, len, o),
    scrypt: (pw, salt, len, o, cb) => { if (typeof o === 'function') { cb = o; o = {}; } _setTimeout(() => { let r, e = null; try { r = scrypt(pw, salt, len, o); } catch (x) { e = x; } cb(e, r); }, 0); },
    webcrypto: crypto, subtle: crypto.subtle, getRandomValues: (a) => crypto.getRandomValues(a),
  };
  nodeCrypto.default = nodeCrypto;

  // ---------- http ----------
  const servers = new Map(); let nextPort = 41000;
  const STATUS = { 200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Payload Too Large', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' };
  class Server extends EventEmitter {
    constructor(o, h) { super(); if (typeof o === 'function') h = o; if (h) this.on('request', h); this.listening = false; }
    listen(...a) {
      const cb = typeof a.at(-1) === 'function' ? a.pop() : null;
      let port = typeof a[0] === 'object' && a[0] ? a[0].port : a[0]; port = +port || 0;
      if (port && servers.has(port)) { const e = Object.assign(new Error(`listen EADDRINUSE: address already in use :::${port}`), { code: 'EADDRINUSE', errno: -98, syscall: 'listen', address: '::', port }); later(() => this.emit('error', e)); return this; }
      if (!port) port = nextPort++;
      this._port = port; servers.set(port, this); this.listening = true;
      if (cb) this.once('listening', cb);
      later(() => this.emit('listening'));
      return this;
    }
    address() { return this.listening ? { address: '::', family: 'IPv6', port: this._port } : null; }
    close(cb) {
      if (!this.listening) { const e = Object.assign(new Error('Server is not running.'), { code: 'ERR_SERVER_NOT_RUNNING' }); if (cb) later(() => cb(e)); return this; }
      servers.delete(this._port); this.listening = false;
      if (cb) this.once('close', cb);
      this._closing = true; this._maybeClosed();
      return this;
    }
    _maybeClosed() { if (this._closing && !this._active) { this._closing = false; _setTimeout(() => this.emit('close'), 0); } }
    closeAllConnections() {} closeIdleConnections() {}
    setTimeout() { return this; }
  }
  class IncomingMessage extends Readable {}
  class ServerResponse extends EventEmitter {
    constructor(req) { super(); this.req = req; this.statusCode = 200; this.statusMessage = undefined; this._h = new Map(); this.headersSent = false; this.writableEnded = false; this.finished = false; this._chunks = 0; this.sendDate = true; }
    setHeader(n, v) { if (this.headersSent) { const e = new Error('Cannot set headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e; } this._h.set(n.toLowerCase(), [n, v]); return this; }
    appendHeader(n, v) { const cur = this.getHeader(n); return this.setHeader(n, cur === undefined ? v : [].concat(cur, v)); }
    getHeader(n) { return this._h.get(n.toLowerCase())?.[1]; }
    getHeaders() { const o = Object.create(null); for (const [k, [, v]] of this._h) o[k] = v; return o; }
    getHeaderNames() { return [...this._h.keys()]; }
    hasHeader(n) { return this._h.has(n.toLowerCase()); }
    removeHeader(n) { this._h.delete(n.toLowerCase()); }
    writeHead(code, msg, headers) {
      if (typeof msg === 'object') { headers = msg; msg = undefined; }
      this.statusCode = code; if (msg) this.statusMessage = msg;
      if (headers) for (const [k, v] of Array.isArray(headers) ? headers : Object.entries(headers)) this.setHeader(k, v);
      this._sendHead(); return this;
    }
    _sendHead(endBody) {
      if (this.headersSent) return;
      if (this.sendDate && !this._h.has('date')) this._h.set('date', ['Date', new Date().toUTCString()]);
      if (endBody !== undefined && !this._h.has('content-length') && !this._h.has('transfer-encoding')) this._h.set('content-length', ['Content-Length', String(endBody)]);
      else if (endBody === undefined && !this._h.has('content-length')) this._h.set('transfer-encoding', ['Transfer-Encoding', 'chunked']);
      if (!this._h.has('connection')) { this._h.set('connection', ['Connection', 'keep-alive']); this._h.set('keep-alive', ['Keep-Alive', 'timeout=5']); }
      this.headersSent = true; this.statusMessage ??= STATUS[this.statusCode] || '';
      this._onHead?.();
    }
    write(c, e, cb) { if (this.writableEnded) { const err = Object.assign(new Error('write after end'), { code: 'ERR_STREAM_WRITE_AFTER_END' }); later(() => this.emit('error', err)); return false; } if (typeof e === 'function') cb = e; this._sendHead(); this._chunks++; this._onData?.(toBuf(c, typeof e === 'string' ? e : 'utf8')); cb && later(cb); return true; }
    end(c, e, cb) {
      if (typeof c === 'function') { cb = c; c = undefined; } if (typeof e === 'function') cb = e;
      if (this.writableEnded) return this;
      const body = c === undefined || c === null ? null : toBuf(c, typeof e === 'string' ? e : 'utf8');
      if (!this.headersSent) this._sendHead(this._chunks ? undefined : body ? body.length : 0);
      if (body) this._onData?.(body);
      this.writableEnded = true; this.finished = true; this._onEnd?.();
      later(() => { this.emit('finish'); this.emit('close'); cb && cb(); });
      return this;
    }
    flushHeaders() { this._sendHead(); }
  }
  const realFetch = self.fetch;
  const isLocal = (h) => h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1' || h === '0.0.0.0';
  async function vfetch(input, init) {
    const req = input instanceof Request ? input : new Request(input, init);
    const u = new URL(req.url);
    if (!isLocal(u.hostname)) return realFetch(input, init);
    const port = +u.port || (u.protocol === 'https:' ? 443 : 80);
    const srv = servers.get(port);
    if (!srv) { const cause = Object.assign(new Error(`connect ECONNREFUSED 127.0.0.1:${port}`), { code: 'ECONNREFUSED', errno: -111, syscall: 'connect', address: '127.0.0.1', port }); throw new TypeError('fetch failed', { cause }); }
    const body = req.body ? new Uint8Array(await req.arrayBuffer()) : null;
    const im = new IncomingMessage();
    im.method = req.method; im.url = u.pathname + u.search; im.httpVersion = '1.1'; im.httpVersionMajor = 1; im.httpVersionMinor = 1;
    const headers = { host: u.host }; for (const [k, v] of req.headers) headers[k] = v;
    if (!headers.connection) headers.connection = 'keep-alive';
    if (!headers.accept) headers.accept = '*/*';
    if (!headers['accept-language']) headers['accept-language'] = '*';
    if (!headers['user-agent']) headers['user-agent'] = 'node';
    if (!headers['accept-encoding']) headers['accept-encoding'] = 'gzip, deflate';
    if (body) headers['content-length'] = String(body.length);
    im.headers = headers; im.rawHeaders = Object.entries(headers).flat();
    im.socket = im.connection = { remoteAddress: '::1', remotePort: 52000 + Math.floor(Math.random() * 1000), encrypted: false };
    if (body && body.length) im.push(Buffer.from(body)); im.push(null);
    const res = new ServerResponse(im);
    srv._active = (srv._active || 0) + 1;
    res.once('finish', () => { srv._active--; srv._maybeClosed(); });
    return new Promise((resolve, reject) => {
      let ctrl, done = false;
      const st = new ReadableStream({ start(c) { ctrl = c; } });
      res._onHead = () => {
        const h = new Headers();
        for (const [, [n, v]] of res._h) for (const x of [].concat(v)) h.append(n, String(x));
        const nobody = [101, 204, 205, 304].includes(res.statusCode) || req.method === 'HEAD';
        resolve(new Response(nobody ? null : st, { status: res.statusCode, statusText: res.statusMessage || '', headers: h }));
      };
      res._onData = (b) => { try { ctrl.enqueue(new Uint8Array(b)); } catch (e) {} };
      res._onEnd = () => { done = true; try { ctrl.close(); } catch (e) {} };
      _setTimeout(() => {
        try {
          srv.emit('request', im, res);
          const ls = srv._ev.get('request'); if (!ls || !ls.length) { res.statusCode = 404; }
        } catch (e) { cfg.report(e); reject(new TypeError('fetch failed', { cause: Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' }) })); }
      }, 0);
    });
  }
  const http = { createServer: (o, h) => new Server(o, h), Server, IncomingMessage, ServerResponse, STATUS_CODES: STATUS, METHODS: ['DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT'] };
  http.default = http;

  // ---------- sqlite (node:sqlite on top of sql.js) ----------
  let SQL = null;
  class StatementSync {
    constructor(db, sql) { this._db = db; this._sql = sql; this.sourceSQL = sql; }
    _bind(st, a) {
      if (!a.length) return;
      if (a.length === 1 && a[0] && typeof a[0] === 'object' && !(a[0] instanceof Uint8Array)) {
        const o = {}; for (const [k, v] of Object.entries(a[0])) { const key = /^[:$@]/.test(k) ? k : [':', '$', '@'].map((p) => p + k).find((x) => this._sql.includes(x)) || ':' + k; o[key] = v; }
        st.bind(o); return;
      }
      const vals = a.map((v, i) => { if (typeof v === 'boolean' || v === undefined || (typeof v === 'object' && v !== null && !(v instanceof Uint8Array))) throw Object.assign(new Error(`Provided value cannot be bound to SQLite parameter ${i + 1}.`), { code: 'ERR_INVALID_ARG_TYPE' }); return typeof v === 'bigint' ? Number(v) : v; });
      st.bind(vals);
    }
    _wrap(fn) { try { return fn(); } catch (e) { if (e && !e.code) { const x = new Error(e.message); x.code = 'ERR_SQLITE_ERROR'; x.errcode = /UNIQUE|NOT NULL|CHECK|FOREIGN KEY/.test(e.message) ? 19 : 1; x.errstr = /constraint/.test(e.message) ? 'constraint failed' : 'SQL logic error'; throw x; } throw e; } }
    run(...a) { return this._wrap(() => { const st = this._db._d.prepare(this._sql); try { this._bind(st, a); st.step(); } finally { st.free(); } const changes = this._db._d.getRowsModified(); const id = this._db._d.exec('select last_insert_rowid()')[0].values[0][0]; this._db._save(); return { lastInsertRowid: id, changes }; }); }
    all(...a) { return this._wrap(() => { const st = this._db._d.prepare(this._sql); const rows = []; try { this._bind(st, a); while (st.step()) rows.push(Object.assign(Object.create(null), st.getAsObject())); } finally { st.free(); } this._db._save(); return rows; }); }
    get(...a) { return this.all(...a)[0]; }
    *iterate(...a) { yield* this.all(...a); }
    columns() { const st = this._db._d.prepare(this._sql); try { return st.getColumnNames().map((name) => ({ name, column: name })); } finally { st.free(); } }
  }
  class DatabaseSync {
    constructor(file = ':memory:') {
      if (!SQL) throw new Error('node:sqlite is still loading');
      this._file = file === ':memory:' ? null : P(file);
      const n = this._file && vol.get(this._file);
      this._d = new SQL.Database(n ? toBuf(getData(n)) : undefined);
      this.isOpen = true;
      this._d.exec('PRAGMA foreign_keys = ON');
      this._save();
    }
    exec(sql) { try { this._d.exec(sql); } catch (e) { const x = new Error(e.message); x.code = 'ERR_SQLITE_ERROR'; throw x; } this._save(); }
    prepare(sql) { try { this._d.prepare(sql).free(); } catch (e) { const x = new Error(e.message); x.code = 'ERR_SQLITE_ERROR'; throw x; } return new StatementSync(this, sql); }
    close() { if (this._file) put(this._file, toBuf(this._d.export())); this._d.close(); this.isOpen = false; }
    _save() { if (this._file && this.isOpen) { const d = this._d; put(this._file, () => toBuf(d.export())); } }
  }
  const sqlite = { DatabaseSync, StatementSync, default: null };
  sqlite.default = sqlite;

  // ---------- url, timers, misc ----------
  const url = {
    URL, URLSearchParams,
    fileURLToPath: (u) => decodeURIComponent((u instanceof URL ? u : new URL(u)).pathname),
    pathToFileURL: (p) => new URL('file://' + path.resolve(p)),
    format: (u) => String(u), parse: (s) => new URL(s, 'http://localhost'),
  };
  url.default = url;
  const timersP = { setTimeout: (ms, v) => new Promise((r) => self.setTimeout(() => r(v), ms)), setImmediate: (v) => new Promise((r) => self.setTimeout(() => r(v), 0)), scheduler: { wait: (ms) => new Promise((r) => self.setTimeout(r, ms)) } };
  timersP.default = timersP;
  const setImmediate = (f, ...a) => self.setTimeout(f, 0, ...a);
  const timers = { setTimeout: (...a) => self.setTimeout(...a), clearTimeout: (i) => self.clearTimeout(i), setInterval: (...a) => self.setInterval(...a), clearInterval: (i) => self.clearInterval(i), setImmediate, promises: timersP };
  timers.default = timers;
  const bufferMod = { Buffer, default: null }; bufferMod.default = bufferMod;
  const consoleMod = Object.assign({}, self.console); consoleMod.default = consoleMod;
  const perfHooks = { performance, default: { performance } };
  const childProcess = { exec: () => { throw new Error('child_process is not available in this lab'); } };
  const zlib = { gzipSync: () => { throw new Error('zlib is not available in this lab'); } };
  const workerThreads = { isMainThread: true, default: { isMainThread: true } };

  const mods = {
    fs: fsMod, 'fs/promises': fsp, path, 'path/posix': path, os, events: EventEmitter, stream, 'stream/promises': streamPromises,
    readline: rl, 'readline/promises': rlPromises, util, http, crypto: nodeCrypto, sqlite, url, timers, 'timers/promises': timersP,
    process, buffer: bufferMod, assert, 'assert/strict': assertStrict, test: testMod, console: consoleMod, perf_hooks: perfHooks,
    child_process: childProcess, zlib, worker_threads: workerThreads, string_decoder: { StringDecoder: class { constructor(e = 'utf8') { this.d = new TextDecoder(e); } write(b) { return this.d.decode(b, { stream: true }); } end(b) { return (b ? this.d.decode(b, { stream: true }) : '') + this.d.decode(); } } },
  };
  for (const k of Object.keys(mods)) if (mods[k] && typeof mods[k] === 'object' && !('default' in mods[k])) mods[k].default = mods[k];
  process.default = process;

  // Node's timers are objects with unref(): an unref'd timer doesn't keep the program running
  const timerId = (t) => (t && typeof t === 'object' ? t._id : t);
  const nodeTimer = (make) => (fn, ms, ...a) => {
    const id = make(fn, ms, ...a);
    return { _id: id, unref() { self.__unref?.(id); return this; }, ref() { return this; }, hasRef: () => true, refresh() { return this; }, [Symbol.toPrimitive]: () => id };
  };
  const localCache = new Map();
  function loadLocal(name, fromDir) {
    let abs = path.resolve(fromDir, name);
    if (!vol.has(abs) && vol.has(abs + '.js')) abs += '.js';
    if (localCache.has(abs)) return localCache.get(abs);
    const n = vol.get(abs);
    if (!n || n.type !== 'file') { const e = new Error(`Cannot find module '${abs}' imported from ${fromDir}/`); e.code = 'ERR_MODULE_NOT_FOUND'; throw e; }
    if (abs.endsWith('.json')) { const j = JSON.parse(toBuf(getData(n)).toString()); localCache.set(abs, { default: j }); return localCache.get(abs); }
    const t = cfg.transform(toBuf(getData(n)).toString());
    const dir = path.dirname(abs);
    const req = (m) => (/^\.{0,2}\//.test(m) ? loadLocal(m, dir) : node(m));
    const meta = { url: 'file://' + abs, filename: abs, dirname: dir };
    const fn = new Function('__node', 'process', 'Buffer', 'setImmediate', 'fetch', '__importMeta', '"use strict";' + t.code + '\n;return { ' + t.exports.join(', ') + ' };');
    const mod = fn(req, process, Buffer, setImmediate, vfetch, meta);
    localCache.set(abs, mod);
    return mod;
  }
  function node(name) {
    if (/^\.{0,2}\//.test(String(name))) return loadLocal(String(name), cwd === CWD ? CWD : CWD);
    const n = String(name).replace(/^node:/, '');
    if (n === 'test' && !String(name).startsWith('node:')) { /* fine */ }
    if (n in mods) return mods[n];
    const e = new Error(`Cannot find package '${name}' imported from /app/main.js\n(The labs on this page include Node's built-in modules only. Install packages from npm on your own computer.)`);
    e.code = 'ERR_MODULE_NOT_FOUND';
    throw e;
  }

  // ---------- the sample files every lab starts with ----------
  const seed = { ...(cfg.seed || {}) };
  vol.set('/', { type: 'dir', mtime: now() });
  for (const d of ['/app', '/home', '/home/learner', '/tmp']) vol.set(d, { type: 'dir', mtime: now() });
  if (cfg.main !== undefined) seed['main.js'] = cfg.main;
  for (const [p, data] of Object.entries(seed)) {
    const abs = p.startsWith('/') ? p : CWD + '/' + p;
    if (p.endsWith('/')) { mkparents(abs + 'x'); continue; }
    put(abs, typeof data === 'function' ? () => toBuf(data()) : toBuf(data));
  }

  return {
    mod: node,
    flush,
    globals: { process, Buffer, setImmediate, clearImmediate: (i) => self.clearTimeout(i), fetch: vfetch, setTimeout: nodeTimer(self.setTimeout), setInterval: nodeTimer(self.setInterval), clearTimeout: (t) => self.clearTimeout(timerId(t)), clearInterval: (t) => self.clearInterval(timerId(t)), require: node, module: { exports: {} }, __dirname: CWD, __filename: CWD + '/main.js' },
    importMeta: { url: 'file:///app/main.js', filename: '/app/main.js', dirname: '/app', resolve: (s) => new URL(s, 'file:///app/main.js').href },
    dynImport: async (s) => node(s),
    async loadSqlite() { if (!SQL) SQL = await cfg.loadSqlJs(); },
    vol,
  };
}

// The files that every Node lab starts with, in /app. Keep them small, except access.log, which
// is made when first read (about 2.3 MB) for the streams lesson.
export const NODE_SEED = {
  'package.json': JSON.stringify({ name: 'lab', version: '1.0.0', type: 'module', main: 'main.js' }, null, 2) + '\n',
  'notes.txt': 'Buy tea\nCall Grace about the meetup\nFinish the Node lesson\n',
  'data/books.json': JSON.stringify([
    { id: 1, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', year: 2024, pages: 472 },
    { id: 2, title: 'You Don\u2019t Know JS Yet', author: 'Kyle Simpson', year: 2020, pages: 278 },
    { id: 3, title: 'Node.js Design Patterns', author: 'Mario Casciaro', year: 2020, pages: 664 },
    { id: 4, title: 'JavaScript: The Definitive Guide', author: 'David Flanagan', year: 2020, pages: 706 },
  ], null, 2) + '\n',
  'data/users.csv': 'id,name,email,city\n1,Ada,ada@example.com,London\n2,Grace,grace@example.com,New York\n3,Linus,linus@example.com,Portland\n4,Margaret,margaret@example.com,Boston\n',
  'config/.env': '# local settings\nPORT=3000\nDB_FILE=data/app.db\nSESSION_SECRET="change-me"\nLOG_LEVEL=info\n',
  'public/index.html': '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Lab site</title><link rel="stylesheet" href="/style.css"></head>\n<body><h1>Hello from Node</h1><script src="/app.js"></script></body>\n</html>\n',
  'public/style.css': 'body { font-family: system-ui, sans-serif; margin: 2rem; }\nh1 { color: #0b7a75; }\n',
  'public/app.js': 'console.log("the browser ran app.js");\n',
  'downloads/report-2025.pdf': '%PDF-1.7 (pretend)\n',
  'downloads/holiday.jpg': 'JPEG (pretend)\n',
  'downloads/cat.png': 'PNG (pretend)\n',
  'downloads/song.mp3': 'MP3 (pretend)\n',
  'downloads/budget.xlsx': 'XLSX (pretend)\n',
  'downloads/notes.txt': 'remember the milk\n',
  'downloads/talk.mp4': 'MP4 (pretend)\n',
  'downloads/README.md': '# Downloads\n',
  'downloads/archive.zip': 'ZIP (pretend)\n',
  'lib/mini-express.js': "// A tiny Express-like framework (about 70 lines) used in the Brown line's labs.\n// It works like Express 5 for the parts it has: app.use, app.get/post/put/patch/delete,\n// route parameters, req.query, res.status/json/send, json() body parsing, async handlers\n// routers mounted with app.use(\"/prefix\", router), and error-handling middleware with four\n// parameters. In a real project, install Express and import it instead.\nimport http from \"node:http\";\n\nfunction compile(path, prefix) {\n  if (!path) return () => ({});\n  const keys = [];\n  const src = path.replace(/\\/$/, \"\").replace(/:(\\w+)/g, (m, k) => { keys.push(k); return \"([^/]+)\"; });\n  const re = new RegExp(\"^\" + src + (prefix ? \"(?:/|$)\" : \"/?$\"));\n  return (p) => {\n    const m = re.exec(p);\n    if (!m) return null;\n    const params = Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));\n    return Object.defineProperty(params, \"matched\", { value: m[0].replace(/\\/$/, \"\") });\n  };\n}\n\nexport function miniExpress() {\n  const stack = [];\n  const app = (req, res, done) => handle(req, res, done);\n  app.isRouter = true;\n  const add = (method) => (path, ...fns) => {\n    if (typeof path === \"function\") { fns.unshift(path); path = null; }\n    for (const fn of fns) stack.push({ method, match: compile(path, !method), fn });\n    return app;\n  };\n  app.use = add(null);\n  for (const m of [\"get\", \"post\", \"put\", \"patch\", \"delete\"]) app[m] = add(m.toUpperCase());\n  app.listen = (port, cb) => http.createServer(app).listen(port, cb);\n\n  function handle(req, res, done) {\n    if (!done) {\n      const url = new URL(req.url, \"http://localhost\");\n      req.path = url.pathname;\n      req.originalUrl = req.url;\n      req.query = Object.fromEntries(url.searchParams);\n    }\n    res.status = (code) => { res.statusCode = code; return res; };\n    res.json = (data) => { res.setHeader(\"Content-Type\", \"application/json; charset=utf-8\"); res.end(JSON.stringify(data)); return res; };\n    res.send = (body) => {\n      if (typeof body === \"object\" && body !== null) return res.json(body);\n      if (!res.hasHeader(\"Content-Type\")) res.setHeader(\"Content-Type\", \"text/html; charset=utf-8\");\n      res.end(String(body ?? \"\"));\n      return res;\n    };\n    let i = 0;\n    const next = (err) => {\n      const layer = stack[i++];\n      if (!layer) {\n        if (done) return done(err);\n        if (err) { console.error(err); res.statusCode = 500; res.end(\"Internal Server Error\"); }\n        else { res.statusCode = 404; res.end(`Cannot ${req.method} ${req.path}`); }\n        return;\n      }\n      if (layer.method && layer.method !== req.method) return next(err);\n      const params = layer.match(req.path);\n      if (!params) return next(err);\n      req.params = { ...req.parentParams, ...params };\n      if (layer.fn.isRouter) {\n        if (err) return next(err);                 // like Express: an error skips routers on its way to the error handlers\n        const saved = req.path;\n        req.path = req.path.slice(params.matched.length) || \"/\";\n        req.parentParams = req.params;\n        return layer.fn(req, res, (e) => { req.path = saved; next(e); });\n      }\n      const handlesErrors = layer.fn.length === 4;\n      if (Boolean(err) !== handlesErrors) return next(err);\n      try {\n        const result = handlesErrors ? layer.fn(err, req, res, next) : layer.fn(req, res, next);\n        if (result && typeof result.catch === \"function\") result.catch(next);\n      } catch (e) {\n        next(e);\n      }\n    };\n    next();\n  }\n  return app;\n}\n\n// Like express.json(): reads a JSON body into req.body.\nexport function json({ limit = 100_000 } = {}) {\n  return async (req, res, next) => {\n    req.body = {};\n    if (!/^application\\/json/.test(req.headers[\"content-type\"] ?? \"\")) return next();\n    let size = 0;\n    const chunks = [];\n    for await (const c of req) {\n      size += c.length;\n      if (size > limit) return next(Object.assign(new Error(\"Body too large\"), { status: 413 }));\n      chunks.push(c);\n    }\n    try {\n      req.body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {};\n      next();\n    } catch {\n      next(Object.assign(new Error(\"Body is not valid JSON\"), { status: 400 }));\n    }\n  };\n}\n\nminiExpress.json = json;\nminiExpress.Router = () => miniExpress();\nexport const Router = miniExpress.Router;\nexport default miniExpress;\n",
  'logs/access.log': () => {
    // a fixed pseudo-random sequence, so every run (and real Node) sees the same file
    let s = 20260115; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const paths = ['/', '/books', '/books/1', '/books/2', '/books/3', '/login', '/static/app.js', '/static/style.css', '/api/search?q=node', '/missing'];
    const codes = [200, 200, 200, 200, 200, 200, 304, 201, 404, 500];
    const ips = ['203.0.113.7', '198.51.100.23', '192.0.2.44', '203.0.113.90', '198.51.100.5'];
    const out = [];
    for (let i = 0; i < 30000; i++) {
      const p = paths[Math.floor(rnd() * paths.length)], c = p === '/missing' ? 404 : codes[Math.floor(rnd() * codes.length)];
      const t = new Date(Date.UTC(2026, 0, 14, 0, 0, 0) + i * 2880).toISOString();
      out.push(`${ips[Math.floor(rnd() * ips.length)]} ${t} GET ${p} ${c} ${Math.floor(rnd() * 900) + 20}ms`);
    }
    return out.join('\n') + '\n';
  },
};

// Source text for the lab worker: nodeEnv and the sample files.
export function nodeWorkerSource() {
  const seed = Object.entries(NODE_SEED).map(([k, v]) => JSON.stringify(k) + ': ' + (typeof v === 'function' ? v.toString() : JSON.stringify(v))).join(',\n');
  return `\nself.__nodeEnv = ${nodeEnv.toString()};\nself.__transformNode = ${transformNode.toString()};\nself.__NODE_SEED = {${seed}};\n`;
}
