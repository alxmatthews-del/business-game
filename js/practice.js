/* Topic Practice: pick a topic, pick the marks, and exam questions appear. No clock, lots of help.
   Real questions are read from the papers added on this device (js/papers.js). New ones are written for this game.
   The save only keeps question numbers, marks and what YOU wrote: never any words from a paper. */
(function () {
  const G = window.G, { h, $, $$, T, esc, gbp } = G, say = G.sayHTML, P = G.papers, app = document.getElementById('app');
  const S = () => G.S.prac, TOP = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3', '2.4', '2.5'];
  const NAME = { W: 'Multiple choice', X: 'Explain', D: 'Discuss', O: 'Outline', A: 'Analyse', S: 'State', G: 'Give', F: 'Define', I: 'Identify', C: 'Calculate', T: 'Complete the table', J: 'Justify', E: 'Evaluate' }, CODE = {}; Object.keys(NAME).forEach(k => { CODE[NAME[k]] = k; }); CODE.Complete = 'T';
  const FULL = { X: 'Explain', D: 'Discuss', O: 'Outline', A: 'Analyse', S: 'State', J: 'Justify', E: 'Evaluate' };
  G.QNAME = NAME;

  /* ---------------- one shape for every question, real or new ---------------- */
  const nightOf = {}, case1 = { c11: 'case-1.1', c12: 'case-1.2', c13: 'case-1.3', c14: 'case-1.4', c15: 'case-1.5', c21: 'case-2.1', c22: 'case-2.2', c23: 'case-2.3', c24: 'case-2.4', c25: 'case-2.5' };
  const ntTopic = t => /^\d\.\d$/.test(t) ? t : null;
  const META = {}; let made = false;
  const build = () => {
    if (made) return; made = true;
    Object.values(G.nights).forEach(n => n.steps.forEach(s => { if (s.q && !nightOf[s.q]) nightOf[s.q] = n; }));
    Object.values(G.bank).forEach(b => { const o = (G.PASK[b.id] || []), n = nightOf[b.id], t = o[1] || (n && ntTopic(n.topic) ? [n.topic] : null); if (t) META['b:' + b.id] = { t, r: o[2] || G.PROUND[b.id] || n.id, c: CODE[b.cmd], m: b.marks }; });
    Object.keys(G.skills).forEach(k => {
      const sk = G.skills[k], n = nightOf[k], t = ntTopic(sk.topic) || (/^t1-(profit|be)$/.test(k) ? '1.3' : k === 't1-identify' ? '1.2' : /^p2c?-(gm|arr)$/.test(k) ? '2.4' : k === 'p2-beat' ? '2.2' : k === 'x-dpcalc' ? '1.5' : null); if (!t || !n) return;
      const r = k === 'p2-gm' ? '2.4.1b' : k === 'p2c-arr' ? '2.4.1c' : k === 'p2-beat' ? '2.2.5' : k === 't1-identify' ? '1.2.4' : k === 't1-profit' ? '1.3.2a' : k === 't1-be' ? '1.3.2b' : k === 'x-dpcalc' ? '1.5.4a' : G.PROUND[k] || n.id;
      if (G.PMC[k]) META['s:' + k] = { t: [t], r, c: 'W', m: /two$|-why$/.test(k) ? 2 : 1 };
      else if (k !== 'chart-read' && !/^(be-units|interest|profit)$/.test(k)) { let s; try { s = sk.make(G.rng(9), {}); } catch (e) { return; } if (s.type === 'calc') META['s:' + k] = { t: [t], r, c: 'C', m: 2 }; }
    });
    G.XQ.forEach(q => { META['n:' + q.id] = { t: q.t, r: q.r, c: q.c, m: q.m }; });
    Object.keys(G.graph.kinds).forEach(k => { META['g:' + k] = { t: G.graph.kinds[k].topics, r: '', c: 'C', m: 0, g: k !== 'avg', avg: k === 'avg', mk: k === 'map' ? [1] : /cash|avg/.test(k) ? [2] : [1, 2] }; });
    (G.MOCK ? G.MOCK.list() : []).forEach(q => { if (q.t && !q.skip) META['m:' + q.id] = { t: q.t, r: q.r, c: q.c, m: q.m, g: !!q.fig }; });
    Object.keys(G.BQ.D).forEach(k => { const x = G.BQ.D[k]; META['q:' + k] = { t: x.t, r: x.r, c: x.c, m: x.m, g: !!(x.g === undefined ? x.g = (G.BQ.make(k, 1) || {}).g : x.g), q: 1 }; });
    Object.keys(G.HSUM).forEach(k => { const x = G.HSUM[k]; META['h:' + k] = { t: x.t, r: x.r, us: x.u, c: 'C', m: 2 }; });
    tidyMeta(META); tidyMeta(realMeta);
  };
  /* smaller topics ('1.3.2') for each question. A question that covers two is in both */
  const SUBG = { be: ['1.3.2'], cash: ['1.3.3'], pie: ['1.2.4', '2.2.1'], map: ['1.2.3'], life: ['2.2.1'], stock: ['2.3.2'], fx: ['1.5.4', '2.1.3'], infl: ['1.5.4'], rate: ['1.5.4', '1.3.2'] };
  const subsOf = (id, m) => { if (m.us) return m.us; const f = G.PSUB[id]; if (f) return f.split(','); if (id[0] === 'g') return SUBG[id.slice(2)] || G.graph.subs(id.slice(2)); return Array.from(new Set((m.rs || [m.r]).map(r => r.slice(0, 5)))); };
  const tidyMeta = o => Object.keys(o).forEach(id => { const m = o[id]; m.u = subsOf(id, m); m.t = Array.from(new Set(m.t.concat(m.u.map(x => x.slice(0, 3))))); });
  const realMeta = {}, realAdd = p => Object.keys(G.PWHERE[p].qs).forEach(n => { const q = G.PWHERE[p].qs[n], hp = G.PHELP[p][n]; realMeta[`r:${p}:${n}`] = { t: Array.from(new Set(hp[0].split(',').map(x => x.trim().slice(0, 3)))), rs: hp[0].split(',').map(x => x.trim()), c: q.c, m: q.m, g: !!q.g, nb: q.nb, p, n }; }); Object.keys(G.PWHERE).forEach(realAdd);
  const has = (m, t) => !t || (t.length < 2 ? m.t.some(x => x[0] === t) : t.length > 3 ? m.u.includes(t) : m.t.includes(t)); /* t: '1.3' or '1.3.2', or '1' for all of Theme 1 */
  const meta = id => { build(); return id[0] === 'r' ? realMeta[id] : META[id]; };
  G.qMeta = meta;
  const isReal = id => id[0] === 'r', ready = id => !isReal(id) || (!realMeta[id].nb && P.has(realMeta[id].p) && !!P.cuts[realMeta[id].p].qs[realMeta[id].n]);
  const wantsAvg = id => { if (!isReal(id)) return !!META[id].avg; const m = realMeta[id]; return m.c === 'C' && P.has(m.p) && /\b(average|mean)\b/i.test(P.cuts[m.p].qs[m.n].q); };
  const FILT = { mix: () => true, graph: m => m.g, gc0: (m, id) => id[0] === 'q', gc1: (m, id) => id[0] === 'q' && level(id) === 1, gc2: (m, id) => id[0] === 'q' && level(id) === 2, gc3: (m, id) => id[0] === 'q' && level(id) === 3, gc4: (m, id) => id[0] === 'q' && level(id) === 4, calc: m => m.mk ? m.mk.includes(2) : m.c === 'C' || m.c === 'T', dgi: m => /[FGI]/.test(m.c) && m.m === 1 && !m.g, avg: (m, id) => wantsAvg(id) };
  const fits = (id, t, f) => { const m = meta(id); if (t ? !has(m, t) : !m.t.some(x => TOP.includes(x))) return false; if (FILT[f]) return !!FILT[f](m, id); return m.mk ? m.mk.includes(+f) : m.m === +f; };
  /* how hard a question is: 1 easy, 2 medium, 3 hard, 4 catch me out. Mine are set by hand, the rest by what they ask me to do */
  const LONG = /^(pro|upc|ip|beg|add|fcb|arr|pfr|ncf)$/, HARDS = /^(profit-exam|interest-exam|t1-profit|place-calc|price-calc|c13-interest|x-dpcalc)$/, XL = {};
  const level = id => {
    const m = meta(id), k = id.slice(2); if (!m) return 2; if (G.LV[id]) return G.LV[id]; if (id[0] === 'q') return G.BQ.D[k].lv; if (id[0] === 'h') return 3; if (id[0] === 'n') { if (!XL.on) { XL.on = 1; G.XQ.forEach(x => { if (x.lv) XL[x.id] = x.lv; }); } if (XL[k]) return XL[k]; }
    if (/[AJE]/.test(m.c)) return 3; if (m.c === 'C' && (HARDS.test(k) || isReal(id) && LONG.test(((G.teachData(id) || {}).c || [''])[0]))) return 3; return m.m === 1 ? 1 : 2;
  };
  const DIF = [[1, 'Easy'], [2, 'Medium'], [3, 'Hard'], [4, 'Catch me out']];
  const allIds = () => { build(); return Object.keys(realMeta).concat(Object.keys(META)); };
  /* the same paper in two layouts is only asked once */
  const once = id => !isReal(id) || !P.sameAs || !P.sameAs(realMeta[id].p);
  const pool = (t, f, src, dif) => allIds().filter(id => (!dif || !dif.length || dif.includes(level(id))) && ready(id) && once(id) && (src === 'real' ? isReal(id) : src === 'new' ? !isReal(id) : true) && fits(id, t, f));
  /* a paper was added, changed or taken away while the game is open */
  const realNow = p => { Object.keys(realMeta).filter(id => realMeta[id].p === p).forEach(id => delete realMeta[id]); if (!G.PWHERE[p]) return; realAdd(p); Object.keys(realMeta).filter(id => realMeta[id].p === p).forEach(id => { const m = realMeta[id]; m.u = subsOf(id, m); m.t = Array.from(new Set(m.t.concat(m.u.map(x => x.slice(0, 3))))); }); };
  P.realReady = () => Object.keys(realMeta).filter(id => ready(id) && once(id));
  G.prac = { realNow, level, pool, meta, fits, allIds, ready };

  /* the invented case studies are in content/stories.js. The page that shows them is js/book.js */
  const story = id => /^(State|Outline|Analyse|Justify|Evaluate)$/.test((G.bank[id] || {}).cmd || 'State') ? G.book.story(G.book.keyOf(id)) : null;

  const secOf = n => +n[0] >= 7 ? 'C' : +n[0] >= 4 ? 'B' : 'A';
  const paperName = p => P.name(p);
  /* seed only matters for questions with new numbers or shuffled options */
  /* a direct question ("How much did he have to pay?") turned into exam wording ("Calculate how much he had to pay.") */
  const PAST = { make: 'made', have: 'had', spend: 'spent', change: 'changed', cost: 'cost', pay: 'paid', sell: 'sold', go: 'went' }, NOW = v => v === 'have' ? 'has' : v + 's';
  const SUMQ = [[/^How much more is (.+?) worth/, 'Calculate how much more $1 is worth'], [/^How much money did customers pay/, 'Calculate how much money customers paid'], [/^How much money must customers pay/, 'Calculate how much money customers must pay'], [/^How much is the royalty/, 'Calculate the royalty'], [/^How much money do you have/, 'Calculate how much money you have'],
    [/^(How (?:much|many)(?: \S+)*?) (must|would|could|should|will|is|are) (.+?) (sell|clean|lose|have|cost|fall|save|pay|paying|get|need|spend)\b/, (m, a, v, who, w) => `Calculate h${a.slice(1)} ${who} ${v} ${w}`],
    [/^(How (?:much|many)(?: \S+)*?) did (.+?) (make|have|spend|change|cost|pay|sell|go)\b/, (m, a, who, w) => `Calculate h${a.slice(1)} ${who} ${PAST[w]}`], [/^(How (?:much|many)(?: \S+)*?) does (.+?) (make|have|spend|change|cost|pay|sell)\b/, (m, a, who, w) => `Calculate h${a.slice(1)} ${who} ${NOW(w)}`],
    [/^By what percentage did sales go up/, 'Calculate the percentage increase in sales'], [/^What(?:’s| is| was| were| are|’re) /, 'Calculate '], [/^What percentage /, 'Calculate what percentage ']];
  G.examAsk = t => { t = G.plain(t); const r = SUMQ.find(x => x[0].test(t)); return (r ? t.replace(r[0], r[1]) : t).replace(/\?/, '.').replace(/\.\.$/, '.'); };
  G.question = function (id, seed) {
    const m = meta(id); if (!m) return null; const kind = id[0], key = id.slice(2);
    let q = { id, t: m.t, u: m.u, r: m.r, c: m.c, m: m.m, real: isReal(id), stem: [], figs: [] };
    if (kind === 'r') {
      if (!ready(id)) return null; const w = G.PWHERE[m.p].qs[m.n], cut = P.cuts[m.p], c = cut.qs[m.n], hp = G.PHELP[m.p][m.n], cs = G.book.real(m.p, secOf(m.n));
      Object.assign(q, { name: `${paperName(m.p)}, question ${m.n[0]}(${m.n.slice(1)})`, stem: c.stem, q: c.q, opts: c.opts, ms: c.ms, af: c.af && cut.figs[c.af], figs: (c.f || []).map((k, i) => Object.assign({ hi: i ? null : w.h }, cut.figs[k])), ask: hp[1], start: hp[2], sent: hp[3] || [], where: hp[4], g: !!w.g });
      if (cs) q.cs = cs; const td = G.teachData(id); if (td && td.ev) q.sent = Object.keys(td.ev).map(Number);
      q.kind = c.opts && Array.isArray(c.ans) && c.ans.length === m.m ? 'mc' : m.c === 'C' && typeof c.ans === 'number' ? 'num' : m.c === 'T' && Array.isArray(c.ans) && c.ans.length === 2 ? 'two' : 'write'; q.ans = c.ans;
      if (q.kind === 'num') { const ms = c.ms.join(' | '), a = ms.match(/Answer:\s*[^\d£$€]*([£$€]?)\s*[\d ,.]+\s*(%|[a-z]+)?/) || (/Answer:/.test(ms) ? [] : (ms.match(/=\s*[£$€]?\s*\d[\d ,.]*\s[A-Za-z]+/g) || []).slice(-1).map(x => ['', (x.match(/[£$€]/) || [''])[0], x.match(/[A-Za-z]+$/)[0].toLowerCase()])[0]) || []; q.pre = a[1] || ''; q.unit = a[2] === '%' || (!a[1] && !a[2] && /percentage|per cent/i.test(c.q)) ? '%' : /^(or|of|for)$/.test(a[2] || '') ? '' : a[2] || ''; if (/(without|include|omit)\s+(the\s+)?000/i.test(ms) && q.ans % 1000 === 0) q.alt = q.ans / 1000; }
      q.odd = !!w.box || c.q.length < 12 || /[\uFFFD\uE000-\uF8FF]/.test(c.q);
    } else if (kind === 'b') {
      const b = G.bank[key]; Object.assign(q, { name: 'BizQuest question', q: `${b.cmd} ${b.q}`, kind: 'write', bank: b, ask: (G.PASK[key] || [''])[0], start: G.starterOf({ t: b.paras[0][0], k: 0, p: 0 }) + '…', model: b.paras, watch: (G.WATCH || {})[key] });
      if (/^(State|Outline|Analyse|Justify|Evaluate)$/.test(b.cmd)) { q.cs = story(key); q.sent = []; }
    } else if (kind === 'n') {
      const x = G.XQ.find(z => z.id === key); Object.assign(q, { name: 'BizQuest question', q: x.q, ask: x.ask, trap: x.trap }); if (x.opts) options(q, x.opts.map(o => ({ t: o[0], why: o[1], ok: o[2] })), seed); else Object.assign(q, { kind: 'write', good: x.good, start: x.start });
    } else if (kind === 's') {
      const s = G.skills[key].make(G.rng(seed), {}); q.name = 'BizQuest question'; if (/^c\d\d/.test(key) && s.type === 'mcq') q.cs = story(key);
      if (s.type === 'mcq') { q.q = G.plain(s.say); q.ask = ((G.PASKQ[key] || []).find(x => q.q.includes(x[0])) || [0, G.PMC[key]])[1]; q.info = s.info; q.yes = s.yes; options(q, s.opts.map(o => ({ t: G.plain(o.t), why: o.fix || '', ok: o.ok ? 1 : 0 })), seed); }
      else {
        q.kind = 'num'; q.q = G.examAsk(s.ask);
        const who = s.data.map(d => d.why).join(' '); q.stem = [G.plain(s.why)]; q.html = () => G.xtable('Information', [['What it is', 'Number']].concat(s.data.map(d => [G.cap(d.t), d.v])), null, 0); q.about = who; q.ask = `${G.plain(s.ask)} ${s.unit === '%' ? 'Your answer is a percentage (%).' : s.unit === '£' ? 'Your answer is in pounds (£).' : `Your answer is a number of ${s.unit}.`}`;
        q.unit = s.unit === '£' ? '' : s.unit || ''; q.pre = s.unit === '£' ? '£' : ''; q.ans = G.M.r2(s.ans); q.tol = s.tol; q.neg = s.ans < 0 || /minus|loss/.test(s.ask); q.wrong = (s.mistakes || []).filter(z => z && isFinite(z.v)).map(z => [z.v, G.plain(z.did), z.fix]); q.start = G.plain(s.first); q.work = (s.help || []).map(z => [z.done, z.say]); q.dp = Number.isInteger(G.M.r2(s.ans)) || q.pre === '£' && Math.abs(s.ans * 100 % 100) < 1e-6 ? 0 : 2; if (q.dp && !/decimal/.test(q.q)) q.q = q.q.replace(/^Calculate /, 'Calculate, to 2 decimal places, ').replace(/\.$/, '.'); q.end = G.plain(s.end || ''); q.help = s.help;
      }
    } else if (kind === 'h') {
      const F = G.SUMS[key], x = G.HSUM[key], g = F.gen(G.rng(seed)), L = F.lines(g.v), z = L[L.length - 1], pc = /%$/.test(z.s), mon = /£/.test(z.s);
      Object.assign(q, { name: 'BizQuest question', kind: 'num', stem: [g.stem], q: g.q, html: g.tab ? () => G.xtable('Information', g.tab, null, 0) : null, ans: z.v, pre: mon ? '£' : '', unit: pc ? '%' : mon ? '' : g.v.it || '', dp: Number.isInteger(z.v) ? 0 : 2, neg: z.v < 0, ask: x.ask, trap: x.trap, sums: [key, g.v], start: `${G.plain(L[0].e)} = …`, work: L.map(l => [`${l.e} = ${l.s}`, l.say]), wrong: F.wrong(g.v).filter(w => isFinite(w[0]) && Math.abs(w[0] - z.v) > .02) });
    } else if (kind === 'q') { Object.assign(q, G.BQ.make(key, seed), { seed }); } else if (kind === 'm') { Object.assign(q, G.MOCK.make(key), { id, name: 'BizQuest question', real: false }); if (q.optsRaw) options(q, q.optsRaw, seed); if (q.bank) { q.start = G.starterOf({ t: q.bank.paras[0][0], k: 0, p: 0 }) + '…'; } }
    else if (kind === 'g') {
      const f = S().f, tt = S().t || null, t = tt && tt.slice(0, 3), r0 = G.rng(seed), sub = z => (z.keep || z.round).slice(0, 5); let g, i = 0; do g = G.graph.make(key, Math.floor(r0.f() * 4e9), t && G.graph.kinds[key].topics.includes(t) ? t : undefined); while ((/^[12]$/.test(f) && g.marks !== +f || (f === 'calc' && g.marks !== 2) || (t && !g.topics.includes(t)) || (tt && tt.length > 3 && !SUBG[key] && sub(g) !== tt)) && ++i < 600);
      Object.assign(q, { name: 'BizQuest question', stem: g.stem, q: g.q, m: g.marks, c: g.cmd === 'Calculate' ? 'C' : g.cmd === 'Complete' ? 'T' : 'I', t: g.topics, u: SUBG[key] ? m.u.filter(x => g.topics.includes(x.slice(0, 3))) : [sub(g)], r: g.round, kind: g.kind, ans: g.ans, opts: g.opts, pre: g.pre || '', unit: g.unit || '', dp: g.dp || 0, neg: g.neg, wrong: g.wrong, work: g.work, steps: g.steps, html: g.draw, gg: 1, g: g.graph, ask: askGraph(g) });
    }
    if (q.cs && !q.real) { const w = G.WHY[id]; if (w) { q.evs = w; q.sent = Object.keys(w).map(Number); } }
    if (m.rs) q.r = m.rs.find(x => G.nights[x]) || '';
    if (q.kind === 'mc') q.pick = q.ans.length;
    return q;
  };
  const askGraph = g => g.kind === 'two' ? 'Two numbers are missing. Work out what they should be.' : g.avg ? 'Find the average. Add the numbers up, then divide by how many numbers there are.' : /percentage (in|de)crease/.test(g.q) ? 'Find how much it changed. Then work that out as a percentage of the **old** number.' : /^Identify/.test(g.q) ? 'Find it on the picture. You don’t need to do a sum.' : 'First, read the numbers you need. Then do the sum.';
  function options(q, list, seed) { const L = seed === 0 ? list : G.rng((seed || 1) + 77).shuffle(list); q.kind = 'mc'; q.opts = L.map(o => G.plain(o.t)); q.why = L.map(o => o.why); q.ans = L.map((o, i) => o.ok ? 'ABCDE'[i] : '').filter(Boolean); }

  /* ---------------- coloured words in a question ---------------- */
  const EXTRA = 'adding value|add value|value added|added value|aesthetics|function|customer needs|market research|primary|secondary|quantitative|qualitative|market map|market mapping|gap in the market|competit(?:ion|ive advantage|ive|ors?)|target market|market segment(?:ation|s|ing)?|segment(?:ation|ing)|aims?|objectives?|revenue|sales|fixed costs?|variable costs?|total costs?|costs|profit|loss|break[ -]?even|margin of safety|interest rates?|interest|net cash[ -]flow|cash[ -]?flow(?: forecast)?|cash|overdraft|trade credit|venture capital|share capital|loan capital|loan|crowdfunding|retained profit|selling assets|sources? of finance|finance|sole trader|partnership|private limited company|public limited company|plc|limited liability|unlimited liability|franchis(?:e|ee|or|ing)|location|marketing mix|promotion(?:al)?|place|price|product|business plan|stakeholders?|shareholders?|local community|pressure groups?|technology|e-commerce|social media|digital communication|payment systems|consumer law|employment law|legislation|unemployment|consumer incomes?|inflation|exchange rates?|economy|merger|takeover|organic growth|inorganic growth|growth|globalisation|imports?|exports?|tariffs?|trade blocs?|multinational|ethic(?:s|al)|environment(?:al)?|sustainable|design mix|product life cycle|extension strateg(?:y|ies)|differentiat(?:ion|e)|pricing(?: strateg(?:y|ies))?|brand(?:ing|s)?|sponsorship|product trials?|special offers|advertising|retailers?|e-tailers?|e-newsletters|viral|job production|batch production|flow production|production|productivity|automation|robots|bar gate stock graph|stock|just in time|jit|buffer stock|procurement|suppliers?|deliver(?:y|ies)|quality control|quality assurance|quality|customer service|customer engagement|post-sales service|product knowledge|sales process|efficien(?:cy|t)|entrepreneur(?:s|ial)?|risks?|rewards?|business failure|independence|unique selling point|usp|convenience|choice|enterprise|goods|services|new ideas|business ideas?|obsolete|customers?|workers|employees|staff|market share|average|percentage|premium|image|logo|phase|introduction|maturity|decline|sales volume|supply|demand|materials|machinery|website|online|app|delivery|expand|small business|new business|business';
  const CMDRE = /\b(Which (?:one|two)|Explain|Discuss|Outline|Analyse|State|Give|Define|Identify|Calculate|Complete|Justify|Evaluate|What)\b/i;
  const NUMRE = /(?:[£$€]\s?)?\d{1,3}(?:[ ,]\d{3})+(?:\.\d+)?%?|(?:[£$€]\s?)?\d+(?:\.\d+)?\s?%?/g;
  G.inkQuestion = function (t, first, main) { /* first: look for the command word here. main: the question itself, not the lines before it */
    const spots = [], put = (a, b, k) => { if (!spots.some(s => a < s[1] && b > s[0])) spots.push([a, b, k]); };
    if (first) { const m = t.match(CMDRE); if (m) put(m.index, m.index + m[0].length, 'c'); }
    let m; NUMRE.lastIndex = 0; while ((m = NUMRE.exec(t))) { const pre = t.slice(Math.max(0, m.index - 9), m.index); if (/(Figure|Table|Option|Phase|Paper|Section|Year|year) $/.test(pre) && !/%|£/.test(m[0]) || /^(19|20)\d\d$/.test(m[0].trim())) continue; const s = m[0].replace(/\s+$/, ''); put(m.index, m.index + s.length, 'n'); }
    if (main) { const re = new RegExp(`\\b(?:${EXTRA})\\b`, 'gi'), found = []; while ((m = re.exec(t))) found.push([m.index, m[0]]); const strong = found.filter(f => !/^(business|small business|new business|customers?|staff|workers|employees|place|product|price|goods|services|online|app|website)$/i.test(f[1])); (strong.length ? strong : found).slice(0, 4).forEach(f => put(f[0], f[0] + f[1].length, 't')); }
    spots.sort((a, b) => a[0] - b[0]); let out = '', at = 0; spots.forEach(s => { out += esc(t.slice(at, s[0])) + `<mark class="h-${s[2]}">${esc(t.slice(s[0], s[1]))}</mark>`; at = s[1]; }); return out + esc(t.slice(at));
  };
  G.hiKinds = html => ['c', 't', 'n'].filter(k => html.includes(`h-${k}"`));

  /* ---------------- pieces of a question on screen ---------------- */
  const md = s => T(s), marksTxt = m => `(${m} mark${m === 1 ? '' : 's'})`;
  const figHTML = (f, hi) => `<button type="button" class="xfig" data-zoom="1" aria-label="Make it bigger"><span class="xin"><img src="${f.d}" class="cut" alt="A graph or table from your paper">${hi && f.hi ? f.hi.map(b => `<i class="xhi" style="left:${((b[0] - f.x) / f.w * 100).toFixed(1)}%;top:${((b[1] - f.y) / f.h * 100).toFixed(1)}%;width:${((b[2] - b[0]) / f.w * 100).toFixed(1)}%;height:${((b[3] - b[1]) / f.h * 100).toFixed(1)}%"></i>`).join('') : ''}</span><small>Tap to zoom</small></button>`;
  const pics = (q, st, hi) => (q.html ? `<div class="xg">${q.html(st || 0)}</div>` : '') + (q.info ? G.infoHTML(q) : '') + q.figs.map(f => figHTML(f, hi)).join('');
  /* the topic a question belongs to, by name. If it covers two, the one that was chosen */
  const subLine = q => { const t = (cur() || {}).t, u = q.u && (q.u.find(x => t && x.startsWith(t)) || q.u.find(x => G.topicName(x)) || q.u[0]); return u && G.topicName(u) ? `<p class="qtop">${u} ${G.topicName(u)}${q.real && P.auto[(meta(q.id) || {}).p] ? ` <button type="button" class="qtc" data-tc="${q.id}">Change topic</button>` : ''}</p>` : ''; };
  const tagRow = q => `${subLine(q)}<div class="qtag"><span class="${q.real ? 'real' : 'new'}">${q.real ? 'Real question' : 'BizQuest question'}</span>${q.real ? `<span class="src">${esc(q.name)}</span>` : ''}<b>${q.m} mark${q.m === 1 ? '' : 's'}</b></div>`;
  const words = (q, ink) => { const line = (s, a, b) => { const t = q.real || q.gg ? s : G.plain(s); return ink ? G.inkQuestion(t, a, b) : esc(t); }; return (q.stem.length ? `<div class="qstem">${q.stem.map(s => `<p>${line(s, false, false)}</p>`).join('')}</div>` : '') + `<p class="qq">${splitQ(q.q).map(s => line(s, true, true)).join('<br>')} <span class="${ink ? 'h-m' : 'mk'}">${marksTxt(q.m)}</span></p>`; };
  const splitQ = s => s.split(/\s(?=Option [12]\b(?! or| \())/);
  G.qParts = { figHTML, pics, words, tagRow, splitQ, marksTxt };
  const zoom = el => $$('[data-zoom]', el).forEach(b => b.onclick = () => bigPic($('img', b)));
  const bigPic = im => { const v = h(`<div class="zoomv" role="dialog" aria-label="Bigger picture"><div class="zoomin"><img src="${im.src}" class="${im.className}" alt=""></div><button type="button" class="btn main">Close</button></div>`); document.body.appendChild(v); $('.btn', v).onclick = () => v.remove(); $('.btn', v).focus(); };
  G.zoomPics = zoom;

  /* ---------------- choosing ---------------- */
  const tfull = t => t && t.length < 2 ? `Theme ${t}` : t ? `${t} ${G.topicName(t)}` : 'All topics', topicOf = t => G.TOPICS.find(x => x.id === t);
  const MK = [['1', '1 mark'], ['2', '2 marks'], ['3', '3 marks'], ['6', '6 marks'], ['9', '9 marks'], ['12', '12 marks']], KIND = [['graph', 'Graphs'], ['calc', 'Calculations'], ['avg', 'Averages'], ['dgi', 'Define, Give, Identify']];
    const qs = n => `${n}\u00a0question${n === 1 ? '' : 's'}`;
  /* the weakest topic so far, from marks here and answers in the game */
  G.weakTopic = th => { const L = S().log, score = {}; TOP.forEach(t => { score[t] = [0, 0]; }); Object.keys(L).forEach(id => { const m = meta(id); if (m) m.t.forEach(t => { if (score[t]) { score[t][0] += L[id].got; score[t][1] += L[id].max; } }); }); Object.keys(G.S.skills).forEach(k => { const t = G.skills[k] && G.skills[k].topic, s = G.S.skills[k]; if (score[t]) { score[t][0] += s.r * 2; score[t][1] += (s.r + s.w) * 2; } }); const on = TOP.filter(t => G.S.mock[t] !== false && (!th || t[0] === th)), seen = on.filter(t => score[t][1] >= 4); return (seen.length ? seen : on.length ? on : TOP).sort((a, b) => (score[a][0] + 1) / (score[a][1] + 2) - (score[b][0] + 1) / (score[b][1] + 2))[0]; };
  G.practice = async function () {
    G.ui.stop(); await P.load(); if (P.stale) { G.ui.sheet('Topic practice', '<p class="say">The game has been updated, so it’s sorting your papers again. It only does this once. It can take up to a minute.</p><p class="job pt" aria-live="polite"></p>'); await P.tidy((i, n) => { const e = $('.pt', app); if (e) e.textContent = `Paper ${i + 1} of ${n}`; }); }
    const n = P.count(), c = S().cur, weak = G.weakTopic(), back = dueNow();
    G.ui.sheet('Topic practice', `<p class="job">There’s no timer, and you can stop at any time. If you’re stuck, tap <b>I don’t get it</b>.</p>` + (c ? `<button type="button" class="btn main xtr" data-a="on">Carry on<small>${tfull(c.t)}</small></button>` : '') + `<button type="button" class="nbtn" data-a="gc"><span>Graphs and calculations<br><small>A mix of both, at the level you choose</small></span></button><button type="button" class="nbtn" data-a="plan"><span>My mock plan<br><small>${G.plan.line()}</small></span></button><button type="button" class="btn ${c ? '' : 'main'} xtr" data-a="pick">Choose a topic for me<small>Your weakest so far: ${tfull(weak)}</small></button>` + (G.tries.count() ? `<button type="button" class="nbtn" data-a="mine"><span>My questions<br><small>Look at old ones and try them again</small></span><span class="d" style="background:var(--price)">${G.tries.count()}</span></button>` : '') + (G.formula ? '<button type="button" class="nbtn" data-a="fc"><span>Formula check<br><small>Learn every formula in 3 minutes</small></span></button>' : '') + (back.length ? `<button type="button" class="nbtn" data-a="back"><span>Try these again: ${qs(back.length)}</span><span class="d" style="background:var(--amber)">Today</span></button>` : '')
      + `<div class="tcard"><div class="h"><b>Choose a topic</b></div>${TOP.map(t => `<button type="button" class="nbtn" data-t="${t}"><span><b>${tfull(t)}</b>: ${qs(pool(t, 'mix', 'all').length)}<br><small>${topicOf(t).about}</small></span></button>`).join('')}<button type="button" class="nbtn" data-t=""><span><b>All topics</b>: ${qs(pool(null, 'mix', 'all').length)}</span></button></div>`
      + `<div class="tcard"><div class="h"><b>My papers</b></div><p class="job">${n ? `${n} paper${n === 1 ? '' : 's'} added. Real questions are mixed in and labelled.` : 'These are all new questions, written like the real exam. Add your past papers to get the real ones too.'}</p><button type="button" class="btn" data-a="add">${n ? 'See my papers' : 'Add my papers'}</button></div>`);
    $$('[data-t]', app).forEach(b => b.onclick = () => b.dataset.t ? smaller(b.dataset.t) : marks(null)); $('[data-a=add]', app).onclick = () => P.page(G.practice);
    if (c) $('[data-a=on]', app).onclick = resume; if (back.length) $('[data-a=back]', app).onclick = () => begin(null, 'back');
    $('[data-a=gc]', app).onclick = () => gcPage(); $('[data-a=plan]', app).onclick = () => G.plan.page();
    const mq = $('[data-a=mine]', app); if (mq) mq.onclick = () => { S().my = 0; G.tries.page(); };
    const fq = $('[data-a=fc]', app); if (fq) fq.onclick = () => G.formula.page();
    $('[data-a=pick]', app).onclick = () => { G.toast(tfull(weak)); begin(weak, 'mix'); };
  };
  /* graphs and sums, mixed. One tap on a level starts it. Every one makes new numbers each time */
  const GL = [[0, 'A mix of every level', ''], [1, 'Easy', 'One step. Everything is clearly given'], [2, 'Medium', 'Normal exam level'], [3, 'Hard', 'Two or three steps'], [4, 'Catch me out', 'Uses a mistake that people often make']];
  function gcPage() {
    const t = S().gt || null, seg = [['', 'All'], ['1', 'Theme 1'], ['2', 'Theme 2']];
    G.ui.sheet('Graphs and calculations', `<p class="job">You get new numbers every time, so you can do them again and again.</p><div class="seg s3" role="group" aria-label="Which theme">${seg.map(x => `<button type="button" data-g="${x[0]}" class="${(t || '') === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div><p class="kicker">Choose a level</p><div class="tcard">${GL.map(x => { const n = pool(t, 'gc' + x[0], 'all').length; return `<button type="button" class="nbtn" data-l="${x[0]}" ${n ? '' : 'disabled'}><span><b>${x[1]}</b>: ${qs(n)}${x[2] ? `<br><small>${x[2]}</small>` : ''}</span></button>`; }).join('')}</div>`, G.practice);
    $$('[data-g]', app).forEach(b => b.onclick = () => { S().gt = b.dataset.g; G.save(); G.snd('tick'); gcPage(); }); $$('[data-l]', app).forEach(b => b.onclick = () => { S().gl = +b.dataset.l; G.snd('tick'); begin(t, 'gc' + b.dataset.l); });
  }
  G.prac.begin = begin;
  /* the parts of one topic, by name */
  function smaller(t) {
    const src = P.count() ? S().src : 'all', n = pool(t, 'mix', src, difs()).length, x = topicOf(t);
    G.ui.sheet(tfull(t), `<p class="job">${x.about}.</p>` + srcBar(src) + difBar(t, src) + `<button type="button" class="btn main xtr" data-u="${t}" ${n ? '' : 'disabled'}>All of ${t}<small>${qs(n)}</small></button><p class="kicker">Or choose a smaller topic</p><div class="tcard">${Object.keys(x.subs).map(u => { const k = pool(u, 'mix', src, difs()).length; return `<button type="button" class="nbtn" data-u="${u}" ${k ? '' : 'disabled'}><span><b>${tfull(u)}</b>: ${k ? qs(k) : 'none yet'}</span></button>`; }).join('')}</div>`, G.practice);
    $$('[data-u]', app).forEach(b => b.onclick = () => marks(b.dataset.u)); srcOn(() => smaller(t)); difOn(() => smaller(t));
  }
  /* how hard? I can choose more than one. None chosen means all of them */
  const difs = () => S().dif = Array.isArray(S().dif) ? S().dif : [];
  const difBar = (t, src) => `<p class="kicker">How hard? Choose one or more</p><div class="difs" role="group" aria-label="How hard">${DIF.map(([v, name]) => { const k = pool(t, 'mix', src, [v]).length, on = difs().includes(v); return `<button type="button" class="dif ${on ? 'on' : ''}" data-dif="${v}" aria-pressed="${on}"><b>${name}</b><span>${k ? qs(k) : 'None yet'}</span></button>`; }).join('')}</div><p class="dnote" aria-live="polite">${difs().length ? 'Only these will come up.' : 'All of them will come up.'}</p>`;
  const difOn = again => $$('[data-dif]', app).forEach(b => b.onclick = () => { const v = +b.dataset.dif, d = difs(), y = $('.scr', app) ? $('.scr', app).scrollTop : 0; S().dif = d.includes(v) ? d.filter(x => x !== v) : d.concat(v).sort(); G.save(); G.snd('tick'); again(); app.getAnimations({ subtree: true }).forEach(z => { try { z.finish(); } catch (e) { /* the rain never ends */ } }); if ($('.scr', app)) $('.scr', app).scrollTop = y; const e = $(`[data-dif="${v}"]`, app); if (e) e.focus({ preventScroll: true }); });
  const srcBar = src => P.count() ? `<div class="seg" role="group" aria-label="Which questions">${[['all', 'Both'], ['real', 'Real only'], ['new', 'BizQuest only']].map(x => `<button type="button" data-src="${x[0]}" class="${src === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>` : '';
  const srcOn = again => $$('[data-src]', app).forEach(b => b.onclick = () => { S().src = b.dataset.src; G.save(); G.snd('tick'); again(); });
  function marks(t) {
    const src = P.count() ? S().src : 'all', tile = ([f, name]) => { const k = pool(t, f, src, difs()).length; return `<button type="button" class="opt pk" data-f="${f}" ${k ? '' : 'disabled'}>${name}<span>${k ? qs(k) : 'None yet'}</span></button>`; };
    const all = pool(t, 'mix', src, difs()).length;
    G.ui.sheet(tfull(t), srcBar(src) + difBar(t, src) + `<button type="button" class="btn main xtr" data-f="mix" ${all ? '' : 'disabled'}>Mixed marks<small>${qs(all)}</small></button><p class="kicker">Or choose by marks</p><div class="opts two">${MK.map(tile).join('')}</div><p class="kicker">Or choose by type</p><div class="opts two">${KIND.map(tile).join('')}</div>`, () => t ? smaller(t.slice(0, 3)) : G.practice());
    $$('[data-f]', app).forEach(b => b.onclick = () => begin(t, b.dataset.f)); srcOn(() => marks(t)); difOn(() => marks(t));
  }

  /* ---------------- which question next ---------------- */
  const dueNow = () => { const d = G.day(), L = S().log; return Object.keys(L).filter(id => (L[id].back || []).some(x => x <= d) && meta(id) && ready(id)); };
  function choose(t, f) {
    const L = S().log, rec = S().rec || [], gc = /^gc/.test(f), src = P.count() && !gc ? S().src : 'all'; let A = f === 'back' ? dueNow() : pool(t, f, src, gc ? null : S().dif); if (!A.length && f !== 'back') A = pool(t, f, src); if (!A.length) return null;
    /* questions I haven't done come first. Nothing comes round again until they're all done, except one I got wrong or learned with help that is due back */
    const last = rec[rec.length - 1], lm = last && meta(last), due = new Set(dueNow()), skip = new Set(G.tries.today().map(k => k.replace(/#.*$/, '')).filter(id => !L[id])), n = id => (L[id] ? L[id].n || 1 : 0) + (skip.has(id) ? .5 : 0);
    if (f !== 'back') { const back = A.filter(id => due.has(id) && !rec.slice(-3).includes(id)); if (back.length && Math.random() < .35) A = back; else { const B = A.filter(id => id !== last), low = Math.min(...(B.length ? B : A).map(n)); A = (B.length ? B : A).filter(id => n(id) === low); } }
    const w = A.map(id => { const m = meta(id); let v = Math.random() * 3; if (rec.slice(-8).includes(id)) v -= m.mk ? 2 : 20; if (f === 'mix' && lm && m.c === lm.c) v -= 2; if (lm && m.p && m.p === lm.p) v -= 1.5; if (last && isReal(id) !== isReal(last)) v += .8; if (f === 'mix') v -= m.m >= 9 ? 1.4 : m.m === 6 ? .5 : 0; return [v, id]; }).sort((a, b) => b[0] - a[0]);
    return w[0][1];
  }
  function begin(t, f, pl) { S().pl = pl || 0; S().t = t; S().f = f; S().set = 0; delete S().hold; delete S().look; nextQ(t, f); }
  function nextQ(t, f) { const id = swap(choose(t, f), t); if (!id) { G.toast('You’ve done all of these for now.'); S().cur = null; G.save(); return G.practice(); } const s = S(); s.t = t; s.f = f; s.cur = { t, f, id, seed: G.seed(), ph: '', a: null }; s.rec = (s.rec || []).concat(id).slice(-12); G.save(); view(); }
  function resume() { if (S().look && G.tries.last(S().look.k)) return lookBack(); const c = S().cur; if (!c) return G.practice(); S().t = c.t; S().f = c.f; if (!meta(c.id) || !ready(c.id)) return nextQ(c.t, c.f); view(); }

  /* ---------------- the question screen ---------------- */
  let Q = null, el = null;
  let old = null; const keep = () => G.save(), cur = () => old || S().cur;
  const face = ['cat', 'duck', 'dot', 'goose', 'mole', 'hedge', 'rabbit', 'fox'];
  const scene = (mood, line) => { G.pic(el.stage, [{ a: Q.id[0] === 'g' ? 'cat' : face[Math.abs(cur().seed) % face.length], m: mood || 'ok', umb: ['sky', 'dot'], say: line, h: 92 }]); requestAnimationFrame(() => G.fitPic(el.stage)); };
  const main = (t, fn, off) => { const r = $('.r', el.foot); if (!t) { r.innerHTML = ''; return; } r.innerHTML = '<button type="button" class="btn main"></button>'; const b = $('.btn', r); b.textContent = t; b.disabled = !!off; b.onclick = fn; };
  const row = (...bs) => { const r = h('<div class="qrow wrap"></div>'); bs.filter(Boolean).forEach(([t, fn]) => { const b = h(`<button type="button" class="btn quiet">${t}</button>`); b.onclick = fn; r.appendChild(b); }); el.inn.appendChild(r); return r; };
  /* see: the question itself is on this screen. If not, the case study page shows it on top */
  let book = null;
  function withStory(see) {
    book = null; if (!Q.cs) return; const c = cur(), L = S().lit = S().lit || {}, q = Q, id = c.id;
    if (c.bo === undefined && S().bo && matchMedia('(min-width:700px) and (min-height:521px)').matches) c.bo = 1; /* it was open beside the last question */
    const hi = f => { const x = q.figs.find(y => y.hi && y.d === f.d); return x ? x.hi : null; };
    book = G.book.attach({ scr: $('.scr', app), panel: el.panel, inn: el.inn, cs: q.cs, c, see, hi, fit: () => { if (c.bo !== undefined) S().bo = c.bo; G.ui.refit(el); keep(); }, lit: () => L[id] ? q.sent || [] : [], unlit: () => { delete L[id]; }, sq: (q.sent || []).length ? q : null, light: () => { L[id] = 1; }, q: { marks: q.m, short: `<p>${esc(q.real || q.gg ? q.q : G.plain(q.q))}</p>`, full: words(q) + (q.opts ? `<ul class="bko">${q.opts.map((o, i) => `<li><b>${'ABCDE'[i]}</b> ${esc(o)}</li>`).join('')}</ul>` : '') + pics(q) } });
  }
  function frame(sub, flat, see) {
    const c = cur(), k = (S().set || 0) % 5; el = G.ui.shell(`${sub ? '' : `Question ${k + 1} of 5`}`, (k + .3) / 5); if (sub) $('.lt', app).textContent = sub === 'Done' ? `Question ${(k + 4) % 5 + 1} of 5 done` : sub === '5 of 5' ? '5 questions done' : sub;
    G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, -900 + 220 * k, .36); if (flat !== false) $('.scr', app).classList.add('flat'); $('.scr', app).classList.add('prac'); G.ui.observe(el); document.body.classList.toggle('calm', G.calm());
    $('[data-a=home]', app).onclick = () => { keep(); G.practice(); }; $('[data-a=home]', app).setAttribute('aria-label', 'Save and go back'); $('[data-a=help]', app).onclick = askHelp; if (sub !== 'Done' && sub !== '5 of 5') withStory(see); numbers();
  }
  /* Back, and a small number for each question I've done today */
  function numbers() {
    const L = G.tries.today(), c = S().cur, look = S().look, mine = look && look.from === 'mine'; if (mine) return;
    const at = look ? L.indexOf(look.k) : c ? L.indexOf(G.tries.key(c.id, c.seed)) : -1, N = L.map(k => ({ st: G.tries.state(G.tries.last(k)) })), fresh = c && !L.includes(G.tries.key(c.id, c.seed)); if (!L.length || (L.length === 1 && at === 0 && !look)) return; if (fresh) N.push({ st: '' });
    const i = at < 0 ? N.length - 1 : at, go = j => j === i ? 0 : j >= L.length ? carryOn() : G.prac.look(L[j]); el.panel.insertBefore(G.tries.row(N, i, go, i > 0 ? () => go(i - 1) : null), el.inn);
  }
  /* the next question, or back to where I was if this was a second try */
  function onward() { const s = S(), c = s.cur; if (c && c.again) return carryOn(); nextQ(c.t, c.f === 'back' && !dueNow().length ? 'mix' : c.f); }
  function carryOn() { const s = S(), from = s.look ? s.look.from : s.cur && s.cur.from; old = null; delete s.look; if (s.cur && s.cur.again) { s.cur = s.hold || null; delete s.hold; } keep(); G.snd('tick'); if (from === 'mine') return G.tries.page(); if (s.cur) view(); else G.practice(); }

  /* ---------------- looking at an old question ---------------- */
  G.prac.next = () => nextQ(S().t, S().f);
  G.prac.look = (key, from) => { const s = S(); s.look = { k: key, from: from || '' }; keep(); lookBack(); };
  async function lookBack() {
    await P.load(); const s = S(), k = s.look.k, L = G.tries.of(k), t0 = L[Math.min(L.length - 1, s.look.i === undefined ? L.length - 1 : s.look.i)] || G.tries.list().find(t => G.tries.key(t.id, t.seed) === k); if (!t0 || !ready(t0.id)) { delete s.look; return G.practice(); }
    G.ui.stop(); old = t0; Q = G.question(t0.id, t0.seed); const q = Q, c = t0, skip = c.k === 'skip', help = c.k === 'help', blank = c.old || (c.a === undefined || c.a === null || c.a === '' || (Array.isArray(c.a) && !c.a.some(Boolean)));
    frame('Looking back', true, 1); scene('ok', skip ? 'You skipped this one.' : help ? 'We did this one together.' : 'Here’s your answer.');
    const own = q.kind === 'write' ? `<div class="cmp"><div class="slate ansm"><b>Your answer</b>${c.pap ? '<p>You wrote this one on paper.</p>' : blank ? `<p>${c.old ? 'This one is from before the game kept your answers.' : skip ? 'You skipped it.' : help ? 'You learned this one with help.' : 'You left it blank.'}</p>` : c.a.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</div><div>${scheme(q)}</div></div>` : (blank && !skip && !help ? `<p class="job">${c.old ? 'This one is from before the game kept your answers.' : 'You wrote this one by hand.'}</p>` : '') + marked(q, c, !blank);
    el.inn.innerHTML = tagRow(q) + (q.odd ? '<div class="ppic xodd">Opening your paper…</div>' : words(q)) + pics(q) + (L.length > 1 ? G.tries.line(L) + `<div class="seg s${Math.min(3, L.length)} tsel" role="group" aria-label="Which try">${L.slice(-3).map((t, i) => { const j = L.length - Math.min(3, L.length) + i; return `<button type="button" data-j="${j}" class="${t === t0 ? 'on' : ''}">${j ? j === L.length - 1 ? 'Newest try' : `Try ${j + 1}` : 'First try'}</button>`; }).join('')}</div>` : '') + (help || skip || c.old && !c.max ? '' : dots(c.got, c.max)) + '<div class="hwr"></div>' + own + (q.real && q.kind !== 'write' && q.start && c.got < c.max ? `<p class="job">${esc(q.start)}</p>` : '');
    zoom(el.inn); if (q.odd) P.crop(meta(q.id).p, meta(q.id).n).then(X => { const d = $('.xodd', app); if (d) { d.innerHTML = ''; X.forEach(x => { x.style.width = '100%'; d.appendChild(x); }); } }).catch(() => 0);
    $$('[data-j]', el.inn).forEach(b => b.onclick = () => { s.look.i = +b.dataset.j; keep(); G.snd('tick'); lookBack(); }); if (c.src) hand(c); else workShot();
    row(starBtn(), q.real && ['See it in the paper', seePaper]); const again = () => redo(k, t0);
    $('[data-a=help]', app).outerHTML = '<button type="button" class="btn quiet" data-a="on2"></button>'; const b2 = $('[data-a=on2]', app), good = c.k === 'done' && c.got >= c.max, on = s.look.from === 'mine' ? 'Back to my questions' : 'Carry on';
    b2.textContent = good ? 'Answer it again' : on; b2.onclick = good ? again : carryOn; main(good ? on : 'Answer it again', good ? carryOn : again); G.ui.refit(el);
  }
  /* pictures of what I wrote with the Pencil on a paper */
  async function hand(t) { const box = $('.hwr', el.inn); try { const L = await G.exam.hand(t); if (!box.isConnected || !L.length) return; box.innerHTML = '<div class="slate wksh"><b>What you wrote</b></div>'; L.forEach(c => { const i = h('<img alt="What you wrote">'); i.src = c.toDataURL('image/png'); box.firstChild.appendChild(i); }); G.ui.refit(el); } catch (e) { /* the paper isn't here any more */ } }
  /* a clean try. The old one is kept */
  function redo(k, t) { const s = S(), from = s.look && s.look.from, fixed = !/^[sg]:/.test(t.id); if (s.cur && !s.cur.again) s.hold = s.cur; old = null; delete s.look; const m = meta(t.id); s.cur = { t: (s.hold || {}).t || m.t[0], f: (s.hold || {}).f || 'mix', id: t.id, seed: fixed && !isReal(t.id) ? G.seed() : t.seed, ph: '', a: null, again: 1, from: from || '', tn: G.tries.of(k).length + 1 }; keep(); G.snd('tick'); view(); }
  const starBtn = () => { const c = cur(), k = G.tries.key(c.id, c.seed), on = G.tries.star(k); return [on ? '★ I want to redo this' : '☆ I want to redo this', e => { const n = !G.tries.star(k); G.tries.star(k, n); G.snd('tick'); e.currentTarget.textContent = n ? '★ I want to redo this' : '☆ I want to redo this'; }]; };
  const record = (kind, got) => { const c = S().cur; return G.tries.add({ id: c.id, seed: c.seed, k: kind, got: got || 0, max: Q.m, a: c.a === null ? undefined : c.a, w: c.w, pap: c.pap ? 1 : undefined, tn: c.tn }); };
  const plan1 = () => { const c = S().cur; if (S().pl && !c.again) G.plan.did(S().pl); };

  function view() {
    old = null; delete S().look; const c = cur(); G.ui.stop(); Q = G.question(c.id, c.seed); if (!Q) return nextQ(c.t, c.f);
    if (c.hp) return helpView();
    if (c.ph === 'mark') return markView(); if (c.ph === 'done') return doneView();
    askView();
  }
  const skipBtn = () => cur().again ? ['Go back to where I was', carryOn] : ['Skip this question', () => { G.snd('tick'); const c = cur(); if (c.ph === 'ask') record('skip'); nextQ(c.t, c.f); }];
  /* squared paper beside the question */
  const wkDoc = () => `p${cur().id}.${cur().seed}${cur().tn ? '.' + cur().tn : ''}`, workBtn = () => ['Working out', () => G.ink.pad(wkDoc(), G.ink.parts(Q))];
  const workShot = () => { const on = el.inn; G.ink.shot(wkDoc()).then(c => { if (!c || !on.isConnected) return; const b = h('<div class="slate wksh"><b>Your working out</b><img alt="Your working out"></div>'); $('img', b).src = c.toDataURL('image/png'); on.appendChild(b); G.ui.refit(el); }).catch(() => 0); };
  /* "I don't get it": a hint, or be taught how to do this very question */
  const hint = () => { cur().hp = 1; keep(); helpView(); };
  const teachMe = () => { const c = cur(), id = c.id; delete c.hp; keep(); if (!G.teach.open(Q, { seed: c.seed, next: 'Next question', learned: () => { G.prac.helped(id); c.hd = 1; keep(); }, back: seen => { if (seen && !c.hd) { G.prac.helped(id); c.hd = 1; keep(); } view(); }, done: () => { if (c.ph !== 'done') record(c.hd ? 'help' : 'skip'); if (!c.again) { S().n = (S().n || 0) + 1; S().set = (S().set || 0) + 1; plan1(); } onward(); } })) hint(); };
  const askHelp = () => G.teach.choose(G.teach.typeOf(Q), hint, teachMe);
  const extras = () => [workBtn(), Q.real && ['See it in the paper', seePaper], starBtn(), skipBtn()];
  async function seePaper() { G.pop('<h3>In your paper</h3><div class="ppic">Opening…</div>' + G.look.btn('btn')); G.look.sync(); const go = async () => { try { const c = await P.crop(meta(Q.id).p, meta(Q.id).n); const d = $('#pop .ppic'); if (d) { d.innerHTML = ''; c.forEach(x => { const b = h('<button type="button" class="xfig" data-zoom="1"><span class="xin"><img alt="This question in your paper"></span><small>Tap to zoom</small></button>'); $('img', b).src = x.toDataURL('image/png'); d.appendChild(b); }); zoom(d); } } catch (e) { const d = $('#pop .ppic'); if (d) d.textContent = 'I couldn’t open that page. Try closing the game and opening it again.'; } }; const d0 = $('#pop .ppic'); if (d0) G.look.live(d0, go); await go(); }

  const parse = s => { const t = String(s).replace(/[£$€%,\s]/g, '').replace(/[−–]/g, '-').replace(/[a-z]+$/i, ''); return /^\(?-?\d*\.?\d+\)?$/.test(t) ? (/^\(/.test(t) ? -1 : 1) * parseFloat(t.replace(/[()]/g, '')) : null; };
  G.parseNum = parse;
  G.numRight = (v, a, q) => v !== null && (Math.abs((q && q.real && q.unit === '%' ? Math.abs(v) : v) - a) <= Math.max(q && q.tol && !q.dp ? q.tol : .0051, 1e-9) || !!(q && q.alt && Math.abs(v - q.alt) < .0051));
  function askView() {
    const c = cur(); c.ph = 'ask'; frame(null, true, 1); scene(); const q = Q;
    const show = q.odd ? `<div class="ppic xodd">Opening your paper…</div>` : words(q);
    const seen = q.html || q.figs.length || q.info, stem = q.stem.map(s => `<p>${esc(q.real || q.gg ? s : G.plain(s))}</p>`).join('');
    el.inn.innerHTML = tagRow(q) + (seen ? `<div class="fq"><div class="fl">${stem ? `<div class="qstem">${stem}</div>` : ''}${pics(q)}</div><div class="fr">${q.odd ? show : words(Object.assign({}, q, { stem: [] }))}<div class="answ"></div></div></div>` : show + '<div class="answ"></div>'); zoom(el.inn);
    if (q.odd) P.crop(meta(q.id).p, meta(q.id).n).then(L => { const d = $('.xodd', app); if (d) { d.innerHTML = ''; L.forEach(x => { x.style.width = '100%'; d.appendChild(x); }); } }).catch(() => 0);
    const A = $('.answ', el.inn);
    if (q.kind === 'write' && q.opts) A.insertAdjacentHTML('beforebegin', `<ul class="bko">${q.opts.map((o, i) => `<li><b>${'ABCDE'[i]}</b> ${esc(o)}</li>`).join('')}</ul>`);
    if (q.kind === 'mc') {
      c.a = Array.isArray(c.a) ? c.a : []; A.innerHTML = (q.pick > 1 ? `<p class="job"><b>Choose ${q.pick} answers.</b></p>` : '') + `<div class="opts">${q.opts.map((o, i) => `<button type="button" class="opt" data-l="${'ABCDE'[i]}"><span class="l">${'ABCDE'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
      const paint = () => { $$('.opt', A).forEach(b => b.classList.toggle('sel', c.a.includes(b.dataset.l))); main('Check my answer', check, c.a.length !== q.pick); };
      $$('.opt', A).forEach(b => b.onclick = () => { const l = b.dataset.l, i = c.a.indexOf(l); if (i >= 0) c.a.splice(i, 1); else { c.a.push(l); if (c.a.length > q.pick) c.a.shift(); } G.snd('tick'); keep(); paint(); }); paint();
    } else if (q.kind === 'num' || q.kind === 'two') {
      c.a = Array.isArray(c.a) ? c.a : ['', '']; const two = q.kind === 'two', box = (i, lab) => `<label class="numrow"><span>${lab}</span>${q.pre ? `<b>${q.pre}</b>` : ''}<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${lab}">${q.unit ? `<b>${esc(q.unit)}</b>` : ''}</label>`;
      A.innerHTML = two ? box(0, 'Gap (i)') + box(1, 'Gap (ii)') : box(0, 'My answer'); if (!two) A.insertAdjacentHTML('beforeend', `<details class="wk" ${c.w ? 'open' : ''}><summary>Write my working (it can get you a mark)</summary><textarea aria-label="My working" placeholder="Type your sum here, or write it on paper"></textarea></details>`);
      const upd = () => main('Check my answer', check, (two ? c.a : [c.a[0]]).some(x => parse(x) === null)); $$('input', A).forEach(i => { i.value = c.a[i.dataset.i] || ''; i.oninput = () => { c.a[i.dataset.i] = i.value; keep(); upd(); }; i.onkeydown = e => { if (e.key === 'Enter' && $('.r .btn', app) && !$('.r .btn', app).disabled) check(); }; });
      const ta = $('textarea', A); if (ta) { ta.value = c.w || ''; ta.oninput = () => { c.w = ta.value; keep(); }; } if (q.neg) A.insertAdjacentHTML('beforeend', '<p class="job">If your answer is less than zero, put a minus sign in front, like −50.</p>'); upd();
    } else {
      const long = q.m >= 6; c.a = typeof c.a === 'string' ? c.a : '';
      A.innerHTML = c.pap ? `<div class="slate">${say('Write your answer on **paper**. Then tap **Check my answer**.', 'small')}</div>` : `<textarea class="${q.m > 2 ? 'tall' : ''} ${long ? 'long' : ''}" aria-label="My answer" placeholder="${q.opts ? 'Type the letter' : q.m === 1 ? 'One short answer' : 'Start with your point'}"></textarea><p class="job jw" aria-live="polite"></p>`;
      const ta = $('textarea', A), upd = () => { const t = c.a || ''; main('Check my answer', () => { c.ph = 'mark'; keep(); G.snd('drop'); markView(); }, !c.pap && t.trim().length < (q.opts ? 1 : 2)); if (!ta) return; const k = G.spotted(t); $('.jw', A).innerHTML = q.m > 1 && t.trim() ? `Joining words so far (like “as a result”): <b>${k}</b>${long ? `. Paragraphs: <b>${t.trim().split(/\n+/).filter(x => x.trim()).length}</b>` : ''}` : ''; };
      if (ta) { ta.value = c.a; ta.oninput = () => { c.a = ta.value; keep(); upd(); }; } upd();
      const r = row([c.pap ? 'Type it instead' : 'Write it on paper instead', () => { c.pap = c.pap ? 0 : 1; keep(); askView(); }], q.bank && q.m > 1 && ['Put sentences in order instead', dragIt]); r.classList.add('ways');
    }
    row(...extras()); G.ui.refit(el);
  }
  /* new written questions can also be built by dragging the sentences into order */
  function dragIt() {
    const c = cur(), s = Object.assign({ type: 'answer', pic: null }, Q.bank); frame('In order', true, 0); scene();
    const x = { stage: el.stage, inn: el.inn, panel: el.panel, r: G.rng(c.seed), isQ: false, sub: { v: 2, lv: 1, on: 1, i: 0, miss: 0, txt: [], got: [] }, cur: {}, night: null, step: s, save: v => { x.sub = v; }, count: t => { $('.ct', app).textContent = t || ''; }, main, alt: (t, fn) => { $$('.altb', el.inn).forEach(b => b.remove()); if (t) { const b = h(`<button type="button" class="btn quiet altb">${t}</button>`); b.onclick = fn; el.inn.appendChild(b); } }, flat: () => 0, next: () => view(), wrong: () => 0, right: (msg, from, miss) => { G.snd('ok'); G.setFb(x, 'yes', msg || 'That’s a full answer.'); main('Next', () => finish(miss ? Math.max(1, Math.ceil(Q.m / 2)) : Q.m, 'drag')); } };
    G.W.answer(s, x);
  }

  /* ---------------- marking ---------------- */
  function check() {
    const c = cur(), q = Q; let got = 0;
    if (q.kind === 'mc') got = c.a.filter(l => q.ans.includes(l)).length;
    else if (q.kind === 'two') got = c.a.filter((x, i) => G.numRight(parse(x), q.ans[i], q)).length;
    else got = G.numRight(parse(c.a[0]), q.ans, q) ? q.m : 0;
    c.auto = got; c.ph = 'mark'; keep(); G.snd(got === q.m ? 'ok' : got ? 'tick' : 'no'); markView();
  }
  const LOSE = { S: 'Writing something that could be about any business. Use a fact about **this** business.', G: 'Writing a list. You only need one clear answer.', F: 'Using the word itself to say what it means. Use different words.', I: 'Writing more than one answer. Only write the one you found.', O: 'Writing two points, with no linked step. Or using no fact from the case study.', X: 'Writing a second point (with “also” or “or”) gets no extra marks. Copying the question gets no marks.', C: 'Not writing your working. Then one small mistake loses both marks.', T: 'Mixing up cash in and cash out. Or forgetting a minus sign.', D: 'Writing a list of points. With no linked steps, the most you can get is 3 marks.', A: 'Using no case study facts. Then the most you can get is 3 marks. Copying a fact isn’t enough: say what happens because of it.', J: 'Forgetting the bad points (“However”). Or repeating yourself in the last paragraph, with no new reason.', E: 'Writing fewer than 3 linked steps in a paragraph. Or using no facts from the case study.' };
  const STEP = { W: ['I picked a right answer', 'I picked the other right answer'], S: ['A correct point that fits **this** business'], G: ['One correct answer'], F: ['A clear meaning, in my own words'], I: ['The right answer, found in the question'], O: ['A correct point, with a **case study fact**', 'A linked step, like “as a result”'], X: ['**One** correct point', 'A linked step: why, or what happens next', 'A second linked step'], C: ['I wrote the right sum, with the right numbers', 'My answer is right'] };
  G.LOSE = LOSE; G.STEP = STEP;
  /* where each mark comes from, in my own words */
  const LEV = { D: [['1–2 marks', 'You make a point, but you don’t say what it leads to.'], ['3–4 marks', 'You have some linked steps. One point may be missing a step.'], ['5–6 marks', 'Two different points, with about 3 linked steps each.']],
    A: [['1–2 marks', 'A simple point, with few facts from the case study.'], ['3–4 marks', 'Some linked steps, and some case study facts.'], ['5–6 marks', 'Two points, with about 3 linked steps each. Case study facts all the way through.']],
    J: [['1–3 marks', 'Simple points, or only one side.'], ['4–6 marks', 'Good and bad points of your choice, with some linked steps and facts.'], ['7–9 marks', 'Linked steps on both sides, lots of facts, and a clear choice with a **new** reason. You say what it depends on.']],
    E: [['1–4 marks', 'Simple points, or only one side.'], ['5–8 marks', 'Both sides, with some linked steps and facts.'], ['9–12 marks', 'About 3 linked steps in every paragraph, lots of facts, and a clear decision with a **new** reason. You say what it depends on.']] };
  const SHORT = { S: ['Your point has to fit this business: '], O: ['A point that fits this business: ', 'One linked step: '], X: ['One point: ', 'A linked step: ', 'One more linked step: '] };
  const where = q => { if (!q.watch) return ''; const L = SHORT[q.c] ? q.model[0].map((t, i) => [`Mark ${i + 1}`, `${SHORT[q.c][i]}“${G.plainAnswer(t)}”`]) : LEV[q.c]; return `<div class="read paper msch"><b>Where the marks come from</b>${L.map(x => `<p><b>${x[0]}.</b> ${T(x[1])}</p>`).join('')}</div><div class="trapb"><b>The mistake to watch for</b><p>${T(q.watch)}</p></div>`; };
  const scheme = q => q.ms && q.ms.length ? `<div class="read paper msch"><b>Mark scheme, from your paper</b>${q.ms.map(p => `<p>${esc(p)}</p>`).join('')}${q.af ? figHTML(q.af) : ''}</div>` : q.real ? `<div class="slate">${say('You haven’t added this paper’s **mark scheme** PDF. Add it to see it here. For now, tap the button below to mark your answer with a list.', 'small')}</div>` : q.good ? `<div class="read paper msch"><b>${q.good.length > 1 ? 'Any one of these answers gets the mark' : 'A good answer'}</b>${q.good.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : q.model ? `<div class="read paper msch ansm"><b>A good answer, written for this game</b>${q.model.map(p => `<p>${p.map(G.inkAnswer).join(' ')}</p>`).join('')}</div><div class="leg"><em class="aw con">joining words</em>${/~/.test(q.model.flat().join('')) ? '<em class="aw ev2">case study facts</em>' : ''}${/_/.test(q.model.flat().join('')) ? '<em class="aw key">business words</em>' : ''}</div>${where(q)}` : '';
  G.schemeHTML = scheme;
  const work = q => q.work && q.work.length ? `<div class="wrk">${q.work.map(w => `<div><b>${T(w[0])}</b><span>${T(w[1])}</span></div>`).join('')}</div>` : '';
  const dots = (got, m) => `<div class="mdots" aria-label="${got} of ${m} marks">${Array.from({ length: m }, (_, i) => `<i class="${i < got ? 'on' : ''}">${i < got ? '✓' : ''}</i>`).join('')}<b>${got} of ${m}</b></div>`;
  /* my answer next to the right one. has1: there is an answer to show */
  function marked(q, c, has1) {
    const got = c.auto === undefined ? c.got || 0 : c.auto, full = got === q.m;
    let html = '';
    if (q.kind === 'mc') { html += `<div class="opts">${q.opts.map((o, i) => { const l = 'ABCDE'[i], ok = q.ans.includes(l), mine = has1 && c.a.includes(l); return ok || mine ? `<div class="opt ${ok ? 'ok' : 'no'}" style="animation:none"><span class="l">${l}</span><span>${esc(o)}<small class="wy">${ok ? (mine ? 'Right. 1 mark.' : 'This is the right answer.') : `You picked this. ${q.why && q.why[i] ? G.plain(q.why[i]) : 'This answer is wrong.'}`}</small></span></div>` : ''; }).join('')}</div>`; if (q.real) html += scheme(q); if (!full && q.start) html += `<p class="job">${esc(q.start)}</p>`; }
    else {
      const f = v => (v < 0 ? '−' : '') + (q.pre || '') + (q.dp || (q.pre && !Number.isInteger(v)) ? Math.abs(v).toFixed(2) : G.num(Math.abs(v))) + (q.unit ? (q.unit === '%' ? '%' : ' ' + (v === 1 ? q.unit.replace(/s$/, '') : q.unit)) : ''), vals = [].concat(q.ans), names = vals.length > 1 ? ['Gap (i)', 'Gap (ii)'] : ['Answer'];
      html += vals.map((v, i) => { const mine = has1 ? parse(c.a[i]) : null, ok = has1 && G.numRight(mine, v, q); if (!has1) return `<div class="opt ok" style="animation:none"><span>${names[i]}: ${esc(f(v))}<small class="wy">This is the right answer.</small></span></div>`; return `<div class="opt ${ok ? 'ok' : 'no'}" style="animation:none"><span>${names[i]}: ${esc(f(v))}<small class="wy">${ok ? (vals.length > 1 ? 'Right. 1 mark.' : `Right. ${q.m === 1 ? '1 mark' : `All ${q.m} marks`}.`) : `You wrote ${esc((q.pre || '') + String(c.a[i] || 'nothing').replace(/£/g, '') + (q.unit === '%' ? '%' : ''))}.`}</small></span></div>`; }).join('');
      if (has1 && !full && vals.length === 1) { const m = (q.wrong || []).find(w => G.numRight(parse(c.a[0]), w[0], { tol: .02 })); if (m) html += `<div class="steps"><div class="s"><em>What you did</em><span>${T(m[1])}</span></div><div class="s"><em>What to change</em><span>${T(m[2])}</span></div></div>`; }
      html += work(q) + ((q.gg || q.bq && q.g) && q.html ? `<div class="xg">${q.html(4)}</div>` : '') + (q.real ? scheme(q) : '') + (q.end && full ? `<p class="job">${esc(q.end)}</p>` : '');
    }
    if (q.mks) html += `<div class="read paper msch"><b>Mark scheme</b>${q.mks.map(m => `<p><b>${T(m[0])}.</b> ${T(m[1])}</p>`).join('')}</div>`;
    if (q.trap) html += `<div class="trapb"><b>The trap</b><p>${T(q.trap)}</p></div>`;
    return html;
  }
  function markView() {
    const c = cur(), q = Q; if (q.kind === 'write') return selfMark(); frame('Marks', true); const got = c.auto, full = got === q.m; scene(full ? 'happy' : 'ok', full ? 'That’s right!' : got ? 'Nearly right!' : 'Not quite.');
    const html = dots(got, q.m) + marked(q, c, 1);
    el.inn.innerHTML = html; zoom(el.inn); workShot();
    if (!full && q.kind === 'num' && q.m === 2) { el.inn.insertAdjacentHTML('beforeend', `<div class="slate">${say('Did you write the **right sum** in your working? If you did, you still get 1 mark.', 'small')}<div class="opts two"><button type="button" class="opt" data-w="1">Yes, 1 mark</button><button type="button" class="opt" data-w="0">No</button></div></div>`); $$('[data-w]', el.inn).forEach(b => b.onclick = () => finish(+b.dataset.w)); main(null); }
    else main('Next', () => finish(got));
    G.ui.refit(el);
  }
  /* written answers: compare, then go through the marks one at a time */
  function selfMark() {
    const c = cur(), q = Q; c.k = c.k || 0; const mine = c.pap ? 'Your answer is on paper.' : c.a || '';
    if (!c.k) {
      frame('Compare', true); scene('ok', 'Compare the two answers.');
      el.inn.innerHTML = `<p class="qq sm">${esc(q.q)} ${marksTxt(q.m)}</p><div class="cmp"><div class="slate ansm"><b>Your answer</b>${mine.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</div><div>${scheme(q)}</div></div>` + (q.real && q.ms && q.m <= 3 && q.m > 1 ? '<p class="job">The mark scheme shows a few good answers. Your answer only needs to be like <b>one</b> of them.</p>' : ''); zoom(el.inn); workShot(); main('Mark my answer', () => { c.k = 1; c.tk = []; keep(); selfMark(); }); G.ui.refit(el); return;
    }
    const see = () => row(['See both answers again', () => { c.k = 0; keep(); selfMark(); }]);
    if (q.m <= 3) {
      const L = (STEP[q.c] || STEP.X).slice(0, q.c === 'W' ? q.m : 9), i = (c.tk || []).length; frame('Your marks', true); scene('ok');
      el.inn.innerHTML = `<div class="mrows">${L.slice(0, i + 1).map((s, j) => `<div class="mrow ${j < i ? (c.tk[j] ? 'y' : 'nt') : ''}"><b>Mark ${j + 1}</b><span>${T(s)}</span>${j < i ? `<i>${c.tk[j] ? '✓' : '–'}</i>` : ''}</div>`).join('')}</div>` + (i < L.length ? `<p class="qq sm">Does your answer have this?</p><div class="opts two"><button type="button" class="opt" data-y="1">Yes</button><button type="button" class="opt" data-y="0">No</button></div>` : '') + (i >= L.length ? `<div class="slate lose"><b>How people lose marks on this kind of question</b><p>${T(LOSE[q.c] || '')}</p></div>` : '');
      $$('[data-y]', el.inn).forEach(b => b.onclick = () => { c.tk.push(+b.dataset.y); keep(); G.snd(+b.dataset.y ? 'ok' : 'tick'); selfMark(); });
      see(); if (i >= L.length) { let n = c.tk.reduce((a, b) => a + b, 0); if (/[XO]/.test(q.c) && !c.tk[0]) n = 0; main('Save my mark', () => finish(n)); } else main(null); G.ui.refit(el); return;
    }
    const cmd = FULL[q.c], L = G.TICK[cmd]; c.tk = c.tk || [];
    if (c.k === 1) {
      frame('Tick-list', true); scene('ok'); const k = c.pap ? null : G.spotted(mine);
      el.inn.innerHTML = say('What does your answer have? Tick each one that’s true.') + (k === null ? '' : `<p class="job">The game found <b>${k}</b> joining word${k === 1 ? '' : 's'} (like “as a result”).</p>`) + `<div class="opts">${L.map((s, i) => `<button type="button" class="check" role="checkbox" aria-checked="${c.tk.includes(i)}"><span class="bx">${G.ICON.tick}</span><span>${T(s)}</span></button>`).join('')}</div>`;
      $$('.check', el.inn).forEach((b, i) => b.onclick = () => { const at = c.tk.indexOf(i); if (at < 0) c.tk.push(i); else c.tk.splice(at, 1); b.setAttribute('aria-checked', at < 0); G.snd('tick'); keep(); }); see(); main('Next', () => { c.k = 2; c.mk = G.suggest(q.c, q.m, c.tk).n; keep(); selfMark(); }); G.ui.refit(el); return;
    }
    const sg = G.suggest(q.c, q.m, c.tk); frame('Your mark', true); scene('ok');
    el.inn.innerHTML = say(`From your ticks, your answer gets about **${sg.n} out of ${q.m}** marks.${sg.cap ? ' ' + sg.cap : ''} Use − and + if you think it should be different.`) + `<div class="pick"><button type="button" class="btn" data-d="-1" aria-label="One less">−</button><b class="mkv"></b><button type="button" class="btn" data-d="1" aria-label="One more">+</button></div>` + `<div class="slate lose"><b>How people lose marks on this kind of question</b><p>${T(LOSE[q.c])}</p></div>`;
    const paint = () => { $('.mkv', el.inn).textContent = `${c.mk} of ${q.m}`; }; $$('[data-d]', el.inn).forEach(b => b.onclick = () => { c.mk = Math.max(0, Math.min(q.m, c.mk + +b.dataset.d)); G.snd('tick'); keep(); paint(); }); paint(); row(['Change my ticks', () => { c.k = 1; keep(); selfMark(); }]); main('Save my mark', () => finish(c.mk)); G.ui.refit(el);
  }
  /* a fair starting mark from the tick-list, using the teacher's limits */
  G.suggest = (c, m, tk) => { const L = G.TICK[FULL[c]], n = L.length; let v = Math.round(m * tk.length / n), cap = ''; const has = re => L.some((s, i) => re.test(s) && tk.includes(i)); if (c === 'D' && !has(/linked steps/) && v > 3) { v = 3; cap = 'Without linked steps, the most you can get is 3.'; } if (c === 'A' && !has(/case study/) && v > 3) { v = 3; cap = 'Without case study facts, the most you can get is 3.'; } return { n: v, cap }; };

  /* remember a mark. Low marks come back after 1, 3 and 7 days. again: the same answer, marked a second time */
  G.prac.note = (id, got, m, again) => { const s = S(), d = G.day(), L = s.log[id] = s.log[id] || { n: 0, got: 0, max: 0 }, first = !L.n, low = got < m * .6; if (!again || first) L.n++; L.got = got; L.max = m; L.day = d; if (low) L.back = [d + 1, d + 3, d + 7]; else if (L.back) { L.back = L.back.filter(x => x > d); if (!L.back.length || got === m) delete L.back; } return { first, low }; };
  /* taught step by step: it isn't right or wrong. One of the same kind comes back another day */
  G.prac.helped = id => { const s = S(), d = G.day(), L = s.log[id] = s.log[id] || { n: 0, got: 0, max: 0 }; L.hp = d; L.back = [d + 1, d + 4]; G.save(); };
  /* instead of the very same question, another one of the same kind that I haven't done */
  const swap = (id, t) => { const L = S().log, l = L[id]; if (!l || !l.hp || l.n || !(l.back || []).some(x => x <= G.day())) return id; const m = meta(id), A = pool(null, 'mix', 'all').filter(x => { const y = meta(x); return !L[x] && y.c === m.c && y.m === m.m && y.t.some(z => m.t.includes(z)) && (!t || has(y, t)); }); if (!A.length) return id; l.back = l.back.filter(x => x > G.day()); if (!l.back.length) delete l.back; return G.rng(G.seed()).pick(A); };
  G.practise = (t, f) => begin(t, f || 'mix');
  function finish(got, how) {
    const c = cur(), s = S(); record(c.hd ? 'help' : 'done', got); const { first, low } = c.hd ? { first: 0, low: false } : G.prac.note(c.id, got, Q.m); if (!c.hd) G.teach.mark(G.teach.typeOf(Q), got, Q.m);
    const pay = c.hd || c.again ? 1 : got ? (first ? 2 : 1) + Math.ceil(got / 2) : 1; c.ph = 'done'; c.got = got; c.pay = pay; c.low = low; if (!c.again) { s.n = (s.n || 0) + 1; s.set = (s.set || 0) + 1; plan1(); } G.earn(pay, $('.mdots,.mkv,.mrow', app) || $('.panel', app)); keep(); setTimeout(doneView, how || G.calm() ? 0 : 380);
  }
  function doneView() {
    const c = cur(); if (!c) return; if (c.again) return againDone(); if (!$('.prac', app) && app.children.length && !el) return; const end = (S().set || 0) % 5 === 0 && S().set, n = Q.r && G.nights[Q.r]; S().set = S().set || 0; frame(end ? '5 of 5' : 'Done', false); if (end) $('.bar i', app).style.width = '100%';
    scene(c.low ? 'ok' : 'happy', c.hd ? 'You learned how to do it.' : c.low ? 'You’ll get to try it again.' : end ? 'You’ve done 5 questions!' : 'Well done!');
    el.inn.innerHTML = dots(c.got, Q.m) + say(c.hd ? '**Learned with help.** It isn’t counted as right or wrong. One like it will come back another day.' : c.low ? 'You’ll get this question again on **another day**. Trying again helps you remember it.' : c.got === Q.m ? 'Full marks!' : 'You got most of the marks.', 'center') + `<p class="center">${T(`{g:+${gbp(c.pay)}|into your savings}`)}</p>` + (n ? `<button type="button" class="nbtn" data-a="learn"><span>Learn this topic: ${n.title}<br><small>${G.nightLabel(n)}</small></span><span class="d" style="background:var(--price)">Play</span></button>` : '');
    if (c.low && (c.of || (c.of = G.teach.offer(G.teach.typeOf(Q)) ? 1 : 0))) { const b = h(G.teach.offerHTML); $('.mdots', el.inn).after(b); $('.btn', b).onclick = teachMe; }
    const l = $('[data-a=learn]', app); if (l) l.onclick = () => { S().cur = null; keep(); G.open(Q.r); };
    $('[data-a=help]', app).outerHTML = '<button type="button" class="btn" data-a="stop">Stop here</button>'; $('[data-a=stop]', app).onclick = () => { S().cur = null; keep(); G.home(); };
    if (end && S().pl) return main('Back to my plan', () => { S().cur = null; keep(); G.plan.page(); });
    main(end ? '5 more questions' : 'Next question', () => { const f = c.f === 'back' && !dueNow().length ? 'mix' : c.f; if (f !== c.f) G.toast('You’ve done them all. Here are some new ones.'); nextQ(c.t, f); });
  }

  /* a second try is finished: both tries, side by side in words. Then back to my place */
  function againDone() {
    const c = cur(), k = G.tries.key(c.id, c.seed), L = G.tries.of(k), a = L[0], up = !c.hd && a && a.k === 'done' && c.got > a.got; if (!$('.prac', app) && app.children.length && !el) return; frame('Done', false); scene(up || c.got === Q.m ? 'happy' : 'ok', c.hd ? 'You learned how to do it.' : up ? 'That’s better than last time!' : c.got === Q.m ? 'Full marks!' : 'Good. You tried again.');
    el.inn.innerHTML = (c.hd ? '' : dots(c.got, Q.m)) + G.tries.line(L) + say(c.low && !c.hd ? 'You’ll get this question again on **another day**.' : 'Your old answer is still saved.', 'center') + `<p class="center">${T(`{g:+${gbp(c.pay)}|into your savings}`)}</p>`;
    $('[data-a=help]', app).outerHTML = '<button type="button" class="btn quiet" data-a="see">See both tries</button>'; $('[data-a=see]', app).onclick = () => { const f = c.from; s2(); G.prac.look(k, f); }; const s2 = () => { const s = S(); s.cur = s.hold || null; delete s.hold; };
    main(c.from === 'mine' ? 'Back to my questions' : 'Carry on', carryOn);
  }

  /* ---------------- "I don't get it", one step at a time ---------------- */
  const PLAN = { W: ['Read every option before you choose.', 'Cross out the ones you know are wrong.', 'Choose from the ones that are left. Never leave it blank.'], C: ['Write the sum first, with the numbers in it. That can get you 1 mark.', 'Work it out.', 'Write the answer, with its unit (like £ or %). Only round it if the question tells you to.'], T: ['Find the row and the month.', 'Use the numbers above or next to the gap.', 'Check that the numbers in the column still add up.'], S: ['Write one short sentence, with a fact from the case study.', 'Then stop. It’s only 1 mark, so you don’t need reasons.'], G: ['Write one short answer.', 'Then stop. It’s only 1 mark, so you don’t need reasons.'], F: ['Say what it means in one sentence.', 'Don’t use the same word to explain it.'], I: ['Find it in the question, graph or table.', 'Write only that. You don’t need reasons.'], O: ['One point that fits **this** business.', 'Then “as a result…” and what happens next. Use a case study fact.'], X: ['One point.', '“This is because…”', '“As a result…”'], D: ['**Paragraph 1:** one point, then 3 linked steps.', '**Paragraph 2:** a different point, then 3 linked steps.', 'Use the main business word from the question.'], A: ['**Paragraph 1:** one point, then 3 linked steps. Use case study facts.', '**Paragraph 2:** a different point, then 3 linked steps. Use more facts.', 'You don’t need a conclusion.'], J: ['**Paragraph 1:** choose one option. Say why it’s good.', '**Paragraph 2:** “However…” Say what’s bad about the same option.', '**Paragraph 3:** your decision, and one new, important reason. Then “This depends on…”'], E: ['**Paragraph 1:** reasons for, with 3 linked steps.', '**Paragraph 2:** “However…” and reasons against, with 3 linked steps.', '**Paragraph 3:** your decision, and the most important reason. Then “This depends on…”'] };
  G.PPLAN = PLAN;
  G.hintSteps = q => helpSteps(q, true);
  function helpSteps(q, over) {
    const L = [];
    L.push(['The important words in the question', () => { const html = words(q, true), k = ['c', 'm', 't', 'n'].filter(x => html.includes(`h-${x}"`)); return `<div class="slate">${html}</div><div class="hleg">${k.map(x => `<span><mark class="h-${x}">Aa</mark>${{ c: 'what to do', m: 'marks', t: 'business words', n: 'numbers' }[x]}</span>`).join('')}</div>`; }]);
    L.push(['What the question is asking', () => say(q.ask || 'Read the coloured words again.') + (G.qTip ? G.qTip(q.c, q.m) : '')]);
    if (q.steps) q.steps.slice(0, 3).forEach((s, i) => L.push([['Read the title', 'Read both axes', 'Find the point'][i], () => `<div class="xg">${q.html(i + 1)}</div>` + say(s, 'small')]));
    else if (q.figs.length && (q.where || q.figs[0].hi)) L.push(['Where to look', () => q.figs.map(f => figHTML(f, true)).join('') + say(esc(q.where || 'Look at the part in the yellow box.'), 'small')]);
    else if (q.html && q.kind === 'num') L.push(['Which numbers to use', () => pics(q) + say(q.bq ? 'You may not need every number. Read what each one is.' : q.about ? 'Read what each number is. You’ll use these in your sum.' : 'Read what each number is.', 'small')]);
    if (q.cs && q.sent && q.sent.length) L.push(['Useful parts of the case study', () => {
      const n = q.sent.length, L = S().lit = S().lit || {};
      if (!over) setTimeout(() => { const b = $('[data-a=lit]', el.inn), f = $('[data-a=hunt]', el.inn); if (!b || !book) return; b.onclick = () => { G.snd('tick'); L[q.id] = 1; delete cur().hu; keep(); book.useful(); }; f.onclick = () => { G.snd('tick'); delete L[q.id]; keep(); book.hunt(); }; }, 0);
      return say(`The case study has **${n} useful sentence${n === 1 ? '' : 's'}** for this question.`) + (q.where && !q.figs.length ? `<p class="job">${esc(q.where)}</p>` : '') + `<div class="fnd"><button type="button" class="btn" data-a="hunt">Let me find ${n === 1 ? 'it' : 'them'} first</button><button type="button" class="btn" data-a="lit">Show me ${n === 1 ? 'it' : 'them'}</button></div>`;
    }]);
    L.push([q.m >= 6 ? 'Your paragraph plan' : 'Your plan', () => `<ol class="plan big">${PLAN[q.c].map(p => `<li>${T(p)}</li>`).join('')}</ol>`]);
    L.push([q.kind === 'mc' ? (q.real ? 'A tip' : 'One wrong answer') : q.steps ? 'What to do now' : q.kind === 'num' ? 'How to start' : 'Your first few words', () => q.steps ? `<div class="xg">${q.html(3)}</div>` + say(q.steps[3]) : q.kind === 'mc' && !q.real ? clue(q) : `<div class="slate startr">${esc(q.start || PLAN[q.c][0])}</div>` + (q.kind === 'write' ? '<p class="job">Copy those words. Then finish the sentence.</p>' : '')]);
    return L;
  }
  const clue = q => { const i = q.opts.findIndex((o, k) => !q.ans.includes('ABCDE'[k])); return say(`The answer is **not** ${'ABCDE'[i]}, “${esc(q.opts[i])}”.`) + `<p class="job">${T(q.why[i] || 'Now choose from the other answers.')}</p>`; };
  function helpView() {
    const c = cur(), L = helpSteps(Q), i = Math.min(L.length - 1, c.hp - 1), last = i === L.length - 1, back = () => { delete c.hp; if (!c.ph) c.ph = 'ask'; keep(); view(); };
    frame(`Help ${i + 1} of ${L.length}`, true); $('.bar i', app).style.width = (i + 1) / L.length * 100 + '%'; scene('happy', 'Here’s some help.');
    el.inn.innerHTML = `<p class="kicker">${L[i][0]}</p>` + L[i][1](); zoom(el.inn); const n = Q.r && G.nights[Q.r];
    if (last) { const b = h('<button type="button" class="btn xtr" data-a="tch">Teach me how<small>We do it together, one step at a time</small></button>'); b.onclick = teachMe; el.inn.appendChild(b); }
    if (last && n) { const b = h(`<button type="button" class="nbtn"><span>Still stuck? Learn about it: ${n.title}<br><small>${G.nightLabel(n)}</small></span><span class="d" style="background:var(--price)">Play</span></button>`); b.onclick = () => { delete c.hp; keep(); G.open(Q.r); }; el.inn.appendChild(b); }
    $('[data-a=help]', app).outerHTML = `<button type="button" class="btn quiet" data-a="bk">${last ? (i ? 'Last hint' : '') : 'Back to my question'}</button>`; $('[data-a=bk]', app).onclick = last ? () => { c.hp = i; keep(); helpView(); } : back;
    main(last ? 'Try the question' : 'Next hint', last ? back : () => { c.hp = i + 2; keep(); G.snd('tick'); helpView(); }); G.ui.refit(el);
  }
  G.pracView = view; G.pracNext = nextQ;
})();
