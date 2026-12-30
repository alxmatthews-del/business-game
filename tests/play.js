/* Plays rounds in a real browser and reports problems.
   node tests/play.js [size] [right|wrong] [round ids]    sizes: phone tall small ipad ipadwide laptop wide
   Add NOTES=1 to see how many ways each game can be won, MAX=50 to list more findings. */
const { chromium } = require('playwright'), path = require('path');
/* phone sizes are what is left inside Safari once its bars are showing. tall = the game added to the home screen */
const SIZE = { phone: [390, 664], tall: [390, 844], small: [375, 553], ipad: [820, 1106], ipadwide: [1180, 746], laptop: [1440, 789], wide: [750, 342],
  /* the game as an app: the whole screen, with the parts the phone keeps for itself. [width, height, top, right, bottom, left] */
  app: [393, 852, 59, 0, 34, 0], appside: [852, 393, 0, 59, 21, 59], appmini: [375, 667, 20, 0, 0, 0], appipad: [820, 1180, 24, 0, 20, 0] };
(async () => {
  const [, , size = 'phone', mode = 'right', ...want] = process.argv, [w, h, ...safe] = SIZE[size], root = path.join(__dirname, '..');
  const b = await chromium.launch(), p0 = await b.newPage(); await p0.goto('file://' + root + '/index.html');
  const ids = await p0.evaluate(() => ['intro'].concat([].concat(...G.TOPICS.filter(t => G.topics[t.id]).map(t => G.nightsOf(t.id).map(n => n.id)), G.nightsOf('exam').map(n => n.id))));
  await p0.close();
  const list = ids.filter(i => !want.length || want.some(x => i.startsWith(x))), found = [], notes = []; let bad = 0, screens = 0;
  const one = async id => {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), errs = [];
    p.on('pageerror', e => errs.push('CRASH ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim()));
    p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    await p.goto('file://' + root + '/index.html');
    for (const f of ['bot.js', 'audit.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
    if (safe.length) await p.evaluate(s => { G.SAFE = s; ['--st', '--sr', '--sb', '--sl'].forEach((k, i) => document.documentElement.style.setProperty(k, s[i] + 'px')); }, safe);
    const r = await p.evaluate(async ([id, wrong]) => {
      G.S.set.calm = true; G.S.started = true; const found = {};
      const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      bot.onScreen = async t => { await frame(); G.audit(t).forEach(x => { const k = x.kind + x.id + x.msg.replace(/\d+/g, '#').slice(0, 60); if (!found[k] || found[k].n < x.n) found[k] = x; }); };
      let err = null;
      try { await bot.play(id, { wrong: (e, s, q) => wrong && q && !['retry', 'fixed', 'later'].includes(e.why) }); } catch (x) { err = x.message; }
      return { err, errs: bot.errs, log: bot.log, screens: bot.screens, done: !!G.S.done[id], found: Object.values(found) };
    }, [id, mode === 'wrong']);
    screens += r.screens; found.push(...r.found); if (r.log.length) notes.push(`${id}: ${r.log.join('; ')}`);
    const probs = errs.concat(r.errs, r.err ? [r.err] : [], r.done ? [] : ['did not finish']);
    if (probs.length) { bad++; console.log('PROBLEM', id, [...new Set(probs)].join('\n    ')); }
    await c.close();
  };
  const q = list.slice(), run = async () => { while (q.length) await one(q.shift()); };
  await Promise.all(Array.from({ length: +(process.env.JOBS || 5) }, run));
  console.log(`${size} ${w}x${h}, ${mode} answers: ${list.length - bad} of ${list.length} rounds finished cleanly, ${screens} screens checked`);
  if (process.env.NOTES) notes.forEach(n => console.log('  ' + n));
  const by = {}; found.forEach(f => { (by[f.kind] = by[f.kind] || []).push(f); });
  Object.keys(by).forEach(k => { const l = by[k].sort((x, y) => y.n - x.n), max = +(process.env.MAX || 12); console.log(`\n${k}: ${l.length}`); l.slice(0, max).forEach(f => console.log(`  [${f.id} | ${f.tag}] ${f.msg}`)); });
  await b.close(); process.exit(bad ? 1 : 0);
})();
