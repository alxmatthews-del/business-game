/* Going back to questions after a topic round has finished: from the end screen, from Topics and from My questions.
   Usage: node tests/rounds-after.js [WxH] [dark]      SHOT=prefix for pictures   ONLY=part/parts */
const { chromium } = require('playwright'), path = require('path');
const [,, size = '390x844', look] = process.argv, [w, h] = size.split('x').map(Number), root = path.join(__dirname, '..'), SHOT = process.env.SHOT, [pi, pn] = (process.env.ONLY || '0/1').split('/').map(Number), bad = [];
(async () => {
  const b = await chromium.launch(), p0 = await b.newPage(); await p0.goto('file://' + root + '/index.html');
  const ids = (await p0.evaluate(() => [].concat(...G.TOPICS.filter(t => G.topics[t.id]).map(t => G.nightsOf(t.id).map(n => n.id)), G.nightsOf('exam').map(n => n.id)))).filter((_, i) => i % pn === pi); await p0.close(); let seen = 0, none = 0;
  await Promise.all([0, 1, 2].map(async () => { while (ids.length) {
    const id = ids.shift(), c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: look === 'dark' ? 'dark' : 'light' }), p = await c.newPage(), say = (ok, t) => { if (!ok) bad.push(`${id}: ${t}`); }; p.on('pageerror', e => bad.push(id + ' error ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push(id + ' error ' + m.text()));
    try {
      await p.goto('file://' + root + '/index.html'); for (const f of ['bot.js', 'audit.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); if (SHOT) await p.exposeFunction('shot', n => p.screenshot({ path: `${SHOT}${id}-${n}.png` }));
      const r = await p.evaluate(async ([id, shots]) => {
        const out = [], app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => Array.from(app.querySelectorAll(s)), wait = n => new Promise(r => setTimeout(r, n || 40)), say = (ok, t) => ok || out.push(t), btn = re => $$('button').find(b => re.test(b.textContent)), tap = async re => { const q = btn(re); if (!q) throw new Error('no button ' + re + ' on: ' + app.textContent.slice(0, 120)); q.click(); await wait(80); }, pic = n => shots ? shot(n) : 0;
        const fit = t => { if (document.documentElement.scrollWidth > innerWidth + 1) out.push(t + ': too wide'); };
        G.S.set.calm = true; G.S.started = true; bot.onScreen = async () => 0; G.start(id); let turn = 0, g = 0;
        while (G.S.cur && !G.S.cur.paid && g++ < 130) await bot.step({ wrong: (e, s, q) => q && !['retry', 'fixed', 'later'].includes(e.why) && turn++ % 2 === 0 });
        const n = (G.S.cur.hist || []).length; if (!n) return { out, n };
        say(G.S.rq.length === 1 && G.S.rq[0].h.length === n && !JSON.stringify(G.S.rq).includes('"hh"'), 'the round was not kept'); await wait(60); const jar = G.S.jar;
        await pic('end'); await tap(/See my answers/); fit('looking'); say($$('.nq').length === n, `${$$('.nq').length} numbers, not ${n}`); say($('.olds') && $('.olds').textContent.trim().length > 15, 'nothing to see'); await pic('look');
        for (let i = 0; i < n; i++) { $$('.nq')[i].click(); await wait(20); say(/Looking back/.test(app.textContent) && $('.olds') && $('.olds').textContent.trim().length > 10, `question ${i + 1} is empty`); }
        await tap(/Answer it again/); say(G.now.s && !/steps? left/.test($('.lt').textContent), 'the second try did not open'); await bot.P[G.now.s.type](G.now.s, false); await wait(60); const nx = $('[data-next]'); if (nx) nx.click(); await wait(80); say(/First try/.test(app.textContent), 'both tries are not shown'); await pic('both'); say(G.S.rq[0].h[n - 1].t.length === 2, 'the second try was not kept');
        await tap(/^Done$/); say(G.S.cur && G.S.cur.paid && !G.S.cur.old, 'the end screen did not come back'); say(G.S.jar - jar <= 3, 'it paid twice'); G.S.cur = null; G.home();
        /* half way through another round */
        G.start(id === '1.3.2' ? '1.3.1' : Object.keys(G.nights).find(k => k !== id && k !== 'intro' && G.topics[G.nights[k].topic])); const at = G.S.cur, n1 = at.n, a1 = at.at; G.map(); await wait(); fit('topics'); await pic('topics'); const e = $(`[data-r="${id}"]`); if (e) { e.click(); await wait(); fit('list'); await pic('list'); } else { say(G.nights[id].training, 'no link in Topics'); G.tries.rounds(id); await wait(); }
        say($$('.rcard .nq').length === n, 'the list is not all there'); $$('.rcard .nq')[0].click(); await wait(90); say(/Looking back/.test(app.textContent) && $('.olds').textContent.trim().length > 10, 'nothing to see from the list');
        await tap(/Back to my answers/); say($$('.rcard').length === 1, 'not back at the list'); say(G.S.cur && G.S.cur.n === n1 && G.S.cur.at === a1, 'I lost my place in the other round');
        $$('.rcard .nq')[0].click(); await wait(90); $('[data-a=home]').click(); await wait(); say(G.S.cur && G.S.cur.n === n1 && !G.S.cur.old, 'home: I lost my place');
        const code = G.exportCode().length; G.save(); return { out: out.concat(bot.errs || []), n, code };
      }, [id, !!SHOT]);
      r.out.forEach(t => bad.push(id + ': ' + t)); if (!r.n) { none++; await c.close(); continue; } seen += r.n;
      /* after closing the game */
      await p.reload(); await p.waitForSelector('.playbtn'); await p.evaluate(id => { G.tries.rounds(id); }, id); await p.click('.rcard .nq'); await p.waitForSelector('.olds'); say(await p.evaluate(() => document.querySelector('.olds').textContent.trim().length > 15 && !!document.querySelector('.olds .fb, .olds .opt, .olds textarea, .olds input, .olds svg, .olds .btn, .olds [class]')), 'after reopening, my answer is gone');
    } catch (e) { bad.push(id + ': ' + e.message.split('\n')[0]); } await c.close();
  } }));
  await b.close(); console.log(`${seen} questions seen again after their round (${none} rounds have no questions to keep)`); console.log(bad.length ? bad.length + ' PROBLEMS\n' + bad.slice(0, 40).join('\n') : 'ALL GOOD'); process.exit(bad.length ? 1 : 0);
})();
