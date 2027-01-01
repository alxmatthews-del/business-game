/* Graphs and calculations, the new questions in Quick go, and My mock plan, used like a person would.
   Run: node tests/plan.js [phone|ipad|laptop] [light|dark]   SHOTS=folder saves pictures */
const { chromium } = require('playwright'), path = require('path'), SZ = { phone: [390, 664], ipad: [820, 1180], laptop: [1280, 720] };
(async () => {
  const size = process.argv[2] || 'phone', dark = process.argv[3] === 'dark', [width, height] = SZ[size], b = await chromium.launch(), p = await b.newPage({ viewport: { width, height }, isMobile: size !== 'laptop', hasTouch: size !== 'laptop' });  p.setDefaultTimeout(6000); let bad = 0, shot = 0;
  const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + t); }, tap = s => p.click(s), wait = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const wide = async n => { const o = await ev(() => { const L = []; document.querySelectorAll('#app *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > innerWidth + 1 && !e.closest('svg') && !e.closest('.nrow')) L.push(e.className || e.tagName); }); return L.slice(0, 3); }); if (o.length) say(false, `${n}: too wide ${o}`); if (process.env.SHOTS) await ev(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* rain */ } })), await p.screenshot({ path: path.join(process.env.SHOTS, `${size}-${dark ? 'd' : 'l'}-${String(++shot).padStart(2, '0')}-${n}.png`) }); };
  p.on('pageerror', e => say(false, 'page error: ' + e.message)); await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.G && G.plan);
  await ev(d => { G.S.started = 1; G.S.set.calm = 1; document.documentElement.classList.toggle('dk', d); G.save(); G.practice(); }, dark); await p.waitForSelector('[data-a=gc]'); await wide('home');
  const answer = async right => { /* fill in the question on screen, right or wrong */
    const q = await ev(() => { const c = G.S.prac.cur, q = G.question(c.id, c.seed); return { kind: q.kind, ans: q.ans }; });
    if (q.kind === 'mc') { for (const l of (right ? [].concat(q.ans) : ['A'])) await tap(`.opt[data-l="${l}"]`); } else { const L = await p.$$('.answ input'), A = [].concat(q.ans); for (let i = 0; i < L.length; i++) await L[i].fill(String(right ? A[i] : 7)); }
    await tap('.r .btn.main'); await wait(60); if (await p.$('[data-w="0"]')) await tap('[data-w="0"]'); else await tap('.r .btn.main'); await wait(450);
  };
  /* ---- the button, each level, and both themes ---- */
  for (const lv of [1, 2, 3, 4, 0]) {
    await ev(() => G.practice()); await tap('[data-a=gc]'); await p.waitForSelector('[data-l]'); if (lv === 1) await wide('levels'); await tap(`[data-g="${lv === 2 ? '1' : lv === 3 ? '2' : ''}"]`); await tap(`[data-l="${lv}"]`); const seen = new Set(), kinds = new Set();
    for (let i = 0; i < 5; i++) { await p.waitForSelector('.answ .opt, .answ input'); const x = await ev(() => { const c = G.S.prac.cur, m = G.qMeta(c.id); return { id: c.id, lv: G.prac.level(c.id), th: m.t[0][0], g: !!m.g, tag: document.querySelector('.qtag').textContent }; }); seen.add(x.id); kinds.add(x.g); if (x.id[0] !== 'q' || (lv && x.lv !== lv) || !/BizQuest question/.test(x.tag) || (lv === 2 && x.th !== '1') || (lv === 3 && x.th !== '2')) say(false, 'wrong kind of question: ' + JSON.stringify(x)); if (i === 0) await wide('q' + lv); await answer(i % 2); if (i < 4) await tap('.r .btn.main'); }
    say(seen.size === 5, `level ${lv}: 5 different questions`); if (!lv) say(true, `graphs and sums mixed: ${kinds.size === 2 ? 'both' : 'one kind this time'}`);
  }
  /* ---- do it again: new numbers, same question ---- */
  const was = await ev(() => { const t = G.S.prac.tries[G.S.prac.tries.length - 1]; G.prac.look(G.tries.key(t.id, t.seed)); return { id: t.id, seed: t.seed }; }); await wait(150); const btn = await p.evaluateHandle(() => [...document.querySelectorAll('button')].find(x => x.textContent === 'Answer it again')); await btn.click(); await wait(150);
  const now = await ev(() => ({ id: G.S.prac.cur.id, seed: G.S.prac.cur.seed })); say(now.id === was.id && now.seed !== was.seed, 'Answer it again gives the same question with new numbers');
  /* ---- Teach me how ---- */
  say(await ev(() => G.teach.open(G.question(G.S.prac.cur.id, G.S.prac.cur.seed), { seed: 3, next: 'x', learned: () => 0, back: () => 0, done: () => 0 })) !== false, 'Teach me how opens'); await ev(() => document.querySelectorAll('.tch').forEach(x => x.remove()));
  /* ---- Quick go with the new ones, from the checking screen to the result ---- */
  const mix = await ev(() => { const k = {}; for (let i = 0; i < 300; i++) G.exam.pick([5, 10, 15][i % 3]).forEach(n => { const z = n[0]; k[z] = (k[z] || 0) + 1; }); return k; }); say(mix.q > 50 && mix.b > 50, 'Quick go picks: ' + JSON.stringify(mix));
  for (const L of [['q:units-bar', 'b:y-e1', 'b:k1-j'], null]) {
    const ids = await ev(L => { if (!L) { const D = Object.keys(G.BQ.D); L = [0, 1, 2].map(i => 'q:' + D[(i * 41 + 17) % D.length]).concat('b:k5-e'); } G.exam.quick(10); G.S.past.sits.quick.L = L; G.save(); G.examView(); return L; }, L);
    for (let i = 0; i < ids.length; i++) {
      await p.waitForSelector('[data-a=chk2]'); await wide('quick' + i); const q = await ev(n => { const s = G.S.past.sits.quick, q = G.question(n, n[0] === 'q' ? s.sd : 0); return { kind: q.kind, ans: [].concat(q.ans || []) }; }, ids[i]);
      if (q.kind === 'mc') await tap(`.xo[data-l="${q.ans[0]}"]`); else if (q.kind === 'write') await p.fill('.xan textarea', 'My point. As a result, it costs more.'); else { const I = await p.$$('.xan input'); for (let k = 0; k < I.length; k++) await I[k].fill(String(q.ans[k])); }
      await tap('[data-a=chk2]'); await p.waitForSelector('[data-a=again]'); await wide('marked' + i); const g = await p.textContent('.xgot'); if (q.kind === 'write') await tap('[data-k="0"]'); else say(/^(\d+) of \1/.test(g), `${ids[i]}: the right answer gets ${g}`); await tap('.xfoot .main'); await wait(60);
    }
    await p.waitForSelector('.xbig'); await wide('result'); say(await ev(n => G.S.prac.tries.some(t => t.id === n && t.src === 'q'), ids[0]), 'Quick go answers are kept in My questions');
  }
  /* ---- My mock plan ---- */
  await ev(() => { G.practice(); }); await tap('[data-a=plan]'); await p.waitForSelector('[data-d=p1]'); await wide('plan-new');
  const day = n => ev(n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, n), set = async (k, v) => { await p.fill(`[data-d=${k}]`, v); await p.dispatchEvent(`[data-d=${k}]`, 'change'); await wait(80); };
  await set('p1', await day(6)); await set('p2', await day(13)); let t = await p.textContent('#app'); say(/Paper 1 is in 6 days/.test(t) && /Paper 2 is in 13 days/.test(t) && /From Theme 1/.test(t), 'it counts the days, and uses Theme 1 first'); await wide('plan');
  await tap('[data-j=gc]'); for (let i = 0; i < 5; i++) { await p.waitForSelector('.answ .opt, .answ input'); if (await ev(() => G.qMeta(G.S.prac.cur.id).t.every(x => x[0] !== '1'))) say(false, 'not Theme 1'); await answer(1); if (i < 4) await tap('.r .btn.main'); }
  say(/Back to my plan/.test(await p.textContent('.r .btn.main')), 'after 5, back to the plan'); await tap('.r .btn.main'); await wait(80); say(/✓ Done/.test(await p.textContent('[data-j=gc]')), 'the first job is ticked'); await wide('plan-1');
  await p.reload(); await p.waitForFunction(() => window.G && G.plan); await ev(() => G.plan.page()); await wait(60); say(/✓ Done/.test(await p.textContent('[data-j=gc]')), 'still ticked after closing the game');
  await ev(() => { G.dayShift = 7; G.plan.page(); }); await wait(60); t = await p.textContent('#app'); say(/Paper 1 is finished/.test(t) && /From Theme 2/.test(t) && !/✓ Done/.test(t), 'after Paper 1, a new day uses Theme 2'); await ev(() => { G.dayShift = 13; G.plan.page(); }); await wait(60); t = await p.textContent('#app'); say(/Paper 2 is today/.test(t) && /formulas/.test(t), 'on the day, only one small job'); await wide('plan-day'); await ev(() => { G.dayShift = 20; G.plan.page(); }); await wait(60); say(/Both mocks are finished/.test(await p.textContent('#app')), 'after both');
  console.log(bad ? `${bad} problems` : `All fine: ${size}, ${dark ? 'dark' : 'light'}`); await b.close(); process.exit(bad ? 1 : 0);
})();
