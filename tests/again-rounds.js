/* Going back to a question inside a round: play every round, get some wrong, go back to each question, answer some again, and carry on.
   Usage: node tests/again-rounds.js [phone|small|ipad|laptop] [part/parts] [folder for pictures|-] [dark] */
const { chromium } = require('playwright'), path = require('path');
const SIZE = { small: [375, 553], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] }, [,, size = 'phone', part = '0/1', shots = '-', look = ''] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number), root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch(), p0 = await b.newPage(); await p0.goto('file://' + root + '/index.html');
  const ids = (await p0.evaluate(() => [].concat(...G.TOPICS.filter(t => G.topics[t.id]).map(t => G.nightsOf(t.id).map(n => n.id)), G.nightsOf('exam').map(n => n.id)))).filter((_, i) => i % pn === pi), bad = []; await p0.close(); let seen = 0, twice = 0, biggest = 0;
  for (const id of ids) {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => bad.push(id + ' error ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push(id + ' error ' + m.text()));
    await p.goto('file://' + root + '/index.html'); for (const f of ['bot.js', 'audit.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
    let k = 0; if (shots !== '-') await p.exposeFunction('shot', async n => { if (k++ < 9) await p.screenshot({ path: path.join(shots, `${size}-${id}-${k}-${n}.png`) }); });
    const r = await p.evaluate(async ([id, dark]) => {
      G.S.set.calm = true; G.S.started = true; if (dark) { G.S.set.look = 'dark'; G.save(); if (G.look.apply) G.look.apply(); } const out = [], app = document.getElementById('app'), $ = s => app.querySelector(s), $$ = s => Array.from(app.querySelectorAll(s)), wait = () => new Promise(r => setTimeout(r, 25)), say = (ok, t) => { if (!ok) out.push(t); }; let seen = 0, twice = 0, big = 0; const shot = window.shot || (() => 0);
      bot.onScreen = async () => 0; G.start(id); let turn = 0, g = 0;
      const check = t => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* goes on for ever */ } }); if (document.documentElement.scrollWidth > innerWidth + 1) out.push(t + ': too wide'); const f = $('.foot'), q = f && f.getBoundingClientRect(); if (q && q.bottom > innerHeight + 1) out.push(t + ': buttons are off the screen'); G.audit(t).filter(x => !/^(words|scroll|small)/.test(x.kind)).forEach(x => out.push(t + ': ' + (x.kind || '') + ' ' + x.msg)); const inn = $('.in'); if (inn && inn.clientHeight < 90) out.push(t + ': only ' + inn.clientHeight + 'px left for the words'); };
      while (G.S.cur && !G.S.cur.paid && g++ < 130) {
        const c = G.S.cur, e = c.q[c.at]; if (e.v === 'pay' || e.v === 'bye') break; const isQ = !e.v && !e.w && G.now.ctx.isQ;
        if (isQ && c.hist && c.hist.length) {
          const L = $$('.nq'); say(L.length === c.hist.length + 1, `${c.at}: ${L.length} numbers for ${c.hist.length} questions done`); check(c.at + ' question');
          if (turn++ % 3 === 0) {
            const at = c.at, words = $('.in').textContent, n = c.q.length, i = Math.floor(turn / 3) % c.hist.length, was = c.hist[i].t.length, jar = G.S.jar, sk = JSON.stringify(G.S.skills), first = c.hist[i].t[0].ok;
            if (turn === 1) await shot('question'); L[i].click(); await wait(); seen++; check('looking back'); await shot('old'); say(/Looking back/.test(app.textContent), 'the old question did not open'); say($('.olds') && $('.olds').textContent.trim().length > 15, 'the old question is empty'); if (first === 0) say(/What you did/.test($('.olds').textContent), 'no explanation on a wrong one');
            say(c.at === at, 'my place moved'); const go = Array.from($$('.foot button')).find(b => /Answer it again/.test(b.textContent)); go.click(); await wait(); check('second try'); const s = G.now.s, miss = turn % 2 === 0; await bot.P[s.type](s, miss); if ($('.nq.now') && c.re && !c.re.end) { const m = $('.foot .btn.main'); m.click(); await wait(); }
            say(/First try/.test(app.textContent) && /Now/.test(app.textContent), 'both tries are not shown: ' + $('.in').textContent.slice(0, 80)); check('both tries'); await shot('both'); say(c.hist[i].t.length === was + 1 && c.hist[i].t[0].ok === first, 'a try was lost'); say(G.S.jar - jar <= 1, 'a second try earned ' + (G.S.jar - jar)); say(JSON.stringify(G.S.skills) === sk, 'a second try changed my record'); say(c.q.length === n, 'a second try changed the round');
            Array.from($$('.foot button')).find(b => /Carry on/.test(b.textContent)).click(); await wait(); twice++; say(c.at === at && $('.in').textContent.slice(0, 25) === words.slice(0, 25) && Array.from($('.in').textContent).sort().join('') === Array.from(words).sort().join(''), `Carry on did not come back to the same screen (${at} ${c.at}): ${words.slice(0, 160)} > ${$('.in').textContent.slice(0, 160)}`);
          }
        }
        big = Math.max(big, JSON.stringify(G.S).length); await bot.step({ wrong: (e, s, q) => q && !['retry', 'fixed', 'later'].includes(e.why) && turn % 2 === 0 });
      }
      return { out: out.concat(bot.errs || []), seen, twice, big, code: G.exportCode().length };
    }, [id, look === 'dark']).catch(e => ({ out: ['STUCK ' + e.message.split('\n')[0]], seen: 0, twice: 0, big: 0 }));
    seen += r.seen; twice += r.twice; biggest = Math.max(biggest, r.big); Array.from(new Set(r.out)).slice(0, 8).forEach(t => bad.push(id + ': ' + t)); await c.close();
  }
  await b.close(); console.log(`${ids.length} rounds, ${seen} old questions opened, ${twice} answered again, biggest save ${Math.round(biggest / 1000)} thousand letters`); console.log(bad.length ? bad.length + ' PROBLEMS\n' + bad.join('\n') : 'ALL GOOD'); process.exit(bad.length ? 1 : 0);
})();
