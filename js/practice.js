/* Topic Practice: pick a topic, pick the marks, and exam questions appear. No clock, lots of help.
   Real questions are read from the papers added on this device (js/papers.js). New ones are written for this game.
   The save only keeps question numbers, marks and what YOU wrote: never any words from a paper. */
(function () {
  const G = window.G, { h, $, $$, T, esc, gbp } = G, say = G.sayHTML, P = G.papers, app = document.getElementById('app');
  const S = () => G.S.prac, TOP = ['1.1', '1.2', '1.3', '1.4', '1.5', '2.1', '2.2', '2.3'];
  const NAME = { W: 'Multiple choice', X: 'Explain', D: 'Discuss', O: 'Outline', A: 'Analyse', S: 'State', G: 'Give', F: 'Define', I: 'Identify', C: 'Calculate', T: 'Complete the table', J: 'Justify', E: 'Evaluate' }, CODE = {}; Object.keys(NAME).forEach(k => { CODE[NAME[k]] = k; }); CODE.Complete = 'T';
  const FULL = { X: 'Explain', D: 'Discuss', O: 'Outline', A: 'Analyse', S: 'State', J: 'Justify', E: 'Evaluate' };
  G.QNAME = NAME;

  /* ---------------- one shape for every question, real or new ---------------- */
  const nightOf = {}, case1 = { c11: 'case-1.1', c12: 'case-1.2', c13: 'case-1.3', c14: 'case-1.4', c15: 'case-1.5', c21: 'case-2.1', c22: 'case-2.2', c23: 'case-2.3' };
  const ntTopic = t => /^\d\.\d$/.test(t) ? t : null;
  const META = {}; let made = false;
  const build = () => {
    if (made) return; made = true;
    Object.values(G.nights).forEach(n => n.steps.forEach(s => { if (s.q && !nightOf[s.q]) nightOf[s.q] = n; }));
    Object.values(G.bank).forEach(b => { const o = (G.PASK[b.id] || []), n = nightOf[b.id], t = o[1] || (n && ntTopic(n.topic) ? [n.topic] : null); if (t) META['b:' + b.id] = { t, r: o[2] || G.PROUND[b.id] || n.id, c: CODE[b.cmd], m: b.marks }; });
    Object.keys(G.skills).forEach(k => {
      const sk = G.skills[k], n = nightOf[k], t = ntTopic(sk.topic) || (/^t1-(profit|be)$/.test(k) ? '1.3' : k === 't1-identify' ? '1.2' : k === 'x-dpcalc' ? '1.5' : null); if (!t || !n) return;
      const r = k === 't1-identify' ? '1.2.4' : k === 't1-profit' ? '1.3.2a' : k === 't1-be' ? '1.3.2b' : k === 'x-dpcalc' ? '1.5.4a' : G.PROUND[k] || n.id;
      if (G.PMC[k]) META['s:' + k] = { t: [t], r, c: 'W', m: /two$|-why$/.test(k) ? 2 : 1 };
      else if (k !== 'chart-read' && !/^(be-units|interest|profit)$/.test(k)) { let s; try { s = sk.make(G.rng(9), {}); } catch (e) { return; } if (s.type === 'calc') META['s:' + k] = { t: [t], r, c: 'C', m: 2 }; }
    });
    G.XQ.forEach(q => { META['n:' + q.id] = { t: q.t, r: q.r, c: q.c, m: q.m }; });
    Object.keys(G.graph.kinds).forEach(k => { META['g:' + k] = { t: G.graph.kinds[k].topics, r: '', c: 'C', m: 0, g: k !== 'avg', avg: k === 'avg', mk: k === 'map' ? [1] : /cash|avg/.test(k) ? [2] : [1, 2] }; });
    (G.MOCK ? G.MOCK.list() : []).forEach(q => { if (q.t && !q.skip) META['m:' + q.id] = { t: q.t, r: q.r, c: q.c, m: q.m, g: !!q.fig }; });
  };
  const realMeta = {}; Object.keys(G.PWHERE).forEach(p => Object.keys(G.PWHERE[p].qs).forEach(n => { const q = G.PWHERE[p].qs[n], hp = G.PHELP[p][n]; realMeta[`r:${p}:${n}`] = { t: Array.from(new Set(hp[0].split(',').map(x => x.trim().slice(0, 3)))), rs: hp[0].split(',').map(x => x.trim()), c: q.c, m: q.m, g: !!q.g, nb: q.nb, p, n }; }));
  const meta = id => { build(); return id[0] === 'r' ? realMeta[id] : META[id]; };
  G.qMeta = meta;
  const isReal = id => id[0] === 'r', ready = id => !isReal(id) || (!realMeta[id].nb && P.has(realMeta[id].p) && !!P.cuts[realMeta[id].p].qs[realMeta[id].n]);
  const wantsAvg = id => { if (!isReal(id)) return !!META[id].avg; const m = realMeta[id]; return m.c === 'C' && P.has(m.p) && /\b(average|mean)\b/i.test(P.cuts[m.p].qs[m.n].q); };
  const FILT = { mix: () => true, graph: m => m.g, calc: m => m.mk ? m.mk.includes(2) : m.c === 'C' || m.c === 'T', dgi: m => /[FGI]/.test(m.c) && m.m === 1 && !m.g, avg: (m, id) => wantsAvg(id) };
  const fits = (id, t, f) => { const m = meta(id); if (t ? !m.t.includes(t) : !m.t.some(x => TOP.includes(x))) return false; if (FILT[f]) return !!FILT[f](m, id); return m.mk ? m.mk.includes(+f) : m.m === +f; };
  const allIds = () => { build(); return Object.keys(realMeta).concat(Object.keys(META)); };
  const pool = (t, f, src) => allIds().filter(id => ready(id) && (src === 'real' ? isReal(id) : src === 'new' ? !isReal(id) : true) && fits(id, t, f));
  G.prac = { pool, meta, fits, allIds, ready };

  /* the invented stories */
  const storyKey = id => id === 't1-justify' || id === 't1-evaluate' ? 't2' : id.split('-')[0];
  const story = id => { const k = storyKey(id), q = G.PSTORY[k]; if (!q || !/^(State|Outline|Analyse|Justify|Evaluate)$/.test((G.bank[id] || {}).cmd || 'State')) return null; const p = []; q.n.forEach(n => G.nights[n].steps.filter(s => s.type === 'read').forEach(s => s.text.map(x => typeof x === 'string' ? x : x.t).join('').split('\n').forEach(x => x.trim() && p.push(G.plain(x.trim()))))); (q.x || []).forEach(x => p.push(x)); return { title: q.t, paras: p, figs: [], info: G.skills[id] && G.skills[id].make(G.rng(3), {}).info || (q.info ? G.skills[q.info].make(G.rng(3), {}).info : null) }; };

  const secOf = n => +n[0] >= 7 ? 'C' : +n[0] >= 4 ? 'B' : 'A';
  const paperName = p => P.name(p);
  /* seed only matters for questions with new numbers or shuffled options */
  const SUMQ = { 'fx-calc': 'Calculate the cost of the handles in pounds (£).', 'c15-fx': 'Calculate the cost of the boards in pounds (£).', 'wage-calc': 'Calculate the extra cost of wages each week.', 'fran-royalty': 'Calculate the royalty Rory must pay.', 'liab-calc': 'Calculate how much Hattie must pay from her own savings.', 'c22-profit': 'Calculate how much money is left from the pots each month, after paying to make them.', 'c23-left': 'Calculate how much money is left from the slippers each month, after paying to make them.', 'place-calc': 'Calculate how much money is left in total, after making and posting them.', 'c12-pct': 'Calculate the percentage of people who would come every week.' };
  G.question = function (id, seed) {
    const m = meta(id); if (!m) return null; const kind = id[0], key = id.slice(2);
    let q = { id, t: m.t, r: m.r, c: m.c, m: m.m, real: isReal(id), stem: [], figs: [] };
    if (kind === 'r') {
      if (!ready(id)) return null; const w = G.PWHERE[m.p].qs[m.n], cut = P.cuts[m.p], c = cut.qs[m.n], hp = G.PHELP[m.p][m.n], cs = cut.cs[secOf(m.n)];
      Object.assign(q, { name: `${paperName(m.p)}, question ${m.n[0]}(${m.n.slice(1)})`, stem: c.stem, q: c.q, opts: c.opts, ms: c.ms, af: c.af && cut.figs[c.af], figs: (c.f || []).map((k, i) => Object.assign({ hi: i ? null : w.h }, cut.figs[k])), ask: hp[1], start: hp[2], sent: hp[3] || [], where: hp[4], g: !!w.g });
      if (cs) q.cs = { title: 'The case study', paras: cs.t, figs: cs.f.map(k => cut.figs[k]) };
      q.kind = c.opts && Array.isArray(c.ans) && c.ans.length === m.m ? 'mc' : m.c === 'C' && typeof c.ans === 'number' ? 'num' : m.c === 'T' && Array.isArray(c.ans) && c.ans.length === 2 ? 'two' : 'write'; q.ans = c.ans;
      if (q.kind === 'num') { const ms = c.ms.join(' | '), a = ms.match(/Answer:\s*[^\d£$€]*([£$€]?)\s*[\d ,.]+\s*(%|[a-z]+)?/) || (/Answer:/.test(ms) ? [] : (ms.match(/=\s*[£$€]?\s*\d[\d ,.]*\s[A-Za-z]+/g) || []).slice(-1).map(x => ['', (x.match(/[£$€]/) || [''])[0], x.match(/[A-Za-z]+$/)[0].toLowerCase()])[0]) || []; q.pre = a[1] || ''; q.unit = a[2] === '%' || (!a[1] && !a[2] && /percentage|per cent/i.test(c.q)) ? '%' : /^(or|of|for)$/.test(a[2] || '') ? '' : a[2] || ''; if (/(without|include|omit)\s+(the\s+)?000/i.test(ms) && q.ans % 1000 === 0) q.alt = q.ans / 1000; }
      q.odd = c.q.length < 12 || /[\uFFFD\uE000-\uF8FF]/.test(c.q);
    } else if (kind === 'b') {
      const b = G.bank[key]; Object.assign(q, { name: 'New question', q: `${b.cmd} ${b.q}`, kind: 'write', bank: b, ask: (G.PASK[key] || [''])[0], start: G.starterOf({ t: b.paras[0][0], k: 0, p: 0 }) + '…', model: b.paras });
      if (/^(State|Outline|Analyse|Justify|Evaluate)$/.test(b.cmd)) { q.cs = story(key); q.sent = useful(q.cs, b); }
    } else if (kind === 'n') {
      const x = G.XQ.find(z => z.id === key); Object.assign(q, { name: 'New question', q: x.q, ask: x.ask }); if (x.opts) options(q, x.opts.map(o => ({ t: o[0], why: o[1], ok: o[2] })), seed); else Object.assign(q, { kind: 'write', good: x.good, start: x.start });
    } else if (kind === 's') {
      const s = G.skills[key].make(G.rng(seed), {}); q.name = 'New question'; if (/^c\d\d/.test(key) && G.PSTORY[key.slice(0, 3)]) { if (s.type === 'mcq') q.cs = story(key.slice(0, 3) + '-x') || null; }
      if (s.type === 'mcq') { q.q = G.plain(s.say); q.ask = G.PMC[key]; q.info = s.info; options(q, s.opts.map(o => ({ t: G.plain(o.t), why: o.fix || '', ok: o.ok ? 1 : 0 })), seed); }
      else {
        q.kind = 'num'; q.q = SUMQ[key] || G.plain(s.ask).replace(/^Find /, 'Calculate ').replace(/^How many (.+?) to break even\?/, 'Calculate how many $1 must be sold to break even.').replace(/^What’s /, 'Calculate ').replace(/^By how much would (.+?) fall (.+?)\?$/, 'Calculate how much $1 would fall $2.').replace(/^How /, 'Calculate how ').replace(/\?$/, '.');
        const who = s.data.map(d => d.why).join(' '); q.stem = [G.plain(s.why)]; q.html = () => G.xtable('Information', [['What it is', 'Number']].concat(s.data.map(d => [G.cap(d.t), d.v])), null, 0); q.about = who; q.ask = `You’re finding one number. ${s.unit === '%' ? 'It’s a percentage: how many out of every 100.' : s.unit === '£' ? 'It’s money, so your answer is in pounds (£).' : `Your answer is a number of ${s.unit}.`}`;
        q.unit = s.unit === '£' ? '' : s.unit || ''; q.pre = s.unit === '£' ? '£' : ''; q.ans = G.M.r2(s.ans); q.tol = s.tol; q.neg = s.ans < 0 || /minus|loss/.test(s.ask); q.wrong = (s.mistakes || []).filter(z => z && isFinite(z.v)).map(z => [z.v, G.plain(z.did), z.fix]); q.start = G.plain(s.first); q.work = (s.help || []).map(z => [z.done, z.say]); q.dp = Number.isInteger(G.M.r2(s.ans)) || q.pre === '£' && Math.abs(s.ans * 100 % 100) < 1e-6 ? 0 : 2; if (q.dp && !/decimal/.test(q.q)) q.q = q.q.replace(/^Calculate /, 'Calculate, to 2 decimal places, ').replace(/\.$/, '.'); q.end = G.plain(s.end || '');
      }
    } else if (kind === 'm') { Object.assign(q, G.MOCK.make(key), { id, name: 'New question', real: false }); if (q.optsRaw) options(q, q.optsRaw, seed); if (q.bank) { q.start = G.starterOf({ t: q.bank.paras[0][0], k: 0, p: 0 }) + '…'; if (q.cs) q.sent = useful(q.cs, q.bank); } }
    else if (kind === 'g') {
      const f = S().f, t = S().t || null, r0 = G.rng(seed); let g, i = 0; do g = G.graph.make(key, Math.floor(r0.f() * 4e9), t && G.graph.kinds[key].topics.includes(t) ? t : undefined); while ((/^[12]$/.test(f) && g.marks !== +f || (f === 'calc' && g.marks !== 2) || (t && !g.topics.includes(t))) && ++i < 300);
      Object.assign(q, { name: 'New question', stem: g.stem, q: g.q, m: g.marks, c: g.cmd === 'Calculate' ? 'C' : g.cmd === 'Complete' ? 'T' : 'I', t: g.topics, r: g.round, kind: g.kind, ans: g.ans, opts: g.opts, pre: g.pre || '', unit: g.unit || '', dp: g.dp || 0, neg: g.neg, wrong: g.wrong, work: g.work, steps: g.steps, html: g.draw, gg: 1, g: g.graph, ask: askGraph(g) });
    }
    if (m.rs) q.r = m.rs.find(x => G.nights[x]) || '';
    if (q.kind === 'mc') q.pick = q.ans.length;
    return q;
  };
  const askGraph = g => g.kind === 'two' ? 'Two numbers are missing. Work out what they should be.' : g.avg ? 'Add the numbers up. Then share them out equally.' : /percentage (in|de)crease/.test(g.q) ? 'How big is the change, out of every 100?' : /^Identify/.test(g.q) ? 'Just find it. There’s no sum to do.' : 'Read what you need first. Then do one sum.';
  function options(q, list, seed) { const L = seed === 0 ? list : G.rng((seed || 1) + 77).shuffle(list); q.kind = 'mc'; q.opts = L.map(o => G.plain(o.t)); q.why = L.map(o => o.why); q.ans = L.map((o, i) => o.ok ? 'ABCDE'[i] : '').filter(Boolean); }
  /* sentences of a story that hold a detail the model answer uses */
  function useful(cs, b) { if (!cs) return []; const L = [].concat(...cs.paras.map(G.sentences)), out = new Set(), D = b.paras.flat().join(' ').match(/~[^~]+~/g) || []; D.forEach(d => { const w = d.toLowerCase().replace(/[^a-z0-9£%,.$ ]/g, '').split(/\s+/).map(x => x.replace(/[.,]$/, '')).filter(x => x.length > 3 || /\d/.test(x)); let best = -1, top = 0; L.forEach((s, i) => { const t = s.toLowerCase(), k = w.reduce((a, x) => a + (t.includes(x) ? /\d/.test(x) ? 2 : 1 : 0), 0); if (k > top) { top = k; best = i; } }); if (best >= 0 && top >= Math.min(2, w.length)) out.add(best); }); return Array.from(out).sort((a, b) => a - b); }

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
  const figHTML = (f, hi) => `<button type="button" class="xfig" data-zoom="1" aria-label="Make it bigger"><span class="xin"><img src="${f.d}" alt="A graph or table from your paper">${hi && f.hi ? f.hi.map(b => `<i class="xhi" style="left:${((b[0] - f.x) / f.w * 100).toFixed(1)}%;top:${((b[1] - f.y) / f.h * 100).toFixed(1)}%;width:${((b[2] - b[0]) / f.w * 100).toFixed(1)}%;height:${((b[3] - b[1]) / f.h * 100).toFixed(1)}%"></i>`).join('') : ''}</span><small>Tap to zoom</small></button>`;
  const pics = (q, st, hi) => (q.html ? `<div class="xg">${q.html(st || 0)}</div>` : '') + (q.info ? G.infoHTML(q) : '') + q.figs.map(f => figHTML(f, hi)).join('');
  const tagRow = q => `<div class="qtag"><span class="${q.real ? 'real' : 'new'}">${q.real ? 'Real question' : 'New question'}</span>${q.real ? `<span class="src">${esc(q.name)}</span>` : ''}<b>${q.m} mark${q.m === 1 ? '' : 's'}</b></div>`;
  const words = (q, ink) => { const line = (s, a, b) => { const t = q.real || q.gg ? s : G.plain(s); return ink ? G.inkQuestion(t, a, b) : esc(t); }; return (q.stem.length ? `<div class="qstem">${q.stem.map(s => `<p>${line(s, false, false)}</p>`).join('')}</div>` : '') + `<p class="qq">${splitQ(q.q).map(s => line(s, true, true)).join('<br>')} <span class="${ink ? 'h-m' : 'mk'}">${marksTxt(q.m)}</span></p>`; };
  const splitQ = s => s.split(/\s(?=Option [12]\b(?! or| \())/);
  G.qParts = { figHTML, pics, words, tagRow, splitQ, marksTxt };
  const zoom = el => $$('[data-zoom]', el).forEach(b => b.onclick = () => bigPic($('img', b).src));
  const bigPic = src => { const v = h(`<div class="zoomv" role="dialog" aria-label="Bigger picture"><div class="zoomin"><img src="${src}" alt=""></div><button type="button" class="btn main">Close</button></div>`); document.body.appendChild(v); $('.btn', v).onclick = () => v.remove(); $('.btn', v).focus(); };
  G.zoomPics = zoom;

  /* a case study in small pieces to swipe through. lit: which sentences to colour */
  const pieces = (cs, lit) => {
    const out = []; let k = 0; cs.paras.forEach(p => { let cur = []; G.sentences(p).forEach(s => { const n = cur.reduce((a, x) => a + x.s.split(' ').length, 0); if (n && n + s.split(' ').length > 32) { out.push(cur); cur = []; } cur.push({ s, i: k++ }); }); if (cur.length) out.push(cur); });
    const cards = out.map(c => ({ on: lit && c.some(x => lit.includes(x.i)), html: `<p>${c.map(x => lit && lit.includes(x.i) ? `<mark class="h-u">${esc(x.s)}</mark>` : esc(x.s)).join(' ')}</p>` }));
    if (cs.info) cards.push({ html: G.infoHTML({ info: cs.info }), on: 0 }); if (cs.html) cards.push({ html: `<div class="xg">${cs.html()}</div>`, on: 0 }); (cs.figs || []).forEach(f => cards.push({ html: figHTML(f), on: 0 })); return cards;
  };
  function swiper(el, cards, from) {
    el.innerHTML = `<div class="swipe" tabindex="0" aria-label="The story, in ${cards.length} pieces">${cards.map((c, i) => `<div class="swc"><small>${i + 1} of ${cards.length}</small>${c.html}</div>`).join('')}</div><div class="swn"><button type="button" class="btn" data-s="-1" aria-label="Back one">←</button><span class="dots2">${cards.map(() => '<i></i>').join('')}</span><button type="button" class="btn" data-s="1" aria-label="Next piece">→</button></div>`;
    const s = $('.swipe', el), at = () => Math.round(s.scrollLeft / Math.max(1, s.clientWidth)), paint = () => { const i = at(); $$('.dots2 i', el).forEach((d, j) => d.classList.toggle('on', j === i)); $('[data-s="-1"]', el).disabled = i <= 0; $('[data-s="1"]', el).disabled = i >= cards.length - 1; if (el._on) el._on(i); };
    const go = i => s.scrollTo({ left: i * s.clientWidth, behavior: G.calm() ? 'auto' : 'smooth' }); el._go = d => go(Math.max(0, Math.min(cards.length - 1, at() + d))); el._at = at;
    s.addEventListener('scroll', () => { clearTimeout(s._t); s._t = setTimeout(paint, 40); }); $$('[data-s]', el).forEach(b => b.onclick = () => el._go(+b.dataset.s)); zoom(el); if (from) s.scrollLeft = from * s.clientWidth; paint();
  }
  G.storyPop = (cs, lit) => { G.pop(`<h3>${esc(cs.title)}</h3><div class="swh"></div>`); const cards = pieces(cs, lit); swiper($('#pop .swh'), cards, lit ? Math.max(0, cards.findIndex(c => c.on)) : 0); };

  /* ---------------- choosing ---------------- */
  const tname = t => (G.TOPICS.find(x => x.id === t) || {}).name || '';
  const MK = [['1', '1 mark'], ['2', '2 marks'], ['3', '3 marks'], ['6', '6 marks'], ['9', '9 marks'], ['12', '12 marks']], KIND = [['graph', 'Graphs'], ['calc', 'Calculations'], ['avg', 'Averages'], ['dgi', 'Define, Give, Identify']];
  const fname = f => f === 'mix' ? 'Mix it up' : (MK.concat(KIND).find(x => x[0] === f) || ['', ''])[1];
  const qs = n => `${n} question${n === 1 ? '' : 's'}`;
  /* the weakest topic so far, from marks here and answers in the game */
  G.weakTopic = () => { const L = S().log, score = {}; TOP.forEach(t => { score[t] = [0, 0]; }); Object.keys(L).forEach(id => { const m = meta(id); if (m) m.t.forEach(t => { if (score[t]) { score[t][0] += L[id].got; score[t][1] += L[id].max; } }); }); Object.keys(G.S.skills).forEach(k => { const t = G.skills[k] && G.skills[k].topic, s = G.S.skills[k]; if (score[t]) { score[t][0] += s.r * 2; score[t][1] += (s.r + s.w) * 2; } }); const on = TOP.filter(t => G.S.mock[t] !== false), seen = on.filter(t => score[t][1] >= 4); return (seen.length ? seen : on.length ? on : TOP).sort((a, b) => (score[a][0] + 1) / (score[a][1] + 2) - (score[b][0] + 1) / (score[b][1] + 2))[0]; };
  G.practice = async function () {
    G.ui.stop(); await P.load(); if (P.stale) { G.ui.sheet('Topic practice', '<p class="say">The game has been updated, so it’s sorting your papers again. This takes a few seconds.</p><p class="job pt" aria-live="polite"></p>'); await P.tidy((i, n) => { const e = $('.pt', app); if (e) e.textContent = `Paper ${i + 1} of ${n}`; }); }
    const n = P.count(), c = S().cur, weak = G.weakTopic(), back = dueNow();
    G.ui.sheet('Topic practice', `<p class="job">No clock. Stop whenever you like. Help is always there.</p>` + (c ? `<button type="button" class="btn main xtr" data-a="on">Carry on: ${c.t || 'mixed'}, ${fname(c.f).toLowerCase()}</button>` : '') + `<button type="button" class="btn ${c ? '' : 'main'} xtr" data-a="pick">Pick one for me<small>Your weakest topic so far: ${weak}</small></button>` + (back.length ? `<button type="button" class="nbtn" data-a="back"><span>Back for another go: ${qs(back.length)}</span><span class="d" style="background:#B65F00">Today</span></button>` : '')
      + `<div class="tcard"><div class="h"><b>Choose a topic</b></div>${TOP.map(t => `<button type="button" class="nbtn" data-t="${t}"><span>${t}: ${qs(pool(t, 'mix', 'all').length)}<br><small>${tname(t)}</small></span></button>`).join('')}<button type="button" class="nbtn" data-t=""><span>All topics: ${qs(pool(null, 'mix', 'all').length)}</span></button></div>`
      + `<div class="tcard"><div class="h"><b>My papers</b></div><p class="job">${n ? `${n} paper${n === 1 ? '' : 's'} added. Real questions are mixed in and labelled.` : 'These are all new questions, written like the real exam. Add your past papers to get the real ones too.'}</p><button type="button" class="btn" data-a="add">${n ? 'See my papers' : 'Add my papers'}</button></div>`);
    $$('[data-t]', app).forEach(b => b.onclick = () => marks(b.dataset.t || null)); $('[data-a=add]', app).onclick = () => P.page(G.practice);
    if (c) $('[data-a=on]', app).onclick = resume; if (back.length) $('[data-a=back]', app).onclick = () => begin(null, 'back');
    $('[data-a=pick]', app).onclick = () => { G.toast(`${weak} ${tname(weak)}`); begin(weak, 'mix'); };
  };
  function marks(t) {
    const src = P.count() ? S().src : 'all', tile = ([f, name]) => { const k = pool(t, f, src).length; return `<button type="button" class="opt pk" data-f="${f}" ${k ? '' : 'disabled'}>${name}<span>${k ? qs(k) : 'None yet'}</span></button>`; };
    G.ui.sheet(t ? `${t} ${tname(t)}` : 'All topics', `<button type="button" class="btn main xtr" data-f="mix">Mix it up<small>${qs(pool(t, 'mix', src).length)}</small></button>${P.count() ? `<div class="seg" role="group" aria-label="Which questions">${[['all', 'Real and new'], ['real', 'Real only'], ['new', 'New only']].map(x => `<button type="button" data-src="${x[0]}" class="${src === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>` : ''}<p class="kicker">Or pick how many marks</p><div class="opts two">${MK.map(tile).join('')}</div><p class="kicker">Or pick a kind</p><div class="opts two">${KIND.map(tile).join('')}</div>`, G.practice);
    $$('[data-f]', app).forEach(b => b.onclick = () => begin(t, b.dataset.f)); $$('[data-src]', app).forEach(b => b.onclick = () => { S().src = b.dataset.src; G.save(); G.snd('tick'); marks(t); });
  }

  /* ---------------- which question next ---------------- */
  const dueNow = () => { const d = G.day(), L = S().log; return Object.keys(L).filter(id => (L[id].back || []).some(x => x <= d) && meta(id) && ready(id)); };
  function choose(t, f) {
    const L = S().log, rec = S().rec || [], src = P.count() ? S().src : 'all'; let A = f === 'back' ? dueNow() : pool(t, f, src); if (!A.length) return null;
    const last = rec[rec.length - 1], lm = last && meta(last), d = G.day(), due = new Set(dueNow());
    const w = A.map(id => { const m = meta(id), l = L[id]; let v = Math.random() * 3; if (due.has(id)) v += 6; if (l) v -= 1.5 * l.n + (l.day === d ? 4 : 0); if (rec.slice(-8).includes(id)) v -= m.mk ? 2 : 20; if (f === 'mix' && lm && m.c === lm.c) v -= 2; if (last && isReal(id) !== isReal(last)) v += .8; if (f === 'mix') v -= m.m >= 9 ? 1.4 : m.m === 6 ? .5 : 0; return [v, id]; }).sort((a, b) => b[0] - a[0]);
    return w[0][1];
  }
  function begin(t, f) { S().t = t; S().f = f; S().set = 0; nextQ(t, f); }
  function nextQ(t, f) { const id = choose(t, f); if (!id) { G.toast('That’s all of them for now!'); S().cur = null; G.save(); return G.practice(); } const s = S(); s.t = t; s.f = f; s.cur = { t, f, id, seed: G.seed(), ph: '', a: null }; s.rec = (s.rec || []).concat(id).slice(-12); G.save(); view(); }
  function resume() { const c = S().cur; S().t = c.t; S().f = c.f; if (!meta(c.id) || !ready(c.id)) return nextQ(c.t, c.f); view(); }

  /* ---------------- the question screen ---------------- */
  let Q = null, el = null;
  const keep = () => G.save(), cur = () => S().cur;
  const face = ['cat', 'duck', 'dot', 'goose', 'mole', 'hedge', 'rabbit', 'fox'];
  const scene = (mood, line) => { G.pic(el.stage, [{ a: Q.id[0] === 'g' ? 'cat' : face[Math.abs(cur().seed) % face.length], m: mood || 'ok', umb: ['sky', 'dot'], say: line, h: 92 }]); requestAnimationFrame(() => G.fitPic(el.stage)); };
  const main = (t, fn, off) => { const r = $('.r', el.foot); if (!t) { r.innerHTML = ''; return; } r.innerHTML = '<button type="button" class="btn main"></button>'; const b = $('.btn', r); b.textContent = t; b.disabled = !!off; b.onclick = fn; };
  const row = (...bs) => { const r = h('<div class="qrow wrap"></div>'); bs.filter(Boolean).forEach(([t, fn]) => { const b = h(`<button type="button" class="btn quiet">${t}</button>`); b.onclick = fn; r.appendChild(b); }); el.inn.appendChild(r); return r; };
  function frame(sub, flat) {
    const c = cur(), k = (S().set || 0) % 5; el = G.ui.shell(`${c.t ? c.t + ' ' : ''}${c.f === 'back' ? 'Another go' : c.f === 'dgi' ? 'Quick ones' : c.f === 'calc' ? 'Sums' : fname(c.f)}`, (k + .3) / 5); $('.ct', app).textContent = sub || `${k + 1} of 5`;
    G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, -900 + 220 * k, .36); if (flat !== false) $('.scr', app).classList.add('flat'); $('.scr', app).classList.add('prac'); G.ui.observe(el); document.body.classList.toggle('calm', G.calm());
    $('[data-a=home]', app).onclick = () => { keep(); G.practice(); }; $('[data-a=home]', app).setAttribute('aria-label', 'Save and go back'); $('[data-a=help]', app).onclick = () => { c.hp = 1; keep(); helpView(); };
  }
  function view() {
    const c = cur(); G.ui.stop(); Q = G.question(c.id, c.seed); if (!Q) return nextQ(c.t, c.f);
    if (c.hp) return helpView();
    if (c.ph === 'mark') return markView(); if (c.ph === 'done') return doneView();
    if (!c.ph && Q.cs) return storyView();
    askView();
  }
  function storyView() {
    frame('The story', false); scene('ok', Q.real ? 'This is a real one!' : 'Listen to this…'); const cards = pieces(Q.cs);
    el.inn.innerHTML = `<div class="qtag"><span class="${Q.real ? 'real' : 'new'}">${Q.real ? 'Real case study' : 'New story'}</span><b>${esc(Q.cs.title)}</b></div><div class="swh"></div>`; const w = $('.swh', el.inn);
    w._on = i => { const last = i >= cards.length - 1; main(last ? 'To the question' : 'Next', () => last ? (cur().ph = 'ask', keep(), view()) : w._go(1)); }; swiper(w, cards, 0);
    row(['Skip to the question', () => { cur().ph = 'ask'; keep(); view(); }]); $('[data-a=help]', app).onclick = () => G.pop('<h3>What do I do?</h3><p>Read one small piece at a time. Swipe, or tap <b>Next</b>.</p><p>Look for numbers, problems, customers and rivals. You can open the story again later.</p>');
  }
  const skipBtn = () => ['Skip this one', () => { G.snd('tick'); const c = cur(); nextQ(c.t, c.f); }];
  const extras = () => [Q.cs && ['The story', () => G.storyPop(Q.cs)], Q.real && ['See it in the paper', seePaper], skipBtn()];
  async function seePaper() { G.pop('<h3>In your paper</h3><div class="ppic">Opening…</div>'); try { const c = await P.crop(meta(Q.id).p, meta(Q.id).n); const d = $('#pop .ppic'); if (d) { d.innerHTML = ''; c.forEach(x => { const b = h('<button type="button" class="xfig" data-zoom="1"><span class="xin"><img alt="This question in your paper"></span><small>Tap to zoom</small></button>'); $('img', b).src = x.toDataURL('image/png'); d.appendChild(b); }); zoom(d); } } catch (e) { const d = $('#pop .ppic'); if (d) d.textContent = 'I couldn’t open that page. Try closing the game and opening it again.'; } }

  const parse = s => { const t = String(s).replace(/[£$€%,\s]/g, '').replace(/[−–]/g, '-').replace(/[a-z]+$/i, ''); return /^\(?-?\d*\.?\d+\)?$/.test(t) ? (/^\(/.test(t) ? -1 : 1) * parseFloat(t.replace(/[()]/g, '')) : null; };
  G.parseNum = parse;
  G.numRight = (v, a, q) => v !== null && (Math.abs((q && q.real && q.unit === '%' ? Math.abs(v) : v) - a) <= Math.max(q && q.tol && !q.dp ? q.tol : .0051, 1e-9) || !!(q && q.alt && Math.abs(v - q.alt) < .0051));
  function askView() {
    const c = cur(); c.ph = 'ask'; frame(null, true); scene(); const q = Q;
    const show = q.odd ? `<div class="ppic xodd">Opening your paper…</div>` : words(q);
    const seen = q.html || q.figs.length || q.info, stem = q.stem.map(s => `<p>${esc(q.real || q.gg ? s : G.plain(s))}</p>`).join('');
    el.inn.innerHTML = tagRow(q) + (seen ? `<div class="fq"><div class="fl">${stem ? `<div class="qstem">${stem}</div>` : ''}${pics(q)}</div><div class="fr">${q.odd ? show : words(Object.assign({}, q, { stem: [] }))}<div class="answ"></div></div></div>` : show + '<div class="answ"></div>'); zoom(el.inn);
    if (q.odd) P.crop(meta(q.id).p, meta(q.id).n).then(L => { const d = $('.xodd', app); if (d) { d.innerHTML = ''; L.forEach(x => { x.style.width = '100%'; d.appendChild(x); }); } }).catch(() => 0);
    const A = $('.answ', el.inn);
    if (q.kind === 'mc') {
      c.a = Array.isArray(c.a) ? c.a : []; A.innerHTML = (q.pick > 1 ? `<p class="job"><b>Pick ${q.pick}.</b></p>` : '') + `<div class="opts">${q.opts.map((o, i) => `<button type="button" class="opt" data-l="${'ABCDE'[i]}"><span class="l">${'ABCDE'[i]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
      const paint = () => { $$('.opt', A).forEach(b => b.classList.toggle('sel', c.a.includes(b.dataset.l))); main('Check', check, c.a.length !== q.pick); };
      $$('.opt', A).forEach(b => b.onclick = () => { const l = b.dataset.l, i = c.a.indexOf(l); if (i >= 0) c.a.splice(i, 1); else { c.a.push(l); if (c.a.length > q.pick) c.a.shift(); } G.snd('tick'); keep(); paint(); }); paint();
    } else if (q.kind === 'num' || q.kind === 'two') {
      c.a = Array.isArray(c.a) ? c.a : ['', '']; const two = q.kind === 'two', box = (i, lab) => `<label class="numrow"><span>${lab}</span>${q.pre ? `<b>${q.pre}</b>` : ''}<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${lab}">${q.unit ? `<b>${esc(q.unit)}</b>` : ''}</label>`;
      A.innerHTML = two ? box(0, 'Gap (i)') + box(1, 'Gap (ii)') : box(0, 'My answer'); if (!two) A.insertAdjacentHTML('beforeend', `<details class="wk" ${c.w ? 'open' : ''}><summary>Show my working (it can earn a mark)</summary><textarea aria-label="My working" placeholder="Type your sum here, or do it on paper"></textarea></details>`);
      const upd = () => main('Check', check, (two ? c.a : [c.a[0]]).some(x => parse(x) === null)); $$('input', A).forEach(i => { i.value = c.a[i.dataset.i] || ''; i.oninput = () => { c.a[i.dataset.i] = i.value; keep(); upd(); }; i.onkeydown = e => { if (e.key === 'Enter' && $('.r .btn', app) && !$('.r .btn', app).disabled) check(); }; });
      const ta = $('textarea', A); if (ta) { ta.value = c.w || ''; ta.oninput = () => { c.w = ta.value; keep(); }; } if (q.neg) A.insertAdjacentHTML('beforeend', '<p class="job">Less than zero? Put a minus in front: −50.</p>'); upd();
    } else {
      const long = q.m >= 6; c.a = typeof c.a === 'string' ? c.a : '';
      A.innerHTML = c.pap ? `<div class="slate">${say('Write it on **paper**. Then tap Done.', 'small')}</div>` : `<textarea class="${q.m > 2 ? 'tall' : ''} ${long ? 'long' : ''}" aria-label="My answer" placeholder="${q.m === 1 ? 'One short answer' : 'Start with your point'}"></textarea><p class="job lv" aria-live="polite"></p>`;
      const ta = $('textarea', A), upd = () => { const t = c.a || ''; main('Done', () => { c.ph = 'mark'; keep(); G.snd('drop'); markView(); }, !c.pap && t.trim().length < 2); if (!ta) return; const k = G.spotted(t); $('.lv', A).innerHTML = q.m > 1 && t.trim() ? `Linked steps spotted: <b>${k}</b>${long ? `. Paragraphs: <b>${t.trim().split(/\n+/).filter(x => x.trim()).length}</b>` : ''}` : ''; };
      if (ta) { ta.value = c.a; ta.oninput = () => { c.a = ta.value; keep(); upd(); }; } upd();
      const r = row([c.pap ? 'I’ll type it' : 'I’ll use paper', () => { c.pap = c.pap ? 0 : 1; keep(); askView(); }], q.bank && q.m > 1 && ['Drag it in order instead', dragIt]); r.classList.add('ways');
    }
    row(...extras()); G.ui.refit(el);
  }
  /* new written questions can also be built by dragging the sentences into order */
  function dragIt() {
    const c = cur(), s = Object.assign({ type: 'answer', pic: null }, Q.bank); frame('In order', true); scene();
    const x = { stage: el.stage, inn: el.inn, panel: el.panel, r: G.rng(c.seed), isQ: false, sub: { v: 2, lv: 1, on: 1, i: 0, miss: 0, txt: [], got: [] }, cur: {}, night: null, step: s, save: v => { x.sub = v; }, count: t => { $('.ct', app).textContent = t || ''; }, main, alt: (t, fn) => { $$('.altb', el.inn).forEach(b => b.remove()); if (t) { const b = h(`<button type="button" class="btn quiet altb">${t}</button>`); b.onclick = fn; el.inn.appendChild(b); } }, flat: () => 0, next: () => view(), wrong: () => 0, right: (msg, from, miss) => { G.snd('ok'); G.setFb(x, 'yes', msg || 'That’s a full answer.'); main('Next', () => finish(miss ? Math.max(1, Math.ceil(Q.m / 2)) : Q.m, 'drag')); } };
    if (Q.cs) { s.story = Q.cs.paras.map(esc).join('<br>'); } G.W.answer(s, x);
  }

  /* ---------------- marking ---------------- */
  function check() {
    const c = cur(), q = Q; let got = 0;
    if (q.kind === 'mc') got = c.a.filter(l => q.ans.includes(l)).length;
    else if (q.kind === 'two') got = c.a.filter((x, i) => G.numRight(parse(x), q.ans[i], q)).length;
    else got = G.numRight(parse(c.a[0]), q.ans, q) ? q.m : 0;
    c.auto = got; c.ph = 'mark'; keep(); G.snd(got === q.m ? 'ok' : got ? 'tick' : 'no'); markView();
  }
  const LOSE = { S: 'Being too general. It must fit **this** business.', G: 'Giving a list. One clear answer is enough.', F: 'Using the same word to explain itself.', I: 'Adding a guess. Just name the one you found.', O: 'Two points with no link. No detail from the case study.', X: 'A second point (“also”, “or”) earns nothing extra. So does copying the question.', C: 'No working shown. Then one slip loses both marks.', T: 'Mixing up cash in and cash out, or missing a minus.', D: 'A list with no linked steps gets 3 at most.', A: 'No case study details gets 3 at most. Copying facts without **using** them doesn’t count.', J: 'Forgetting “However”. Saying the same thing again at the end, with no new reason.', E: 'A paragraph with fewer than 3 linked steps. No words from the case study.' };
  const STEP = { S: ['A correct point that fits **this** business'], G: ['One correct answer'], F: ['A clear meaning, in my own words'], I: ['The right one, taken from the question'], O: ['A correct point, with a **case study detail**', 'A linked step, like “as a result”'], X: ['**One** correct point', 'A linked step: why, or what happens next', 'A second linked step'], C: ['The right numbers and the right sum, **shown**', 'The right answer in the answer space'] };
  G.LOSE = LOSE; G.STEP = STEP;
  const scheme = q => q.ms && q.ms.length ? `<div class="read paper msch"><b>Mark scheme, from your paper</b>${q.ms.map(p => `<p>${esc(p)}</p>`).join('')}${q.af ? figHTML(q.af) : ''}</div>` : q.real ? `<div class="slate">${say('Add this paper’s **mark scheme** PDF to see it here. Until then, use the tick-list.', 'small')}</div>` : q.good ? `<div class="read paper msch"><b>${q.good.length > 1 ? 'Any one of these gets the mark' : 'A good answer'}</b>${q.good.map(p => `<p>${esc(p)}</p>`).join('')}</div>` : q.model ? `<div class="read paper msch ansm"><b>A model answer, written for this game</b>${q.model.map(p => `<p>${p.map(G.inkAnswer).join(' ')}</p>`).join('')}</div><div class="leg"><em class="aw con">connective</em>${/~/.test(q.model.flat().join('')) ? '<em class="aw ev2">case study detail</em>' : ''}${/_/.test(q.model.flat().join('')) ? '<em class="aw key">key term</em>' : ''}</div>` : '';
  G.schemeHTML = scheme;
  const work = q => q.work && q.work.length ? `<div class="wrk">${q.work.map(w => `<div><b>${T(w[0])}</b><span>${T(w[1])}</span></div>`).join('')}</div>` : '';
  const dots = (got, m) => `<div class="mdots" aria-label="${got} of ${m} marks">${Array.from({ length: m }, (_, i) => `<i class="${i < got ? 'on' : ''}">${i < got ? '✓' : ''}</i>`).join('')}<b>${got} of ${m}</b></div>`;
  function markView() {
    const c = cur(), q = Q; if (q.kind === 'write') return selfMark(); frame('Marks', true); const got = c.auto, full = got === q.m; scene(full ? 'happy' : 'ok', full ? 'Yes!' : got ? 'Nearly!' : 'Good try.');
    let html = dots(got, q.m);
    if (q.kind === 'mc') { html += `<div class="opts">${q.opts.map((o, i) => { const l = 'ABCDE'[i], ok = q.ans.includes(l), mine = c.a.includes(l); return ok || mine ? `<div class="opt ${ok ? 'ok' : 'no'}" style="animation:none"><span class="l">${l}</span><span>${esc(o)}<small class="wy">${ok ? (mine ? 'Right. 1 mark.' : 'This one gets the mark.') : `You picked this. ${q.why && q.why[i] ? G.plain(q.why[i]) : 'No mark for this one.'}`}</small></span></div>` : ''; }).join('')}</div>`; if (q.real) html += scheme(q); if (!full && q.start) html += `<p class="job">${esc(q.start)}</p>`; }
    else {
      const f = v => (v < 0 ? '−' : '') + (q.pre || '') + (q.dp || (q.pre && !Number.isInteger(v)) ? Math.abs(v).toFixed(2) : G.num(Math.abs(v))) + (q.unit ? (q.unit === '%' ? '%' : ' ' + q.unit) : ''), vals = [].concat(q.ans), names = vals.length > 1 ? ['Gap (i)', 'Gap (ii)'] : ['Answer'];
      html += vals.map((v, i) => { const mine = parse(c.a[i]), ok = G.numRight(mine, v, q); return `<div class="opt ${ok ? 'ok' : 'no'}" style="animation:none"><span>${names[i]}: ${esc(f(v))}<small class="wy">${ok ? (vals.length > 1 ? 'Right. 1 mark.' : `Right. ${q.m === 1 ? '1 mark' : `All ${q.m} marks`}.`) : `You put ${esc((q.pre || '') + c.a[i].replace(/£/g, '') + (q.unit === '%' ? '%' : ''))}.`}</small></span></div>`; }).join('');
      if (!full && vals.length === 1) { const m = (q.wrong || []).find(w => G.numRight(parse(c.a[0]), w[0], { tol: .02 })); if (m) html += `<div class="steps"><div class="s"><em>You did</em><span>${T(m[1])}</span></div><div class="s"><em>Change</em><span>${T(m[2])}</span></div></div>`; }
      html += work(q) + (q.gg && q.html ? `<div class="xg">${q.html(4)}</div>` : '') + (q.real ? scheme(q) : '') + (q.end && full ? `<p class="job">${esc(q.end)}</p>` : '');
    }
    el.inn.innerHTML = html; zoom(el.inn);
    if (!full && q.kind === 'num' && q.m === 2) { el.inn.insertAdjacentHTML('beforeend', `<div class="slate">${say('Did you write the **right sum** as working? That still gets 1 mark.', 'small')}<div class="opts two"><button type="button" class="opt" data-w="1">Yes, 1 mark</button><button type="button" class="opt" data-w="0">No</button></div></div>`); $$('[data-w]', el.inn).forEach(b => b.onclick = () => finish(+b.dataset.w)); main(null); }
    else main('Next', () => finish(got));
    G.ui.refit(el);
  }
  /* written answers: compare, then go through the marks one at a time */
  function selfMark() {
    const c = cur(), q = Q; c.k = c.k || 0; const mine = c.pap ? 'Yours is on paper.' : c.a || '';
    if (!c.k) {
      frame('Compare', true); scene('ok', 'Now be the examiner.');
      el.inn.innerHTML = `<p class="qq sm">${esc(q.q)} ${marksTxt(q.m)}</p><div class="cmp"><div class="slate ansm"><b>Yours</b>${mine.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</div><div>${scheme(q)}</div></div>` + (q.real && q.ms && q.m <= 3 && q.m > 1 ? '<p class="job">The mark scheme shows a few good answers. Yours only needs to match <b>one</b> of them, or be just as good.</p>' : ''); zoom(el.inn); main('Mark it', () => { c.k = 1; c.tk = []; keep(); selfMark(); }); G.ui.refit(el); return;
    }
    const see = () => row(['See them again', () => { c.k = 0; keep(); selfMark(); }]);
    if (q.m <= 3) {
      const L = STEP[q.c] || STEP.X, i = (c.tk || []).length; frame('Your marks', true); scene('ok');
      el.inn.innerHTML = `<div class="mrows">${L.slice(0, i + 1).map((s, j) => `<div class="mrow ${j < i ? (c.tk[j] ? 'y' : 'n') : ''}"><b>Mark ${j + 1}</b><span>${T(s)}</span>${j < i ? `<i>${c.tk[j] ? '✓' : '–'}</i>` : ''}</div>`).join('')}</div>` + (i < L.length ? `<p class="qq sm">Does yours have this?</p><div class="opts two"><button type="button" class="opt" data-y="1">Yes</button><button type="button" class="opt" data-y="0">Not yet</button></div>` : '') + (i >= L.length ? `<div class="slate lose"><b>What loses marks here</b><p>${T(LOSE[q.c] || '')}</p></div>` : '');
      $$('[data-y]', el.inn).forEach(b => b.onclick = () => { c.tk.push(+b.dataset.y); keep(); G.snd(+b.dataset.y ? 'ok' : 'tick'); selfMark(); });
      see(); if (i >= L.length) { let n = c.tk.reduce((a, b) => a + b, 0); if (/[XO]/.test(q.c) && !c.tk[0]) n = 0; main('Finish', () => finish(n)); } else main(null); G.ui.refit(el); return;
    }
    const cmd = FULL[q.c], L = G.TICK[cmd]; c.tk = c.tk || [];
    if (c.k === 1) {
      frame('Tick-list', true); scene('ok'); const k = c.pap ? null : G.spotted(mine);
      el.inn.innerHTML = say('Be honest. Tick what **yours** has.') + (k === null ? '' : `<p class="job">Linked steps the game spotted: <b>${k}</b></p>`) + `<div class="opts">${L.map((s, i) => `<button type="button" class="check" role="checkbox" aria-checked="${c.tk.includes(i)}"><span class="bx">${G.ICON.tick}</span><span>${T(s)}</span></button>`).join('')}</div>`;
      $$('.check', el.inn).forEach((b, i) => b.onclick = () => { const at = c.tk.indexOf(i); if (at < 0) c.tk.push(i); else c.tk.splice(at, 1); b.setAttribute('aria-checked', at < 0); G.snd('tick'); keep(); }); see(); main('Next', () => { c.k = 2; c.mk = G.suggest(q.c, q.m, c.tk).n; keep(); selfMark(); }); G.ui.refit(el); return;
    }
    const sg = G.suggest(q.c, q.m, c.tk); frame('Your mark', true); scene('ok');
    el.inn.innerHTML = say(`Your ticks point to about **${sg.n} out of ${q.m}**.${sg.cap ? ' ' + sg.cap : ''}`) + `<div class="pick"><button type="button" class="btn" data-d="-1" aria-label="One less">−</button><b class="mkv"></b><button type="button" class="btn" data-d="1" aria-label="One more">+</button></div>` + `<div class="slate lose"><b>What loses marks here</b><p>${T(LOSE[q.c])}</p></div>`;
    const paint = () => { $('.mkv', el.inn).textContent = `${c.mk} of ${q.m}`; }; $$('[data-d]', el.inn).forEach(b => b.onclick = () => { c.mk = Math.max(0, Math.min(q.m, c.mk + +b.dataset.d)); G.snd('tick'); keep(); paint(); }); paint(); row(['Change my ticks', () => { c.k = 1; keep(); selfMark(); }]); main('That’s my mark', () => finish(c.mk)); G.ui.refit(el);
  }
  /* a fair starting mark from the tick-list, using the teacher's limits */
  G.suggest = (c, m, tk) => { const L = G.TICK[FULL[c]], n = L.length; let v = Math.round(m * tk.length / n), cap = ''; const has = re => L.some((s, i) => re.test(s) && tk.includes(i)); if (c === 'D' && !has(/linked steps/) && v > 3) { v = 3; cap = 'Without enough linked steps, 3 is usually the most.'; } if (c === 'A' && !has(/case study details/) && v > 3) { v = 3; cap = 'Without case study details, 3 is usually the most.'; } return { n: v, cap }; };

  /* remember a mark. Low marks come back after 1, 3 and 7 days. again: the same answer, marked a second time */
  G.prac.note = (id, got, m, again) => { const s = S(), d = G.day(), L = s.log[id] = s.log[id] || { n: 0, got: 0, max: 0 }, first = !L.n, low = got < m * .6; if (!again || first) L.n++; L.got = got; L.max = m; L.day = d; if (low) L.back = [d + 1, d + 3, d + 7]; else if (L.back) { L.back = L.back.filter(x => x > d); if (!L.back.length || got === m) delete L.back; } return { first, low }; };
  G.practise = (t, f) => begin(t, f || 'mix');
  function finish(got, how) {
    const c = cur(), s = S(), { first, low } = G.prac.note(c.id, got, Q.m);
    const pay = got ? (first ? 2 : 1) + Math.ceil(got / 2) : 1; c.ph = 'done'; c.got = got; c.pay = pay; c.low = low; s.n = (s.n || 0) + 1; s.set = (s.set || 0) + 1; G.earn(pay, $('.mdots,.mkv,.mrow', app) || $('.panel', app)); keep(); setTimeout(doneView, how || G.calm() ? 0 : 380);
  }
  function doneView() {
    const c = cur(); if (!c) return; if (!$('.prac', app) && app.children.length && !el) return; const end = (S().set || 0) % 5 === 0 && S().set, n = Q.r && G.nights[Q.r]; S().set = S().set || 0; frame(end ? '5 of 5' : 'Done', false); if (end) $('.bar i', app).style.width = '100%';
    scene(c.low ? 'ok' : 'happy', c.low ? 'It’ll be back. You’ll get it.' : end ? 'Five done. Proud of you.' : 'Nice one.');
    el.inn.innerHTML = dots(c.got, Q.m) + say(c.low ? 'This one will come back **another day**. That’s how it sticks.' : c.got === Q.m ? 'Full marks!' : 'Good marks. One more step next time.', 'center') + `<p class="center">${T(`{g:+${gbp(c.pay)}|into your savings}`)}</p>` + (n ? `<button type="button" class="nbtn" data-a="learn"><span>Learn this bit: ${n.title}<br><small>${G.nightLabel(n)}</small></span><span class="d" style="background:var(--price)">Play it</span></button>` : '');
    const l = $('[data-a=learn]', app); if (l) l.onclick = () => { S().cur = null; keep(); G.open(Q.r); };
    $('[data-a=help]', app).outerHTML = '<button type="button" class="btn" data-a="stop">Stop here</button>'; $('[data-a=stop]', app).onclick = () => { S().cur = null; keep(); G.home(); };
    main(end ? 'Five more' : 'Next question', () => { const f = c.f === 'back' && !dueNow().length ? 'mix' : c.f; if (f !== c.f) G.toast('All caught up!'); nextQ(c.t, f); });
  }

  /* ---------------- "I don't get it", one step at a time ---------------- */
  const PLAN = { W: ['Read every option before you choose.', 'Cross out the ones you know are wrong.', 'Pick from what’s left. Never leave it blank.'], C: ['Write the sum first, with the numbers in it. That can earn 1 mark.', 'Work it out.', 'Put the answer in the space, with the right unit. Round only if it asks.'], T: ['Find the row and the month.', 'Use the numbers above or next to the gap.', 'Check it: does the column still add up?'], S: ['One short point. Add a detail from the case study.', 'Stop. There’s only 1 mark, so no reasons.'], G: ['One short answer.', 'Stop. There’s only 1 mark, so no reasons.'], F: ['Say what it means in one sentence.', 'Don’t use the same word to explain it.'], I: ['Find it in the question, graph or table.', 'Write just that. No reasons.'], O: ['One point that fits **this** business.', 'Then “as a result…” with a case study detail.'], X: ['One point.', '“This is because…”', '“As a result…”'], D: ['**Paragraph 1:** one point, then 3 linked steps.', '**Paragraph 2:** a different point, then 3 linked steps.', 'Keep using the key term.'], A: ['**Paragraph 1:** one point, 3 linked steps, case study details.', '**Paragraph 2:** a different point, 3 linked steps, more details.', 'No conclusion needed.'], J: ['**Paragraph 1:** pick one option. Say why it’s good.', '**Paragraph 2:** “However…” Say what’s bad about it.', '**Paragraph 3:** decide. Give one new, big reason. “This depends on…”'], E: ['**Paragraph 1:** one side, with 3 linked steps.', '**Paragraph 2:** “However…” The other side, with 3 linked steps.', '**Paragraph 3:** decide. Give the biggest reason. “This depends on…”'] };
  G.PPLAN = PLAN;
  function helpSteps() {
    const q = Q, L = [];
    L.push(['Spot the important words', () => { const html = words(q, true), k = ['c', 'm', 't', 'n'].filter(x => html.includes(`h-${x}"`)); return `<div class="slate">${html}</div><div class="hleg">${k.map(x => `<span><mark class="h-${x}">Aa</mark>${{ c: 'what to do', m: 'how many marks', t: 'the topic', n: 'numbers' }[x]}</span>`).join('')}</div>`; }]);
    L.push(['What it’s asking', () => say(q.ask || 'Read the coloured words again.') + (G.qTip ? G.qTip(q.c, q.m) : '')]);
    if (q.steps) q.steps.slice(0, 3).forEach((s, i) => L.push([['Read the title', 'Read both axes', 'Find the point'][i], () => `<div class="xg">${q.html(i + 1)}</div>` + say(s, 'small')]));
    else if (q.figs.length && (q.where || q.figs[0].hi)) L.push(['Where to look', () => q.figs.map(f => figHTML(f, true)).join('') + say(esc(q.where || 'Look at the part in the yellow box.'), 'small')]);
    else if (q.html && q.kind === 'num') L.push(['Which numbers to use', () => pics(q) + say(q.about ? 'Say what each number **is** before you use it.' : 'Look at each row.', 'small')]);
    if (q.cs && q.sent && q.sent.length) L.push(['Useful parts of the story', w => { const cards = pieces(q.cs, q.sent).filter(c => c.on); setTimeout(() => { const e = $('.swh', app); if (e) swiper(e, cards, 0); }, 0); return `<div class="swh"></div><p class="job"><mark class="h-u">Yellow</mark> parts are worth using.${q.where && !q.figs.length ? ' ' + esc(q.where) : ''}</p>`; }]);
    L.push([q.m >= 6 ? 'Your paragraph plan' : 'Your plan', () => `<ol class="plan big">${PLAN[q.c].map(p => `<li>${T(p)}</li>`).join('')}</ol>`]);
    L.push([q.kind === 'mc' ? 'A clue' : q.steps ? 'What to do now' : q.kind === 'num' ? 'How to start' : 'Your first few words', () => q.steps ? `<div class="xg">${q.html(3)}</div>` + say(q.steps[3]) : q.kind === 'mc' && !q.real ? clue(q) : `<div class="slate startr">${esc(q.start || PLAN[q.c][0])}</div>` + (q.kind === 'write' ? '<p class="job">Copy that. Then finish the sentence. One point and one linked step is a great start.</p>' : '')]);
    return L;
  }
  const clue = q => { const i = q.opts.findIndex((o, k) => !q.ans.includes('ABCDE'[k])); return say(`It’s **not** ${'ABCDE'[i]}, “${esc(q.opts[i])}”.`) + `<p class="job">${T(q.why[i] || 'Cross that one out, then look again.')}</p>`; };
  function helpView() {
    const c = cur(), L = helpSteps(), i = Math.min(L.length - 1, c.hp - 1), last = i === L.length - 1, back = () => { delete c.hp; if (!c.ph) c.ph = 'ask'; keep(); view(); };
    frame(`Help ${i + 1} of ${L.length}`, true); $('.bar i', app).style.width = (i + 1) / L.length * 100 + '%'; scene('happy', 'One step at a time.');
    el.inn.innerHTML = `<p class="kicker">${L[i][0]}</p>` + L[i][1](); zoom(el.inn); const n = Q.r && G.nights[Q.r];
    if (last && n) { const b = h(`<button type="button" class="nbtn"><span>Still stuck? Learn it: ${n.title}<br><small>${G.nightLabel(n)}</small></span><span class="d" style="background:var(--price)">Play it</span></button>`); b.onclick = () => { delete c.hp; keep(); G.open(Q.r); }; el.inn.appendChild(b); }
    $('[data-a=help]', app).outerHTML = `<button type="button" class="btn quiet" data-a="bk">${last ? (i ? 'Hint before' : '') : 'Back to my question'}</button>`; $('[data-a=bk]', app).onclick = last ? () => { c.hp = i; keep(); helpView(); } : back;
    main(last ? 'I’ll try now' : 'Next hint', last ? back : () => { c.hp = i + 2; keep(); G.snd('tick'); helpView(); }); G.ui.refit(el);
  }
  G.pracView = view;
})();
