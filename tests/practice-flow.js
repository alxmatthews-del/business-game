/* Topic Practice: choosing, skipping, stopping, reopening in the same place, coming back another day, old saves. */
const { chromium } = require('playwright'), path = require('path');
const url = 'file://' + path.join(__dirname, '..', 'index.html'), bad = [];
const say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await ctx.newPage();
  p.on('pageerror', e => bad.push(e.message)); const label = () => p.textContent('.foot .r .btn'), main = () => p.click('.foot .r .btn');
  await p.goto(url);
  say(!(await p.$('[data-a=prac]')), 'a brand new player just sees Play');
  /* a save from before Topic Practice existed */
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(G.S)); delete s.prac; delete s.past; s.started = 1; s.jar = 77; s.done = { '1.1.1': 1 }; s.set.calm = true; Object.keys(G.S).forEach(k => { delete G.S[k]; }); Object.assign(G.S, s); });
  await p.reload(); const s0 = await p.evaluate(() => ({ jar: G.S.jar, done: G.S.done['1.1.1'], prac: !!G.S.prac.log }));
  say(s0.jar === 77 && s0.done && s0.prac, 'an old save keeps its money and rounds, and gets the new mode');
  await p.click('[data-a=prac]'); await p.waitForSelector('[data-t="1.3"]');
  say(/1\.3 Putting a business idea into practice: \d+ questions/.test((await p.textContent('[data-t="1.3"]')).replace(/\u00a0/g, ' ')), 'topics show their name and how many questions: ' + (await p.textContent('[data-t="1.3"]')).slice(0, 60));
  const say2 = await p.evaluate(() => { const o = {}; ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5'].forEach(t => { o[t] = ['1', '2', '3', '6', '9', '12', 'graph', 'calc', 'avg', 'dgi'].map(f => f + ':' + G.prac.pool(t, f, 'new').length).join(' '); }); return o; });
  Object.keys(say2).forEach(t => console.log('     ' + t + '  ' + say2[t]));
  await p.click('[data-t="1.2"]'); await p.waitForSelector('[data-u="1.2.3"]'); say((await p.$$('[data-u]')).length === 5, 'a topic opens its smaller topics, and All');
  const sub = await p.evaluate(() => { const o = []; Object.keys(G.TOPICS).filter(t => G.prac.pool(t, 'mix', 'all').length).forEach(t => Object.keys(G.TOPICS[t].subs).forEach(u => { const L = G.prac.pool(u, 'mix', 'all'); if (!L.length && u !== '1.5.5') o.push(u + ' is empty'); L.forEach(id => { if (!G.qMeta(id).u.includes(u)) o.push(u + ' has ' + id); }); })); return o; });
  say(!sub.length, 'every smaller topic has only its own questions' + (sub.length ? ': ' + sub.slice(0, 4).join('; ') : ''));
  await p.click('[data-u="1.2"]'); await p.waitForSelector('[data-f="mix"]');
  const wrong = await p.evaluate(async () => { const o = []; for (const f of ['1', '2', '3', '6', '9', '12', 'graph', 'calc', 'avg', 'dgi']) for (const t of ['1.1', '1.3', '2.3', null]) for (const id of G.prac.pool(t, f, 'all')) for (let i = 0; i < 3; i++) { G.S.prac.t = t; G.S.prac.f = f; const q = G.question(id, G.seed()); if (/^\d+$/.test(f) && q.m !== +f) o.push(f + ' ' + id + ' gives ' + q.m); if (t && !q.t.includes(t)) o.push(t + ' ' + id + ' is ' + q.t); if (f === 'calc' && !/[CT]/.test(q.c)) o.push('calc ' + id + ' ' + q.c); if (f === 'avg' && !/average/i.test(q.q)) o.push('avg ' + id); if (f === 'graph' && !q.gg && !q.html && !q.figs.length) o.push('graph ' + id); if (f === 'dgi' && !/[FGI]/.test(q.c)) o.push('dgi ' + id); } return o; });
  say(!wrong.length, 'every filter gives the right topic, marks and kind' + (wrong.length ? ': ' + wrong.slice(0, 4).join('; ') : ''));
  await p.click('[data-f="3"]'); await p.waitForSelector('.answ textarea');
  const id1 = await p.evaluate(() => G.S.prac.cur.id); await p.fill('.answ textarea', 'It finds a gap. This is because');
  await p.reload(); await p.click('[data-a=prac]'); await p.click('[data-a=on]'); await p.waitForSelector('.answ textarea');
  say(await p.evaluate(() => G.S.prac.cur.id) === id1 && await p.inputValue('.answ textarea') === 'It finds a gap. This is because', 'closed halfway: same question, and my words are still there');
  await p.click('[data-a=help]'); await p.click('[data-c=hint]'); await main(); await p.reload(); await p.click('[data-a=prac]'); await p.click('[data-a=on]');
  say(/Help 2/.test(await p.textContent('.prog .t')), 'closed in the middle of the hints: same hint'); await p.click('[data-a=bk]');
  await p.click('text=Skip this question'); await p.waitForTimeout(200); say(await p.evaluate(() => G.S.prac.cur.id) !== id1, 'skip gives a different question');
  /* get it wrong, stop, then come back tomorrow */
  await p.waitForSelector('.answ textarea'); const id2 = await p.evaluate(() => G.S.prac.cur.id); await p.click('text=Write it on paper instead'); await main(); await main();
  await p.reload(); await p.click('[data-a=prac]'); await p.click('[data-a=on]'); say(/Your marks/.test(await p.textContent('.prog .t')), 'closed while marking: still marking');
  for (let i = 0; i < 3; i++) await p.click('[data-y="0"]'); await main(); await p.click('[data-a=stop]');
  say(!!(await p.$('.playbtn')), 'stop goes home'); await p.click('[data-a=prac]'); say(!(await p.$('[data-a=back]')), 'a low mark doesn’t come straight back');
  await p.evaluate(() => { const d = G.day(); G.day = () => d + 1; }); await p.evaluate(() => G.practice()); await p.waitForSelector('[data-a=back]'); await p.click('[data-a=back]'); await p.waitForTimeout(200);
  say(await p.evaluate(() => G.S.prac.cur.id) === id2, 'it comes back the next day');
  /* drag it in order */
  await p.evaluate(() => { const s = G.S.prac; s.t = '1.2'; s.f = '3'; s.cur = { t: '1.2', f: '3', id: 'b:needs-explain', seed: 11, ph: 'ask', a: '' }; G.pracView(); }); await p.click('text=Put sentences in order instead'); await p.waitForTimeout(300);
  say((await p.$$('.card')).length >= 3, 'I can drag the sentences instead'); let guard = 0;
  while (!(await p.$('[data-a=stop]')) && guard++ < 30) { const n = await p.evaluate(() => { const c = Array.from(document.querySelectorAll('.tray .card')).find(e => { const b = G.bank['needs-explain'].paras[0], i = document.querySelectorAll('.chain p, .aline').length; return b.some(s => G.plainAnswer(s).startsWith(e.innerText.trim().slice(0, 12))); }); return !!c; }); const cards = await p.$$('.tray .card'); if (!n || !cards.length) { if (await p.$('.foot .r .btn:not([disabled])')) await main(); else break; } else { const order = await p.evaluate(() => G.bank['needs-explain'].paras[0].map(s => G.plainAnswer(s))); let hit = 0; for (const o of order) { for (const c of await p.$$('.tray .card')) { if ((await c.innerText()).trim().slice(0, 14) === o.slice(0, 14)) { await c.click(); await p.waitForTimeout(120); hit = 1; break; } } if (hit) break; } if (await p.$('.foot .r .btn:not([disabled])')) await main(); } await p.waitForTimeout(80); }
  console.log('     drag ended on: ' + (await p.textContent('.prog .t')) + ' after ' + guard);
  /* save code carries it all */
  const same = await p.evaluate(() => { const c = G.exportCode(), n = Object.keys(G.S.prac.log).length; G.S.prac.log = {}; G.importCode(c); return Object.keys(G.S.prac.log).length === n && n > 0; }); say(same, 'the save code carries my practice too');
  console.log(bad.length ? bad.length + ' problems' : 'All good'); bad.forEach(x => console.log('  ', x)); await b.close(); process.exit(bad.length ? 1 : 0);
})();
