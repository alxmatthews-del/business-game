/* Topic Practice, played by a robot: every new question, right and wrong, at four sizes, with every hint opened.
   Usage: node tests/practice.js [size] [right|wrong] [part/parts] */
const own = require('./own');
const { chromium } = require('playwright'), path = require('path');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] };
const [,, size = 'phone', mode = 'right', part = '0/1'] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number);

/* runs in the page: nothing wider than the screen, a main button you can see, no odd text */
function inspect() {
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless ones */ } });
  const o = [], W = innerWidth, panel = document.querySelector('.panel');
  if (!panel) return ['no panel'];
  const lost = Array.from(panel.querySelectorAll('*')).filter(e => {
    if (e.closest('svg,.sr,.nrow')) return false; /* the row of numbers slides sideways */
    const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1.5 || r.left < -1.5);
  });
  if (lost.length) o.push('too wide: ' + lost[0].tagName + '.' + lost[0].className);
  const m = document.querySelector('.foot .r .btn');
  if (m) { const r = m.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < 0) o.push('main button off screen'); }
  const odd = panel.innerText.match(/.{0,20}(undefined|NaN|\[object|\*\*|\bnull\b).{0,20}/);
  if (odd) o.push('odd text: ' + odd[0]);
  const sd = document.querySelector('.hud .ib[data-a=snd]');
  document.querySelectorAll('.prog .ct, .prog .lt').forEach(c => {
    if (!c.textContent || !c.getClientRects().length) return;
    if (c.scrollWidth > c.clientWidth + 2 && getComputedStyle(c).display !== 'inline') o.push('header cut off: ' + c.textContent);
    const g = document.createRange(); g.selectNodeContents(c); if (sd && g.getBoundingClientRect().right > sd.getBoundingClientRect().left + 1) o.push('header hidden behind a button: ' + c.textContent);
  });
  /* words the same colour as what is behind them */
  const rgb = v => (v.match(/[\d.]+/g) || []).map(Number), lum = v => { const [r, g, b] = v.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  panel.querySelectorAll('*').forEach(e => { if (e.closest('svg') || !Array.from(e.childNodes).some(t => t.nodeType === 3 && t.data.trim()) || !e.getClientRects().length) return; const f = rgb(getComputedStyle(e).color); let q = e, k = null; while (q && !k) { const st = getComputedStyle(q), v = rgb(st.backgroundColor); if (st.backgroundImage !== 'none') return; if (v.length === 3 || v[3] > .9) k = v.slice(0, 3); q = q.parentElement; } if (!k) return; const x = lum(f.slice(0, 3)), y = lum(k); if ((Math.max(x, y) + .05) / (Math.min(x, y) + .05) < 2) o.push('words you can’t see: ' + e.className + ' ' + e.textContent.slice(0, 40)); });
  return o;
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), bad = [];
  let at = '', n = 0;
  p.on('pageerror', e => bad.push(at + ': ' + e.message));
  p.on('console', m => m.type() === 'error' && bad.push(at + ': ' + m.text()));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await p.evaluate(() => { G.S.started = 1; G.S.set.calm = true; G.save(); });
  const ids = (await p.evaluate(() => G.prac.allIds().filter(G.prac.ready))).filter((_, i) => i % pn === pi);
  const look = async tag => (await p.evaluate(inspect)).forEach(x => bad.push(at + ' [' + tag + '] ' + x));
  const main = () => p.click('.foot .r .btn', { timeout: 9000 });
  const label = () => p.textContent('.foot .r .btn');
  for (const id of ids) {
    at = id; n++;
    try {
      const q = await p.evaluate(id => {
        const s = G.S.prac, m = G.qMeta(id);
        s.t = m.t.find(t => /^(1|2\.[123])/.test(t)); s.f = 'mix'; s.src = 'all';
        s.cur = { t: s.t, f: 'mix', id, seed: G.seed(), ph: '', a: null }; G.pracView();
        const q = G.question(id, s.cur.seed); return { kind: q.kind, ans: q.ans, m: q.m, cs: !!q.cs, wrong: q.wrong, opts: q.opts };
      }, id);
      if (q.cs && !(await p.$('.csopen'))) bad.push(id + ': no case study button'); /* what it opens is checked by tests/stories.js */
      await look('ask');
      await p.click('[data-a=help]'); await p.click('[data-c=hint]');
      for (let i = 0; i < 9; i++) { await look('hint ' + (i + 1)); const t = await label(); await main(); if (/Try the question/.test(t)) break; }
      if (q.kind === 'mc') {
        const L = 'ABCDE'.slice(0, q.opts.length).split(''), pick = mode === 'right' ? q.ans : L.filter(l => !q.ans.includes(l)).slice(0, q.ans.length);
        for (const l of pick) await p.click('.opt[data-l="' + l + '"]');
        await main(); await look('marks'); await main();
      } else if (q.kind === 'num' || q.kind === 'two') {
        const v = [].concat(q.ans), slip = q.wrong && q.wrong[0] && Math.abs(q.wrong[0][0] - v[0]) > .02;
        const put = mode === 'right' ? v : v.map((x, i) => slip && !i ? q.wrong[0][0] : x + 7), ins = await p.$$('.numrow input');
        for (let i = 0; i < ins.length; i++) await ins[i].fill(String(put[i]));
        await main(); await look('marks');
        const y = await p.$('[data-w="1"]'); if (y) await y.click(); else await main();
      } else {
        await p.fill('.answ textarea', mode === 'right' ? q.m > 3 ? own.LONG : 'More people can find it. This is because it is online. As a result, sales go up.' : 'dunno');
        await main(); await look('compare'); await main(); await look('mark 1');
        if (q.m <= 3) { for (let i = 0; i < q.m; i++) await p.click('[data-y="' + (mode === 'right' ? 1 : 0) + '"]'); await look('mark end'); await main(); }
        else { const o = await p.evaluate(own.go, mode === 'right'); if (o !== 'ok') bad.push(id + ': marking ' + o); }
      }
      await p.waitForSelector('[data-a=stop]', { timeout: 12000 }); await look('done');
      const s = await p.evaluate(id => {
        const l = G.S.prac.log[id], k = JSON.parse(localStorage.getItem('rainy-day-money')).prac.log[id] || {};
        return { got: l.got, max: l.max, back: (l.back || []).length, kept: k.got };
      }, id);
      if (mode === 'right' ? s.got !== s.max : s.got > s.max * .6) bad.push(id + ': got ' + s.got + ' of ' + s.max);
      if (s.got !== s.kept) bad.push(id + ': not saved');
      if (mode === 'wrong' && s.got < s.max * .6 && s.back !== 3) bad.push(id + ': won’t come back');
    } catch (e) { bad.push(id + ' STUCK ' + e.message.split('\n')[0]); }
  }
  console.log(size + ' ' + mode + ' ' + part + ': ' + n + ' questions, ' + bad.length + ' problems');
  Array.from(new Set(bad)).slice(0, 25).forEach(x => console.log('  ', x));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
