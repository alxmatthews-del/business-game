/* Plays "Mark like an examiner" on screen.  Usage: node tests/mark-play.js phone|ipad|laptop light|dark [folder for pictures or -] [question 0-3] */
const { chromium } = require('playwright'), path = require('path');
const [size, look, pp, only] = process.argv.slice(2), pics = pp === '-' ? '' : pp, V = { phone: [390, 740], ipad: [820, 1180], laptop: [1366, 768] }[size || 'phone'];
const IDS = ['b:y-d1', 'b:k1-a', 'b:k1-j', 'b:k3-e'].filter((x, i) => only === undefined || i === +only);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: V[0], height: V[1] } }), bad = []; let at = '', n = 0;
  p.on('pageerror', e => bad.push(at + ': ERROR ' + e.message)); p.setDefaultTimeout(8000);
  await p.goto('file://' + path.join(__dirname, '..', 'index.html')); await p.waitForFunction(() => window.G && G.exr && G.exam);
  await p.evaluate(l => { G.S.set.look = l; G.look.sync(); G.S.set.calm = 1; }, look || 'light');
  const pic = async w => { if (pics) await p.screenshot({ path: `${pics}/${size}-${look}-${only || ''}-${String(n++).padStart(2, '0')}-${w.replace(/\W+/g, '_')}.png` }); };
  const see = async w => {
    at = w; await p.waitForTimeout(60);
    const r = await p.evaluate(() => {
      const t = document.querySelector('.exr'), o = []; if (!t) return ['not open'];
      const odd = t.innerText.match(/.{0,30}(undefined|NaN|\[object|\*\*|\^|~|null).{0,20}/); if (odd) o.push('odd text: ' + odd[0]);
      if (document.documentElement.scrollWidth > innerWidth + 1) o.push('page too wide');
      const m = t.querySelector('.tmain'); if (m.scrollWidth > m.clientWidth + 1) o.push('screen too wide');
      t.querySelectorAll('button').forEach(x => { const r = x.getBoundingClientRect(); if (r.width && !x.classList.contains('exs') && (r.height < 42 || r.right > innerWidth + 1)) o.push('button ' + x.innerText.slice(0, 20) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
      if (t.querySelector('.tfoot').getBoundingClientRect().bottom > innerHeight + 1) o.push('foot off screen');
      return o;
    });
    r.forEach(x => bad.push(w + ': ' + x)); await pic(w);
  };
  const go = () => p.click('.exr [data-a=go]'), txt = s => p.textContent(s), ask = f => p.evaluate(f);
  await p.evaluate(() => G.examMenu()); await p.waitForSelector('[data-x=g]'); await pic('training');
  for (const id of IDS) {
    await p.evaluate(id => { window._b = 0; G.exr.menu(G.question(id, 0), () => window._b++); }, id);
    await see(id + ' menu'); await p.click('[data-y=g]'); await see(id + ' guess'); await p.click('.exr [data-m="3"]'); await go(); await see(id + ' marked');
    if (!/The real mark|exactly right/.test(await txt('.exr .tmain'))) bad.push(id + ': no real mark');
    await go(); await p.click('[data-y=w]'); await see(id + ' which'); await p.click('[data-w="0"]'); await see(id + ' find');
    for (let i = 0; i < 20; i++) { const s = await p.$('.exs:not([disabled])'); if (!s) break; await s.click(); if (!i) await see(id + ' wrong sentence'); }
    await see(id + ' difference'); if (!/That’s the one/.test(await txt('.exr .tmain'))) bad.push(id + ': sentence not found');
    await go(); await p.click('[data-y=b]'); await see(id + ' better');
    for (let i = 0; i < 40 && await p.$('.exr .opt'); i++) { const o = await p.$$('.exr .opt'); await o[i % o.length].click(); if (i < 3) await see(id + ' better ' + i); }
    await see(id + ' better end'); const [a, c] = (await txt('.exd b')).match(/\d+/g); if (a !== c) bad.push(`${id}: make it better stops at ${a} of ${c}`);
    await go(); await p.click('.exr [data-a=stop]'); if (await p.$('.exr')) bad.push(id + ': does not close'); if (await ask(() => window._b) !== 1) bad.push(id + ': does not go back once');
  }
  /* my own answer: typed, with everything found; then on paper, finding nothing */
  for (const id of IDS) for (const how of ['typed', 'paper']) {
    await p.evaluate(([id, how]) => {
      const q = G.question(id, 0), M = G.exr.model(q); window._k = M.flat().map(l => l.k + (/~/.test(l.t) ? 'f' : '')); window._q = q; window._e = null;
      G.exr.own(q, how === 'typed' ? M.map(x => x.map(l => G.plain(G.plainAnswer(l.t))).join(' ')).join('\n\n') : '', {}, () => {}, m => { window._e = m; }, () => {});
    }, [id, how]);
    await see(`${id} ${how} first guess`); await p.click('.exr [data-m="4"]'); await go();
    const kinds = await ask(() => window._k), c = await ask(() => window._q.c);
    for (const k of { D: 'ps', A: 'psf', J: 'shfnx', E: 'shfnx' }[c]) {
      await see(`${id} ${how} ${k}`);
      if (how === 'typed') {
        const last = kinds.findIndex(x => x[0] === 'd'), S = await p.$$('.exs'); if (S.length !== kinds.length) bad.push(`${id}: ${S.length} sentences, not ${kinds.length}`);
        const want = kinds.map((x, i) => i).filter(i => k === 'f' ? kinds[i].includes('f') : k === 'n' ? i === last + 1 : k === 'p' ? 'ph'.includes(kinds[i][0]) : kinds[i][0] === k);
        for (const i of want) if (S[i]) { await S[i].click(); if (await p.isVisible('.exw')) bad.push(`${id} ${k}: doubts a right line: ${await txt('.exw')} (${(await S[i].innerText()).slice(0, 60)})`); }
      } else await p.click('.exr [data-v="0"]');
      await go();
    }
    await see(`${id} ${how} found`); await go();
    if (how === 'typed') { await see(`${id} ${how} as good`); await p.click('.exr .three [data-v="0"]'); }
    await see(`${id} ${how} end`); await go();
    const e = await ask(() => [window._e, window._q.m]); if (how === 'typed' ? e[0] !== e[1] : e[0] !== 0) bad.push(`${id} ${how}: gave ${e}`);
  }
  console.log(`${size} ${look}: ` + (bad.length ? bad.length + ' PROBLEMS' : 'all fine')); bad.slice(0, 30).forEach(x => console.log('  ' + x));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
