/* Runs any of the other tests in dark mode and looks at every single thing they show.
   DARK=results.txt (or a folder, ending with /) node -r ./tests/dark-watch.js tests/play.js phone
   It lists: anything bright, and any words that are hard to read against what is behind them (less than 4.5 to 1, or 3 to 1 for big words). */
const fs = require('fs'), pw = require('playwright'), D0 = process.env.DARK || 'dark.txt', OUT = D0.endsWith('/') ? D0 + process.pid + '.txt' : D0, all = new Map();
let looked = 0; const note = (_, L, n) => { looked += n; L.forEach(x => { const k = x.k; if (!all.has(k)) { all.set(k, 1); fs.appendFileSync(OUT, `${x.kind}\t${k}\t${x.msg}\n`); } }); };
const inPage = () => {
  if (window.top !== window) return; const seen = new Set(), found = new Set(); let list = [], said = 0;
  const rgb = v => { const m = (v.match(/[\d.]+/g) || []).map(Number); return m.length < 3 ? [0, 0, 0, 0] : m.length === 3 ? [...m, 1] : m; };
  const lum = ([r, g, b]) => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const mix = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const behind = e => { const L = []; for (let q = e; q && q.nodeType === 1; q = q.parentElement) { const s = getComputedStyle(q), c = rgb(s.backgroundColor); if (s.backgroundImage !== 'none' && c[3] < 1 && !/linear-gradient\(rgb\(15, 28, 35\)/.test(s.backgroundImage)) { const g = s.backgroundImage.match(/rgba?\([^)]*\)/g); if (!g) return null; L.push(g.map(rgb).sort((a, b) => lum(b) - lum(a))[0]); } if (c[3]) L.push(c); if (c[3] >= .99) break; } let b = [15, 28, 35, 1]; L.reverse().forEach(c => { b = mix(c, b); }); return b; };
  const name = e => { const c = q => q.tagName.toLowerCase() + (typeof q.className === 'string' && q.className ? '.' + q.className.trim().split(/\s+/).sort().join('.') : ''); return [e.parentElement && e.parentElement.parentElement, e.parentElement, e].filter(Boolean).map(c).join(' > '); };
  const add = (kind, e, msg) => { const k = `${kind} ${name(e)}`; if (found.has(k)) return; found.add(k); list.push({ kind, k, msg }); };
  const look = e => {
    if (!document.documentElement.classList.contains('dk') || e.closest('noscript,script,style,template,.art,.sp,.flyc,.room')) return;
    const svg = e.closest('svg'), st = e.getAttribute('style') || '', sig = name(e) + st + (e.disabled ? 'off' : '') + (e.getAttribute('aria-pressed') || '') + (svg ? e.getAttribute('fill') + e.getAttribute('stroke') : ''); if (seen.has(sig)) return; seen.add(sig);
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) { seen.delete(sig); return; } const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') { seen.delete(sig); return; }
    if (svg) {
      const vb = svg.getAttribute('viewBox') || '', chart = svg.closest('.chartbox,.xg,.xfg,.fig'); if (!chart || /24 24/.test(vb) || (e.closest('svg svg'))) return;
      const f = rgb(s.fill); if (e.tagName === 'text') { const b = behind(chart), c = ratio(f, b); if (c < 4.5) add('graph words', e, `${c.toFixed(1)} to 1: “${e.textContent.slice(0, 30)}” ${s.fill}`); } else if (/rect|path|circle|polygon|ellipse/.test(e.tagName) && s.fill !== 'none' && f[3] > .5 && r.width * r.height > 900 && lum(f) > .72) add('bright', e, s.fill); return;
    }
    const bg = rgb(s.backgroundColor); if (bg[3] > .4 && r.width * r.height > 250 && lum(mix(bg, [32, 50, 59, 1])) > .55) add('bright', e, s.backgroundColor);
    const words = Array.from(e.childNodes).filter(t => t.nodeType === 3 && t.data.trim()).map(t => t.data.trim()).join(' ') || (/TEXTAREA|INPUT/.test(e.tagName) && 'typing') || ''; if (!words || e.disabled || e.closest('[disabled],.dim')) return;
    const b = behind(e); if (!b) return add('picture behind', e, words.slice(0, 40)); const c = ratio(mix(rgb(s.color), b), b), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700); if (c < (big ? 3 : 4.5)) add('words', e, `${c.toFixed(1)} to 1: “${words.slice(0, 40)}” ${s.color} on rgb(${b.slice(0, 3).map(Math.round)})`);
  };
  const todo = new Set(); let on = 0; const flush = () => { on = 0; todo.forEach(e => { if (e.isConnected) { look(e); } }); todo.clear(); if (window.__dark && (list.length || seen.size > said)) { window.__dark(list, seen.size - said); said = seen.size; list = []; } };
  const start = () => { new MutationObserver(M => { M.forEach(m => { if (m.type === 'attributes') todo.add(m.target); else m.addedNodes.forEach(n => { const e = n.nodeType === 3 ? n.parentElement : n.nodeType === 1 ? n : null; if (!e) return; todo.add(e); if (n.nodeType === 1) n.querySelectorAll('*').forEach(x => todo.add(x)); }); }); if (!on) { on = 1; queueMicrotask(flush); } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'disabled', 'aria-pressed', 'hidden'] }); };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
};
const ready = async c => { await c.exposeBinding('__dark', note).catch(() => 0); await c.addInitScript(inPage); return c; };
const T = Object.getPrototypeOf(pw.chromium), launch = T.launch, keep = T.launchPersistentContext, D = o => Object.assign({ colorScheme: 'dark' }, o);
T.launch = async function (o) { const b = await launch.call(this, o), nc = b.newContext.bind(b), np = b.newPage.bind(b); b.newContext = async p => ready(await nc(D(p))); b.newPage = async p => { const c = await ready(await nc(D(p))), g = await c.newPage(), shut = g.close.bind(g); g.close = async x => { await shut(x); await c.close(); }; return g; }; void np; return b; };
T.launchPersistentContext = async function (d, o) { return ready(await keep.call(this, d, D(o))); };
process.on('exit', () => { if (!looked) return; if (!all.size) fs.writeFileSync(OUT, ''); console.log(`dark: ${all.size} problems in ${looked} kinds of thing, in ${OUT}`); });
