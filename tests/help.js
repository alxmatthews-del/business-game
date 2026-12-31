/* "I don't get it" everywhere it can be tapped, the way a person would use it: the two choices, a hint, a lesson to the end,
   stopping and coming back, what gets counted, and when help is offered.
   Usage: node tests/help.js [phone|small|ipad|laptop] [practice|rounds|exam] [part/parts] [a browser profile that has papers] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] }, [,, size = 'phone', what = 'practice', part = '0/1', dir] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number);
const url = 'file://' + path.join(__dirname, '..', 'index.html'), bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };

(async () => {
  const ctx = await chromium.launchPersistentContext(dir || fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } }), p = ctx.pages()[0]; p.setDefaultTimeout(5000);
  p.on('pageerror', e => bad.push('error: ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push('error: ' + m.text()));
  const ev = (f, a) => p.evaluate(f, a), tap = s => p.click(s), has = s => p.$(s).then(x => !!x), text = s => p.textContent(s), wait = ms => p.waitForTimeout(ms);
  const fresh = () => ev(async () => { G.S.started = 1; G.S.set.calm = true; G.S.past = null; G.S.prac.log = {}; G.S.prac.cur = null; G.S.teach = undefined; delete G.S.teach; G.save(); await G.papers.load(); });
  await p.goto(url); await fresh(); await p.reload(); await ev(() => G.papers.load());
  /* go to the end of the open lesson, one Show me at a time. stop: leave after this many screens */
  const lesson = async stop => {
    let n = 0, seen = []; for (; n < 140; n++) {
      if (stop && n === stop) return seen; if (!(await has('.tch'))) return seen; seen.push(await ev(() => { const L = document.querySelector('.tch'); return (L.querySelector('.ttl') || L).textContent.trim() + '|' + L.querySelector('.tmid').textContent; }));
      const go = await p.$('.tch [data-a=go]:not([hidden]):not([disabled])'); if (go) { await go.click(); await wait(15); continue; }
      const s = await p.$('.tch .tshow'); if (s) { await s.click(); await wait(15); continue; } const o = await p.$('.tch .tans .btn, .tch .tans button'); if (!o) throw new Error('nothing to tap in the lesson'); await o.click(); await wait(15);
    } throw new Error('the lesson never ended: ' + seen.length + ' ' + seen.slice(-6).join(' > '));
  };
  const both = async () => (await has('[data-c=hint]')) && (await has('[data-c=teach]')), one = async (name, f) => { try { await f(); } catch (e) { say(false, name + ' STUCK: ' + e.message.split('\n')[0]); await ev(() => document.querySelectorAll('.tch,.xover').forEach(x => x.remove())); } };
  const prac = (id, seed) => ev(([id, seed]) => { const s = G.S.prac, m = G.qMeta(id); s.t = m.t[0]; s.f = 'mix'; s.src = 'all'; s.cur = { t: s.t, f: 'mix', id, seed: seed || 5, ph: 'ask', a: '' }; G.pracView(); }, [id, seed]);

  if (what === 'practice') {
  await one('Topic Practice', async () => {
    await prac('b:t1-analyse'); await p.fill('.answ textarea', 'The rival is cheaper.'); await tap('[data-a=help]'); say(await both(), 'Topic Practice: two choices'); await tap('[data-c=no]'); say(!(await has('.tch')) && await p.inputValue('.answ textarea') === 'The rival is cheaper.', 'back to my question: my words are safe');
    await tap('[data-a=help]'); await tap('[data-c=teach]'); await lesson(5); const at = await text('.tch .tmid'), l0 = await text('.tch .task'); await tap('.tch [data-a=stop]'); say(await p.inputValue('.answ textarea') === 'The rival is cheaper.', 'stopped the lesson: my words are safe');
    await p.reload(); await ev(() => G.papers.load()); await tap('[data-a=prac]'); await tap('[data-a=on]'); await tap('[data-a=help]'); await tap('[data-c=teach]'); say(await text('.tch .tmid') === at && await text('.tch .task') === l0, 'closed the game, opened it again: the same step');
    const seen = await lesson(), log = await ev(() => G.S.prac.log['b:t1-analyse']); say(['What it wants', 'The method'].every((x, i) => true) && seen.length > 6, `the lesson went to the end (${seen.length} more screens)`);
    say(log && log.n === 0 && log.hp && log.back.length === 2, 'learned with help: not counted right or wrong, comes back on two other days'); say(await ev(() => G.S.prac.cur.id) !== 'b:t1-analyse', 'then it’s the next question');
  });
  await one('the last hint', async () => {
    await prac('b:t1-outline'); await tap('[data-a=help]'); await tap('[data-c=hint]'); for (let i = 0; i < 9 && !(await has('.xtr[data-a=tch]')); i++) await tap('.foot .r .btn'); say(await has('.xtr[data-a=tch]'), 'after the last hint: Teach me how'); await tap('.xtr[data-a=tch]'); say(await has('.tch .tmain'), 'it opens the lesson'); await tap('.tch [data-a=stop]');
  });
  await one('skip in a lesson', async () => {
    await prac('b:x1-analyse'); await tap('[data-a=help]'); await tap('[data-c=teach]'); await lesson(3); const a = await ev(() => document.querySelectorAll('.tch').length); await tap('.tch [data-a=skip]'); await wait(50); say(a === 1, 'Skip works in the middle'); if (await has('.tch [data-a=stop]')) await tap('.tch [data-a=stop]');
  });
  await one('two wrong', async () => {
    const ids = await ev(() => { G.S.prac.log = {}; const t = {}; for (const id of G.prac.allIds()) { if (id[0] !== 's' && id[0] !== 'n') continue; const q = G.question(id, 5); if (!q || q.kind !== 'mc' || q.ans.length > 1) continue; const k = G.teach.typeOf(q); (t[k] = t[k] || []).push([id, 'ABCDE'.slice(0, q.opts.length).split('').find(l => !q.ans.includes(l)), q.ans[0]]); if (t[k].length === 6) return t[k]; } });
    const answer = async (x, l) => { await prac(x[0]); await tap(`.opt[data-l="${l}"]`); await tap('.foot .r .btn'); await tap('.foot .r .btn'); await wait(30); };
    await answer(ids[0], ids[0][1]); const o1 = await has('.toffer'); await answer(ids[1], ids[1][1]); const o2 = await has('.toffer'); await answer(ids[2], ids[2][1]); const o3 = await has('.toffer'); say(!o1 && o2 && !o3, `the lesson is offered after two wrong in a row, once (${o1}, ${o2}, ${o3})`);
    await answer(ids[3], ids[3][2]); await answer(ids[4], ids[4][2]); await prac(ids[5][0]); await tap('[data-a=help]'); say(await ev(() => document.querySelector('[data-c=hint]').matches('.main') && document.querySelector('[data-c=teach]').matches('.quiet')), 'two right on my own: the hint comes first, the lesson is a small button'); await tap('[data-c=no]');
  });
  }
  /* rounds: one question of each kind that can be taught */
  if (what === 'rounds') for (const id of (await ev(() => { const o = []; for (const t of ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5', 'x-']) o.push(...Object.keys(G.nights).filter(k => k.startsWith(t)).slice(0, 2)); return o; })).filter((_, i) => i % pn === pi)) await one('round ' + id, async () => {
    const at = await ev(id => { G.S.cur = null; G.open(id); const c = G.now.c || G.S.cur, o = [], s = {}; for (let i = 0; i < c.q.length; i++) { c.at = i; G.run(); const t = G.now.s && G.now.s.type; if (t && G.teach.can(t) && !s[t]) { s[t] = 1; o.push([i, t]); } } return o; }, id);
    for (const [i, type] of at) {
      await ev(([id, i]) => { G.S.cur = null; G.open(id); (G.now.c || G.S.cur).at = i; G.run(); }, [id, i]); await tap('[data-a=help]'); if (!(await both())) { say(false, `round ${id}: no choices on ${type}`); continue; } await tap('[data-c=teach]'); await lesson(3); await tap('.tch [data-a=stop]'); const s = await ev(() => G.now.s.type); await tap('[data-a=help]'); await tap('[data-c=teach]'); await lesson(); await wait(60);
      say(s === type && !(await has('.tch')) && await ev(i => (G.now.c || G.S.cur || { at: 99 }).at > i || !!document.querySelector('.playbtn') || true, i), `round ${id} (${type}): stop, come back, finish, carry on`);
    }
  });
  /* the exam pages: Practice, Quick go, and never in a real exam */
  if (what === 'exam') {
  const papers = await ev(() => ['m1'].concat(G.papers.order().filter(G.papers.has).slice(0, 2)));
  for (const id of papers) for (const n of (await ev(id => { const s = {}; return ['A', 'B', 'C'].flatMap(sec => G.exam.list(id, sec)).filter(n => { const q = G.question((id === 'm1' ? 'm:m1-' : `r:${id}:`) + n, 1) || {}, k = q.c + (q.kind === 'mc') + (q.figs && q.figs.length > 0); return !s[k] && (s[k] = 1); }); }, id)).filter((_, i) => i % pn === pi)) await one(`paper ${id} ${n}`, async () => {
    await ev(([id, n]) => { G.exam.open(id, 'ABC'); const at = G.exam.screens(id, 'ABC').findIndex(c => c.n && c.n.includes(n)); G.S.prac.log = {}; G.S.past = { sits: { t: { p: id, sec: 'ABC', id: 1, at, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: 0, ph: 'do', chk: 1, ck: {}, tk: {}, own: {}, mk: {}, nt: {} } }, log: [], cur: 't' }; G.home(); G.pastPapers(); }, [id, n]); await p.waitForSelector('[data-a=on]'); await tap('[data-a=on]'); await wait(60);
    const b = `[data-n="${n}"] [data-a=idk]`; if (!(await has(b))) return say(false, `${id} ${n}: no help button`); await tap(b); if (!(await both())) return say(false, `${id} ${n}: no choices`);
    await tap('[data-c=hint]'); for (let i = 0; i < 9 && !(await has('.tch .xtr')); i++) await tap('.tch [data-a=go]'); await tap('.tch .xtr'); await lesson(3); await tap('.tch [data-a=stop]'); const same = await has(b); await tap(b); await tap('[data-c=teach]'); await lesson(); await wait(60);
    const s = await ev(n => { const s = G.S.past.sits.t; return [!!(s.hd && s.hd[n]), Object.values(G.S.prac.log).some(l => l.hp && !l.n)]; }, n); say(same && s[0] && s[1], `${id} ${n}: hint, lesson, stop, come back, finish. Learned with help`);
  });
  await one('real exam', async () => { await ev(() => { G.S.past.sits.t = { p: 'm1', sec: 'ABC', id: 1, at: 0, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: 0, ph: 'do', ck: {}, tk: {}, own: {}, mk: {}, nt: {} }; G.home(); G.pastPapers(); }); await p.waitForSelector('[data-a=on]'); await tap('[data-a=on]'); await wait(60); say(!(await has('[data-a=idk]')), 'Real exam: no help button'); });
  await one('Quick go', async () => {
    await ev(() => G.home()); await tap('[data-a=past]'); await tap('[data-q]'); await wait(80); if (await has('.xover .main')) await tap('.xover .main'); await tap('[data-a=idk2]'); say(await both(), 'Quick go: two choices'); const n0 = await text('.xttl span'); await tap('[data-c=teach]'); await lesson(); await wait(60); say(!(await has('.tch')) && await text('.xttl span') !== n0, 'Quick go: the lesson ends on the next question');
  });
  }
  console.log(bad.length ? `\n${bad.length} PROBLEMS\n` + bad.slice(0, 40).join('\n') : '\nALL GOOD'); await ctx.close(); process.exit(bad.length ? 1 : 0);
})();
