// Turns any JavaScript value into text the way Node and the browser console show it:
// strings inside arrays and objects get quotes, Maps and Sets show their contents, and so on.
// Used by the in-page labs (inside a Web Worker or a sandboxed frame) and by tools/check.mjs.
// Keep it self-contained: labs.js copies its source text into the worker.
export function inspect(v, depth = 0, seen = []) {
  const q = (s) => {
    s = String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
    if (!s.includes("'")) return "'" + s + "'";
    if (!s.includes('"')) return '"' + s + '"';
    if (!s.includes('`') && !s.includes('${')) return '`' + s + '`';
    return "'" + s.replace(/'/g, "\\'") + "'";
  };
  const t = typeof v;
  if (t === 'string') return depth ? q(v) : v;
  if (v === null) return 'null';
  if (t === 'undefined') return 'undefined';
  if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
  if (t === 'bigint') return v + 'n';
  if (t === 'boolean') return String(v);
  if (t === 'symbol') return v.toString();
  if (t === 'function') {
    const s = Function.prototype.toString.call(v);
    if (/^class\b/.test(s)) return `[class ${v.name || '(anonymous)'}${Object.getPrototypeOf(v) && Object.getPrototypeOf(v).name ? ' extends ' + Object.getPrototypeOf(v).name : ''}]`;
    return `[Function: ${v.name || '(anonymous)'}]`;
  }
  if (seen.includes(v)) return '[Circular *1]';
  if (v instanceof Error) {
    const head = `${v.name}: ${v.message}`;
    const extra = Object.keys(v).filter((k) => k !== 'stack' && k !== 'message');
    const cause = v.cause !== undefined ? ` { cause: ${inspect(v.cause, depth + 1, seen.concat([v]))} }` : '';
    return extra.length ? `${head} { ${extra.map((k) => k + ': ' + inspect(v[k], depth + 1, seen.concat([v]))).join(', ')} }` : head + cause;
  }
  if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise { <pending> }';
  if (depth > 3) return Array.isArray(v) ? '[Array]' : '[Object]';
  const s2 = seen.concat([v]);
  // one line when it fits, using the same rule as Node's util.inspect (80 columns)
  const join = (open, parts, close, pre = '') => {
    if (!parts.length) return pre + open + close;
    const total = parts.reduce((n, p) => n + p.length, 0) + parts.length * 2 + depth * 2 + (pre + open).length + 10;
    if (total <= 80 && !parts.some((p) => p.includes('\n'))) return pre + (open === '[' ? '[' + parts.join(', ') + ']' : open + ' ' + parts.join(', ') + ' ' + close);
    const pad = '  '.repeat(depth + 1);
    return pre + open + '\n' + parts.map((p) => pad + p).join(',\n') + '\n' + '  '.repeat(depth) + close;
  };
  if (Array.isArray(v)) {
    const parts = [];
    let holes = 0;
    const n = Math.min(v.length, 100);
    for (let i = 0; i < n; i++) {
      if (!(i in v)) { holes++; continue; }
      if (holes) { parts.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`); holes = 0; }
      parts.push(inspect(v[i], depth + 1, s2));
    }
    if (holes) parts.push(`<${holes} empty item${holes > 1 ? 's' : ''}>`);
    if (v.length > 100) parts.push(`... ${v.length - 100} more items`);
    return join('[', parts, ']');
  }
  if (v instanceof Map) return join('{', [...v].map(([k, x]) => inspect(k, depth + 1, s2) + ' => ' + inspect(x, depth + 1, s2)), '}', `Map(${v.size}) `);
  if (v instanceof Set) return join('{', [...v].map((x) => inspect(x, depth + 1, s2)), '}', `Set(${v.size}) `);
  if (typeof WeakMap !== 'undefined' && v instanceof WeakMap) return 'WeakMap { <items unknown> }';
  if (typeof WeakSet !== 'undefined' && v instanceof WeakSet) return 'WeakSet { <items unknown> }';
  if (ArrayBuffer.isView(v) && v.constructor && v.constructor.name === 'Buffer') return '<Buffer' + [...v.slice(0, 50)].map((x) => ' ' + x.toString(16).padStart(2, '0')).join('') + (v.length > 50 ? ` ... ${v.length - 50} more bytes` : '') + '>';
  if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return join('[', [...v].slice(0, 100).map((x) => inspect(x, depth + 1, s2)), ']', `${v.constructor.name}(${v.length}) `);
  if (v instanceof ArrayBuffer) return `ArrayBuffer { byteLength: ${v.byteLength} }`;
  // DOM nodes (only inside a page): show them like a tag
  if (typeof Node !== 'undefined' && v instanceof Node) {
    if (v.nodeType === 1) { const cls = v.className && typeof v.className === 'string' ? '.' + v.className.trim().split(/\s+/).join('.') : ''; return `<${v.tagName.toLowerCase()}${v.id ? '#' + v.id : ''}${cls}>`; }
    if (v.nodeType === 3) return `#text ${q(v.textContent)}`;
    return `[${v.nodeName}]`;
  }
  const keyText = (k) => (typeof k === 'symbol' ? '[' + k.toString() + ']' : /^[A-Za-z_$][\w$]*$/.test(k) ? k : q(k));
  const proto = Object.getPrototypeOf(v);
  let name = '';
  if (proto === null) name = '[Object: null prototype] ';
  else if (proto !== Object.prototype && proto.constructor && proto.constructor.name && proto.constructor.name !== 'Object') name = proto.constructor.name + ' ';
  const tag = v[Symbol.toStringTag];
  if (tag && typeof tag === 'string' && !name.includes(tag)) name = (name ? name.trim() : 'Object') + ` [${tag}] `;
  const keys = [...Object.keys(v), ...Object.getOwnPropertySymbols(v).filter((s) => Object.getOwnPropertyDescriptor(v, s).enumerable)];
  const parts = keys.map((k) => {
    const d = Object.getOwnPropertyDescriptor(v, k);
    if (d && (d.get || d.set)) return keyText(k) + ': ' + (d.get && d.set ? '[Getter/Setter]' : d.get ? '[Getter]' : '[Setter]');
    return keyText(k) + ': ' + inspect(v[k], depth + 1, s2);
  });
  return join('{', parts, '}', name);
}
