/* Watches every scene where you see the day happen, at its real speed: customers, money, Dot's jar, the loan.
   node tests/live.js [phone|small|ipad|laptop|wide] [0/3]     Each one is watched to the end, skipped halfway, and left halfway. */
const { chromium } = require('playwright'), path = require('path');
const SIZE = { phone: [390, 664], small: [375, 553], ipad: [820, 1106], laptop: [1440, 789], wide: [750, 342] }, size = process.argv[2] || 'phone', [w, h] = SIZE[size], [part, of] = (process.argv[3] || '0/1').split('/').map(Number);
const L = [
  ['cafe', 'day', { plan: 'more' }], ['cafe', 'day', { plan: 'price', np: 6 }], ['cafe', 'day', { plan: 'slice' }], ['cafe', 'day', { plan: 'stop' }], ['cash', 'week', {}], ['cash', 'week', 'win'],
  ['loan', 'later', { who: 'rabbit' }], ['loan', 'later', { who: 'mole' }], ['loan', 'done', { k: 'part', r: 'pye' }],
  ['lemon', 'open', { up: { fresh: 1, tap: 1, gate: 1, range: 1 }, day: 1, tin: 14, f: 1.25, p: 2, sold: [], low: 0 }], ['lemon', 'open', { up: {}, day: 3, tin: 14, f: 1.25, p: 3, sold: [], low: 0 }],
  ['gap', 'open', { g: 'home', p: 9 }], ['gap', 'open', { g: 'gift', p: 18 }], ['survey', 'sell', { pro: 'cape', a: 120, k: 'test', make: 20 }], ['survey', 'sell', { pro: 'big', a: 120, k: 'batch', make: 60 }]
];

const inPage = async ([q, n, v]) => {
  const $ = G.$, app = document.getElementById('app'), zz = ms => new Promise(r => setTimeout(r, ms)), out = [];
  G.S.started = true; G.S.town.seen = { map: 1, film: 1 }; G.S.jar = 100;
  const open = () => {
    const run = G.S.town.q[q] = { n, seed: 77, v: {}, slips: 0 };
    if (v === 'win') { G.quest.open(q); run.v.at = G.cashWays(G.quest.now().d)[0][0]; } else run.v = JSON.parse(JSON.stringify(v));
    G.quest.open(q);
  };
  const main = () => $('.foot .btn.main', app), skip = () => main() && main().classList.contains('skip'), box = () => $('.lv[data-end]', app), end = () => (box() ? box().dataset.end : ''), word = () => $('.panel', app).innerText.replace(/\s+/g, ' ');
  const over = async most => { const t = performance.now(); while (performance.now() - t < most && !(main() && !skip())) await zz(60); return performance.now() - t; };

  /* watched to the end */
  open(); if (!skip()) out.push('no Skip button');
  let frames = 0, on = true, off = 0; const tick = () => { frames++; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  const eye = setInterval(() => G.$$('.lvf,.lvb,.lvt', app).forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.left < -2 || r.right > innerWidth + 2)) off++; }), 120);
  const ms = await over(26000); clearInterval(eye); on = false;
  if (!main() || skip()) out.push('it never ends');
  const a = end(), aw = word(), as = G.S.town.q[q].slips;
  if (off) out.push(`words off the screen ${off} times`);
  if (box() && G.$$('.lvi:not(.stay)', box()).length) out.push('people left standing about');

  /* skipped: the same end */
  open(); await zz(900); main().click(); await over(4000);
  if (end() !== a || word() !== aw) out.push(`skipping ends differently: ${end()}, not ${a}`);
  if (G.S.town.q[q].slips !== as) out.push('skipping counts mistakes differently');

  /* left halfway: nothing carries on behind your back */
  open(); await zz(700); const before = JSON.stringify(G.S.town.q[q]), jar = G.S.jar; $('[data-a=home]', app).click(); await zz(2500);
  if (JSON.stringify(G.S.town.q[q]) !== before || G.S.jar !== jar || !$('.town', app)) out.push('something changed after leaving');
  G.quest.open(q); if (!skip()) out.push('it does not start again when you come back');
  return { out, ms, a, fps: Math.round(frames / ms * 1000) };
};

(async () => {
  const b = await chromium.launch(), jobs = L.filter((_, i) => i % of === part); let bad = 0;
  const one = async job => {
    const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push('CRASH ' + e.message));
    if (process.env.LOOK) await p.addInitScript(l => localStorage.setItem('rainy-day-look', l), process.env.LOOK);
    await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
    const r = await p.evaluate(inPage, job).catch(e => ({ out: ['STOPPED ' + e.message.split('\n')[0]], ms: 0 })); r.out.push(...errs); await c.close(); if (r.out.length) bad++;
    const v = job[2], name = typeof v === 'string' ? v : v.plan || v.who || v.k || v.g || '';
    console.log(`${r.out.length ? 'PROBLEM' : 'ok'} ${job[0]} ${job[1]} ${name}: ${(r.ms / 1000).toFixed(1)} seconds, ends at ${r.a}, ${r.fps} pictures a second`); r.out.forEach(x => console.log('    ' + x));
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(jobs.shift()); }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
