/* A robot player for testing. Runs inside the page and presses the real buttons.
   bot.play(nightId, {wrong: fn}) plays a whole round. wrong(step) says whether to get that question wrong first. */
(function () {
  const G = window.G, $ = G.$, $$ = G.$$, M = G.M;
  const zz = ms => new Promise(r => setTimeout(r, ms || 0));
  const bot = { log: [], seen: [], errs: [], screens: 0, onScreen: null };
  const app = () => document.getElementById('app');
  const main = () => $('.foot .btn.main', app());
  const fail = m => { const c = G.S.cur, e = c && c.q[c.at]; const t = `${c ? c.n : '-'} step ${c ? c.at : '-'} ${e ? (e.k || e.q || e.v || (e.w && 'way ' + e.w)) : ''}: ${m}`; bot.errs.push(t); };
  bot.fail = fail;
  const look = async (tag) => { await zz(0); bot.screens++; if (bot.onScreen) await bot.onScreen(tag); };
  const press = async (el, what) => { if (!el) { fail('nothing to press: ' + what); throw new Error('stuck: ' + what); } if (el.disabled) { fail('button is off: ' + what); throw new Error('stuck: ' + what); } el.click(); await look(what); };
  const next = async () => press(main(), 'main button');
  const typeNum = async n => { const s = String(n).replace('-', '−'); for (const k of s) { const b = $(`.pad button[data-k="${k}"]`, app()); if (!b) { fail('no key ' + k); throw new Error('no key'); } b.click(); } await look('typed'); };
  const slideTo = async (inp, v) => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); await look('slide'); };
  const r2 = M.r2;
  const card = id => $$('.card', app()).find(c => c.dataset.id === String(id) || c.dataset.i === String(id));
  const wait = async (ok, ms) => { const t = Date.now(); while (!ok()) { if (Date.now() - t > (ms || 6000)) { fail('waited too long'); throw new Error('stuck waiting'); } await zz(20); } await look('after waiting'); };
  const usable = c => c && !c.classList.contains('used') && !c.disabled;

  /* how to play each kind of activity. s = the step, bad = get it wrong on purpose */
  const P = bot.P = {
    async talk() { await next(); },
    async naming() { $$('.nm')[1].click(); $$('.co')[2].click(); await look('named'); await next(); },
    async guess(s) { const o = $$('.opt', app()); await press(o[(bot.screens) % o.length], 'guess'); await next(); },
    async explore(s) { for (let i = 0; i < s.items.length; i++) await press($$('.opt', app())[i], 'explore ' + i); await next(); },
    async gap(s, bad) { const ok = s.ok || 0; if (bad) { const w = s.words.findIndex((_, i) => i !== ok); await press(card(w), 'wrong word'); if (G.now.ctx.isQ) return; } await press(card(ok), 'right word'); },
    async mcq(s, bad) { const pick = i => $(`.opt[data-i="${i}"]`, app()); const oks = s.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0), no = s.opts.findIndex(o => !o.ok);
      if (oks.length > 1) { const set = bad ? oks.slice(1).concat(no) : oks; for (const i of set) await press(pick(i), 'tick'); return next(); }
      if (bad) { await press(pick(no), 'wrong option'); if (G.now.ctx.isQ) return; await zz(560); } await press(pick(oks[0]), 'right option'); },
    async sort(s, bad) { let left = bad ? Math.max(1, Math.floor(s.cards.length / 4)) + 1 : 0, guard = 0;
      while ($('.tray .card', app()) && guard++ < 60) { const t = $('.tray .card span', app()).textContent, c = s.cards.find(x => G.plain(x.t) === t); if (!c) { fail('card not found ' + t); return; } if (!s.bins.some(b => b.id === c.bin)) { fail('card has no bin: ' + t); return; } if (left > 0) { left--; $('.tray .card', app()).click(); const w = s.bins.find(b => b.id !== c.bin); await press($(`.bin[data-id="${w.id}"]`, app()), 'wrong bin'); } $('.tray .card', app()).click(); await press($(`.bin[data-id="${c.bin}"]`, app()), 'bin'); } },
    async give(s, bad) { let miss = bad ? Math.floor(s.rounds.length / 3) + 1 : 0; for (let i = 0; i < s.rounds.length; i++) { const q = s.rounds[i]; while (miss > 0) { const w = $$('.card', app()).find(c => usable(c) && c.dataset.id !== q.ok); if (!w) break; miss--; await press(w, 'wrong gift'); } const c = card(q.ok); if (!c) { fail('right card is missing: ' + q.ok); return; } await press(c, 'gift'); if (i < s.rounds.length - 1) await next(); } },
    async order(s, bad) { if (bad) for (let k = 0; k < 3; k++) { const w = $$('.card', app()).find(c => c.dataset.i !== '0'); await press(w, 'wrong order'); } for (let i = 0; i < s.items.length; i++) await press(card(i), 'order'); },
    async build(s, bad) { const f = G.formulas[s.f]; if (bad) for (let k = 0; k < 2; k++) { const slot = $('.slot:not(.full)', app()), w = $$('.card', app()).find(c => c.dataset.id.startsWith('x')); w.click(); await press(slot, 'wrong slot'); }
      let g = 0; while ($('.slot:not(.full)', app()) && g++ < 12) { const slot = $('.slot:not(.full)', app()); const c = card(slot.dataset.s); if (!c) { fail('no piece for ' + slot.dataset.s); return; } c.click(); await press(slot, 'slot'); } },
    async worked(s) { for (let i = 0; i <= s.rows.length; i++) await next(); },
    async calc(s, bad) { if (G.now.ctx.sub === null || G.now.ctx.sub === undefined || G.now.ctx.sub.p === 0) await next();
      if (s.help && (s.guided || G.now.ctx.guided)) { for (let i = 0; i < s.help.length; i++) { const h = s.help[i]; if (bad && i === 0) { await typeNum(1234); await next(); } await typeNum(r2(h.ans)); await next(); await next(); } return; }
      let v = s.ans; if (bad) { const m = (s.mistakes || []).filter(q => q && isFinite(q.v) && Math.abs(q.v - s.ans) > (s.tol || .005) + .02); const i = bot.screens % (m.length + 1); v = i < m.length ? m[i].v : s.ans + 3.17; bot.lastMistake = i < m.length ? m[i].did : null; }
      v = r2(v); if (v < 0) { $('.pad button[data-k="−"]', app()).click(); v = -v; } await typeNum(v); await next(); },
    async spot(s, bad) { await press($(`.opt[data-i="${bad ? s.rows.findIndex((_, i) => i !== s.bad) : s.bad}"]`, app()), 'line'); },
    async chain(s, bad) { let miss = bad ? Math.floor(s.links.length / 2) + 1 : 0; for (let i = 0; i < s.links.length; i++) { const l = s.links[i], ok = l.opts.findIndex(o => o.ok); while (miss > 0) { const w = $$('.card', app()).find(c => usable(c) && +c.dataset.i !== ok); if (!w) break; miss--; await press(w, 'wrong link'); } await press(card(ok), 'link'); await next(); } if (s.write) await P.writing(s.write); },
    async write(s, bad) { await P.writing(s, bad); },
    async writing(o, none) { const ta = $('textarea', app()); if (!ta) { fail('no box to write in'); return; } if (!main().disabled) fail('can check an empty answer'); $('.altb', app()).click(); await look('model answer'); $('#pop .btn').click(); ta.value = 'Therefore it could run out of money and have to close down for good.'; ta.dispatchEvent(new Event('input', { bubbles: true })); await look('typed answer'); await next(); await next(); if (!none) $$('.check', app())[0].click(); await next(); if (!$('#pop').hidden) $('#pop .btn').click(); await zz(0); },
    async slide(s) { const inp = $('input[type=range]', app()); let v = s.min; const st = s.step || 1; const need = s.need || (() => true); for (v = s.min; v <= s.max; v += st) { if (need(v) && v !== s.start) break; } await slideTo(inp, s.max); await slideTo(inp, Math.min(v, s.max)); await next(); },
    async till() { let g = 0; while (g++ < 12 && main().textContent !== 'Next') await next(); await next(); },
    async count() { return P.till(); }, async fill() { return P.till(); },
    async shift(s) { let g = 0; while (g++ < 12) { const st = G.now.ctx.sub || { lv: 0 }, l = s.levels[Math.min(st.lv || 0, s.levels.length - 1)]; const good = l.sweet[0]; const inp = $('input[type=range]', app()); if (!inp) { fail('no price slider'); return; } await slideTo(inp, g === 1 ? s.min : good); await next(); await next(); await zz(G.calm() ? 30 : 1100); await next(); await next(); await next(); const t = main() && main().textContent; if (t === 'Next') return; await next(); } fail('the shift game could not be won'); },
    async pitch(s) { for (let i = 0; i < s.rounds.length; i++) { const q = s.rounds[i], ok = q.spots.map((p, k) => p.n * (q.price - q.vari) >= p.rent ? k : -1).filter(k => k >= 0), no = q.spots.findIndex((p, k) => !ok.includes(k)); if (!ok.length) fail('no spot can win'); if (i === 0 && no >= 0) { await press($$('.opt', app())[no], 'bad spot'); await next(); } await press($$('.opt', app())[ok[0]], 'spot'); if (i < s.rounds.length - 1) await next(); } },
    async chartstep(s) { const inp = $('input[type=range]', app()); if (inp) { await slideTo(inp, inp.max); await slideTo(inp, 1); await slideTo(inp, inp.max); } await next(); },
    async charttap(s, bad) { const p = s.chart.spots.find(x => bad ? !x.ok : x.ok); await press($(`.tray .btn[data-id="${p.id}"]`, app()), 'spot'); },
    async chartgame(s) { for (let i = 0; i < s.levels.length; i++) { const l = s.levels[i]; await next(); if (!$('.fb.hint', app())) fail('level ' + (i + 1) + ' is already solved at the start'); const rg = l.free.map(k => { const [a, b, st] = l.range[k], o = []; for (let v = a; v <= b; v += st || 1) o.push(v); return o; }); let hit = null, wins = 0, all = 0; const go = (j, v) => { if (j === l.free.length) { all++; const be = M.breakEven(v.fixed, v.price, v.vari); if (l.win({ be, mos: l.sales ? l.sales - be : null, v }) === true) { wins++; hit = hit || Object.assign({}, v); } return; } rg[j].forEach(x => go(j + 1, Object.assign({}, v, { [l.free[j]]: x }))); }; go(0, Object.assign({}, l.set)); bot.log.push(`chartgame level ${i + 1}: ${wins} of ${all} settings win`); if (!hit) { fail('no way to win level ' + (i + 1)); return; } for (const k of l.free) await slideTo($(`input[data-k="${k}"]`, app()), hit[k]); await next(); if (!$('.fb.yes', app())) { fail('level ' + (i + 1) + ' did not accept a winning answer'); return; } if (i < s.levels.length - 1) await next(); } },
    async loans(s) { for (let i = 0; i < s.rounds.length; i++) { const q = s.rounds[i]; if (q.kind === 'set') { await next(); if (!$('.fb.hint', app())) fail('0% was accepted'); await slideTo($('input[type=range]', app()), q.borrow * (1 + q.pct / 100)); await next(); } else { const p = q.deals.map(d => M.interestPct(d.r, d.b)), b = p.indexOf(Math.min(...p)); if (p.filter(x => x === Math.min(...p)).length > 1) fail('two deals tie'); await press($$('.opt', app())[p.findIndex((_, k) => k !== b)], 'dearer loan'); await press($(`.opt[data-i="${b}"]`, app()), 'cheapest loan'); } if (i < s.rounds.length - 1) await next(); } },
    async week(s) { let best = null, n = 0, all = 0; const go = (d, cash, due, path) => { due.filter(x => x[0] === d).forEach(x => { cash += x[1]; }); if (cash < 0) return; if (d === s.days.length) { n++; if (!best || cash > best.cash) best = { cash, path }; return; } s.days[d].opts.forEach((o, i) => { all++; const c = cash + (o.now || 0); if (c >= 0) go(d + 1, c, o.later ? due.concat([o.later]) : due, path.concat(i)); }); }; go(0, s.cash, [], []); bot.log.push(`week: ${n} safe ways, best ends on £${best && best.cash}`); if (!best) { fail('week cannot be won'); return; }
      const bad0 = s.days[0].opts.findIndex(o => s.cash + (o.now || 0) < 0); if (bad0 >= 0) { await press($$('.opt', app())[bad0], 'broke'); await next(); if (main() && main().textContent === 'Choose again') await next(); }
      for (let d = 0; d < s.days.length; d++) { let g = 0; while (!$('.opt', app()) && g++ < 6) await next(); await press($$('.opt', app())[best.path[d]], 'day ' + d); } let g = 0; while (main() && main().textContent !== 'Next' && g++ < 6) await next(); },
    async months(s) { for (let i = 0; i < s.levels.length; i++) { const l = s.levels[i], N = l.names.length; let sol = [], tot = 0; const go = (k, at) => { if (k === l.cards.length) { tot++; const f = M.forecast(l.open, l.names.map((_, m) => { const o = { in: l.in[m], out: l.out[m] }; l.cards.forEach((c, j) => { if (at[j] === m) { if (c.v > 0) o.in += c.v; else o.out -= c.v; } }); return o; })); if (f.every(x => x.close >= 0)) sol.push(at.slice()); return; } for (let m = l.cards[k].from; m <= l.cards[k].to; m++) go(k + 1, at.concat(m)); }; go(0, []); bot.log.push(`months level ${i + 1}: ${sol.length} of ${tot} plans work`); if (!sol.length) { fail('no plan works for puzzle ' + (i + 1)); return; } if (sol.some(a => a.every((m, j) => m === l.cards[j].m))) fail('puzzle ' + (i + 1) + ' starts solved'); await next(); const a = sol[0]; for (let j = 0; j < a.length; j++) { if (a[j] === l.cards[j].m) continue; $(`.card[data-i="${j}"]`, app()).click(); await press($(`.bin[data-m="${a[j]}"]`, app()), 'move payment'); } await next(); if (!$('.fb.yes', app())) { fail('puzzle ' + (i + 1) + ' did not accept a good plan'); return; } if (i < s.levels.length - 1) await next(); } },
    async table(s, bad) { let miss = bad ? 2 : 0; for (let i = 0; i < s.gaps.length; i++) { const g = s.gaps[i], a = s.rows[g.r].v[g.c]; while (miss > 0) { miss--; await typeNum(9999); await next(); } await typeNum(r2(a)); await next(); await zz(G.calm() ? 5 : 480); } },
    async bartap(s, bad) { await press($$('.tray .btn', app())[bad ? s.chart.bars.findIndex((_, i) => i !== s.ok) : s.ok], 'bar'); if (bad && !G.now.ctx.isQ) await press($$('.tray .btn', app())[s.ok], 'bar'); },
    async cross(s) { for (let c = 0; c < s.trips.length; c++) for (let r = 0; r < s.trips[c].rows.length; r++) { const row = s.trips[c].rows[r], ok = row.findIndex(o => o.ok); if (r === 0) await press($(`.opt[data-i="${row.findIndex(o => !o.ok)}"]`, app()), 'splash'); await press($(`.opt[data-i="${ok}"]`, app()), 'stone'); if (c < s.trips.length - 1 || r < s.trips[c].rows.length - 1) await next(); } },
    async fund(s) { let sols = []; for (let k = 1; k < 1 << s.sources.length; k++) { const on = {}; let got = 0; s.sources.forEach((q, i) => { if (k >> i & 1) { on[q.id] = true; got += q.v; } }); if (got >= s.need && s.rules.every(q => q.ok(on))) sols.push(on); } bot.log.push(`fund: ${sols.length} mixes work`); if (!sols.length) { fail('no mix works'); return; } await next(); for (const id of Object.keys(sols[0])) await press($(`.opt[data-i="${id}"]`, app()), 'source'); await next(); },
    async mixer(s) {
      let combos = [{}]; s.slots.forEach(q => { combos = [].concat(...combos.map(c => q.opts.map(o => Object.assign({}, c, { [q.id]: o.id })))); });
      const good = on => !(s.rule && s.rule(on)) && (!s.people || s.people.filter(q => q.ok(on)).length >= s.need), sols = combos.filter(good); bot.log.push(`mixer: ${sols.length} of ${combos.length} mixes win`);
      if (!sols.length) { fail('no mix wins'); return; } if (good(s.start)) fail('mixer starts already solved');
      const wrongs = combos.filter(c => !good(c)); const set = async on => { for (const q of s.slots) { let g = 0; while (G.now.ctx.sub ? G.now.ctx.sub.on[q.id] !== on[q.id] : s.start[q.id] !== on[q.id]) { await press($(`.mixrow[data-s="${q.id}"]`, app()), 'change ' + q.id); if (g++ > 9) { fail('cannot set ' + q.id); return; } } } };
      if (wrongs.length) { await next(); await wait(() => main() && !main().disabled); } await set(sols[0]); await next(); await wait(() => main() && main().textContent === 'Next'); },
    async luck(s) { for (let run = 0; run < 6; run++) { for (let i = 0; i < s.days.length; i++) { const z = s.days[i].c >= 7 ? 2 : 0; await press($(`.opt[data-i="${run === 0 && bot.screens % 2 ? 0 : z}"]`, app()), 'spot'); await next(); } if (main().textContent === 'Next') return; await next(); } fail('luck never won'); },
    async duel(s) {
      const ids = s.feats.map(f => f.id), sols = []; let all = 0; const go = (i, left, add) => { if (i === ids.length) { if (left) return; all++; if (s.people.filter(q => s.you[q.c] + (add[q.c] || 0) > s.them[q.c]).length >= s.need) sols.push(add); return; } for (let k = 0; k <= Math.min(left, 5 - s.you[ids[i]]); k++) go(i + 1, left - k, Object.assign({}, add, { [ids[i]]: k })); }; go(0, s.pts, {}); bot.log.push(`duel: ${sols.length} of ${all} ways win`); if (!sols.length) { fail('duel cannot be won'); return; }
      await next(); for (const id of ids) for (let k = 0; k < sols[0][id]; k++) await press($(`.pm button[data-f="${id}"][data-d="1"]`, app()), 'plus'); await next(); await wait(() => main() && main().textContent === 'Next'); },
    async map(s, bad) {
      if (s.mode === 'place') { for (let i = 0; i < s.rounds.length; i++) { const q = s.rounds[i], k = `${q.x > 50 ? 1 : 0}${q.y > 50 ? 1 : 0}`; if (bad && i === 0) { for (let n = 0; n < 2; n++) { await press($$('.opt', app()).find(o => o.dataset.q !== k), 'wrong corner'); if (n && G.now.ctx.isQ) return; } } await press($(`.opt[data-q="${k}"]`, app()), 'corner'); if (i < s.rounds.length - 1) await next(); } return; }
      if (s.mode === 'gap') { const c = p => $(`.card[data-id="${p.t}"]`, app()); if (bad) { await press(c(s.spots.find(p => !p.ok)), 'wrong gap'); if (G.now.ctx.isQ) return; } await press(c(s.spots.find(p => p.ok)), 'gap'); return; }
      const o = G.now.ctx._open; let best = null, wins = 0, all = 0; for (let x = 5; x <= 95; x += 5) for (let y = 5; y <= 95; y += 5) { const n = o.mineOf({ x, y }).filter(Boolean).length; all++; if (n >= s.need) wins++; if (!best || n > best.n) best = { n, x, y }; } bot.log.push(`map: ${wins} of ${all} spots win, best gets ${best.n}`); if (best.n < s.need) { fail('map cannot be won'); return; }
      const r = s.rivals[0]; o.put({ x: r.x + 4, y: r.y }); await look('near a rival'); await next(); await next(); o.put({ x: best.x, y: best.y }); await look('best spot'); await next(); },
    async pick(s) {
      const sols = []; let all = 0; for (let k = 0; k < 1 << s.items.length; k++) { const on = {}; s.items.forEach((q, i) => { if (k >> i & 1) on[q.id] = true; }); all++; if ((s.caps || []).every(c => s.items.filter(q => on[q.id]).reduce((a, q) => a + ((q.d || {})[c.id] || 0), 0) <= c.max) && s.rules.every(q => q.ok(on))) sols.push(on); } bot.log.push(`pick: ${sols.length} of ${all} sets win`); if (!sols.length) { fail('no set wins'); return; } if (s.rules.every(q => q.ok({}))) fail('pick is solved with nothing chosen');
      await next(); for (const id of Object.keys(sols[0])) await press($(`.opt[data-i="${id}"]`, app()), 'item'); await next(); },
    async sim(s) { const best = []; let win = 0, all = 0; const go = (i, m, path) => { if (i === s.events.length) { all++; if (s.win(m)) { win++; if (!best.length) best.push(path); } return; } s.events[i].opts.forEach((o, k) => { const n = Object.assign({}, m); Object.keys(o.d || {}).forEach(x => { const q = s.meters.find(z => z.id === x); n[x] = Math.max(q.min === undefined ? 0 : q.min, Math.min(q.max, n[x] + o.d[x])); }); go(i + 1, n, path.concat(k)); }); }; go(0, Object.fromEntries(s.meters.map(m => [m.id, m.start])), []); bot.log.push(`sim: ${win} of ${all} ways win`); if (!best.length) { fail('sim cannot be won'); return; }
      const run = async path => { for (let i = 0; i < path.length; i++) { await press($(`.opt[data-i="${path[i]}"]`, app()), 'choice'); await next(); } }; if (s.say) await next(); const lose = s.events.map(e => { const w = e.opts.findIndex(o => o.good === false); return w < 0 ? 0 : w; }); const lm = Object.fromEntries(s.meters.map(m => [m.id, m.start])); await run(lose); if (main().textContent === 'Run it again') { await next(); await run(best[0]); } },
    async read(s) { const bits = s.text.filter(x => typeof x === 'object'); for (let i = 0; i < bits.length; i++) await press($(`.ev[data-i="${i}"]`, app()), 'evidence'); await next(); },
    async versus(s) { await press($(`.opt[data-i="${bot.screens % 2}"]`, app()), 'answer'); await next(); }
  };

  /* play whatever is on screen until this step is finished */
  bot.step = async function (opts) {
    opts = opts || {}; const c = G.S.cur, at = c.at, e = c.q[at], n = c.n;
    if (e.v || e.w) { let g = 0; while (G.S.cur && G.S.cur.at === at && !G.S.cur.paid && g++ < 8) { await look(e.v ? 'special' : 'another way'); if (e.v === 'pay' || e.v === 'bye') return 'end'; await next(); } return; }
    const s = G.now.s, isQ = G.now.ctx.isQ, bad = opts.wrong && opts.wrong(e, s, isQ);
    await look('start of step'); bot.seen.push([n, e.k || e.q, s.type]);
    const len = c.q.length;
    if (!P[s.type]) { fail('robot cannot play ' + s.type); throw new Error('no player for ' + s.type); }
    await P[s.type](s, bad);
    if (G.S.cur && G.S.cur.at === at) { /* finished: press Next */
      const m = main(); if (!m || m.disabled) { fail(`${s.type} did not finish`); throw new Error('did not finish ' + s.type); }
      if (bad && isQ && c.q.length === len && e.why !== 'fixed' && !e.g) fail('a wrong answer brought nothing back');
      if (bad && isQ && !$('.steps .s', app())) fail('no explanation after a wrong answer');
      await next();
    }
    if (G.S.cur && G.S.cur.at === at) { fail(`${s.type} did not move on`); throw new Error('did not move on'); }
  };
  bot.finish = async function (opts) { let g = 0; while (G.S.cur && !G.S.cur.paid && g++ < 120) { const r = await bot.step(opts); if (r === 'end') break; if (G.S.cur && G.S.cur.q[G.S.cur.at] && G.S.cur.q[G.S.cur.at].v === 'pay') { await look('payday'); break; } } if (g >= 120) fail('round never ended'); };
  bot.play = async function (id, opts) { G.start(id); await look('first screen'); await bot.finish(opts); };
  window.bot = bot;
})();
