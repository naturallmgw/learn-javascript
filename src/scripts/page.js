// Builds the HTML document for a page lab: the learner's HTML, CSS and script, plus a small
// script that sends console output back to the lesson, and, for a challenge, the check.
// Used in the browser (domlab.js) and by tools/check.mjs (in jsdom).
import { inspect } from './inspect.js';

const BASE_CSS = `:root{color-scheme:light dark}html{font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
body{margin:0;padding:14px 16px;background:#fff;color:#1d1f23}
html.dark body{background:#171b22;color:#e9ecf1}
button,input,select,textarea{font:inherit}button{cursor:pointer}
html.dark a{color:#8cb8ff}`;

export function page({ html = '', css = '', js = '', check = '', id, dark = false }) {
  const hook = `<script>(function(){var ID=${JSON.stringify(id)};var inspect=${inspect.toString()};
window.__logs=[];var send=function(k,s){if(k!=='info')window.__logs.push(s);parent.postMessage({__lab:ID,k:k,s:s},'*')};var fmt=function(a){return [].map.call(a,function(x){return inspect(x)}).join(' ')};
['log','info','debug'].forEach(function(m){console[m]=function(){send('log',fmt(arguments))}});
console.warn=function(){send('warn',fmt(arguments))};console.error=function(){send('error',fmt(arguments))};
console.dir=function(x){send('log',inspect(x))};console.table=function(x){send('log',inspect(x))};
window.__lab_report=function(e){send('error','Uncaught '+(e&&e.name?e.name+': '+e.message:inspect(e)))};
window.addEventListener('error',function(e){send('error','Uncaught '+(e.error&&e.error.name?e.error.name+': '+e.error.message:e.message)+(e.lineno>__OFF__?' (line '+(e.lineno-__OFF__)+')':''));});
window.addEventListener('unhandledrejection',function(e){send('error','Uncaught (in promise) '+(e.reason&&e.reason.name?e.reason.name+': '+e.reason.message:inspect(e.reason)))});
window.alert=function(m){send('info','alert: '+m)};window.confirm=function(m){send('info','confirm: '+m+' (answered OK)');return true};window.prompt=function(m,d){send('info','prompt: '+m+' (answered '+JSON.stringify(d==null?'':String(d))+')');return d==null?'':String(d)};
})();<\/script>`;
  const done = check ? `<script>(async function(){var ID=${JSON.stringify(id)};var inspect=${inspect.toString()};
await new Promise(function(r){setTimeout(r,80)});
try{var v=await (async function(){\n${check}\n})();parent.postMessage({__lab:ID,done:true,value:typeof v==='string'?JSON.stringify(v):inspect(v)},'*')}
catch(e){parent.postMessage({__lab:ID,done:true,err:(e&&e.name?e.name+': '+e.message:String(e))},'*')}})();<\/script>` : '';
  // the learner's script is placed so that its line 1 is reported as line 1
  const before = `<!doctype html><html${dark ? ' class="dark"' : ''}><head><meta charset="utf-8"><style>${BASE_CSS}</style><style>${css}</style>${hook}</head><body>${html}
<script>
`;
  const off = before.split('\n').length - 1;
  return before.replace(/__OFF__/g, off) + `${js}
</script>${done}</body></html>`;
}
