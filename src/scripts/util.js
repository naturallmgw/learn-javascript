export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The code blocks written inside a lab in the lesson, as plain text, in order.
export const blocks = (el) => $$('pre', el).map((p) => p.textContent.replace(/\n$/, ''));

export const chNum = (el) => $$('.js-ch, .dom-ch, .ts-ch, .node-ch').indexOf(el) + 1;

// Tab inserts two spaces (Shift + Tab or Esc then Tab leaves the editor), Ctrl or Cmd + Enter runs.
export function editorKeys(ta, run) {
  let escaped = false;
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); return; }
    if (e.key === 'Escape') { escaped = true; return; }
    if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !escaped) {
      e.preventDefault();
      const s = ta.selectionStart, en = ta.selectionEnd;
      ta.setRangeText('  ', s, en, 'end');
      ta.dispatchEvent(new Event('input'));
    }
    escaped = false;
  });
}

// ---- a very small syntax highlighter for the editors ----
const KW = /^(?:const|let|var|function|return|if|else|for|while|do|break|continue|switch|case|default|new|class|extends|super|this|import|export|from|as|async|await|yield|try|catch|finally|throw|typeof|instanceof|in|of|delete|void|null|undefined|true|false|static|get|set|type|interface|enum|implements|readonly|keyof|private|public|protected|abstract|declare|namespace|satisfies|is|infer|never|unknown|any|number|string|boolean|bigint|symbol|object)$/;
function hlJs(src) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b|\b0x[\da-f]+\b)|([A-Za-z_$#][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/gi;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const [t] = m;
    if (m[1]) out += `<span class="tc">${esc(t)}</span>`;
    else if (m[2]) out += `<span class="ts">${esc(t)}</span>`;
    else if (m[3]) out += `<span class="tn">${esc(t)}</span>`;
    else if (m[4]) out += KW.test(t) ? `<span class="tk">${esc(t)}</span>` : `<span class="tf">${esc(t)}</span>`;
    else out += KW.test(t) ? `<span class="tk">${esc(t)}</span>` : esc(t);
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
function hlHtml(src) {
  return esc(src)
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tc">$1</span>')
    .replace(/(&lt;\/?)([a-zA-Z][\w-]*)([^&]*?)(\/?&gt;)/g, (all, a, tag, attrs, b) =>
      `${a}<span class="tk">${tag}</span>${attrs.replace(/([\w-:@]+)(=)(&quot;.*?&quot;|&#39;.*?&#39;)?/g, '<span class="tf">$1</span>$2<span class="ts">$3</span>')}${b}`);
}
function hlCss(src) {
  return esc(src)
    .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tc">$1</span>')
    .replace(/([\w-]+)(\s*:\s*)([^;{}\n]+)(;?)/g, '<span class="tf">$1</span>$2<span class="ts">$3</span>$4')
    .replace(/(^|})([^{}]+)(?={)/g, '$1<span class="tk">$2</span>');
}
const HL = { js: hlJs, ts: hlJs, html: hlHtml, css: hlCss };

// An editor: a textarea over a highlighted copy of its text. It grows with its content.
export function makeEditor(host, value, label, lang = 'js') {
  host.classList.add('ed');
  host.innerHTML = `<pre class="ed-hl" aria-hidden="true"><code></code></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label)}"></textarea>`;
  const ta = $('textarea', host), code = $('code', host), pre = $('pre', host);
  const hl = HL[lang] || HL.js;
  const paint = () => {
    code.innerHTML = hl(ta.value) + '\n';
    ta.style.height = 'auto';
    ta.style.height = Math.max(ta.scrollHeight, 60) + 'px';
  };
  ta.value = value;
  ta.addEventListener('input', paint);
  ta.addEventListener('scroll', () => { pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; });
  requestAnimationFrame(paint);
  paint();
  return {
    ta,
    get value() { return ta.value; },
    set value(v) { ta.value = v; paint(); },
    focus() { ta.focus(); },
  };
}
