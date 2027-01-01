/* Going back to any question: the row of numbers, looking at an old answer, a clean second try, and My questions.
   Usage: node tests/again.js [phone|small|ipad|laptop] [folder for pictures|-] [dark] [a browser profile that has papers] */
const own = require('./own');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] }, [,, size = 'phone', shots = '-', look = '', dir] = process.argv, [w, h] = SIZE[size];
const url = 'file://' + path.join(__dirname, '..', 'index.html'), bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };
(async () => {
  const ctx = await chromium.launchPersistentContext(dir || fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } }), p = ctx.pages()[0]; p.setDefaultTimeout(5000);
  p.on('pageerror', e => bad.push('error: ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push('error: ' + m.text()));
  const ev = (f, a) => p.evaluate(f, a), tap = s => p.click(s), has = s => p.$(s).then(x => !!x), text = s => p.textContent(s), wait = ms => p.waitForTimeout(ms);
  let k = 0; const shot = async n => { if (shots !== '-') { await wait(120); await p.screenshot({ path: path.join(shots, `${size}-${String(++k).padStart(2, '0')}-${n}.png`) }); }
    const o = await ev(() => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* goes on for ever */ } }); const out = [], W = innerWidth, jw = document.querySelector('.jw'), ta = document.querySelector('.answ textarea'); if (jw && jw.textContent && ta && jw.getBoundingClientRect().top < ta.getBoundingClientRect().bottom - 2) out.push('the joining words line is not under the answer'); if (document.documentElement.scrollWidth > W + 1) out.push('page too wide'); document.querySelectorAll('.nums button,.mfil button,.mq button,.foot button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.height < 40 || r.width < 40)) out.push('small button ' + b.textContent.trim().slice(0, 20) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }); document.querySelectorAll('.foot button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.bottom > innerHeight + 1)) out.push('off the screen: ' + b.textContent); }); return out; }); if (o.length) say(false, n + ': ' + o.join(', ')); };
  const step = async (n, f) => { try { await f(); } catch (e) { say(false, n + ' STUCK: ' + e.message.split('\n').slice(0, 3).join(' ')); } };
  await p.goto(url); await ev(async d => { G.S.started = 1; G.S.set.calm = true; G.S.past = null; G.S.prac = Object.assign(G.S.prac, { log: {}, cur: null, tries: [], star: {}, ses: null, rec: [] }); delete G.S.prac.look; delete G.S.prac.hold; if (d) (G.S.set.look = 'dark'); G.save(); await G.papers.load(); }, look === 'dark'); await p.reload(); await ev(() => G.papers.load());
  const prac = (id, seed) => ev(([id, seed]) => { const s = G.S.prac, m = G.qMeta(id); s.t = m.t[0]; s.f = 'mix'; s.src = 'all'; s.cur = { t: s.t, f: 'mix', id, seed: seed || 5, ph: 'ask', a: null }; G.pracView(); }, [id, seed]);
  const st = () => ev(() => G.S.prac), nums = () => ev(() => Array.from(document.querySelectorAll('.nums .nq')).map(b => b.className.replace(/nq|\s+/g, ' ').trim()));
  /* answer the question on the screen. good: get it right */
  const answer = async good => {
    const kind = await ev(() => { const c = G.S.prac.cur, q = G.question(c.id, c.seed); return { kind: q.kind, ans: q.ans, n: (q.opts || []).length, m: q.m }; });
    if (kind.kind === 'mc') { const all = 'ABCDE'.slice(0, kind.n).split(''), pick = good ? kind.ans : all.filter(l => !kind.ans.includes(l)).slice(0, kind.ans.length); for (const l of pick) await p.click(`.opt[data-l="${l}"]`); }
    else if (kind.kind === 'num') await p.fill('.prac .in input', String(good ? kind.ans : 7)); else await p.fill('.answ textarea', good ? 'My better answer. As a result it sells more.' : 'My first answer.');
    await tap('.foot .r .btn.main'); await wait(60); return kind;
  };
  /* past the marks, to the end of the question */
  const marked = async () => { for (let i = 0; i < 3 && await ev(() => G.S.prac.cur.ph !== 'done'); i++) { await tap('.foot .r .btn.main'); await wait(60); } };
  const ids = await ev(() => { const o = { mc: '', num: '' }; for (const id of G.prac.allIds()) { if (id[0] === 'r' || id[0] === 'g') continue; const q = G.question(id, 5); if (q && q.kind === 'mc' && q.ans.length === 1 && !o.mc) o.mc = id; if (q && q.kind === 'num' && !o.num) o.num = id; } return o; });
  const finishSelf = async n => { await tap('.foot .r .btn.main'); await wait(60); if (await has('.exr')) await p.evaluate(own.go, n > 1); else for (const b of (await p.$$('.check')).slice(0, n)) await b.click(); await marked(); };

  await step('three questions', async () => {
    await prac(ids.mc); await answer(false); await marked();
    let T = (await st()).tries; say(T.length === 1 && T[0].k === 'done' && T[0].got === 0 && T[0].a.length === 1, 'a wrong answer is kept with what I chose');
    await tap('.foot .r .btn.main'); await wait(60); say((await nums()).length === 2 && (await nums())[0] === 'no' && (await nums())[1].includes('now'), 'the next question shows numbers 1 (wrong) and 2 (now)');
    await tap('.xtra >> text=Skip this question').catch(() => tap('text=Skip this question')); await wait(60); T = (await st()).tries; say(T.length === 2 && T[1].k === 'skip', 'a skipped question is in the row too'); say((await nums()).join('/') === 'no/skip/now', 'the row says wrong, skipped, now');
  });
  await step('go back', async () => {
    await prac('b:t1-analyse'); await p.fill('.answ textarea', 'Half an answer'); await wait(50); await shot('ask'); await tap('.nq[data-i="0"]'); await wait(150); await shot('old'); const t = await text('.prac .in'); say(/right answer/i.test(t), 'the old question shows the right answer'); say(await has('.foot .r .btn.main') && /Answer it again/.test(await text('.foot .r .btn.main')), 'the main button is Answer it again');
    await p.reload(); await ev(() => G.papers.load()); await tap('[data-a=prac]'); await wait(80); await tap('[data-a=on]'); await wait(150); say(/right answer/i.test(await text('.prac .in')), 'closed the game: it opens on the same old question');
    await tap('[data-a=on2]'); await wait(80); say(await p.inputValue('.answ textarea') === 'Half an answer', 'Carry on: my half answer is still there');
    await tap('.nq[data-i="0"]'); await wait(120); await tap('.foot .r .btn.main'); await wait(100); await shot('again'); say(!(await has('.opts .on, .opts [aria-pressed=true]')), 'a clean try: nothing is chosen'); say(await has('text=Go back to where I was'), 'there is a way back in the middle of a second try');
    const m0 = await ev(() => G.S.jar); await answer(true); await marked(); await shot('both'); say(/First try: 0 out of 1\.\s*Now: 1 out of 1/.test(await text('.tries')), 'both tries: ' + (await text('.tries')).trim()); const m1 = await ev(() => G.S.jar); say(m1 - m0 <= 1.01, `a second try earns £${m1 - m0}`);
    const T = (await st()).tries; say(T.filter(t => t.id === T[0].id).length === 2 && T[0].got === 0, 'the first try is still saved');
    await tap('[data-a=see]'); await wait(120); await shot('see'); await tap('[data-j="0"]'); await wait(120); say(/You picked this/i.test(await text('.prac .in')), 'I can open the first try'); await tap('[data-a=on2]'); await wait(80); say(await has('.answ textarea') && await p.inputValue('.answ textarea') === 'Half an answer', 'then Carry on goes to where I was');
  });
  await step('a written answer', async () => {
    await answer(false); await finishSelf(1); say((await st()).tries.slice(-1)[0].a === 'My first answer.', 'my words are kept'); await tap('.foot .r .btn.main'); await wait(60); const L = await nums(), i = L.length - 2; await tap(`.nq[data-i="${i}"]`); await wait(150); await shot('written'); say((await text('.prac .in')).includes('My first answer.'), 'the old question shows my words next to what gets the marks');
    await tap('.foot .r .btn.main'); await wait(100); say(await p.inputValue('.answ textarea') === '', 'the second try starts empty'); await answer(true); await finishSelf(4); say(/First try: 1 out of 6|First try/.test(await text('.tries')), (await text('.tries')).trim()); await tap('.foot .r .btn.main'); await wait(60);
  });
  await step('learned with help', async () => {
    const hq = (await st()).tries.some(t => t.k === 'skip' && t.id === 'b:t1-outline') ? 'b:c14-outline' : 'b:t1-outline'; await prac(hq); /* never the one skipped earlier, which is picked by chance */ await tap('[data-a=help]'); await tap('[data-c=teach]'); for (let n = 0; n < 140 && await has('.tch'); n++) { const go = await p.$('.tch [data-a=go]:not([hidden]):not([disabled])'); if (go) await go.click(); else { const s = await p.$('.tch .tshow') || await p.$('.tch .tans .btn, .tch .tans button'); await s.click(); } await wait(15); }
    const t = (await st()).tries.slice(-1)[0]; say(t.k === 'help' && t.id === hq, 'a taught question is in the row as learned with help'); say((await nums()).includes('help'), 'and its number shows it');
  });
  await step('My questions', async () => {
    await ev(() => { G.S.prac.cur = null; G.home(); }); await tap('[data-a=prac]'); await wait(100); await shot('topics'); await tap('[data-a=mine]'); await wait(100); await shot('mine'); const F = await ev(() => Array.from(document.querySelectorAll('.mfil .btn')).map(b => b.textContent)); say(/All: [3-9]/.test(F[0]), F.join(' · '));
    await tap('.mstar'); say(/Want to redo: 1/.test(await text('[data-f=star]')), 'a star puts it in Want to redo'); await tap('[data-f=star]'); await wait(60); say((await p.$$('.mq')).length === 1, 'the filter shows only that one');
    for (const f of ['no', 'help', 'skip']) { await tap(`[data-f=${f}]`); await wait(60); say((await p.$$('.mq')).length === +F.find(x => x.startsWith({ no: 'Got wrong', help: 'Learned with help', skip: 'Skipped' }[f])).split(': ')[1], `${f}: the number on the button matches the list`); }
    await tap('[data-f=skip]'); await wait(50); await tap('.mqb'); await wait(120); await shot('skipped'); say(/skipped/i.test(await text('.prac')), 'a skipped question opens'); await tap('.foot .r .btn.main'); await wait(80); say(await has('text=Go back to where I was'), 'and I can answer it now');
    await tap('text=Go back to where I was'); await wait(80); say(await has('.mfil'), 'back takes me to My questions');
  });
  await step('Quick go', async () => {
    await ev(() => { G.S.past = null; G.home(); G.pastPapers(); }); await p.waitForSelector('[data-q="5"],[data-a=quick],.xm'); const b = await p.$('[data-q="5"]') || await p.$('text=/5 minutes/'); await b.click(); await p.waitForSelector('.xm.qk'); const n = await ev(() => G.S.past.sits.quick.L.length);
    if (n < 2) return say(true, 'Quick go had one question this time'); const ans = async good => { const o = await p.$('.xans .xo, .xq .xo'); if (o && !(await has('.xans textarea'))) await o.click(); else for (const t of await p.$$('.xans textarea, .xans input')) await t.fill(good ? '12' : '7'); }; await ans(0); await tap('[data-a=chk2]'); await p.waitForSelector('[data-a=again]'); await shot('q-marked');
    const c = await ev(() => G.S.prac.tries.length); await tap('[data-a=again]'); await wait(80); say(await ev(() => G.S.prac.tries.length) >= c && await ev(() => G.S.prac.tries.some(t => t.src === 'q')), 'Quick go: Try again keeps the first try'); await ans(1); await tap('[data-a=chk2]'); await wait(200); await shot('q-again'); say(await has('.xtry') && /First try/.test(await text('.xtry')), 'both tries are shown: ' + await text('.xtry').catch(() => ''));
    await tap('.xfoot .main'); await wait(100); say((await p.$$('.xm .nq')).length === 2, 'Quick go has the numbers too'); await shot('q-row'); await tap('.xm .nq[data-i="0"]'); await wait(120); say(await has('[data-a=again]'), 'tap 1: my marked answer'); await tap('.xfoot .main'); await wait(100); say(await ev(() => G.S.past.sits.quick.at) === 1, 'Carry on goes to where I was');
  });
  say(await ev(() => { const s = JSON.stringify(G.S); return s.length < 4e5; }), 'the save is small');
  await ctx.close(); console.log(bad.length ? `\n${bad.length} PROBLEMS\n` + bad.join('\n') : '\nALL GOOD'); process.exit(bad.length ? 1 : 0);
})();
