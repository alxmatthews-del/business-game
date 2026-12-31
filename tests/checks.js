/* Checks that do not need the whole game to be played. Run: node tests/checks.js
   1. Every calculation is worked out again here, a different way, and compared with the game's answer.
   2. Closing halfway and reopening, save codes, damaged saves and old saves.
   3. Each round has all its parts, and no activity comes twice in a row.
   4. Words used before they are explained (a list to read by eye: add WORDS=1).
   To go faster, run the three parts side by side: PART=sums, PART=save and PART=shape. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os');
const root = path.join(__dirname, '..'), url = 'file://' + root + '/index.html';

/* ---- the sums, done the long way on purpose ---- */
const add = (...a) => a.reduce((x, y) => x + Math.round(y * 100), 0) / 100;
const times = (a, n) => { let t = 0; for (let i = 0; i < n; i++) t += Math.round(a * 100); return t / 100; };
const get = (d, re) => { const x = d.filter(q => re.test(q.t)); if (x.length !== 1) throw new Error(`${x.length} labels match ${re} in ${d.map(q => q.t).join(', ')}`); return x[0].n; };
/* a part of a whole, as a percentage to 2 decimal places, by long division */
const part = (whole, bit) => { let left = bit * 100, out = 0; for (const p of [1, .1, .01, .001]) { let n = 0; while (left >= whole - 1e-9) { left -= whole; n++; } out += n * p; left *= 10; } return Math.round(out * 100 + 1e-6) / 100; };
const LONG = {
  'p2-gm': d => part(get(d, /revenue/), add(get(d, /revenue/), -get(d, /cost of sales/))),
  'p2c-arr': d => part(get(d, /cost of the machine/), get(d, /total profit/) / get(d, /^years$/)),
  'work-calc': d => { const h = get(d, /hours a week/); let t = 0; for (let i = 0; i < get(d, /part-time staff/); i++) t = add(t, times(get(d, /pay for one hour/), h)); return t; },
  'hire-calc': d => add(get(d, /^advert$/), times(get(d, /each interview/), get(d, /^interviews$/)), get(d, /^training$/)),
  'left-calc': d => part(get(d, /in total/), get(d, /who left/)),
  'pay-calc': d => { const penny = Math.round(get(d, /sales this week/) * 100), pc = get(d, /^commission$/); let n = 0; for (let i = 0; i < pc; i++) n += penny; return add(n / 10000, get(d, /weekly wage/)); },
  'c25-left': d => part(get(d, /in total/), get(d, /who left/)),
  'c25-pay': d => { const n = get(d, /hours a week/) * get(d, /riders/); return add(times(get(d, /Crumbly/), n), -times(get(d, /hour now/), n)); },
  'gp-calc': d => add(times(get(d, /^price$/), get(d, /^sold$/)), -get(d, /cost of sales/)),
  'np-calc': d => add(get(d, /sales revenue/), -get(d, /cost of sales/), -get(d, /other operating/), -get(d, /^interest$/)),
  'gm-calc': d => { const r = get(d, /sales revenue/); return part(r, r - get(d, /cost of sales/)); },
  'nm-calc': d => part(get(d, /sales revenue/), get(d, /gross profit/) - get(d, /other costs/)),
  'arr-calc': d => { let y = 0; while (y * get(d, /^years$/) < get(d, /total profit/)) y += 50; return part(get(d, /^cost$/), y); },
  'share-calc': d => part(get(d, /all sales/), get(d, /its sales/)),
  'c24-gm': d => part(get(d, /sales revenue this/), get(d, /profit this year/)),
  'c24-arr': d => part(get(d, /cost of the boxes/), get(d, /total profit/) / get(d, /^years$/)),
  pct: d => { const a = get(d, /last year|before/), ch = add(get(d, /this year|now/), -a); let n = 0; while (Math.abs(a * n / 100 - Math.abs(ch)) > 1e-9 && n < 1000) n++; return ch < 0 ? -n : n; },
  'fx-calc': d => { const each = get(d, /for each £1/), want = get(d, /price of/); let n = 0; while (Math.round(n * each * 100) < Math.round(want * 100)) n++; return n; },
  'c15-fx': d => { const each = get(d, /for each £1/), want = get(d, /price of/); let n = 0; while (Math.round(n * each * 100) < Math.round(want * 100)) n++; return n; },
  'wage-calc': d => { const h = get(d, /each week/); return add(times(get(d, /new law/), h), -times(get(d, /hour now/), h)); },
  'tariff-calc': d => { const p = Math.round(get(d, /before the tariff/) * 100), pc = get(d, /^tariff$/); let n = 0; for (let i = 0; i < 100 + pc; i++) n += p; return n / 10000; },
  'eth-calc': d => times(Math.round(get(d, /extra/) * 100), get(d, /sold/)) / 100,
  'price-calc': d => { const sum = (p, q) => { let t = 0; for (let i = 0; i < p; i++) t += q; return t; }; return sum(get(d, /price now/), get(d, /sold a week now/)) - sum(get(d, /^new price/), get(d, /at the new price/)); },
  'promo-calc': d => { let m = -get(d, /cost of the advert/); for (let i = 0; i < get(d, /extra umbrellas/); i++) m += get(d, /profit on each/); return m; },
  'c23-left': d => { const n = get(d, /pairs sold/); return times(get(d, /price of a pair/), n) - times(get(d, /to make a pair/), n); },
  'c23-waste': d => { let t = 0; for (let m = 0; m < get(d, /months/); m++) for (let i = 0; i < get(d, /thrown away a month/); i++) t += get(d, /make a pair/); return t; },
  'waste-calc': d => { const n = get(d, /umbrellas made/), pc = get(d, /are broken/); let bad = 0, left = n; while (left >= 100) { bad += pc; left -= 100; } bad += left * pc / 100; let t = 0; for (let i = 0; i < Math.round(bad); i++) t += get(d, /make each/); return t; },
  'level-calc': d => { let n = get(d, /buffer/); for (let i = 0; i < get(d, /lead time/); i++) n += get(d, /sold each week/); return n; },
  'sup-calc': d => { let n = get(d, /delivery/); for (let i = 0; i < get(d, /rolls ordered/); i++) n += get(d, /each roll/); return n; },
  'robo-calc': d => { const n = get(d, /made a month/); return times(get(d, /by hand/), n) - times(get(d, /with the robot/), n); },
  'place-calc': d => { const n = get(d, /sold online/); return times(get(d, /^price$/), n) - times(get(d, /make one/), n) - times(get(d, /post one/), n); },
  'c22-profit': d => { const n = get(d, /pots a month/); return Math.round(n * get(d, /new price/) - n * get(d, /make a pot/)); },
  'c21-cost': d => get(d, /packets/) / (1 / get(d, /extra/)),
  't1-profit': d => { const n = get(d, /cleaned/); return add(times(get(d, /price/), n), -times(get(d, /products/), n), -get(d, /fixed/)); },
  't1-be': d => { const left = add(get(d, /price/), -get(d, /products/)); let n = 0; while (n * left < get(d, /rent/)) n++; return n; },
  'x-dpcalc': d => { const a = get(d, /last year/), ch = get(d, /this year/) - a; let left = ch * 100, whole = 0, out = 0; while (left >= a) { left -= a; whole++; } out = whole; for (const p of [.1, .01]) { left *= 10; let n = 0; while (left >= a) { left -= a; n++; } out += n * p; } return Math.round(out * 100) / 100; },
  'liab-calc': d => add(get(d, /owes/), -get(d, /left in the business/)),
  'fran-royalty': d => { const penny = Math.round(get(d, /sales/) * 100), pc = get(d, /royalty/); let n = 0; for (let i = 0; i < pc; i++) n += penny; return n / 10000; },
  'plan-calc': d => add(times(get(d, /^price$/), get(d, /expects to sell/)), -get(d, /total costs/)),
  'c14-be': d => { const left = add(get(d, /price/), -get(d, /food/)); let n = 0; while (n * left < get(d, /rent/)) n++; return n; },
  'c12-pct': d => { const per = get(d, /asked/); let n = 0; while (Math.abs(n * per / 100 - get(d, /said yes/)) > 1e-9 && n < 1000) n++; return n; },
  'value-calc': d => { let n = get(d, /price/); d.filter(x => !/price/.test(x.t)).forEach(x => { n = add(n, -x.n); }); return n; },
  'interest-exam': d => { const b = get(d, /^borrowed/), back = times(get(d, /a month/), get(d, /months/)); return add(back, -b) * 100 / b; },
  'c13-be': d => { const left = get(d, /price/) - get(d, /to make one/); let n = 0; while (n * left < get(d, /parking/)) n++; return n; },
  'chart-read': d => add(get(d, /^revenue/), -get(d, /^total costs/)),
  'cash-now': d => add(get(d, /this morning/), -get(d, /paid today/)),
  'overdraft-calc': d => add(get(d, /in the bank/), -get(d, /bill to pay/)),
  revenue: d => times(get(d, /^price$/), get(d, /sold$/)),
  'total-cost': d => add(times(get(d, /to make one/), get(d, /made$/)), get(d, /rent/)),
  profit: d => { const n = get(d, /sold$/); return add(times(get(d, /^price$/), n), -times(get(d, /to make one/), n), -get(d, /rent/)); },
  'be-units': d => { const bill = get(d, /rent|bills|fixed/), left = get(d, /price/) - get(d, /to make one|ingredients|each/); let n = 0; while (n * left < bill - 1e-9) n++; return n; },
  'be-rev': d => times(get(d, /price/), get(d, /break even/)),
  mos: d => get(d, /sold|expected|expects/) - get(d, /to break even/),
  interest: d => { const b = get(d, /borrowed/), extra = add(get(d, /paid back/), -b); return extra * 100 / b; },
  'net-cash': d => add(get(d, /cash in/), -get(d, /cash out/)),
  closing: d => add(get(d, /opening/), get(d, /net cash/))
};
module.exports = { LONG, add, times, get };

(async () => {
  if (require.main !== module) return;
  const b = await chromium.launch(); let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + t); };
  /* saving is checked on real storage, like a real device: the browser's private storage can lose a save when its only tab closes */
  const dirs = [], live = [], disk = async () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'save-')), c = await chromium.launchPersistentContext(d); dirs.push(d); live.push(c); return c; };
  const open = async c => { const p = await c.newPage(); p.on('pageerror', e => { say(false, 'crash: ' + e.message); }); await p.goto(url); await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); return p; };

  const part = x => !process.env.PART || process.env.PART === x;
  /* 1. calculations */
  const c1 = await b.newContext(), p1 = await open(c1);
  const calcs = !part('sums') ? {} : await p1.evaluate(() => { const out = {}; Object.keys(G.skills).forEach(id => { const k = G.skills[id]; for (let i = 1; i <= 250; i++) { const s = k.make(G.rng(i * 7919), {}); if (s.type !== 'calc') return; (out[id] = out[id] || []).push({ as: k.as || id, d: s.data.map(x => ({ t: x.t, n: x.n, v: x.v })), ans: s.ans, tol: s.tol || .005, unit: s.unit, m: (s.mistakes || []).filter(Boolean).map(x => x.v), help: s.help && s.help[s.help.length - 1].ans, long: s.long }); } }); return out; });
  let sums = 0; const missing = []; if (part('sums')) {
  for (const id of Object.keys(calcs)) { const L = LONG[id] || LONG[calcs[id][0].as]; let w = 0, eg = ''; for (const s of calcs[id]) { let v; if (s.long !== undefined) v = s.long; else if (!L) { missing.push(id); break; } else try { v = L(s.d); } catch (e) { w++; eg = e.message; continue; } sums++; if (Math.abs(v - s.ans) > s.tol + 1e-6) { w++; eg = `${JSON.stringify(s.d)} game says ${s.ans}, long way says ${v}`; } if (s.help !== undefined && s.help !== null && Math.abs(s.help - s.ans) > s.tol + 1e-6) { w++; eg = `help ends on ${s.help}, answer is ${s.ans}`; } s.d.forEach(q => { const shown = parseFloat(String(q.v).replace(/[£,%()]/g, '').replace('−', '-')); if (Math.abs(shown - q.n) > .0051) { w++; eg = `label shows ${q.v} but the game uses ${q.n}`; } }); } if (w) say(false, `${id}: ${w} wrong. ${eg}`); }
  say(!missing.length, `${sums} calculations checked against a separate method${missing.length ? '. No separate method for: ' + missing.join(', ') : ''}`);

  }

  /* 2. saving */
  if (part('save')) {
  const c2 = await disk(); let p = await open(c2);
  const nights = await p.evaluate(() => [].concat(...G.TOPICS.filter(t => G.topics[t.id]).map(t => G.nightsOf(t.id).map(n => n.id))));
  const some = nights.filter((_, i) => i % Math.max(1, Math.floor(nights.length / 8)) === 0).slice(0, 9).concat('x-discuss1', 'x-justify2', 'x-evaluate2', '2.3.2a', '2.3.4', 'case-2.3').filter((x, i, a) => a.indexOf(x) === i); let same = 0;
  const now = q => q.evaluate(() => JSON.stringify([G.S.cur && G.S.cur.at, G.now && G.now.s, document.querySelector('.in').innerText]));
  const halfway = async (id, c) => {
    let p = c === c2 ? p0 : await open(c);
    await p.evaluate(async id => { G.S.set.calm = true; G.S.started = true; G.start(id); const half = Math.floor(G.S.cur.q.length / 2); let g = 0; while (G.S.cur.at < half && g++ < 60) await bot.step({}); }, id);
    const before = await now(p), jar = await p.evaluate(() => G.S.jar); await p.close(); p = await open(c);
    const home = await p.evaluate(() => document.querySelector('.nextup').textContent); await p.evaluate(() => G.play()); const after = await now(p), jar2 = await p.evaluate(() => G.S.jar);
    if (before === after && jar === jar2 && /Carry on/.test(home)) same++; else say(false, `${id}: reopened in a different place\n     ${before.slice(0, 200)}\n     ${after.slice(0, 200)}`);
    const done = await p.evaluate(async id => { await bot.finish({}); const d = !!G.S.done[id]; document.querySelector('[data-a=stop]').click(); return d && !G.S.cur; }, id); if (!done) say(false, id + ' could not be finished after reopening');
  };
  const p0 = p, line = some.slice(); await Promise.all([c2, await disk(), await disk()].map(async c => { let first = c === c2; while (line.length) { const id = line.shift(); if (first) { first = false; await halfway(id, c); } else { const q = await disk(); await halfway(id, q); await q.close(); } } }));
  p = await open(c2);
  say(same === some.length, `${same} of ${some.length} rounds reopened exactly where they were left, with the same numbers`);
  const code = await p.evaluate(() => G.exportCode()), was = await p.evaluate(() => JSON.stringify(G.S));
  const c3 = await disk(), p3 = await open(c3);
  say(await p3.evaluate(([c, was]) => G.importCode('  ' + c.slice(0, 40) + '\n ' + c.slice(40)) && JSON.stringify(G.S) === was, [code, was]), 'a save code moves everything to a new device');
  say(await p3.evaluate(c => !G.importCode(c.slice(0, -5)) && !G.importCode('hello'), code), 'half a save code is refused and nothing is lost');
  await p3.evaluate(() => { localStorage.setItem('rainy-day-money', '{broken'); }); const p4 = await open(c3);
  say(await p4.evaluate(was => JSON.stringify(G.S.done) === JSON.stringify(JSON.parse(was).done), was), 'a damaged save is rescued from the second copy');
  /* a save made by an older version: missing new parts, and halfway through a step that no longer exists */
  await p4.evaluate(id => { const o = { v: 1, started: true, name: 'Old Stall', jar: 77, done: { [id]: { n: 2, day: 5 }, 'gone-night': { n: 1 } }, skills: { revenue: { r: 3, w: 1, due: [1] }, 'gone-skill': { r: 1, w: 0, due: [2] } }, mock: { '1.3': false }, cur: { n: id, at: 3, sub: { p: 1, i: 4 }, earned: 6, q: [{ k: 'problem1', seed: 1 }, { k: 'old-step', seed: 2 }, { q: 'gone-skill', seed: 4, why: 'retry' }, { k: 'also-gone', seed: 3 }, { k: 'prove1', seed: 5 }, { v: 'pay' }] } }; const t = JSON.stringify(o); localStorage.setItem('rainy-day-money', t); localStorage.setItem('rainy-day-money-copy', t); }, nights[1] || nights[0]);
  const p5 = await open(c3);
  say(await p5.evaluate(async id => { const s = G.S; if (!(s.jar === 77 && s.name === 'Old Stall' && s.done[id].n === 2 && s.done['gone-night'] && s.mock['1.3'] === false && s.mock['1.1'] === true && s.set.sound === false)) return false; G.play(); if (!document.querySelector('.play')) return false; G.S.set.calm = true; await bot.finish({}); return !!G.S.cur.paid && !bot.errs.length; }, nights[1] || nights[0]), 'an old save keeps its progress after an update, even halfway through a round that changed');
  /* regular customers come back after 1, 3 and 7 days */
  const c6 = await disk(), p6 = await open(c6);
  say(await p6.evaluate(async id => {
    G.S.set.calm = true; G.S.started = true; const n = G.nights[id]; await bot.play(id, {}); document.querySelector('[data-a=stop]').click(); if (G.due().length) return 'due too soon';
    const res = []; for (const d of [1, 3, 7]) { G.dayShift = d; if (!G.due().length) return `nothing due after ${d} days`; G.S.lastWasVisit = false; if (G.pick().go !== 'visit') return 'visit not picked'; G.play(); if (G.S.cur.n !== 'visit') return 'visit did not start'; await bot.finish({}); document.querySelector('[data-a=stop]').click(); res.push(G.due().length); } return bot.errs.length ? bot.errs.join('; ') : true;
  }, nights[0]) === true, 'regular customers come back after 1, 3 and 7 days');
  say(await p6.evaluate(async () => { G.dayShift = 400; Object.keys(G.S.skills).forEach(k => { G.S.skills[k].due = []; }); const m = G.mixSkills(); if (!m.length) return false; G.visit(m, true); const j = G.S.jar; await bot.finish({}); return G.S.jar - j <= m.length + 4 && !bot.errs.length; }), 'easy repeats earn very little');
  say(await p6.evaluate(() => { const ids = G.TOPICS.filter(t => G.topics[t.id]).map(t => t.id), keep = Object.assign({}, G.S.mock); G.S.cur = null; G.S.done = {}; Object.keys(G.S.skills).forEach(k => { G.S.skills[k].due = []; }); let ok = true; ids.forEach(on => { ids.forEach(i => { G.S.mock[i] = i === on; }); const q = G.pick(); if (!(q.go === 'night' && G.nights[q.id].topic === on)) ok = false; }); G.S.mock = keep; return ok; }), 'Play only picks topics that are switched on');

  }

  /* 3. shape of every round */
  if (part('shape')) {
  const shape = await p1.evaluate(() => {
    const out = [], ALL = [].concat(...Object.keys(G.topics).map(t => G.nightsOf(t)));
    /* every picture must be a drawing that exists */
    const look = (o, at, d) => { if (!o || typeof o !== 'object' || d > 9) return; if (typeof o.a === 'string' && !G.A[o.a] && !('sum' in o) && at !== 'eq') out.push(`${at}: no drawing called ${o.a}`); Object.keys(o).forEach(k => look(o[k], at, d + 1)); };
    ALL.forEach(n => { look(n.steps, n.id, 0); look(n.ways, n.id + ' ways', 0); }); Object.keys(G.skills).forEach(k => { for (let i = 1; i < 9; i++) look(G.skills[k].make(G.rng(i * 7), {}), k, 0); });
    ALL.forEach(n => {
      const kind = s => { const o = s.q && !s.type ? G.skills[s.q].make(G.rng(5), {}) : s.type ? s : s.make(G.rng(5), {}); return o.type + (o.grow || o.move ? ' with a slider' : ''); }, ph = s => s.ph || 'learn';
      const ls = n.steps.filter(s => ph(s) === 'learn' && !(n.isCase)), pr = n.steps.filter(s => ph(s) === 'prove' && !['talk', 'read', 'versus'].includes(s.type)), pl = n.steps.filter(s => ph(s) === 'play');
      n.steps.forEach((s, i) => { if (s.q && !s.type && !G.skills[s.q]) out.push(`${n.id}: no skill called ${s.q}`); if (s.idea && !G.skills[s.idea]) out.push(`${n.id}: no idea called ${s.idea}`); if (i && kind(s) === kind(n.steps[i - 1]) && kind(s) !== 'read') out.push(`${n.id}: ${kind(s)} twice in a row (${n.steps[i - 1].key}, ${s.key})`); });
      if (!n.isCase) { if (ph(n.steps[0]) !== 'problem') out.push(`${n.id}: does not start with a problem`); if (ls.length < 4 || ls.length > 9) out.push(`${n.id}: ${ls.length} learn steps`); if (!pl.length) out.push(`${n.id}: no game`); if (pr.length < 4 || pr.length > 6) out.push(`${n.id}: ${pr.length} questions`); }
      if (!(n.ways || []).length) out.push(`${n.id}: no other explanations`); if (!n.pay || !n.pay.up || !n.pay.line) out.push(`${n.id}: no payday`);
      (n.recall || []).forEach(k => { if (!G.skills[k]) out.push(`${n.id}: comes back later, but no skill called ${k}`); });
      (n.ways || []).forEach((w, i) => (w.for || []).forEach(k => { if (!G.skills[k]) out.push(`${n.id}: way ${i} is for a missing skill ${k}`); }));
    });
    Object.keys(G.topics).forEach(t => G.topics[t].rounds.forEach(r => { const w = [].concat(...(r.nights || [r]).map(n => n.ways || [])); if (w.length < 2) out.push(`${r.id}: only ${w.length} other explanations`); }));
    const used = new Set(); ALL.forEach(n => { n.steps.forEach(s => { if (s.q && !s.type) used.add(s.q); }); (n.recall || []).forEach(k => used.add(k)); }); Object.keys(G.skills).forEach(k => { const id = G.skills[k].as || k; if (!ALL.some(n => n.topic === G.skills[id].topic && (n.ways || []).some(w => (w.for || []).includes(id)))) out.push(`skill ${k} has no other explanation`); if (!used.has(k)) out.push(`skill ${k} is never asked`); });
    /* exam break-even answers are always whole numbers */
    ['be-units', 'be-exam', 'loc-be', 'c13-be', 'c14-be', 't1-be'].forEach(id => { for (let i = 1; i <= 150; i++) { const d = G.skills[id].make(G.rng(i * 7), {}).data, n = re => (d.find(q => re.test(q.t)) || {}).n, x = n(/rent|bills|fixed|parking/) / (n(/price/) - n(/to make one|ingredients|products|food|each/)); if (Math.abs(x - Math.round(x)) > 1e-9 || !(x > 0)) { out.push(`${id}: breaks even at ${x}, not a whole number`); break; } } });
    (G.clash || []).forEach(k => out.push(`two topics both have a skill called ${k}`));
    return out;
  });
  { const ids = (require('fs').readFileSync(require('path').join(__dirname, '../content/answers.js'), 'utf8').match(/^    '[a-z0-9-]+':/gm) || []); ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => shape.push('two answers are both called ' + x.trim())); }
  shape.forEach(x => say(false, x)); say(!shape.length, 'every round has a problem, short steps, a game, questions, other explanations and a payday');

  /* 4. words before they are explained */
  const early = await p1.evaluate(() => {
    const EVERY = ['price', 'cash', 'loan', 'share', 'quantity', 'key word', 'interest', 'aim'], out = [];
    const texts = o => { const a = []; const go = (x, d) => { if (d > 7 || x === null || x === undefined) return; if (typeof x === 'string') a.push(x); else if (typeof x === 'object') Object.keys(x).forEach(k => { if (!['type', 'a', 'id', 'ph', 'f', 'k', 'q', 'bin', 'idea', 'cmd', 'key', 'c', 'm', 'umb', 'fx', 'arm', 'anchor'].includes(k)) go(x[k], d + 1); }); }; go(o, 0); return a.join(' • '); };
    Object.keys(G.topics).forEach(t => { const seen = {}, terms = Object.keys(G.words).filter(w => !EVERY.includes(w) && !G.CMD[w[0].toUpperCase() + w.slice(1)]); G.nightsOf(t).forEach(n => n.steps.forEach(s => { let o; try { o = s.q && !s.type ? G.skills[s.q].make(G.rng(3), {}) : s.make ? s.make(G.rng(3), {}) : s; } catch (e) { return; } const x = texts(o) + (o.f && G.formulas[o.f] ? ' [[' + G.formulas[o.f].name + ']]' : ''); terms.forEach(w => { if (seen[w]) return; const re = new RegExp('(^|[^a-z])' + w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '(e?s)?([^a-z]|$)', 'i'); if (!re.test(x)) return; seen[w] = 1; const tap = new RegExp('\\[\\[([^\\]]*\\|)?' + w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&') + '(e?s)?\\]\\]', 'i'); if (!tap.test(x)) { const i = x.search(re); out.push(`${n.id}/${s.key}: “${w}” … ${x.slice(Math.max(0, i - 30), i + 50).replace(/\n/g, ' ')}`); } }); })); });
    return out;
  });
  console.log(`note ${early.length} exam words first appear without a tap-for-meaning${process.env.WORDS ? '' : ' (WORDS=1 lists them)'}`); if (process.env.WORDS) early.filter(x => !process.env.IN || x.startsWith(process.env.IN)).forEach(x => console.log('     ' + x));
  }
  await b.close(); await Promise.all(live.map(c => c.close().catch(() => 0))); dirs.forEach(d => fs.rmSync(d, { recursive: true, force: true, maxRetries: 3 })); console.log(bad ? `\n${bad} problems` : '\nAll good'); process.exit(bad ? 1 : 0);
})();
