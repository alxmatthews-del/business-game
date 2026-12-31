/* Every kind of screen outside the rounds, with an iPhone's notch and bottom bar in the way.
   Usage: node tests/edges.js [app|appside|appmini|appipad] [browser profile that has papers]     (rounds: node tests/play.js app)
   SHOT=folder also keeps a picture of every screen. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os');
const SIZE = { app: [393, 852, 59, 0, 34, 0], appside: [852, 393, 0, 59, 21, 59], appmini: [375, 667, 20, 0, 0, 0], appipad: [820, 1180, 24, 0, 20, 0] };
const [,, size = 'app', prof] = process.argv, [w, h, ...safe] = SIZE[size], bad = new Set(); let n = 0;
(async () => {
  const x = await chromium.launchPersistentContext(prof || fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } }), p = x.pages()[0]; p.setDefaultTimeout(8000); p.on('pageerror', e => bad.add('CRASH ' + e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.addScriptTag({ path: path.join(__dirname, 'audit.js') });
  await p.evaluate(async s => { G.S.started = 1; G.S.set.calm = true; G.SAFE = s; ['--st', '--sr', '--sb', '--sl'].forEach((k, i) => document.documentElement.style.setProperty(k, s[i] + 'px')); await G.papers.load(); if (G.papers.stale) await G.papers.tidy(); }, safe);
  const look = async at => {
    n++; if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, `${size}-${at.replace(/\W+/g, '_')}.png`) });
    (await p.evaluate(() => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { a.cancel(); } }); return G.edges(); })).forEach(m => bad.add(at + ' | ' + m));
  };
  const go = async (at, f, a) => { await p.evaluate(f, a); await p.waitForTimeout(60); await look(at); }, tap = s => p.evaluate(s => document.querySelector(s).click(), s);
  await go('home', () => G.home()); await go('settings', () => G.settings()); await go('settings end', () => { document.querySelectorAll('.body,.sheet').forEach(e => { e.scrollTop = 1e5; }); }); await go('topics', () => G.map()); await go('training', () => G.examMenu()); await go('toast', () => { G.home(); G.toast('The game has been updated'); });
  await go('topic practice', () => { G.practice(); }); await go('past papers', () => { G.pastPapers(); }); await go('my papers', () => { G.papers.page(G.home); });
  const ids = await p.evaluate(() => { const s = {}; return G.prac.allIds().filter(id => { if (!G.prac.ready(id)) return false; const q = G.question(id, 5), k = [q.kind, !!q.cs, !!q.real, !!(q.figs && q.figs.length)].join(); return !s[k] && (s[k] = 1); }); });
  for (const id of ids) try {
    await go('practice ' + id, id => { const s = G.S.prac, m = G.qMeta(id); delete s.bo; s.t = m.t[0]; s.f = 'mix'; s.src = 'all'; s.cur = { t: s.t, f: 'mix', id, seed: 5, ph: '', a: null }; G.pracView(); }, id);
    if (await p.$('.csopen')) {
      await tap('.csopen'); await look('case study ' + id); if (await p.isVisible('.bkqs')) { await tap('.bkqs'); await look('bigger question ' + id); }
      if (await p.$('.bkt [data-zoom]')) { await tap('.bkt [data-zoom]'); await look('photo ' + id); await tap('.zoomv > .btn'); } await tap('.bkx');
    }
    await tap('[data-a=help]'); await look('two kinds of help ' + id); await tap('[data-c=hint]'); await look('help ' + id);
  } catch (e) { bad.add(id + ' STUCK ' + e.message.split('\n')[0]); }
  const ps = await p.evaluate(() => ['m1'].concat(G.papers.order().filter(G.papers.has).slice(-1)));
  for (const q of ps) for (const sec of ['A', 'B', 'C']) try {
    const L = await p.evaluate(([q, sec]) => { if (!G.exam.open(q, sec)) return 0; G.S.past = { sits: { t: { p: q, sec, id: 1, at: 0, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: 0, ph: 'do' } }, log: [], cur: 't' }; return G.exam.screens(q, sec).length; }, [q, sec]);
    for (let k = 0; k < L; k++) {
      await go(`exam ${q} ${sec} ${k}`, k => { G.S.past.sits.t.at = k; G.examView(); }, k); if (k !== 1) continue;
      if (await p.$('[data-a=book]')) { await tap('[data-a=book]'); await p.waitForTimeout(300); await look(`exam case study ${q} ${sec}`); await tap('[data-a=book]'); }
      await p.evaluate(() => { const b = Array.from(document.querySelectorAll('.xbar .xb')).find(b => /Questions/.test(b.innerText)); if (b) b.click(); }); await look(`exam question list ${q} ${sec}`);
    }
  } catch (e) { bad.add(q + sec + ' STUCK ' + e.message.split('\n')[0]); }
  /* writing on the pages, squared paper, Check now, Quick go */
  for (const q of ps) try {
    const base = { sec: 'A', id: 2, at: 0, a: { '1a': ['A'] }, w: {}, pap: {}, flag: {}, used: 0, timer: 1, ph: 'do', chk: 1, ck: {}, mk: { '1a': 0 }, tk: {}, own: {}, nt: {} };
    if (q !== 'm1') { await go('write on pages ' + q, ([q, b]) => { G.S.past = { sits: { t: Object.assign({}, b, { p: q, wr: 1 }) }, log: [], cur: 't' }; G.examView(); }, [q, base]); await p.waitForTimeout(700); await look('write on pages, open ' + q); }
    await go('squared paper ' + q, ([q, b]) => { G.S.past = { sits: { t: Object.assign({}, b, { p: q }) }, log: [], cur: 't' }; G.examView(); document.querySelector('[data-a=wk]').click(); }, [q, base]); await p.waitForTimeout(300); await look('squared paper, open ' + q); await tap('[data-a=shut]');
    await go('check now ' + q, () => { document.querySelector('[data-a=chk]').click(); }); await go('paper: how ' + q, async q => { await G.pastPapers(); document.querySelector(`[data-p="${q}"]`).click(); (document.querySelector('[data-s="B"]') || document.querySelector('[data-s="A"]')).click(); }, q); await go('paper: where ' + q, () => document.querySelector('[data-m=chk]').click()); await go('quick go', async () => { await G.pastPapers(); document.querySelector('[data-q="10"]').click(); });
  } catch (e) { bad.add('new ' + q + ' STUCK ' + e.message.split('\n')[0]); }
  console.log(`${size}: ${n} screens, ${bad.size} problems`); Array.from(bad).slice(0, 25).forEach(b => console.log('  ' + b.replace(/\n/g, ' '))); await x.close(); process.exit(bad.size ? 1 : 0);
})();
