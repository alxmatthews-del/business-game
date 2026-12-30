/* Sits whole exam papers the way a person would, then marks them.
   Usage: node tests/exam.js [phone|small|ipad|laptop] [right|wrong] [folder of PDFs] [part/parts]
   Without a folder it sits the practice paper written for this game. PDFs are never part of this project. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] };
const [,, size = 'phone', mode = 'right', dir = '', part = '0/1'] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number), url = 'file://' + path.join(__dirname, '..', 'index.html');
const bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };

/* everything on the screen is white, black or grey, fits, and is big enough to read */
function inspect(exam) {
  const o = [], x = document.querySelector('.xm'); if (!x) return ['no exam page']; const f = document.querySelector('.xfoot');
  if (f && f.getBoundingClientRect().bottom > innerHeight + 1) o.push('buttons off the screen');
  const plain = c => { const m = c.match(/[\d.]+/g).map(Number); return m[3] === 0 || Math.max(m[0], m[1], m[2]) - Math.min(m[0], m[1], m[2]) < 6; };
  x.querySelectorAll('*').forEach(e => {
    if (e.closest('svg') || !e.getClientRects().length || /BR|CAPTION/.test(e.tagName)) return; const s = getComputedStyle(e), r = e.getBoundingClientRect(), n = e.tagName + '.' + e.className;
    if (exam && (!plain(s.color) || !plain(s.backgroundColor) || (parseFloat(s.borderTopWidth) && !plain(s.borderTopColor)) || (s.boxShadow !== 'none' && !plain(s.boxShadow.match(/rgba?\([^)]+\)/)[0])))) o.push('colour on ' + n);
    if (r.width && (r.right > innerWidth + 1.5 || r.left < -1.5)) o.push('too wide: ' + n);
    if (e.childNodes.length && Array.from(e.childNodes).some(c => c.nodeType === 3 && c.textContent.trim()) && parseFloat(s.fontSize) < 14) o.push('tiny words: ' + n);
  });
  if (/(undefined|NaN|\[object|\bnull\b|\*\*)/.test(x.innerText)) o.push('odd text'); if (exam && document.querySelector('.stage,.hud,.purse')) o.push('game parts showing');
  return Array.from(new Set(o)).slice(0, 4);
}

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } });
  let p = ctx.pages()[0], at = 'start'; const watch = q => { q.on('pageerror', e => bad.push(at + ': ' + e.message)); q.on('console', m => m.type() === 'error' && bad.push(at + ': ' + m.text())); }; watch(p);
  const look = async (tag, exam) => (await p.evaluate(inspect, exam)).forEach(x => bad.push(`${at} [${tag}] ${x}`)), tap = s => p.click(s, { timeout: 4000 });
  await p.goto(url); await p.evaluate(() => { G.S.started = 1; G.S.set.calm = true; G.S.set.sound = true; G.save(); });
  if (dir) await p.evaluate(() => G.papers.page(G.home)), await p.setInputFiles('input[type=file]', fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)).map(f => path.join(dir, f))), await p.waitForSelector('.msg.good', { timeout: 100000 });
  const papers = (dir ? await p.evaluate(() => G.papers.order().filter(G.papers.has)) : await p.evaluate(() => Object.keys(G.MOCKP))).filter((_, i) => i % pn === pi);
  for (const id of papers) {
    at = id; const real = !!dir;
    await p.evaluate(() => G.home()); await tap('[data-a=past]'); await tap(`[data-p="${id}"]`);
    const info = await p.evaluate(id => { const all = G.exam.open(id, 'ABC'), sec = all ? 'ABC' : 'A', L = G.exam.list(id, sec); return { sec, n: L.length, max: G.exam.marks(id, sec), mins: ['A', 'B', 'C'].map(s => G.exam.mins(G.exam.marks(id, s))), pages: G.exam.screens(id, sec).length, kinds: L.map(n => G.question(id.length < 3 && !G.PWHERE[id] ? `m:${id}-${n}` : `r:${id}:${n}`, 0)).map((q, i) => ({ n: L[i], k: q.kind, m: q.m, a: q.ans, opts: (q.opts || []).length, c: q.c })) }; }, id);
    if (info.sec === 'ABC' && info.mins.reduce((a, b) => a + b, 0) !== 105) bad.push(id + ': section times do not add up to 105 minutes');
    await p.evaluate(() => { if (document.querySelector('[data-sw=timer]').getAttribute('aria-checked') !== 'true') document.querySelector('[data-sw=timer]').click(); }); await tap(`[data-s="${info.sec}"]`); await tap('[data-m="real"]'); await tap('[data-w="type"]'); if (await p.$('[data-a=chk]')) bad.push(id + ': Check now shows in a real exam');
    const K = Object.fromEntries(info.kinds.map(k => [k.n, k])), seen = []; let half = false, exp = 0;
    for (let i = 0; i < info.pages; i++) {
      at = `${id} page ${i + 1}`; if (real) await p.waitForFunction(() => Array.from(document.querySelectorAll('.xps')).filter(e => !e.hidden).every(e => Array.from(e.querySelectorAll('.xpg img')).every(m => m.naturalWidth > 300)), null, { timeout: 15000 }).catch(() => bad.push(at + ': the page did not open'));
      await look('page', true); if (!await p.evaluate(() => G.quiet)) bad.push(at + ': sound is on');
      const ns = await p.$$eval('.xq', L => L.map(e => e.dataset.n)); seen.push(...ns); if (real && !ns.length && !await p.$('.xcs .xpg,.xcs .xbk')) bad.push(at + ': empty page');
      for (const n of ns) {
        const k = K[n], q = `.xq[data-n="${n}"] `, skip = mode === 'wrong' && n === '3c'; if (n === '1b' || n === '2d') await tap(q + '[data-a=flag]'); if (skip) continue;
        if (k.k === 'mc') { const good = [].concat(k.a), pick = mode === 'right' ? good : 'ABCDE'.slice(0, k.opts).split('').filter(l => !good.includes(l)).slice(0, good.length); for (const l of pick) await tap(q + `[data-l="${l}"]`); if (mode === 'right') exp += k.m; }
        else if (k.k !== 'write') { const v = [].concat(k.a), ins = await p.$$(q + 'input'); for (let j = 0; j < ins.length; j++) await ins[j].fill(String(mode === 'right' ? v[j] : 1)); if (mode === 'right') exp += k.m; if (k.k === 'num') await p.fill(q + '.w', '10 x 2 = 20'); }
        else if (n === '2e') { await tap(q + '[data-a=way]'); await tap(q + '[data-a=tick]'); if (mode === 'right') exp += k.m; }
        else { await p.fill(q + '.xta', `My answer to ${n}. This is because of one thing.\n\nHowever, there is another side.`); if (mode === 'right') exp += k.m; }
      }
      /* open the case study: the answer and the place must still be there afterwards */
      if (await p.$('[data-a=book]') && !half) { const was = await p.evaluate(() => { const b = document.querySelector('.xbody'); return [b.scrollTop, Array.from(document.querySelectorAll('.xta')).map(t => t.value).join()]; }); await tap('[data-a=book]'); await p.waitForTimeout(real ? 700 : 60); await look('case study', true); const words = await p.evaluate(() => document.querySelector('.xbook').innerText.length + document.querySelectorAll('.xbook img').length * 100); if (words < 100) bad.push(at + ': empty case study'); await tap('[data-a=book]'); const now = await p.evaluate(() => { const b = document.querySelector('.xbody'); return [b.scrollTop, Array.from(document.querySelectorAll('.xta')).map(t => t.value).join()]; }); if (Math.abs(was[0] - now[0]) > 2 || was[1] !== now[1]) bad.push(at + ': lost the place after the case study'); }
      /* close the game halfway, open it again */
      if (i === Math.floor(info.pages / 2)) { half = true; await p.waitForTimeout(500); await p.close(); p = await ctx.newPage(); watch(p); await p.goto(url); await p.evaluate(() => G.home()); await tap('[data-a=past]'); await tap('[data-a=on]'); const back = await p.evaluate(() => [G.S.past.sits[G.S.past.cur].at, Array.from(document.querySelectorAll('.xta:not(.w)')).map(t => t.value).join('').length, document.querySelectorAll('.xta:not(.w)').length, G.S.past.sits[G.S.past.cur].timer]); if (back[0] !== i || (back[2] && !back[1])) bad.push(at + ': did not reopen in the same place'); if (!back[3]) bad.push(at + ': timer setting lost'); await look('reopened', true); }
      if (i === 1) { await tap('[data-a=all]'); await look('question list', true); await tap('.xover [data-a=c]'); }
      await tap('[data-a=n]');
    }
    say(new Set(seen).size === info.n && seen.length === info.n, `${id}: ${seen.length} questions, ${info.max} marks, on ${info.pages} pages`);
    await look('finish', true); const fin = await p.textContent('.xcard'); if (!/1\(b\), 2\(d\)/.test(fin)) bad.push(id + ': flags missing at the end'); if (mode === 'wrong' && !/3\(c\)/.test(fin)) bad.push(id + ': blank not listed'); await tap('.xover [data-a=f]');
    /* marking */
    for (let i = 0; i < info.n; i++) {
      const k = info.kinds[i]; at = `${id} marking ${k.n}`; await look('marking', false);
      const sch = await p.evaluate(() => document.querySelector('.sch').innerText.length); if (sch < 20) bad.push(at + ': nothing to mark against');
      if (mode === 'right' && k.k === 'write') { for (const b of await p.$$('.xtk .xo')) await b.click(); if (k.m > 3) for (let j = 0; j < 12; j++) await tap('[data-d="1"]'); }
      const got = await p.evaluate(() => { const s = G.S.past.sits[G.S.past.cur], n = G.exam.list(s.p, s.sec)[s.mi]; return s.mk[n]; }); if (got !== (mode === 'right' ? k.m : 0)) bad.push(`${at}: ${got} of ${k.m}`);
      if (mode === 'wrong' && k.k === 'num') { await tap('.xtk .xo'); exp++; }
      if (real && i % 6 === 0) { await tap('[data-a=ms]'); await p.waitForSelector('.sch .xfg img', { timeout: 9000 }).catch(() => bad.push(at + ': mark scheme page did not open')); }
      await tap('[data-a=n]');
    }
    at = id + ' result'; await look('result', false); const r = await p.evaluate(() => { const s = G.S.past.sits[G.S.past.cur], L = G.exam.list(s.p, s.sec), id = n => G.MOCKP[s.p] ? `m:${s.p}-${n}` : `r:${s.p}:${n}`; return { t: document.querySelector('.xbig b').textContent, log: G.S.past.log[G.S.past.log.length - 1], back: L.filter(n => (G.S.prac.log[id(n)].back || []).length).length, n: L.filter(n => G.S.prac.log[id(n)]).length, weak: G.exam.weak(s), big: JSON.stringify(G.S.past).length }; });
    say(r.t === `${exp} out of ${info.max} marks` && r.log.got === exp && r.n === info.n && (mode === 'right' ? r.back === 0 : r.back >= info.n - 4), `${id}: ${r.t}, ${r.back} questions coming back another day`);
    if (r.weak) { await tap('[data-a=go]'); await p.waitForSelector('.prac'); say(await p.evaluate(w => G.S.prac.cur.t === w && !G.quiet, r.weak), `${id}: opens Topic Practice at the weakest topic, ${r.weak}`); }
    /* marking again must not count twice */
    const n0 = await p.evaluate(() => { const o = [G.S.past.log.length, G.S.jar]; G.examView(); return o; }); await tap('[data-a=re]'); for (let i = 0; i < info.n; i++) await tap('[data-a=n]'); const n1 = await p.evaluate(() => [G.S.past.log.length, G.S.jar]); if (n0.join() !== n1.join()) bad.push(id + ': marking again counted twice');
  }
  console.log(size, mode, bad.length ? bad.length + ' problems' : 'All good'); Array.from(new Set(bad)).slice(0, 30).forEach(x => console.log('  ', x)); await ctx.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('STOPPED', e.message.split('\n').slice(0, 3).join(' ')); process.exit(1); });
