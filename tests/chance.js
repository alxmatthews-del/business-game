/* Can a game be won just by tapping anything? A monkey presses whatever it likes. It should nearly always lose.
   (tests/play.js shows that each game can be won by somebody who understands it.)
   node tests/chance.js [rounds that start with...]    RUNS=60 */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const want = process.argv.slice(2), RUNS = +(process.env.RUNS || 60), b = await chromium.launch(), url = 'file://' + path.join(__dirname, '..') + '/index.html';
  const p0 = await b.newPage(); await p0.goto(url);
  const list = await p0.evaluate(want => {
    const L = []; Object.keys(G.nights).filter(i => !want.length || want.some(w => i.startsWith(w))).forEach(i => G.nights[i].steps.forEach((s, k) => { if (s.ph === 'play') L.push([i, k]); })); return L;
  }, want);
  const q = list.slice(), out = [];
  const work = async () => {
    while (q.length) {
      const [id, at] = q.shift(), p = await b.newPage(); await p.goto(url);
      const r = await p.evaluate(async ([id, at, RUNS]) => {
        G.S.set.calm = true; G.S.started = true;
        const zz = ms => new Promise(r => setTimeout(r, ms)), all = s => Array.from(document.querySelectorAll(s)), t0 = Date.now(), key = G.nights[id].steps[at].key;
        let won = 0, type = '', stuck = 0, n = 0;
        for (; n < RUNS && Date.now() - t0 < 40000; n++) {
          G.start(id); const c = G.S.cur; c.at = Math.max(0, c.q.findIndex(e => e.k === key)); c.sub = null; c.slips = 0; G.run(); type = G.now.s.type; const here = c.at;
          let res = '';
          for (let g = 0; g < 160 && !res; g++) {
            if (!G.S.cur || G.S.cur.at !== here) { res = 'won'; break; }
            const m = document.querySelector('.foot .btn.main'), on = m && !m.disabled;
            if (on && m.dataset.next) { res = 'won'; break; }
            if (on && /again/i.test(m.textContent)) { res = 'lost'; break; }
            all('.panel input[type=range]').forEach(x => { if (Math.random() < .7) { const a = +x.min, s = +x.step || 1; x.value = a + Math.floor(Math.random() * (Math.floor((+x.max - a) / s) + 1)) * s; x.dispatchEvent(new Event('input', { bubbles: true })); } });
            const L = all('.panel .opt, .panel .card, .panel .bin, .panel .slot, .panel .tray .btn, .stage [data-id], .panel [data-i]').filter(x => !x.disabled && !x.classList.contains('used'));
            const go = on && (!L.length || Math.random() < .45) ? m : L[Math.floor(Math.random() * L.length)];
            if (!go) { await zz(15); continue; }
            go.dispatchEvent(new MouseEvent('click', { bubbles: true })); await zz(0);
          }
          if (res === 'won') won++; if (!res) stuck++;
        }
        return { type, won, n, stuck };
      }, [id, at, RUNS]);
      out.push([id, r]); await p.close();
    }
  };
  await Promise.all(Array.from({ length: +(process.env.JOBS || 5) }, work));
  let bad = 0; out.sort((x, y) => x[0] < y[0] ? -1 : 1).forEach(([id, r]) => { const pc = Math.round(100 * r.won / r.n), no = pc > 20; if (no) bad++; console.log(`${no ? 'EASY ' : 'ok   '} ${id} ${r.type}: random taps won ${r.won} of ${r.n} (${pc}%)${r.stuck ? `, ${r.stuck} never finished` : ''}`); });
  await b.close(); process.exit(bad ? 1 : 0);
})();
