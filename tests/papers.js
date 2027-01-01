/* Adds a folder of PDFs the way a person would, then checks they stay, sort themselves, and play.
   The PDFs are never part of this project. Usage: node tests/papers.js <folder of PDFs> [phone|ipad|laptop] [part/parts]
   A part of 99/100 only checks the adding, not the playing. */
const own = require('./own');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700] };
const [,, dir, size = 'phone', part = '0/6'] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number);
const url = 'file://' + path.join(__dirname, '..', 'index.html'), bad = [], say = (ok, t) => { console.log((ok ? 'ok   ' : 'BAD  ') + t); if (!ok) bad.push(t); };

function inspect() {
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless ones */ } });
  const o = [], W = innerWidth, panel = document.querySelector('.panel'); if (!panel) return ['no panel'];
  const lost = Array.from(panel.querySelectorAll('*')).filter(e => { if (e.closest('svg,.sr,.nrow')) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1.5 || r.left < -1.5); });
  if (lost.length) o.push('too wide: ' + lost[0].tagName + '.' + lost[0].className);
  const m = document.querySelector('.foot .r .btn'); if (m) { const r = m.getBoundingClientRect(); if (r.bottom > innerHeight + 1) o.push('main button off screen'); }
  if (/(undefined|NaN|\[object|\bnull\b)/.test(panel.innerText)) o.push('odd text');
  Array.from(panel.querySelectorAll('.xhi')).forEach(e => { const r = e.getBoundingClientRect(), f = e.parentNode.getBoundingClientRect(); if (r.left < f.left - 3 || r.right > f.right + 3 || r.top < f.top - 3 || r.bottom > f.bottom + 3) o.push('highlight outside its picture'); });
  Array.from(panel.querySelectorAll('img')).forEach(i => { if (i.complete && !i.naturalWidth) o.push('empty picture'); });
  return o;
}

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } });
  let p = ctx.pages()[0], at = 'start'; const watch = q => { q.on('pageerror', e => bad.push(at + ': ' + e.message)); q.on('console', m => m.type() === 'error' && bad.push(at + ': ' + m.text())); }; watch(p);
  await p.goto(url); await p.evaluate(() => { G.S.started = 1; G.S.set.calm = true; G.save(); G.home(); });
  await p.click('[data-a=prac]'); await p.click('[data-a=add]');
  const files = fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)).map(f => path.join(dir, f)), t = Date.now();
  await p.setInputFiles('input[type=file]', files); await p.waitForSelector('.msg.good', { timeout: 100000 });
  const all = await p.evaluate(names => Object.keys(G.PWHERE).filter(id => names.includes(G.PWHERE[id].q) && !G.papers.off(id)).length, files.map(f => path.basename(f))), n = await p.evaluate(() => G.papers.count());
  say(n === all, `${files.length} PDFs added together in ${Math.round((Date.now() - t) / 1000)}s: ${n} of ${all} papers sorted`);
  /* June 2025 is kept but hidden, until its switch is on */
  if (files.some(f => /2025\d{4}\.pdf$/.test(f))) {
    const see = () => p.evaluate(() => [G.papers.count(), G.prac.allIds().filter(i => /^r:25/.test(i) && G.prac.ready(i)).length]), a = await see(); await p.click('[data-sw=j25]'); await p.waitForTimeout(200); const b = await see(); await p.click('[data-sw=j25]'); await p.waitForTimeout(200); const c = await see();
    say(a[1] === 0 && b[0] === a[0] + 2 && b[1] > 50 && c[0] === a[0] && c[1] === 0, `June 2025 hidden, then shown (${b[1]} questions), then hidden again`);
  }
  /* close it, open it again */
  await p.close(); p = await ctx.newPage(); watch(p); await p.goto(url);
  await p.evaluate(() => G.papers.load()); say(await p.evaluate(() => G.papers.count()) === all, 'still there after closing and opening');
  const save = await p.evaluate(() => ({ code: G.exportCode(), raw: JSON.stringify(localStorage), words: Object.values(G.papers.cuts).flatMap(c => Object.values(c.qs).map(q => q.q)).filter(q => q.length > 30) }));
  say(!save.words.some(q => save.raw.includes(q.slice(0, 30)) || Buffer.from(save.code.split('-').slice(1).join('-'), 'base64').toString('utf8').includes(q.slice(0, 30))), 'no words from any paper in the save or the save code');
  /* a newer game sorts them again by itself */
  if (pi === 0) {
    await p.evaluate(async () => { const id = Object.keys(G.papers.cuts)[0], db = await new Promise(r => { const q = indexedDB.open('rainy-day-papers'); q.onsuccess = () => r(q.result); }); const c = Object.assign({}, G.papers.cuts[id], { v: 0 }); await new Promise(r => { const x = db.transaction('cuts', 'readwrite'); x.objectStore('cuts').put(c); x.oncomplete = r; }); });
    await p.reload(); await p.evaluate(() => G.practice()); await p.waitForSelector('[data-a=add]', { timeout: 30000 }); say(await p.evaluate(() => G.papers.count()) === all, 'sorted again by itself after an update');
    /* a paper the game didn't know when it was added gets sorted once a newer game knows it */
    await p.evaluate(async () => { const id = Object.keys(G.papers.cuts).pop(), key = G.PWHERE[id].q, db = await new Promise(r => { const q = indexedDB.open('rainy-day-papers'); q.onsuccess = () => r(q.result); }); await new Promise(r => { const x = db.transaction(['cuts', 'files'], 'readwrite'), F = x.objectStore('files'), C = x.objectStore('cuts'), l = C.get('list'), g = F.get(key); C.delete(id); g.onsuccess = () => { const v = l.result, o = { id: 'x-' + G.PFILES[key].fp, name: 'mystery', n: G.PFILES[key].n }; delete v.files[key]; v.other = v.other.concat(o); C.put(v); F.put(Object.assign({}, g.result, o)); F.delete(key); }; x.oncomplete = r; }); });
    await p.reload(); await p.evaluate(() => G.practice()); await p.waitForSelector('[data-a=add]', { timeout: 30000 }); say(await p.evaluate(() => G.papers.count()) === all && await p.evaluate(() => !G.papers.other.some(o => o.name === 'mystery')), 'a paper the game has learnt about since is sorted too');
  }
  /* every question in sections B and C shows the story it belongs to: the names in the question are in that story */
  const cs = await p.evaluate(() => { const o = { n: 0, bad: [], thin: [] }; G.prac.allIds().filter(i => i[0] === 'r' && G.prac.ready(i)).forEach(id => { const n = +id.split(':')[2][0], q = G.question(id, 1); if (n < 4) { if (q.cs) o.bad.push(id + ' has a story'); return; } o.n++; if (!q.cs) { if (Object.keys(G.PWHERE[id.split(':')[1]].cs).length) o.bad.push(id + ' has no story'); else o.none = (o.none || 0) + 1; return; } const paper = G.papers.cuts[id.split(':')[1]].cs, names = ((q.q + ' ' + q.stem.join(' ')).match(/[A-Z][A-Za-zé]{2,}/g) || []).filter(w => !/^(State|Outline|Analyse|Justify|Evaluate|Calculate|Explain|Give|Identify|Option|Figure|Extract|Using|The|You|Which|Table|Discuss|Look|Show|Define|Complete|Source|Booklet|Ltd|Section|Question)$/.test(w)), hit = t => names.filter(w => t.includes(w)).length, b = hit(paper.B.t.join(' ')), c = hit(paper.C.t.join(' ')), mine = hit(q.cs.paras.join(' ')); if (mine < Math.max(b, c)) o.bad.push(id + ' story'); if (!mine) o.thin.push(id); const last = [].concat(...q.cs.paras.map(G.sentences)).length; if (q.sent.some(i => i >= last)) o.bad.push(id + ' coloured sentence'); }); return o; });
  say(!cs.bad.length, `${cs.n} questions in sections B and C show the right story${cs.none ? `, ${cs.none} have no booklet to show` : ''}${cs.thin.length ? `, ${cs.thin.length} name nobody` : ''}${cs.bad.length ? ': ' + cs.bad.join(', ') : ''}`);
  /* play real questions, with every hint */
  const ids = (await p.evaluate(() => G.prac.allIds().filter(i => i[0] === 'r' && G.prac.ready(i)))).filter((_, i) => i % pn === pi); let done = 0;
  const main = () => p.click('.foot .r .btn', { timeout: 3000 }), label = () => p.textContent('.foot .r .btn'), look = async tag => (await p.evaluate(inspect)).forEach(x => bad.push(at + ' [' + tag + '] ' + x));
  for (const id of ids) {
    at = id;
    try {
      const q = await p.evaluate(id => { const s = G.S.prac, m = G.qMeta(id); s.t = m.t[0]; s.f = 'mix'; s.cur = { t: s.t, f: 'mix', id, seed: 5, ph: '', a: null }; G.pracView(); const q = G.question(id, 5); return { kind: q.kind, ans: q.ans, m: q.m, cs: !!q.cs, words: q.q.length, ms: q.ms.length }; }, id);
      if (q.words < 12 || !q.ms) bad.push(id + ': no words or no mark scheme');
      if (q.cs && !(await p.$('.csopen'))) bad.push(id + ': no case study button');
      await look('ask'); await p.click('[data-a=help]'); await p.click('[data-c=hint]'); for (let i = 0; i < 9; i++) { await look('hint ' + (i + 1)); const t = await label(); await main(); if (/Try the question/.test(t)) break; }
      if (q.kind === 'mc') { for (const l of q.ans) await p.click('.opt[data-l="' + l + '"]'); await main(); await look('marks'); await main(); }
      else if (q.kind !== 'write') { const v = [].concat(q.ans), ins = await p.$$('.numrow input'); for (let i = 0; i < ins.length; i++) await ins[i].fill(String(v[i])); await main(); await look('marks'); await main(); }
      else { await p.fill('.answ textarea', q.m > 3 ? own.LONG : 'One point. This is because of this. As a result, that.'); await main(); await look('compare'); await main(); if (q.m <= 3) { for (let i = 0; i < q.m; i++) await p.click('[data-y="1"]'); await look('mark'); await main(); } else { const o = await p.evaluate(own.go, true); if (o !== 'ok') bad.push(id + ': marking ' + o); } }
      await p.waitForSelector('[data-a=stop]', { timeout: 4000 }); const g = await p.evaluate(id => G.S.prac.log[id], id); if (g.got !== g.max) bad.push(id + `: ${g.got} of ${g.max}`); done++;
    } catch (e) { bad.push(id + ' STUCK ' + e.message.split('\n')[0]); }
  }
  say(done === ids.length, `${done} real questions played, every hint opened`);
  if (pi === 0) { await p.evaluate(() => G.papers.page(G.home)); await p.click('[data-a=clr]'); await p.click('[data-a=clr]'); await p.waitForFunction(() => G.papers.count() === 0); say(true, 'papers can be taken off again'); }
  console.log(size, bad.length ? bad.length + ' problems' : 'All good'); Array.from(new Set(bad)).slice(0, 25).forEach(x => console.log('  ', x));
  await ctx.close(); process.exit(bad.length ? 1 : 0);
})();
