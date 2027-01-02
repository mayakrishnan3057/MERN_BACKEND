import { transform } from 'sucrase';

export const SANDBOX_CHANNEL = 'coderoom-sandbox';

const CONSOLE_BRIDGE_SCRIPT = `
<script>
(function(){
  const CHANNEL = '${SANDBOX_CHANNEL}';
  function format(val) {
    if (typeof val === 'string') return val;
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (val instanceof Error) return val.name + ': ' + val.message;
    if (typeof val === 'function') return '[Function ' + (val.name || 'anonymous') + ']';
    try { return JSON.stringify(val, null, 2); } catch { return String(val); }
  }
  function send(data) {
    try { window.parent.postMessage(Object.assign({ channel: CHANNEL }, data), '*'); } catch {}
  }
  ['log','info','warn','error'].forEach(function(level){
    const orig = console[level];
    console[level] = function(){
      const text = Array.prototype.slice.call(arguments).map(format).join(' ');
      send({ type: 'console', level: level, text: text });
      if (orig) try { orig.apply(console, arguments); } catch {}
    };
  });
  window.addEventListener('error', function(e){
    send({ type: 'error', message: (e.message || 'Runtime error') + (e.lineno ? ' (line ' + e.lineno + ')' : '') });
  });
  window.addEventListener('unhandledrejection', function(e){
    send({ type: 'error', message: 'Unhandled Promise Rejection: ' + format(e.reason) });
  });
})();
</script>`;

// Curated offline utility sheet so Tailwind CSS exercises render crisply even without internet access
const TAILWIND_OFFLINE_CSS = `
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  .min-h-screen{min-height:100vh}.w-full{width:100%}.max-w-md{max-width:28rem}.max-w-lg{max-width:32rem}.max-w-xl{max-width:36rem}.max-w-2xl{max-width:42rem}
  .mx-auto{margin-left:auto;margin-right:auto}.p-3{padding:.75rem}.p-4{padding:1rem}.p-5{padding:1.25rem}.p-6{padding:1.5rem}.p-8{padding:2rem}
  .px-3{padding-left:.75rem;padding-right:.75rem}.px-4{padding-left:1rem;padding-right:1rem}.px-5{padding-left:1.25rem;padding-right:1.25rem}.px-6{padding-left:1.5rem;padding-right:1.5rem}
  .py-1{padding-top:.25rem;padding-bottom:.25rem}.py-1\\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2{padding-top:.5rem;padding-bottom:.5rem}.py-2\\.5{padding-top:.625rem;padding-bottom:.625rem}.py-3{padding-top:.75rem;padding-bottom:.75rem}
  .mt-1{margin-top:.25rem}.mt-2{margin-top:.5rem}.mt-3{margin-top:.75rem}.mt-4{margin-top:1rem}.mt-5{margin-top:1.25rem}.mt-6{margin-top:1.5rem}
  .mb-2{margin-bottom:.5rem}.mb-3{margin-bottom:.75rem}.mb-4{margin-bottom:1rem}.mb-6{margin-bottom:1.5rem}
  .flex{display:flex}.inline-flex{display:inline-flex}.inline-block{display:inline-block}.grid{display:grid}.block{display:block}.hidden{display:none}
  .flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.items-center{align-items:center}.justify-center{justify-content:center}.justify-between{justify-content:space-between}
  .grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .gap-2{gap:.5rem}.gap-3{gap:.75rem}.gap-4{gap:1rem}.gap-6{gap:1.5rem}
  .rounded-lg{border-radius:.5rem}.rounded-xl{border-radius:.75rem}.rounded-2xl{border-radius:1rem}.rounded-full{border-radius:9999px}
  .border{border-width:1px;border-style:solid;border-color:#334155}.border-slate-800{border-color:#1e293b}.border-slate-700,.border-slate-700\\/60{border-color:rgba(51,65,85,.7)}
  .bg-slate-950{background:#020617}.bg-slate-900{background:#0f172a}.bg-slate-800,.bg-slate-800\\/70{background:rgba(30,41,59,.78)}.bg-slate-100{background:#f1f5f9}.bg-white{background:#fff}
  .bg-lime-400{background:#a3e635}.bg-lime-400\\/15{background:rgba(163,230,53,.15)}.bg-violet-500{background:#8b5cf6}.bg-violet-500\\/15{background:rgba(139,92,246,.15)}.bg-sky-500{background:#0ea5e9}.bg-emerald-500{background:#10b981}
  .text-white{color:#fff}.text-slate-950{color:#020617}.text-slate-900{color:#0f172a}.text-slate-600{color:#475569}.text-slate-400{color:#94a3b8}.text-slate-300{color:#cbd5e1}
  .text-lime-300{color:#bef264}.text-lime-400{color:#a3e635}.text-violet-300{color:#c4b5fd}.text-sky-300{color:#7dd3fc}
  .text-xs{font-size:.75rem;line-height:1rem}.text-sm{font-size:.875rem;line-height:1.25rem}.text-base{font-size:1rem;line-height:1.5rem}.text-lg{font-size:1.125rem;line-height:1.75rem}.text-xl{font-size:1.25rem;line-height:1.75rem}.text-2xl{font-size:1.5rem;line-height:2rem}.text-3xl{font-size:1.875rem;line-height:2.25rem}
  .font-medium{font-weight:500}.font-semibold{font-weight:600}.font-bold{font-weight:700}.font-extrabold{font-weight:800}
  .shadow-md{box-shadow:0 4px 14px rgba(0,0,0,.25)}.shadow-xl{box-shadow:0 20px 38px rgba(0,0,0,.45)}
  button{cursor:pointer;border:0;font:inherit;transition:filter .15s,transform .15s}button:hover{filter:brightness(1.06);transform:translateY(-1px)}
  .text-center{text-align:center}.space-y-3>*+*{margin-top:.75rem}.space-y-4>*+*{margin-top:1rem}
</style>`;

export function buildJsSandboxHtml(code = '', theme = 'dark') {
  const safeCode = JSON.stringify(code).replace(/</g, '\\u003c');
  const bg = theme === 'light' ? '#f8fafc' : '#0e1015';
  const fg = theme === 'light' ? '#0f172a' : '#e5e7eb';
  const muted = theme === 'light' ? '#64748b' : '#8b91a0';
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body{margin:0;padding:18px;font-family:"JetBrains Mono",Consolas,monospace;font-size:12.5px;line-height:1.65;background:${bg};color:${fg}}
  .hdr{font-size:10px;letter-spacing:1.3px;font-weight:700;color:${muted};margin-bottom:10px;text-transform:uppercase}
  .line{padding:5px 10px;border-radius:6px;margin-bottom:4px;white-space:pre-wrap;word-break:break-word;background:${theme === 'light' ? '#eef2f6' : 'rgba(255,255,255,0.035)'}}
  .line.error{color:#f87171;background:${theme === 'light' ? '#fee2e2' : 'rgba(239,68,68,0.12)'}}
  .line.warn{color:#fbbf24;background:${theme === 'light' ? '#fef3c7' : 'rgba(251,191,36,0.12)'}}
  .empty{color:${muted};font-style:italic}
</style>
</head>
<body>
${CONSOLE_BRIDGE_SCRIPT}
<div class="hdr">Sandboxed Console Output</div>
<div id="out"></div>
<script>
  const out = document.getElementById('out');
  const addLine = (cls, txt) => {
    const el = document.createElement('div');
    el.className = 'line ' + cls;
    el.textContent = txt;
    out.appendChild(el);
  };
  const origConsole = { log: console.log, warn: console.warn, error: console.error, info: console.info };
  const fmt = (v) => {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    if (v instanceof Error) return v.name + ': ' + v.message;
    try { return JSON.stringify(v, null, 2); } catch { return String(v); }
  };
  ['log','info','warn','error'].forEach((lvl) => {
    console[lvl] = (...args) => {
      addLine(lvl, args.map(fmt).join(' '));
      origConsole[lvl](...args);
    };
  });
  (async function(){
    try {
      const code = ${safeCode};
      const fn = new Function('return (async () => {\\n' + code + '\\n})()');
      await fn();
      if (!out.children.length) {
        const el = document.createElement('div');
        el.className = 'empty';
        el.textContent = 'Executed successfully with no console output.';
        out.appendChild(el);
      }
      window.parent.postMessage({ channel: '${SANDBOX_CHANNEL}', type: 'done', status: 'ok' }, '*');
    } catch (e) {
      addLine('error', (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)));
      window.parent.postMessage({ channel: '${SANDBOX_CHANNEL}', type: 'error', message: (e && e.message) || String(e) }, '*');
      window.parent.postMessage({ channel: '${SANDBOX_CHANNEL}', type: 'done', status: 'error' }, '*');
    }
  })();
</script>
</body>
</html>`;
}

export function buildHtmlSandboxHtml(code = '', { tailwind = false } = {}) {
  const hasHtmlTag = /<html[\s>]/i.test(code) || /<!doctype/i.test(code);
  const headExtras = `${CONSOLE_BRIDGE_SCRIPT}${tailwind ? TAILWIND_OFFLINE_CSS : ''}`;

  if (hasHtmlTag) {
    if (/<head[^>]*>/i.test(code)) {
      return code.replace(/<head[^>]*>/i, (m) => `${m}\n${headExtras}`);
    }
    return `${headExtras}\n${code}`;
  }

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
${headExtras}
</head>
<body>
${code}
<script>
  window.addEventListener('load', function(){
    window.parent.postMessage({ channel: '${SANDBOX_CHANNEL}', type: 'done', status: 'ok' }, '*');
  });
</script>
</body>
</html>`;
}

export function buildCssSandboxHtml(cssCode = '', htmlCode = '') {
  const base = htmlCode || `<!doctype html>
<html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />${CONSOLE_BRIDGE_SCRIPT}</head>
<body></body></html>`;
  const style = `<style>\n${cssCode}\n</style>`;
  if (/<\/head>/i.test(base)) return base.replace(/<\/head>/i, `${style}\n</head>`);
  if (/<html[^>]*>/i.test(base)) return base.replace(/<html[^>]*>/i, (opening) => `${opening}<head>${style}</head>`);
  return `<!doctype html><html><head>${style}</head><body>${base}</body></html>`;
}

export function compileReactCode(source = '') {
  try {
    const transformed = transform(source, {
      transforms: ['jsx', 'imports', 'typescript'],
      production: false,
      jsxRuntime: 'classic',
    });
    return { code: transformed.code, error: null };
  } catch (err) {
    return { code: null, error: err?.message || String(err) };
  }
}

export function detectHtmlHasOnlyScript(html = '') {
  const withoutScripts = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  return withoutScripts.length === 0 && /<script[\s>]/i.test(html);
}
