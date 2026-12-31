/* Plays the side quests in a real browser.
   node tests/quests.js [phone|small|ipad|laptop|wide] [solve|every|random] [quest ids]
   solve: the sensible way. every: press every choice, silly ones too, until each has been tried. random: tap anything; it must not win.
   SEEDS=20 for more versions, LOOK=dark for dark mode. */
const { chromium } = require('playwright'), path = require('path');
const SIZE = { phone: [390, 664], tall: [390, 844], small: [375, 553], ipad: [820, 1106], ipadwide: [1180, 746], laptop: [1440, 789], wide: [750, 342] };
const [, , size = 'phone', mode = 'solve', ...want] = process.argv, SEEDS = +(process.env.SEEDS || { solve: 12, every: 5, random: 30 }[mode]);
const inPage = async ([id, mode, from, SEEDS]) => {
  const $ = G.$, $$ = G.$$, app = document.getElementById('app'), zz = ms => new Promise(r => setTimeout(r, ms || 0)), found = {}, errs = [], picked = {}, offered = {}, q = G.QUESTS.find(x => x.id === id);
  G.S.set.calm = true; G.S.started = true; const T = () => G.S.town, st = () => T().q[id], node = () => st() && st().n, main = () => $('.foot .btn.main', app);
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); let screens = 0; const sigs = new Set();
  /* every sum is worked out again here, only from the numbers on the screen */
  let checked = 0; const val = t => { const m = String(t).replace(/[£,\s]/g, '').replace('−', '-').replace('+', '').match(/-?[\d.]+/); return m ? +m[0] : 0; }, near = (a, b) => Math.abs(a - b) < .011;
  const sums = () => {
    const L = $$('.qline .n', app).map(e => [e.dataset.k, val(e.dataset.v)]), n = node();
    if (L.length && 'gl'.includes(L[L.length - 1][0]) && ['day', 'open'].includes(n)) { const k = L.slice(0, -1).filter(x => x[0] !== 'q'), t = k.reduce((a, x) => a + x[1], 0); checked++; if (!near(t, L[L.length - 1][1])) errs.push(`${n}: ${k.map(x => x[1]).join(' ')} is ${t}, not ${L[L.length - 1][1]}`); }
    /* a scene you watch: every step of the money must add up to the answer in words */
    const lv = $('.lv[data-end]', app); if (lv && lv.dataset.log) { checked++; const t = lv.dataset.log.split(' ').reduce((a, x) => a + +x, 0), g = G.quest.now(), st0 = { lemon: g.v.tin, cash: g.d.cash }[id] || 0; if (!near(st0 + t, +lv.dataset.end)) errs.push(`${n}: the money you watch ends at ${lv.dataset.end}, not ${st0 + t}`); const said = $$('.n[data-k=g],.n[data-k=l]', app).map(e => (e.dataset.k === 'l' ? -1 : 1) * Math.abs(val(e.dataset.v))).pop(); if (said !== undefined && ['day', 'open'].includes(n) && !near(t, said)) errs.push(`${n}: you watched ${t}, but it says ${said}`); }
    /* Dot's week: open "Where do these numbers come from?" and add every line up again */
    if ($('.calq', app) && $('.numq', app)) { $('.numq', app).click(); const pop = document.querySelector('#pop'), P = $$('.wk', pop).map(e => e.innerText.replace(/\s+/g, ' ')); let c = val(pop.innerText.match(/starts with (£[\d,]+)/)[1]); $$('.calr', app).forEach((r, k) => { const [a, z] = P[k].split('='), q = a.match(/[+−]? ?−?£[\d,.]+/g).map(x => x.replace(/ /g, '')); if (!near(val(q[0]), c)) errs.push(`calendar: day ${k + 1} starts at ${q[0]}, not ${c}`); c = q.reduce((t, x) => t + val(x), 0); checked++; const end = val($('.end', r).firstChild.data); if (!near(c, end) || !near(val(z), end)) errs.push(`calendar: ${c}, not ${end}`); }); G.unpop(); }
    const f = $$('.fbbox', app).map(e => e.innerText).join(' '), eq = f.match(/£?([\d.,]+) ([−×]) £?([\d.,]+)[a-z ]* = £?([\d.,]+)/); if (eq) { checked++; const a = val(eq[1]), b = val(eq[3]), r = eq[2] === '×' ? a * b : a - b; if (!near(r, val(eq[4].replace(/\.$/, '')))) errs.push(`${n}: ${eq[0]} is wrong`); }
  };
  const look = async () => { if (mode === 'random' || !$('.quest', app)) return; sums(); const sig = node() + $('.panel', app).innerText.replace(/[\d.,]+/g, '#'); screens++; if (sigs.has(sig)) return; sigs.add(sig); await frame(); G.audit(`${id} ${node()}`).forEach(x => { x.id = id; const k = x.kind + x.tag + x.msg.replace(/\d+/g, '#').slice(0, 60); if (!found[k] || found[k].n < x.n) found[k] = x; }); };
  const press = async e => { if (!e || e.disabled) { errs.push(`${node()}: nothing to press`); throw new Error('stuck at ' + node()); } sums(); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); e.click(); await zz(); await look(); };
  const type = async n => { if (!/^[\d.]+$/.test(String(n))) throw new Error(`no answer to type (${n}) at ${node()}: ${$('.panel', app).innerText.replace(/\s+/g, ' ').slice(0, 160)}`); for (const k of String(n)) $(`.pad button[data-k="${k}"]`, app).click(); };
  /* the sensible choice on each screen */
  const RIGHT = { cafe: { think: /costs more to make/, which: /Giant cake/, fix: v => [/Raise/, /smaller/, /Stop/][v % 3] }, cash: { why: /hasn’t come in/, next: v => [/collect/, /forecast/][v % 2] }, loan: { ask: /money is left|How long/, pick: /^Stilt/, much: v => [/Borrow all/, /use his savings/][v % 2], short: /overdraft/, risky: v => [/Madam Pye/, /lots of people/][v % 2] },
    lemon: { fenn: v => [/Tell everyone/, /Help him/, /Say nothing/][v % 3] }, survey: { why: /kind|too few|pushes/, words: /if any/, where: /market gate|bus stop|school gate/, data: v => [/Rain capes/, /Big umb/][v % 2], stock: v => [/Make 20,/, /Make \d+(Big|$)/][v % 2] },
    gap: { who: () => st().v.g === 'home' ? /toddlers/ : /Grandparents/, things: () => st().v.g === 'home' ? /washing|seams/ : /name sewn|ribbon/, price: /Just under/ } };
  const lemons = ['fresh', 'tap', 'range', 'gate'];
  const smart = async v => {
    const n = node(), re = RIGHT[id][n], R = typeof re === 'function' ? re(v) : re;
    if (n !== 'exam' && $('.pad', app)) { const w = G.quest.now().want; await type(w); return press(main()); }
    if ($('.hots', app)) { for (const h of $$('.hot', app)) await press(h); return press(main()); }
    if (n === 'exam') { if (main() && /Finish/.test(main().textContent)) return press(main()); const s = G.now.s; await bot.P[s.type](s, v % 4 === 3); await look(); return; }
    if (id === 'loan' && n === 'sum') { const b = { rabbit: /Rory/, mole: /Morris/ }[G.quest.now().d.bad]; if (main()) return press(main()); return press($$('.opt', app).find(o => b.test(o.textContent))); }
    if (id === 'cash' && n === 'plan') { if (main()) return press(main()); return press($(`.calr[data-d="${G.cashRun(G.quest.now().d, { tyres: 1, rent: 2, parts: 4, hotel: 5 }).red}"]`, app)); }
    if (id === 'cash' && n === 'fix') { const ways = G.cashWays(G.quest.now().d), w = ways[v % ways.length][0], k = ['tyres', 'parts', 'hotel', 'rent'].findIndex(m => st().v.at[m] !== w[m]); return press($(`[data-i="${Math.max(0, k)}"]`, app)); }
    if (id === 'cash' && n === 'move') { const ways = G.cashWays(G.quest.now().d), w = ways[v % ways.length][0], m = $('[data-m]', app).dataset.m; if (st().v.at[m] !== w[m]) { if (v % 2) await press($(`[data-m="${m}"]`, app)); await press($(`.calr[data-d="${w[m]}"]`, app)); } return press(main()); }
    if (id === 'lemon' && n === 'who') { if (main()) return press(main()); const w = { fresh: 'Parents', tap: 'Workers', range: 'Children', gate: 'Walkers', sign: 'Nobody' }[st().v.pick]; return press($$('.opt', app).find(o => o.textContent.startsWith(w))); }
    if (id === 'cafe' && n === 'price') { const i = $('input', app); i.value = +i.min + 2; i.dispatchEvent(new Event('input')); return press(main()); }
    if (id === 'lemon' && n === 'fix') { const o = lemons.slice(v % 4).concat(lemons.slice(0, v % 4)).find(k => $(`[data-k="${k}"]`, app)); return press($(`[data-k="${o}"]`, app)); }
    if (id === 'lemon' && n === 'price') { const i = $('input', app); i.value = 1.75 + .25 * ((st().tries || 0) % 2); i.dispatchEvent(new Event('input')); return press(main()); }
    if (id === 'lemon' && n === 'count' && /Try again/.test(main().textContent)) { st().tries = (st().tries || 0) + 1; return press(main()); }
    if (id === 'gap' && n === 'map') { const at = { bargain: [0, 0], crate: [1, 0], cuddle: [1, 1], royal: [2, 1], palace: [2, 2] }; for (const k of Object.keys(at)) if (!st().v.at[k]) await press($(`.cellm[data-x="${at[k][0]}"][data-y="${at[k][1]}"]`, app)); await press(main()); return main() && !main().disabled ? press(main()) : 0; }
    if (id === 'gap' && n === 'gap') { if (main()) return press(main()); await press($(v % 2 ? '.cellm[data-x="0"][data-y="1"]' : '.cellm[data-x="1"][data-y="2"]', app)); return press(main()); }
    const live = $$('.opt', app).filter(o => !o.disabled && o.getAttribute('aria-pressed') !== 'true');
    const off = R && $$('.opt.sel', app).find(o => !o.disabled && !R.test(o.textContent.trim())); if (off) return press(off);
    if (R && live.length && !(main() && !main().disabled && /\w/.test(main().textContent) && n !== 'ask')) { const o = live.find(x => R.test(x.textContent.trim())); if (o) return press(o); }
    if (main() && !main().disabled) return press(main());
    await zz(20); if (!main() || main().disabled) { for (let i = 0; i < 60 && (!main() || main().disabled); i++) await zz(10); if (!main() || main().disabled) throw new Error('stuck at ' + n); }
  };
  /* everything that can be tapped now */
  const moves = () => { const L = $$('.opt,.hot:not(.got),.cellm,.evc.mv,.calr.can,.altb', app).filter(e => !e.disabled && e.offsetParent); if (id === 'cash' && node() === 'plan' && !main()) L.push(...$$('.calr:not(.no)', app)); if (main() && !main().disabled) L.push(main()); if ($('input[type=range]', app)) L.push($('input[type=range]', app)); return L; };
  const name = e => `${node()} · ${(e.dataset.k || e.dataset.id || (e.classList.contains('cellm') ? e.getAttribute('aria-label') : '') || (e.classList.contains('calr') ? 'day' : '') || e.textContent || e.type).trim().replace(/[\d£.,]+/g, '#').slice(0, 44)}`;
  const tap = async pick => {
    if (node() === 'exam' && !(main() && /Finish/.test(main().textContent))) { const s = G.now.s; await bot.P[s.type](s, Math.random() < .5); return look(); }
    if ($('.pad', app)) { if (mode === 'random' || (mode === 'every' && Math.random() < .3)) { await type(Math.ceil(Math.random() * 99)); return press(main()); } await type(G.quest.now().want); return press(main()); }
    let L = moves(); for (let i = 0; i < 80 && !L.length; i++) { await zz(10); L = moves(); } if (!L.length) { errs.push(`${node()}: nothing left to tap`); throw new Error('stuck'); }
    L.forEach(e => { offered[name(e)] = 1; }); if (mode === 'every' && node() && L.every(e => picked[name(e)]) && Math.random() < .8) return smart(Math.floor(Math.random() * 12)); const e = pick(L); picked[name(e)] = 1; if (e.type === 'range') { const k = Math.floor(Math.random() * ((e.max - e.min) / e.step + 1)); e.value = +e.min + k * e.step; e.dispatchEvent(new Event('input')); return look(); } return press(e);
  };
  let wins = 0, done = 0; const ends = {}, exams = {};
  for (let s = from; s < from + SEEDS; s++) {
    T().q[id] = { n: 'start', seed: 1000 + s * 7, v: {}, slips: 0 }; G.S.jar = 10; delete T().won[id]; T().later = []; G.quest.open(id); let g = 0; const at0 = new Set(); await look();
    try {
      for (;;) {
        if (++g > (mode === 'every' ? 600 : 100)) { if (mode === 'random') break; throw new Error('never finished, at ' + node()); }
        const n = node(); if (mode === 'random' && (n === 'exam' || n === 'shaky')) { if (n === 'exam') wins++; done++; break; }
        if (n === 'end') { exams[st().ex] = 1; ends[st().k] = (ends[st().k] || 0) + 1; if (st().paid !== 120) errs.push('paid ' + st().paid); if (!T().won[id]) errs.push('not saved as won'); break; }
        /* leave and come back sometimes: same screen, nothing lost */
        if (mode === 'every' && Math.random() < .08) { const was = JSON.stringify(st()); G.quest.open(id); if (node() !== n || JSON.stringify(st().v) !== JSON.stringify(JSON.parse(was).v)) errs.push(`${n}: coming back changed something`); }
        if (mode === 'solve') await smart(s); else await tap(L => { const w = L.map(e => mode === 'every' ? (picked[name(e)] ? 1 : 12) * (e === main() ? 2 : 1) : e === main() ? 2 : 1); let r = Math.random() * w.reduce((a, b) => a + b, 0); return L[w.findIndex(x => (r -= x) < 0)]; });
        if (mode === 'every' && n === 'shaky' && !st()) { G.quest.open(id); }
      }
      if (mode === 'solve' && st().slips > 0 && !(id === 'lemon')) errs.push(`seed ${s}: the sensible way counted ${st().slips} wrong choices`);
      if (mode !== 'random') { done++; await press(main()); if (st()) errs.push('the quest was not put away'); if (!$('.town', app)) errs.push('did not go back to the street'); }
    } catch (e) { errs.push(`seed ${s}, at ${node()}: ${e.message} ${/null|undefined/.test(e.message) ? (e.stack || '').split('\n').slice(1, 4).join(' ') : ''}`); if (errs.length > 6) break; }
  }
  return { checked, id, done, wins, screens, errs: [...new Set(errs.concat(bot.errs))], found: Object.values(found), missed: Object.keys(offered).filter(k => !picked[k]), tried: Object.keys(picked).length, ends, exams: Object.keys(exams), limit: q.limit };
};
(async () => {
  const [w, h] = SIZE[size], root = path.join(__dirname, '..'), b = await chromium.launch(); let bad = 0; const found = [], jobs = [];
  const open = async () => { const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: process.env.LOOK === 'dark' ? 'dark' : 'light' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push('CRASH ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim())); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    if (process.env.LOOK) await p.addInitScript(l => localStorage.setItem('rainy-day-look', l), process.env.LOOK); await p.goto('file://' + root + '/index.html'); for (const f of ['bot.js', 'audit.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); return [c, p, errs]; };
  const [c0, p0] = await open(), ids = (await p0.evaluate(() => G.QUESTS.map(q => q.id))).filter(i => !want.length || want.includes(i)); await c0.close();
  const out = await Promise.all(ids.map(async id => { const [c, p, errs] = await open(), r = await p.evaluate(inPage, [id, mode, 0, SEEDS]); r.errs = r.errs.concat([...new Set(errs)]); await c.close(); return r; }));
  out.forEach(r => { found.push(...r.found); if (mode === 'random' && r.wins / SEEDS > .2) r.errs.push('random taps win too often'); if (r.errs.length) bad++;
    console.log(`${r.errs.length ? 'PROBLEM' : 'ok'} ${r.id}: ` + (mode === 'random' ? `random taps finished ${(100 * r.wins / SEEDS).toFixed(0)}% of ${SEEDS} tries` : `${r.done} of ${SEEDS} finished, ${r.screens} screens, ${r.checked} sums checked again${mode === 'every' ? `, ${r.tried} different taps` : ''}, endings ${JSON.stringify(r.ends)}, exam questions ${r.exams.join(' ')}`)); r.errs.slice(0, 8).forEach(e => console.log('    ' + e)); if (mode === 'every' && r.missed.length) console.log('    not tried: ' + r.missed.slice(0, 12).join(' | ')); });
  const by = {}; found.forEach(f => { (by[f.kind] = by[f.kind] || []).push(f); });
  Object.keys(by).forEach(k => { const l = by[k].sort((x, y) => y.n - x.n), max = +(process.env.MAX || 14); console.log(`\n${k}: ${l.length}`); l.slice(0, max).forEach(f => console.log(`  [${f.tag}] ${f.msg}`.slice(0, 330))); });
  await b.close(); process.exit(bad ? 1 : 0);
})();
