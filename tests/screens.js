/* Writes out every screen with words on it, so each one can be read and ticked off.
   node tests/screens.js <file to write> <round ids that start with...>    plays each round right, wrong, and through every "I don't get it" */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [, , out, ...want] = process.argv, root = path.join(__dirname, '..'), b = await chromium.launch(), p0 = await b.newPage(); await p0.goto('file://' + root + '/index.html');
  const ids = (await p0.evaluate(() => ['intro'].concat([].concat(...G.TOPICS.filter(t => G.topics[t.id]).map(t => G.nightsOf(t.id).map(n => n.id)), G.nightsOf('exam').map(n => n.id))))).filter(i => want.some(x => i.startsWith(x))); await p0.close();
  const all = {}, bad = [];
  const one = async ([id, wrong]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.on('pageerror', e => bad.push(id + ' ' + e.message)); await p.goto('file://' + root + '/index.html');
    for (const f of ['bot.js', 'audit.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
    const r = await p.evaluate(async ([id, wrong]) => {
      G.S.set.calm = true; G.S.started = true; const L = [], seen = {}, wait = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const $ = q => document.querySelector(q), txt = q => { const e = $(q); return e ? G.readable(e) : ''; };
      const grab = tag => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { a.cancel(); } }); const c = G.S.cur, e = c && c.q[c.at], k = e ? e.k || e.q || e.v || 'way ' + (e.w || []).join('#') : 'home';
        const btn = Array.from(document.querySelectorAll('.foot .btn')).map(x => x.textContent.trim() + (x.disabled ? ' (off)' : '')).filter(Boolean).join(' | '), pop = $('#pop') && !$('#pop').hidden ? txt('#pop') : '';
        const s = { k, type: G.now && G.now.s ? G.now.s.type : '', ct: txt('.ct'), st: $('.stage') ? txt('.stage') : '', p: $('.panel') ? txt('.panel') : txt('#app'), b: btn, pop }, key = (s.k + s.st + s.p + s.b + s.pop); if (!seen[key]) { seen[key] = 1; L.push(s); } };
      bot.onScreen = async t => { await wait(); grab(t); }; let err = null;
      try { await bot.play(id, { wrong: (e, s, q) => wrong && q && !['retry', 'fixed', 'later'].includes(e.why) }); } catch (x) { err = x.message; }
      return { L, err, errs: bot.errs };
    }, [id, wrong]);
    if (r.err || r.errs.length) bad.push(`${id} ${wrong ? 'wrong' : 'right'}: ${r.err || ''} ${[...new Set(r.errs)].join('; ')}`);
    (all[id] = all[id] || {})[wrong ? 'w' : 'r'] = r.L; await c.close();
  };
  const q = [].concat(...ids.map(i => [[i, false], [i, true]])); await Promise.all(Array.from({ length: +(process.env.JOBS || 5) }, async () => { while (q.length) await one(q.shift()); }));
  /* every other way to explain it */
  const p = await b.newPage(); await p.goto('file://' + root + '/index.html');
  const ways = await p.evaluate(ids => ids.map(i => [i, (G.nights[i].ways || []).map(w => (w.for || ['anything']).join(', ') + '\n' + w.s.map(s => `   ${s.sum ? G.plain(s.sum) + ' :: ' : ''}${G.plain(s.say)}`).join('\n'))]), ids);
  let n = 0, t = ''; for (const id of ids) { t += `\n======== ${id}\n`; const seen = {}; for (const m of ['r', 'w']) for (const s of (all[id] || {})[m] || []) { const key = s.k + s.st + s.p + s.b + s.pop; if (seen[key]) continue; seen[key] = 1; n++; t += `[ ] ${s.k} <${s.type}> ${s.ct ? '{' + s.ct + '} ' : ''}${s.st ? 'PIC: ' + s.st + ' ' : ''}\n    ${s.p}\n    BUTTONS: ${s.b}${s.pop ? '\n    POP-UP: ' + s.pop : ''}\n`; } (ways.find(w => w[0] === id)[1]).forEach(w => { t += `[ ] I DON'T GET IT for ${w}\n`; n++; }); }
  fs.writeFileSync(out, t); console.log(`${n} screens from ${ids.length} rounds written`); bad.forEach(x => console.log('PROBLEM ' + x)); await b.close();
})();
