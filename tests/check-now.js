/* "Check now" and "Quick go" in Past Papers, played like a person would.
   Usage: node tests/check-now.js [phone|small|ipad|laptop] [right|wrong] [browser profile with papers] [part/parts]
   Without a profile it uses the practice paper written for this game. */
const own = require('./own');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] };
const [,, size = 'phone', mode = 'right', prof = '', part = '0/1'] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number), url = 'file://' + path.join(__dirname, '..', 'index.html');
const bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };
function inspect() {
  const o = [], x = document.querySelector('.xm'); if (!x) return ['no exam page']; const f = document.querySelector('.xfoot');
  if (f && f.getBoundingClientRect().bottom > innerHeight + 1) o.push('buttons off the screen');
  x.querySelectorAll('*').forEach(e => { if (e.closest('svg,.nrow') || !e.getClientRects().length || /BR|CAPTION/.test(e.tagName)) return; const s = getComputedStyle(e), r = e.getBoundingClientRect(), n = e.tagName + '.' + e.className; if (r.width && (r.right > innerWidth + 1.5 || r.left < -1.5)) o.push('too wide: ' + n); if (Array.from(e.childNodes).some(c => c.nodeType === 3 && c.textContent.trim()) && parseFloat(s.fontSize) < 14) o.push('tiny words: ' + n); });
  if (/(undefined|NaN|\[object|\bnull\b|\*\*)/.test(x.innerText)) o.push('odd text'); return Array.from(new Set(o)).slice(0, 4);
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')); if (prof) fs.cpSync(prof, dir, { recursive: true });
  const ctx = await chromium.launchPersistentContext(dir, { viewport: { width: w, height: h } }); let p = ctx.pages()[0], at = 'start';
  const watch = q => { q.on('pageerror', e => bad.push(at + ': ' + e.message + (process.env.STACK ? e.stack : ''))); }; watch(p);
  const tap = s => p.click(s, { timeout: 9000 }), look = async t => (await p.evaluate(inspect)).forEach(x => bad.push(`${at} [${t}] ${x}`)), sit = () => p.evaluate(() => G.S.past.sits[G.S.past.cur]);
  await p.goto(url); await p.evaluate(async () => { G.S.started = 1; G.S.set.calm = true; G.S.past = null; G.S.prac.log = {}; G.save(); await G.papers.load(); });
  const info = id => p.evaluate(id => { const st = (G.S.past.sits || {}).quick, q = G.question(id, id[0] === 'q' && st ? st.sd || 1 : 0); return { k: q.kind, m: q.m, a: [].concat(q.ans || []), opts: (q.opts || []).length, real: !!q.real }; }, id);
  const answer = async (q, k, how) => {
    if (k.k === 'mc') { const pick = how === 'right' ? k.a : 'ABCDE'.slice(0, k.opts).split('').filter(l => !k.a.includes(l)).slice(0, k.a.length); for (const l of pick) await tap(q + `[data-l="${l}"]`); }
    else if (k.k !== 'write') { const ins = await p.$$(q + 'input'); for (let j = 0; j < ins.length; j++) await ins[j].fill(String(how === 'right' ? k.a[j] : 1)); }
    else await p.fill(q + '.xta', k.m > 3 ? own.LONG : 'One point. This is because of one thing. As a result, another thing happens.');
  };
  /* on the marking card: the verdict, the working, the ticks. Gives back the mark */
  const mark = async (k, how) => {
    await look('check'); const t = await p.evaluate(() => ({ v: (document.querySelector('.xvd') || {}).textContent || '', s: document.querySelector('.sch').innerText.length, tk: document.querySelectorAll('.xtk .xo').length, got: document.querySelector('.xgot').textContent }));
    if (t.s < 4) bad.push(at + ': nothing to check against');
    if (k.k !== 'write') { if (!(how === 'right' ? /^✓ Right/ : /^✗ Not right/).test(t.v)) bad.push(`${at}: says “${t.v}”`); if (k.k === 'num' && !/\d/.test(await p.textContent('.sch'))) bad.push(at + ': no working'); if (k.k === 'num' && how === 'wrong') { await tap('.xtk .xo'); if (!/Partly right.*1 of 2/.test(await p.textContent('.xvd'))) bad.push(at + ': the mark for working did not count'); return 1; } return how === 'right' ? k.m : 0; }
    if (k.m > 3 ? !await p.$('[data-a=own]') : !t.tk) bad.push(at + ': no way to mark it'); if (how === 'right') { if (k.m > 3) { await tap('[data-a=own]'); await p.evaluate(own.go, true); } else for (const b of await p.$$('.xtk .xo')) await b.click(); return k.m; }
    await tap('[data-a=n]'); if (!/No ticks yet|isn’t marked yet/.test(await p.textContent('.xcard'))) bad.push(at + ': no warning with no ticks'); await tap('.xover [data-a=c]'); return 0;
  };
  const after = async (k, how) => { await tap('[data-a=n]'); if (k.k === 'write' && how === 'wrong') await tap('.xover [data-a=f]'); };
  const reopen = async t => { await p.waitForTimeout(450); await p.close(); p = await ctx.newPage(); watch(p); await p.goto(url); await p.evaluate(() => G.pastPapers()); await tap('[data-a=on]'); };

  /* ---- a whole paper in Practice ---- */
  const papers = (await p.evaluate(real => real ? G.papers.order().filter(G.papers.has) : Object.keys(G.MOCKP), !!prof)).filter((_, i) => i % pn === pi);
  for (const id of papers) {
    at = id; await p.evaluate(() => G.pastPapers()); await tap(`[data-p="${id}"]`); const sec = await p.evaluate(id => G.exam.open(id, 'ABC') ? 'ABC' : 'A', id); await tap(`[data-s="${sec}"]`); await tap('[data-m="chk"]'); await tap('[data-w="type"]');
    const L = await p.evaluate(([id, sec]) => G.exam.list(id, sec), [id, sec]), pre = prof ? `r:${id}:` : `m:${id}-`, skip = L.filter((n, i) => i % 9 === 4), late = L.filter((n, i) => i % 9 === 7); let exp = 0, max = 0, done = 0;
    for (const n of L) {
      at = `${id} ${n}`; const k = await info(pre + n), q = `.xq[data-n="${n}"] `;
      if (!await p.$(q)) { if (await p.$('.xcs')) await tap('[data-a=n]'); else { await tap('[data-a=all]'); await tap(`[data-g="${n}"]`); } }
      if (!await p.$(q + '[data-a=chk]')) { bad.push(at + ': no Check now'); continue; }
      if (skip.includes(n)) { await tap(q + '[data-a=chk]'); if (!/haven’t answered/.test(await p.textContent('.xcard'))) bad.push(at + ': a blank answer was checked'); await tap('.xover [data-a=c]'); continue; }
      max += k.m; await answer(q, k, mode); if (late.includes(n)) continue; await tap(q + '[data-a=chk]');
      if (done === 3) { await reopen(); if (!await p.$('.one1')) bad.push(at + ': did not reopen on the check'); }
      /* try again: the other way round first */
      if (done % 6 === 1) { await tap('[data-a=again]'); await p.waitForFunction(() => !document.querySelector('.sch')); const v = await p.evaluate(q => { const t = document.querySelector(q + '.xta:not(.w)'), i = document.querySelector(q + 'input'), x = document.querySelector(q + '.xo[aria-pressed=true]'); return [t && t.value, i && i.value, !!x, !!document.querySelector(q + '.xckd')]; }, q); const kept = await p.evaluate(([pre, n]) => JSON.stringify(G.S).includes(pre + n), [pre, n]); if (v[0] || v[1] || v[2] || v[3] || !kept) bad.push(at + ': try again: ' + v.join() + kept); /* a new try starts empty. The first one is kept */ await answer(q, k, mode); await tap(q + '[data-a=chk]'); }
      exp += await mark(k, mode); if ((await sit()).mk[n] !== (mode === 'right' ? k.m : k.k === 'num' ? 1 : 0)) bad.push(`${at}: ${(await sit()).mk[n]} of ${k.m}`); await after(k, mode); done++;
      const nx = L[L.indexOf(n) + 1]; if (nx && !(await p.$(`.xq[data-n="${nx}"]`)) && !(await p.$('.xcs'))) bad.push(at + ': next question did not open'); if (!nx && !await p.$('.xover')) bad.push(at + ': no finish at the end');
    }
    at = id + ' finish'; if (!await p.$('.xover')) { await tap('[data-a=all]'); await tap('.xover [data-a=f]'); } const fin = await p.textContent('.xcard'); if (!new RegExp(`${L.length - skip.length} of ${L.length}`).test(fin)) bad.push(at + ': ' + fin); await tap('.xover [data-a=f]');
    for (const n of late) { at = `${id} marking ${n}`; const k = await info(pre + n); await look('marking'); if (mode === 'right' && k.k === 'write') { if (k.m > 3) { await tap('[data-a=own]'); await p.evaluate(own.go, true); } else for (const b of await p.$$('.xtk .xo')) await b.click(); } if (mode === 'wrong' && k.k === 'num') { await tap('.xtk .xo'); exp++; } if (mode === 'right') exp += k.m; await tap('[data-a=n]'); }
    at = id + ' result'; await look('result'); const r = await p.evaluate(pre => ({ t: document.querySelector('.xbig b').textContent, n: Object.keys(G.S.prac.log).filter(x => x.startsWith(pre)).length, twice: Object.keys(G.S.prac.log).filter(x => x.startsWith(pre) && G.S.prac.log[x].n > 1).length }), pre);
    say(r.t === `${exp} out of ${max} marks` && r.n === L.length - skip.length && !r.twice, `${id} in Practice: ${r.t}, ${r.n} answers remembered, ${late.length} marked at the end, ${skip.length} left empty`);
  }
  /* ---- a real exam changed to Practice halfway ---- */
  if (!pi) {
    const id = papers[0];
    /* leave the results page at once and start a Quick go: every answer must still be kept with its own question */
    at = id + ' leaving fast'; const kept = await p.evaluate(async id => {
      const b = { sec: 'A', at: 0, w: {}, pap: {}, flag: {}, used: 0, timer: 0, tk: {}, own: {}, nt: {} }, N = G.exam.list(id, 'A'), real = G.PWHERE[id], pre = real ? `r:${id}:` : `m:${id}-`; G.S.prac.tries = undefined;
      const ans = n => { const q = G.question(pre + n, 0); return q.kind === 'mc' ? ['A'] : q.kind === 'write' ? 'mine ' + n : ['1', '1']; };
      G.S.past = { sits: { t: Object.assign({}, b, { p: id, id: 7001, ph: 'do', chk: 1, a: Object.fromEntries(N.map(n => [n, ans(n)])), mk: Object.fromEntries(N.map(n => [n, 0])), ck: Object.fromEntries(N.map(n => [n, 1])) })}, log: [], cur: 't' };
      G.examView(); document.querySelector('[data-a=all]').click(); document.querySelector('.xover [data-a=f]').click(); (document.querySelector('.xover [data-a=f]') || { click() {} }).click(); const res = !!document.querySelector('.res'); await G.pastPapers(); document.querySelector('[data-q="5"]').click(); const go = document.querySelector('.xover .main'); if (go) go.click(); await new Promise(r => setTimeout(r, 1500));
      const L = G.S.prac.tries || []; return [res, N.length, N.filter(n => L.some(t => t.id === pre + n && t.max === G.question(pre + n, 0).m && JSON.stringify(t.a) === JSON.stringify(ans(n)))).length];
    }, id); say(kept[0] && kept[1] === kept[2], `leaving the results fast: ${kept[2]} of ${kept[1]} answers kept with their own question`);
    at = id + ' change'; await p.evaluate(() => { G.S.past.sits = {}; G.pastPapers(); }); await tap(`[data-p="${id}"]`); await tap('[data-s="A"]'); await tap('[data-m="real"]'); await tap('[data-w="type"]'); const none = !await p.$('[data-a=chk]'); await tap('[data-a=all]'); await tap('[data-a=sw]'); say(none && !!await p.$('[data-a=chk]'), 'a real exam has no Check now, and can change to Practice');
  }
  /* ---- Quick go ---- */
  for (const m of [5, 10, 15]) {
    at = m + ' minutes'; const T = await p.evaluate(m => { const o = []; for (let i = 0; i < 150; i++) { const L = G.exam.pick(m); let s = 0, cs = 0; L.forEach(n => { const q = G.question(n, 0); s += q.m; if (q.cs) cs++; if (!q.q) o.push(n + ' is empty'); }); const t = s * 105 / 90 + cs * 2; if (!L.length || new Set(L).size !== L.length) o.push('list: ' + L); if (cs > 1) o.push('two case studies: ' + L); if (t > m * 1.12 || t < m * .6) o.push(`${t.toFixed(1)} minutes: ${L}`); } return o; }, m);
    if (T.length) bad.push(`${m} minutes: ${T.length} bad picks, such as ${T[0]}`);
    await p.evaluate(() => G.pastPapers()); await tap(`[data-q="${m}"]`); let L = (await sit()).L, exp = 0, max = 0;
    for (let i = 0; i < L.length; i++) {
      at = `${m} minutes, ${L[i]}`; const k = await info(L[i]); await look('question'); if (await p.$$eval('.xq', x => x.length) !== 1) bad.push(at + ': not one question');
      if (m === 15 && i === 1) { await tap('[data-a=skip]'); continue; }
      await answer('.xq ', k, mode); if (await p.$('[data-a=book]')) { await tap('[data-a=book]'); await p.waitForTimeout(500); if (await p.evaluate(() => [...document.querySelectorAll('.xbook .xbk')].map(x => x.innerText).join('').length + document.querySelectorAll('.xbook .xps *').length * 300) < 300) bad.push(at + ': empty case study'); await tap('[data-a=book]'); }
      if (i === 1) { await reopen(); if ((await sit()).at !== 1) bad.push(at + ': did not reopen'); } await tap('[data-a=chk2]'); max += k.m; exp += await mark(k, mode); await after(k, mode);
    }
    at = m + ' minutes result'; await look('result'); const t = await p.textContent('.xbig b'); say(L.length === 1 && m === 15 && !max ? /skipped/.test(t) : new RegExp(`^${exp} out of ${max} marks?$`).test(t), `Quick go, ${m} minutes: ${L.length} question${L.length > 1 ? 's' : ''}, ${t}`);
  }
  console.log(size, mode, bad.length ? bad.length + ' problems' : 'All good'); Array.from(new Set(bad)).slice(0, 30).forEach(x => console.log('  ', x)); await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.log('STOPPED', e.message.split('\n').slice(0, 3).join(' ')); process.exit(1); });
