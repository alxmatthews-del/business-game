/* "Teach me how": works through the question I'm on, one small step on each screen.
   1 What it wants   2 The method   3 Do it together   4 The finished answer   5 One thing to remember   6 Your turn
   A lesson is made from: our own steps for a real question (content/teach-*.js), the formulas in js/sums.js,
   or the answers the game already has for its own questions. A question from a paper the game doesn't know gets the
   general method for that kind of question, and says so.
   Saved: only places and counts (G.S.teach). Never any words from a paper. */
(function () {
  const G = window.G, { h, $, $$, T, esc } = G, app = document.getElementById('app');
  G.PTEACH = G.PTEACH || {};
  G.teachAdd = o => Object.keys(o).forEach(p => Object.assign(G.PTEACH[p] = G.PTEACH[p] || {}, o[p]));
  const S = () => { const t = G.S.teach = G.S.teach || {}; t.at = t.at || {}; t.k = t.k || {}; return t; };
  const kind = t => { const k = S().k; return k[t] = k[t] || { a: 0, w: 0, lv: 1 }; };
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s, plainA = t => G.plain(t).replace(/[\^~_]/g, '');
  const CMD = { W: 'Multiple choice', X: 'Explain', D: 'Discuss', O: 'Outline', A: 'Analyse', S: 'State', G: 'Give', F: 'Define', I: 'Identify', C: 'Calculate', T: 'Complete the table', J: 'Justify', E: 'Evaluate' };
  const CODE = { Explain: 'X', Discuss: 'D', Outline: 'O', Analyse: 'A', State: 'S', Give: 'G', Define: 'F', Identify: 'I', Calculate: 'C', Justify: 'J', Evaluate: 'E' };

  /* ---------------- words the lessons share ---------------- */
  const MEANS = { W: '**Multiple choice** means: pick from the answers they give you.', X: '**Explain** means: one point, then two linked steps.', D: '**Discuss** means: two points, with linked steps after each one.', O: '**Outline** means: one point, then one linked step, about **this** business.', A: '**Analyse** means: two points about **this** business, with linked steps after each one.', S: '**State** means: one short answer about **this** business.', G: '**Give** means: one short answer. No reasons.', F: '**Define** means: say what the words mean.', I: '**Identify** means: find it and write it down.', C: '**Calculate** means: do a sum, and show your working.', T: '**Complete** means: work out the missing numbers.', J: '**Justify** means: pick one option and say why.', E: '**Evaluate** means: say what’s good, what’s bad, then decide.' };
  const HOW = {
    W: [['eye', 'Read every answer first.'], ['cross', 'Cross out the ones that don’t fit.'], ['tick', 'Choose from what’s left.']],
    X: [['point', 'Say **one** point.'], ['link', 'Say why, or what it causes.'], ['link', 'Say what happens to the business.']],
    O: [['point', 'Say **one** point about this business.'], ['link', 'Say what happens because of it.'], ['fact', 'Use a fact from the case study.']],
    S: [['fact', 'Find a fact about this business.'], ['pen', 'Write one short answer. Then stop.']],
    G: [['pen', 'Write one short answer. Then stop.']], F: [['pen', 'Say what it means, in other words.']],
    I: [['eye', 'Look at what the graph or table shows.'], ['point', 'Find the part you need.'], ['pen', 'Write it down.']],
    C: [['eye', 'Find the numbers you need.'], ['sum', 'Write the sum.'], ['pen', 'Work it out. Add the £ or %.']],
    T: [['eye', 'Find which row the gap is in.'], ['sum', 'Do that row’s sum.'], ['pen', 'Write the number in.']],
    D: [['point', 'Paragraph 1: one point, then 3 linked steps.'], ['point', 'Paragraph 2: a different point, then 3 linked steps.']],
    A: [['fact', 'Find facts in the case study.'], ['point', 'Paragraph 1: one point, then 3 linked steps.'], ['point', 'Paragraph 2: a different point, then 3 linked steps.']],
    J: [['fact', 'Find facts in the case study.'], ['tick', 'Pick **one** option. Say why it’s good.'], ['cross', '“However”: what’s bad about the same option.'], ['scale', 'Decide. Then: “This depends on…”']],
    E: [['fact', 'Find facts in the case study.'], ['tick', 'Paragraph 1: reasons **for**.'], ['cross', '“However”: reasons **against**.'], ['scale', 'Decide. Then: “This depends on…”']]
  };
  const KEEP = { W: 'Test every answer with the same question. Cross out the ones that fail.', X: '1 point + 2 linked steps = 3 marks. Don’t add a second point.', O: 'Point, then “as a result”. And always a fact about this business.', S: 'It has to fit **this** business. If it fits any business, it gets no marks.', G: 'One short answer is enough.', F: 'Don’t use the same word to explain the word.', I: 'Read the title and the labels before you look for the answer.', C: 'Write the sum down. It can get 1 mark, even if your answer is wrong.', T: 'Every gap is one short sum, using numbers in the same column.', D: '2 points, 3 linked steps after each. A list of points stops at 3 marks.', A: 'Facts first. Then say what each fact **causes** for the business.', J: 'Stay with **one** option: why it’s good, why it’s bad, then decide.', E: 'For, “However”, decide. Finish with “This depends on”.' };
  /* why a wrong sentence gets no marks. Used again and again, so they are learned */
  const WHY = { also: 'That’s a **second** point. Stay with your first one and say more about it.', rep: 'That only says the question again. It gets no marks.', vague: 'That’s too short. It doesn’t say **how**.', gen: 'That could be about **any** business. Use a fact from the case study.', flip: 'That’s the wrong way round.', off: 'That’s true, but it doesn’t answer **this** question.', jump: 'That jumps too far. You’ve missed out a step.', dep: 'You need “This depends on”, and something that could change your mind.', side: 'That’s about the **other** side. This paragraph needs the opposite.', new: 'You’ve already said that. The last paragraph needs a **new** reason.' };
  const why = w => !w ? '' : w[0] === '@' ? WHY[w.slice(1)] || w : w;
  const CONN = /\b(This is because|This means(?: that)?|This leads to|This could lead to|This would lead to|This will lead to|As a result|Therefore|Consequently|Because of this|This causes|This allows|leading to|because|so that)\b/g;
  /* our own steps are written as  Right sentence|Wrong sentence|why it's wrong  (sometimes with a second wrong one) */
  const ink = t => G.inkAnswer(T(t.replace(/\^/g, '')).replace(CONN, '^$1^')).replace(/<em class="aw ev2">/g, '<em class="aw tev">');

  /* ---------------- making the steps ---------------- */
  /* a step: a: what I'm asked   o: [{t, ok, w}]   d: what gets written   lab: which mark or part   say: what it means   w: why */
  const mix = (o, seed) => G.rng(seed * 7919 + 11).shuffle(o);
  const NEXT = ['What does that lead to?', 'What happens next?', 'So what happens to the business?'];
  function askFor(t, i, k, c, para, n) {
    const s = plainA(t);
    if (/depends on/i.test(s)) return 'What could change your mind? Use “This depends on”.'; if (/^However/.test(s)) return c === 'J' ? 'Now something **bad** about the same option.' : 'Now the other side. Which one is a point **against**?';
    if (!i) { if (c === 'S' || c === 'G' || c === 'F') return 'Which answer gets the mark?'; if (/[JE]/.test(c)) return para === 2 ? 'Time to decide. Which one is a clear decision?' : para ? 'Now the other side. Which one fits?' : c === 'J' ? /should (choose|pick) Option/.test(s) ? 'First, say which option you pick. Which one does that?' : 'Which one is a good reason to choose it?' : 'Which one is a point **for**?'; return n > 1 ? para ? 'Now a **different** point. Which one?' : 'What’s your first point?' : 'Which one is a clear **point**?'; }
    if (/\bbecause\b/i.test(s.slice(0, 30))) return 'Why is that?'; return k === n - 1 && c === 'X' ? NEXT[2] : NEXT[i % 2 ? 0 : 1];
  }
  function labFor(t, i, c, m) {
    const s = plainA(t); if (c === 'X') return ['Mark 1: your point', 'Mark 2: linked step', 'Mark 3: linked step'][i]; if (c === 'O') return ['Mark 1: your point', 'Mark 2: linked step'][i]; if (m === 1) return 'The mark';
    if (/depends on/i.test(s)) return 'What it depends on'; if (/^However/.test(s)) return 'The other side'; return i ? `Linked step ${i}` : 'Your point';
  }
  /* why the right sentence is right: said when I tap Show me */
  const good = (t, i, c, dec) => { const s = plainA(t), f = /~/.test(t); return c === 'S' ? 'It’s short, and it only fits **this** business.' : /depends on/i.test(s) ? 'It names one thing that could change the answer.' : /^However/.test(s) ? 'It turns to the other side. “However” shows that.' : dec ? i ? 'It’s a **new** reason, not one from before.' : 'It says clearly what you’d choose, and why.' : i ? `It says what happens **because of** the line before.${f ? ' It uses a fact, too.' : ''}` : f ? 'It’s one clear point, with a fact about this business.' : 'It’s one clear point that answers the question.'; };
  const fact = t => /~/.test(t) ? ' + case study fact' : '';
  function textSteps(P, c, m) {
    const out = []; P.forEach((para, pi) => para.forEach((raw, i) => {
      let a = null; if (raw.includes('=>')) [a, raw] = raw.split('=>'); const x = raw.split('|'), t = x[0], o = [{ t, ok: 1 }]; for (let j = 1; j < x.length; j += 2) o.push({ t: x[j], w: why(x[j + 1]) });
      const dec = /[JE]/.test(c) && pi === 2; out.push({ a: a || askFor(t, i, i, c, pi, P.length > 1 ? P.length : para.length), o, d: t, p: pi, lab: (dec && !i ? 'Your decision' : dec && !/depends on/i.test(t) ? 'A new reason' : labFor(t, i, c, m)) + (c === 'S' ? '' : fact(t)), w: a && c === 'I' ? o[1].w : good(t, i, c, dec) });
    })); return out;
  }
  /* the game's own model answers: the wrong choices are a second point, a sentence from later on, or one about something else */
  function bankSteps(b, seed) {
    const c = CODE[b.cmd], P = b.paras, all = P.flat(), r = G.rng(seed + 5), others = Object.values(G.bank).filter(x => x.cmd === b.cmd && x.id !== b.id); let n = 0;
    return P.flatMap((para, pi) => para.map((t, i) => {
      const at = n++, o = [{ t, ok: 1 }], later = all.slice(at + 2), num = i ? '' : '';
      if (b.weak && c === 'S') o.push({ t: b.weak[0], w: b.weak[1] || WHY.gen });
      if (b.trap && i && !pi) o.push({ t: b.trap[0], w: WHY.also });
      if (later.length && /[DAJE]/.test(c)) { const z = later.find(x => !/^However|depends on/i.test(plainA(x)) || /^However|depends on/i.test(plainA(t))) || later[0]; if (z !== t) o.push({ t: z, w: /^However/.test(plainA(z)) ? 'That comes later, in the next paragraph.' : 'That comes later. You’ve missed out a step.' }); }
      if (o.length < 2 && others.length) { const z = r.pick(others), s = z.paras[Math.min(pi, z.paras.length - 1)], y = s[Math.min(i, s.length - 1)]; o.push({ t: y, w: 'That’s about something else. It doesn’t answer **this** question.' }); }
      const dec = /[JE]/.test(c) && pi === 2; return { a: askFor(t, i, i, c, pi, P.length > 1 ? P.length : para.length), o, d: t, p: pi, lab: (dec && !i ? 'Your decision' : dec && !/depends on/i.test(t) ? 'A new reason' : labFor(t, i, c, b.marks)) + (c === 'S' ? '' : fact(t)), w: good(t, i, c, dec) };
    }));
  }
  const mcSteps = (opts, ok, whys) => opts.map((t, i) => { const y = ok.includes(i), w = whys && whys[i] ? whys[i] : y ? 'It fits what the question asks.' : 'It doesn’t fit what the question asks.'; return { a: `Does **${'ABCDE'[i]}** fit?`, q: t, o: [{ t: 'Yes, it fits', ok: y }, { t: 'No, cross it out', ok: !y }], keep: 1, mc: 1, d: `${y ? '✓' : '✗'} ${'ABCDE'[i]}: ${t}`, say: w, w, lab: y ? 'The answer' : '', no: !y }; });
  /* a sum: which formula, which numbers, then each line */
  function sumSteps(key, v, look) {
    const F = G.SUMS[key], ins = F.ins(v), lines = F.lines(v), out = [{ a: `Which sum finds **${F.n}**?`, o: [{ t: F.rule, ok: 1 }].concat(F.not.map(x => ({ t: x[0], w: x[1] }))), d: cap(F.rule), say: F.say, w: F.say, look: -1, lab: 'The formula' }];
    ins.forEach((x, i) => { const o = ins.filter((y, j, A) => j !== i && y.s !== x.s && A.findIndex(z => z.s === y.s) === j).slice(0, 2).map(y => ({ t: y.s, w: `${y.s} is the **${y.t.replace(/\*/g, '')}**.` })); if (!o.length) { const b = x.v * (Number.isInteger(x.v / 10) ? 10 : 2); o.push({ t: x.s.replace(/[\d,.]+/, G.num(Math.round(b * 100) / 100)), w: 'Read it again. Check the zeros.' }); } out.push({ a: `Find the number: **${x.t.replace(/\*/g, '')}**.`, o: [{ t: x.s, ok: 1 }].concat(o), d: `${cap(x.t.replace(/\*/g, ''))} = ${x.s}`, say: i || !v.tip ? x.why : v.tip, w: i || !v.tip ? x.why : v.tip, look: look && look[i] !== undefined ? look[i] : -1, lab: '', sm: 1 }); });
    lines.forEach((l, i) => { const last = i === lines.length - 1; out.push({ a: l.a, q: l.e + ' = ?', o: [{ t: l.s, ok: 1 }].concat(l.bad.filter((b, j) => b[0] !== l.s && l.bad.findIndex(z => z[0] === b[0]) === j).map(b => ({ t: b[0], w: b[1] }))), d: `${l.e} = ${l.s}`, say: l.say, w: l.say, lab: last ? 'Mark 2: your answer' : i === lines.length - 2 ? 'Mark 1: your sum' : 'Working', line: 1, look: key === 'stks' && i < v.d.length ? i : look ? look.filter(z => z >= 0) : 'all' }); });
    if (lines.length === 1) out[out.length - 1].lab = 'Mark 1: your sum. Mark 2: your answer'; if (key === 'gaps') lines.forEach((l, i) => { out[out.length - lines.length + i].lab = `Mark ${i + 1}: gap (${'i'.repeat(i + 1)})`; });
    return out;
  }
  /* the game's own sums already have each line of working */
  function helpSteps(hp, wrong, q) {
    const f = (v, u) => u === '£' || q.pre === '£' && !u ? G.sumNum(v, '£') : G.sumNum(v, '', u === '%' ? (Number.isInteger(v) ? '%' : '%2') : u);
    return hp.map((z, i) => { const last = i === hp.length - 1, nums = (G.plain(z.sum).replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number), A = [], put = (v, w) => { v = Math.round(v * 100) / 100; if (isFinite(v) && Math.abs(v - z.ans) > .004 && !A.some(x => Math.abs(x[0] - v) < .005) && A.length < 2) A.push([v, w]); };
      if (last) (wrong || []).forEach(w => put(w[0], w[2] || w[1])); if (nums.length > 2 && /÷ 100 ×/.test(G.plain(z.sum))) { const h = nums[0] / 100; if (h !== 1) put(h, `That’s only 1%. Now × ${nums[2]}.`); put(nums[0] * nums[2], 'Did you do ÷ 100 first?'); } else if (nums.length >= 2) { const [a, b] = nums; if (/×/.test(z.sum)) put(a + b, 'Look at the sign. It’s **times**, not add.'); if (/−/.test(z.sum)) put(a + b, 'Look at the sign. It’s **take away**, not add.'); if (/\+/.test(z.sum)) put(Math.abs(a - b), 'Look at the sign. It’s **add**, not take away.'); if (/÷/.test(z.sum)) { put(b / a, 'That’s the wrong way round.'); put(a * b, 'Look at the sign. It’s **divide**, not times.'); } } if (!A.length) put(z.ans * 10, 'That’s 10 times too big. Check the zeros.');
      return { a: z.ask, q: `${z.sum} = ?`, o: [{ t: f(z.ans, z.unit), ok: 1 }].concat(A.map(x => ({ t: f(x[0], z.unit), w: x[1] }))), d: z.done, say: z.say, w: z.hint || z.say, lab: last ? q.m === 2 || hp.length > 1 ? 'Mark 2: your answer' : 'Your answer' : i === hp.length - 2 ? 'Mark 1: your sum' : 'Working', line: 1 }; });
  }
  /* graphs drawn by the game: the picture moves on with each step */
  function graphSteps(q) {
    const f = v => (v < 0 ? '−' : '') + (q.pre || '') + (q.dp || (q.pre && !Number.isInteger(v)) ? Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : G.num(Math.abs(v))) + (q.unit ? q.unit === '%' ? '%' : ' ' + q.unit : ''), out = [], T3 = ['What is this picture about?', 'What do the two sides show?', 'Where do we look?'];
    /* read the title, then the labels, then where to look: the first two are easy questions */
    const other = ['A shop’s opening hours', 'The weather this week', 'How tall buildings are'], bolds = (q.steps[1].match(/\*\*(.+?)\*\*/g) || []).map(x => cap(x.slice(2, -2))), title = q.steps[0].replace(/\*\*.*?\*\*\.?\s*/, '').trim();
    q.steps.slice(0, 3).forEach((s, i) => out.push(!i && title && title.length < 70 ? { a: 'Read the title at the top. What’s the picture about?', o: [{ t: title.replace(/\.$/, ''), ok: 1 }, { t: other[title.length % 3], w: 'Look at the yellow words at the top.' }], say: 'Always read the title first.', w: 'It’s written at the top. Always read it first.', st: 1, line: 1 }
      : i === 1 && bolds.length === 2 && /bottom/i.test(s.split('**')[0]) && bolds[0] !== bolds[1] ? { a: 'Read the yellow labels. What does the **bottom** show?', o: [{ t: bolds[0], ok: 1 }, { t: bolds[1], w: `That’s up the side. ${s}` }], say: s, w: s, st: 2, line: 1 } : { a: T3[i], tell: s, st: i + 1 }));
    if (q.kind === 'mc') { const ok = q.opts['ABCDE'.indexOf(q.ans[0])]; out.push({ a: q.q, o: [{ t: ok, ok: 1 }].concat(q.opts.filter(o => o !== ok).slice(0, 2).map(t => ({ t, w: q.work[0][1] }))), d: ok, say: q.work[0][1], w: q.work[0][1], lab: 'The mark', st: 3 }); }
    else if (q.kind === 'two') q.ans.forEach((v, i) => { const e = G.plain(q.work[i][0]); out.push({ a: `Work out gap (${'i'.repeat(i + 1)}).`, q: e.replace(/=[^=]*$/, '= ?'), o: [{ t: f(v), ok: 1 }].concat([v + 100, v - 200].map(z => ({ t: f(z), w: q.work[i][1] }))), d: q.work[i][0], say: q.work[i][1], w: q.work[i][1], lab: `Mark ${i + 1}: gap (${'i'.repeat(i + 1)})`, st: 3, line: 1 }); });
    else { const W = q.work, bad = (q.wrong || []).filter(w => Math.abs(w[0] - q.ans) > .005).slice(0, 2).map(w => ({ t: f(w[0]), w: `${w[1]} ${w[2]}` })); if (!bad.length) bad.push({ t: f(Math.round(q.ans * 2 * 100) / 100), w: W[0][1] }); if (W.length > 1) out.push({ a: 'Write the sum.', tell: `It’s above. ${W[0][1]}`, d: W[0][0], lab: W.length > 2 ? 'Working' : 'Mark 1: your sum', st: 3, line: 1 }); W.slice(1, -1).forEach(w => out.push({ a: 'Do the same for the other one.', tell: `It’s above. ${w[1]}`, d: w[0], lab: 'Mark 1: your sum', st: 3, line: 1 })); const op = z => /[−+×÷]/.test(z), Z = G.plain(W[W.length - 1][0]), zl = Z.replace(/=[^=]*$/, '').trim(), l0 = G.plain(W[0][0]).replace(/=[^=]*$/, '').trim(), ask = op(zl) ? zl + ' = ?' : W.length === 2 && op(l0) ? l0 + ' = ?' : q.q; out.push({ a: /\d.*[−+×÷]/.test(ask) ? 'Now work it out.' : 'What’s the answer?', q: ask, o: [{ t: f(q.ans), ok: 1 }].concat(bad), d: W[W.length - 1][0], say: W[W.length - 1][1], w: W[W.length - 1][1], lab: W.length > 1 ? 'Mark 2: your answer' : q.m > 1 ? 'Marks 1 and 2' : 'The mark', st: 3, line: 1 }); }
    return out;
  }

  /* case study questions start by finding the facts. The sentences come from the case study on this device */
  function factSteps(q, ev, seed) {
    if (!q.cs || !q.sent || !q.sent.length) return []; const L = [].concat(...q.cs.paras.map(G.sentences)), len = i => (L[i] || '').split(/\s+/).length, good = q.sent.filter(i => L[i] && len(i) <= 34).sort((a, b) => (ev && ev[b] ? 1 : 0) - (ev && ev[a] ? 1 : 0) || len(a) - len(b)), bad = L.map((_, i) => i).filter(i => !q.sent.includes(i) && len(i) > 5 && len(i) <= 26); if (!good.length || !bad.length) return [];
    const r = G.rng(seed + 3), dec = r.shuffle(bad), n = q.m >= 6 ? 2 : 1; return good.slice(0, n).map((i, k) => { const b = dec[k % dec.length], y = G.whyUse(q, i); return { a: k ? 'Find one more useful sentence.' : 'Which sentence helps you answer?', o: [{ t: L[i], ok: 1 }, { t: L[b], w: 'It doesn’t help with **this** question.' }], cs: 1, say: y, w: y, fact: i, lab: '' }; });
  }
  /* for and against, before the paragraphs */
  function sortStep(P, c) {
    const st = x => { const t = plainA(x.split('|')[0].split('=>').pop()).replace(/^(However|This is because|As a result|Therefore|This leads to|This means)( that)?,?\s*/, ''); return cap(t); }; if (P.length < 3) return [];
    /* “Maya should choose Option 1” is the choice, not a reason: use the reason after it */
    const opt = (st(P[0][0]).match(/Option \d/) || [])[0], one = /should (choose|pick) Option/.test(st(P[0][0])) ? P[0][1] : P[0][0];
    return [{ a: c === 'J' ? opt ? `We’re picking **${opt}**. Is each fact good or bad for it?` : 'Good or bad for this option?' : 'For or against?', sort: [[st(one), 0], [st(P[1][0]), 1]], bins: c === 'J' ? ['Good', 'Bad'] : ['For', 'Against'], say: 'Good. Now you have something for each paragraph.', lab: '' }];
  }

  /* why a sentence of a case study is useful, in one line */
  G.whyUse = (q, i) => { const d = q.real && dataOf(q.id), w = d && d.ev && d.ev[i]; return w || (q.evs && q.evs[i]) || 'It’s a fact about this business that you can use in your answer.'; };
  const dataOf = id => { const x = String(id).split(':'); return x[0] === 'r' ? (G.PTEACH[x[1]] || {})[x[2]] : null; };
  G.teachData = dataOf;

  /* ---------------- the lesson for a question ---------------- */
  /* the game's own sums: which formula each one uses. The others are taught with their own steps */
  const OWN = { 'c12-pct': 'po', revenue: 'rev', 'total-cost': 'tc', profit: 'pro', 'profit-exam': 'pro', 'be-units': 'be', 'be-exam': 'be', mos: 'mos', interest: 'ip', 'interest-exam': 'ip', 'net-cash': 'ncf', 'c13-be': 'be', 'c13-mos': 'mos', 'c13-interest': 'ip', 'loc-be': 'be', 'plan-calc': 'pro', 'c14-be': 'be', pct: 'ch', 'fx-calc': 'fx', 'c15-fx': 'fx', 't1-profit': 'pro', 't1-be': 'be', 'c21-pct': 'ch', 'c22-pct': 'ch', 'x-dpcalc': 'ch' };
  const sumOf = id => OWN[id] || 'sum ' + id;
  function typeOf(q) { const d = q.real && dataOf(q.id); if (q.kind === 'mc' && !q.gg) return 'W'; if (q.gg) return 'G:' + q.id.slice(2); if (d && d.c) return 'C:' + d.c[0]; if (/^(num|two)$/.test(q.kind)) return 'C:' + (q.kind === 'two' ? 'gaps' : /^s:/.test(q.id) ? sumOf(q.id.slice(2)) : G.sumFor(q.q) || 'sum'); return q.c; }
  function lesson(q, seed) {
    seed = seed || 1; const d = q.real ? dataOf(q.id) : null, c = q.c, L = { id: q.id, seed, q, c, m: q.m, type: typeOf(q), want: q.ask || '', how: HOW[c] || HOW.X, keep: KEEP[c], S: [] };
    if (c === 'I' && !q.gg && !q.html && !q.info && !(q.figs || []).length) { L.how = [['eye', 'Find the fact in the question.'], ['point', 'Decide what it’s an example of.'], ['pen', 'Write one short answer. Then stop.']]; L.keep = KEEP.G; }
    if (q.kind === 'mc' && !q.gg && c !== 'I') { L.how = HOW.W; L.keep = KEEP.W; L.c = 'W'; }
    if (q.real) {
      if (d && d.k) L.keep = d.k;
      if (d && d.m) { L.S = mcSteps(q.opts, q.ans.map(x => 'ABCDE'.indexOf(x)), d.m); if (q.start) L.test = q.start; }
      else if (d && d.c) { L.S = sumSteps(d.c[0], d.c[1], d.c[2]); L.keep = d.k || G.SUMS[d.c[0]].keep; L.how = G.SUMS[d.c[0]].how || L.how; L.rule = G.SUMS[d.c[0]].rule; }
      else if (d && d.s) L.S = (c === 'I' ? [] : factSteps(q, d.ev, seed)).concat(textSteps([d.s], c, q.m).map((s, i) => d.l && d.l[i] !== undefined ? Object.assign(s, { look: d.l[i] }) : s));
      else if (d && d.p) L.S = factSteps(q, d.ev, seed).concat(/[JE]/.test(c) ? sortStep(d.p, c) : [], textSteps(d.p, c, q.m));
      else return general(L, q, seed);
    } else if (q.gg) { L.S = graphSteps(q); L.keep = q.m > 1 ? KEEP.C : KEEP.I; L.how = q.m > 1 ? HOW.C : HOW.I; if (q.kind === 'two') L.how = HOW.T; }
    else if (q.kind === 'mc') { const A = q.ans.map(x => 'ABCDE'.indexOf(x)); L.S = mcSteps(q.opts, A, q.opts.map((_, i) => A.includes(i) ? (q.why && q.why[i]) || (A.length < 2 && q.yes) : q.why && q.why[i])); }
    else if (q.sums) { const F = G.SUMS[q.sums[0]]; L.S = sumSteps(q.sums[0], q.sums[1]); L.keep = F.keep; L.how = F.how || L.how; L.rule = F.rule; }
    else if (q.help && q.help.length) { L.S = helpSteps(q.help, q.wrong, q); const k = L.type.slice(2); if (G.SUMS[k]) { L.keep = G.SUMS[k].keep; L.how = G.SUMS[k].how || L.how; } }
    else if (q.kind === 'two' && q.work) L.S = q.work.map((w, i) => ({ a: `Work out gap (${'i'.repeat(i + 1)}).`, tell: `**${G.plain(w[0])}**\n${w[1]}`, d: w[0], lab: `Mark ${i + 1}`, line: 1 }));
    else if (q.work && q.work.length) L.S = q.work.map((w, i) => ({ a: i ? 'Now finish it.' : 'Start with the sum.', tell: `**${G.plain(w[0])}**\n${w[1]}`, d: w[0], lab: i === q.work.length - 1 ? 'Your answer' : 'Your sum', line: 1 }));
    else if (q.bank || q.model) { const b = q.bank || { id: q.id, cmd: CMD[c], paras: q.model, marks: q.m }; L.S = factSteps(q, null, seed).concat(/[JE]/.test(c) ? sortStep(b.paras, c) : [], bankSteps(b, seed)); }
    else if (q.good) { const o = G.XQ.filter(x => x.good && x.c === q.c && x.q !== q.q); L.S = [{ a: 'Which answer gets the mark?', o: [{ t: q.good[0], ok: 1 }].concat(G.rng(seed).shuffle(o).slice(0, 1).map(x => ({ t: x.good[0], w: 'That answers a different question.' }))), d: q.good[0], w: 'It says exactly what the question asks for. Nothing extra.', say: 'Short and clear. That’s all it needs.', lab: 'The mark' }]; }
    else return general(L, q, seed);
    return L;
  }
  /* a paper the game doesn't know: teach the method with a question like it */
  function general(L, q, seed) {
    L.gen = 1; if (/^[CT]/.test(L.type)) { const k0 = G.sumFor([].concat(q.stem, q.q).join(' ')), k = q.c === 'T' ? 'gaps' : k0 || 'tc', F = G.SUMS[k], g = F.gen(G.rng(seed + 9)); L.like = turnSum(k, g); L.skey = k; L.S = sumSteps(k, g.v); L.keep = F.keep; L.rule = F.rule; L.how = F.how || L.how; if (!k0 && q.c !== 'T') { L.far = 1; L.how = HOW.C; L.keep = KEEP.C; delete L.rule; } } else { const like = similar(q, seed); if (!like || like.id === q.id) return null; const M = lesson(like, seed); if (!M) return null; L.like = like; L.S = M.S; L.keep = M.keep; if (/^(G|I)$/.test(q.c) && M.how) L.how = M.how; } if (!L.want) L.want = 'Read the coloured words. They tell you what to do, and what it’s about.'; return L;
  }
  const turnSum = (k, g) => ({ id: 't:' + k, c: k === 'gaps' ? 'T' : 'C', m: 2, kind: 'sum', stem: [g.stem], q: g.q, figs: [], html: g.tab ? () => G.xtable('Information', g.tab, null, 0) : null, sum: [k, g.v], ask: '' });
  /* one new question of the same kind, from the game's own questions, on the same topic if there is one */
  /* what a graph question asks for. Your turn must ask for the same thing */
  const askKind = x => (x.q.toLowerCase().match(/average|percentage|difference|how much|highest|lowest|total|margin of safety|break-even|missing|yearly sales|closing|net cash|buffer|deliver|reorder|cost|interest|profit|loss|revenue|month|year/g) || []).slice(0, 2).join() + x.kind;
  function similar(q, seed, not) {
    const r = G.rng(seed * 31 + 17), c = q.c, u = q.u || [], t = q.t || [], seen = (G.S.prac && G.S.prac.log) || {}, best = L => { if (!L.length) return null; const w = L.map(id => { const m = G.prac.meta(id); return [(m.u || []).some(x => u.includes(x)) ? 4 : 0, m.t.some(x => t.includes(x)) ? 3 : 0, seen[id] ? 0 : 1, r.f()].reduce((a, b) => a + b, 0); }); return L[w.indexOf(Math.max(...w))]; };
    const ids = G.prac.allIds().filter(i => i[0] !== 'r' && i !== q.id && i !== not && G.prac.meta(i)), sd = Math.floor(r.f() * 1e9);
    if (q.gg) { let x = null; for (let k = 0; k < 120 && !(x && x.c === q.c && x.m === q.m && (k > 90 || askKind(x) === askKind(q))); k++) x = G.question(q.id, sd + k * 97); return x; } /* multiple choice. A paper with no mark scheme has kind 'write' here, as the right answer isn’t known */
    if ((q.kind === 'mc' || c === 'W') && c !== 'I') { const L = ids.filter(i => { const m = G.prac.meta(i); return m.c === 'W' && m.m === 1; }), two = q.m === 2 ? ids.filter(i => { const m = G.prac.meta(i); return m.c === 'W' && m.m === 2; }) : []; return G.question(best(two.length ? two : L), sd); }
    if (/[XDOASJE]/.test(c)) { const id = best(ids.filter(i => i[0] === 'b' && G.prac.meta(i).c === c)); return id && G.question(id, sd); }
    if (/[GF]/.test(c)) { const id = best(ids.filter(i => i[0] === 'n' && G.prac.meta(i).c === c)); return id && G.question(id, sd); }
    if (c === 'I' && !q.gg && q.id && q.id[0] === 'n') { const id = best(ids.filter(i => i[0] === 'n' && /[IG]/.test(G.prac.meta(i).c))); if (id) return G.question(id, sd); }
    if (c === 'I') { const id = best(ids.filter(i => i[0] === 'g' && (G.prac.meta(i).mk || []).includes(1) && !/avg/.test(i))); let x = null; for (let k = 0; k < 120 && !(x && x.c === 'I'); k++) x = G.question(id, sd + k * 97); return x; }
    if (q.id && q.id[0] === 's') return G.question(q.id, sd); return any ? q : null;
  }
  /* "Your turn": the first steps are done. I do the last one, next time the last two, then all of them */
  function turnFor(L, lv) {
    const seed = L.seed + 1000 + lv * 13; let q = null, st = null;
    if (L.skey || /^C:/.test(L.type) && G.SUMS[L.type.slice(2)] && !L.own) { const k = L.skey || L.type.slice(2), F = G.SUMS[k]; let g = F.gen(G.rng(seed)); for (let i = 1; i < 6 && L.like && JSON.stringify(g.v) === JSON.stringify(L.like.sum && L.like.sum[1]); i++) g = F.gen(G.rng(seed + i * 101)); q = turnSum(k, g); st = sumSteps(k, g.v); }
    else if (L.again) { const M = L.again(seed); q = M.q; st = M.S; } else { q = similar(L.q, seed, L.like && L.like.id) || similar(L.q, seed); if (!q) return null; const M = lesson(q, seed); if (!M) return null; st = M.S; }
    st = st.filter(s => s.o && s.fact === undefined || s.d && s.tell); let n = st.filter(s => s.o).length, left = lv > 2 ? n : Math.min(n, lv), from = st.length; for (let i = st.length - 1, k = 0; i >= 0 && k < left; i--) if (st[i].o) { k++; from = i; }
    /* in multiple choice every answer is tested, so the last step is the last one that isn't crossed out yet */
    if (st[0] && st[0].mc && lv <= 2) { const ok = st.findIndex(s => s.lab), rest = st.map((_, i) => i).filter(i => i !== ok), ord = rest.slice(0, Math.max(0, rest.length - lv)); st = ord.map(i => st[i]).concat([pickStep(st.filter((_, i) => !ord.includes(i)))]); from = st.length - 1; }
    return { q, S: st, from };
  }
  const pickStep = L => { const ok = L.find(s => s.lab), n = L.filter(s => s.lab).length; return { a: n > 1 ? 'Which one of these is right?' : 'Which one is left? Choose the answer.', o: L.map(s => ({ t: s.q, ok: !!s.lab, w: s.w })).filter((o, i, A) => !o.ok || A.findIndex(z => z.ok) === i).sort((a, b) => b.ok - a.ok), d: '✓ ' + ok.q, say: ok.w, w: ok.w, lab: 'The answer' }; };

  /* ---------------- the screen ---------------- */
  const ICON = { point: '<circle cx="12" cy="12" r="6" fill="currentColor"/>', link: '<path d="M3 12h13M11 6l6 6-6 6" fill="none"/>', fact: '<rect x="2" y="8" width="20" height="8" rx="2" fill="var(--useful)" stroke-width="1.5"/>', eye: '<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z" fill="none"/><circle cx="12" cy="12" r="3" fill="currentColor"/>', cross: '<path d="M5 5l14 14M19 5L5 19" fill="none"/>', tick: '<path d="M4 13l5 6L20 5" fill="none"/>', pen: '<path d="M4 20l2-6L16 4l4 4L10 18z" fill="none"/>', sum: '<path d="M12 4v16M4 12h16" fill="none"/>', scale: '<path d="M12 3v18M7 21h10M4 7h16M4 7l-3 7h6zM20 7l-3 7h6z" fill="none"/>' };
  const icon = k => `<svg class="tic" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
  const PARTS = [['want', 'What it wants'], ['how', 'The method'], ['do', 'Do it together'], ['end', 'The finished answer'], ['keep', 'Remember this'], ['turn', 'Your turn']];
  let box = null, L = null, O = null, ptr = null;
  const st = () => S().at[L.key];
  const keep = () => { const a = S().at, k = Object.keys(a); if (k.length > 24) k.sort((x, y) => a[x].n - a[y].n).slice(0, k.length - 24).forEach(x => delete a[x]); G.save(); };
  const say = (t, c) => `<p class="tsay ${c || ''}">${T(t)}</p>`;
  const qHTML = q => q.shown || (q.kind === 'sum' || q.id && q.id[0] === 't' ? `<div class="qstem"><p>${esc(q.stem[0])}</p></div><p class="qq">${G.inkQuestion(q.q, true, true)} <span class="h-m">(2 marks)</span></p>` : q.odd ? '' : !q.m && !q.real ? `${q.stem.map(x => `<div class="qstem"><p>${esc(x)}</p></div>`).join('')}<p class="qq">${G.inkQuestion(q.q, true, true)}</p>` : G.qParts.words(q, true) + (q.opts && q.c !== 'I' ? `<ul class="bko">${q.opts.map((o, i) => `<li><b>${'ABCDE'[i]}</b> ${esc(o)}</li>`).join('')}</ul>` : ''));
  /* the picture, with a finger that moves to the number we need */
  function picHTML(q, s) { if (!q) return ''; if (q.gg) return `<div class="xg">${q.html(s && s.st !== undefined ? s.st : 0)}</div>`; return (q.html ? `<div class="xg">${q.html(0)}</div>` : '') + (q.info ? G.infoHTML(q) : '') + (q.pic || '') + (q.figs || []).map(f => G.qParts.figHTML(f, 0)).join(''); }
  function finger(q, s) {
    const f = q && q.figs && q.figs[0], x = $('.tpic .xin', box); if (!f || !f.hi || !f.hi.length || !x) { ptr = null; return; } const H = f.hi, lk = s && s.look !== undefined ? s.look : 'all', css = b => `left:${(b[0] - f.x) / f.w * 100}%;top:${(b[1] - f.y) / f.h * 100}%;width:${(b[2] - b[0]) / f.w * 100}%;height:${(b[3] - b[1]) / f.h * 100}%`;
    if (typeof lk !== 'number') { H.forEach((b, j) => { if (lk === 'all' || lk.includes(j)) { const m = h('<i class="xhi thi"></i>'); m.style.cssText = css(b); x.appendChild(m); } }); return; }
    const i = lk, no = i < 0, b = H[Math.max(0, Math.min(i, H.length - 1))], at = z => [((z[0] + z[2]) / 2 - f.x) / f.w * 100, (z[3] - f.y) / f.h * 100];
    if (no) return; const m = h('<i class="xhi thi"></i>'), g = h('<svg class="tfin" viewBox="0 0 40 48" aria-hidden="true"><path d="M14 22V6a4 4 0 0 1 8 0v12l9 2c4 1 6 4 5 8l-2 12c-1 4-3 6-7 6H18c-3 0-5-1-7-4L4 32c-3-5 2-8 5-5z" fill="var(--card)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/></svg>'), from = ptr ? at(H[Math.min(ptr.i, H.length - 1)]) : [50, 90], to = at(b);
    m.style.cssText = css(b); g.style.left = from[0] + '%'; g.style.top = from[1] + '%'; x.appendChild(m); x.appendChild(g); ptr = { i }; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.left = to[0] + '%'; g.style.top = Math.min(97, to[1]) + '%'; }));
  }
  const paperHTML = (lines, tags, now) => { let p = -1; return `<div class="tpaper">${lines.map((s, i) => { const br = s.p !== undefined && p >= 0 && s.p !== p; p = s.p === undefined ? p : s.p; return `<div class="tl ${br ? 'np' : ''} ${i === now ? 'in' : ''} ${s.no ? 'xx' : ''}"><span>${s.line || s.sm || s.keep ? T(s.d) : ink(s.d)}</span>${tags && s.lab ? `<small>${s.lab}</small>` : ''}</div>`; }).join('')}</div>`; };
  function draw() {
    const a = st(), pi = PARTS.findIndex(p => p[0] === (a.p === 'fin' ? 'turn' : a.p)); G.unpop();
    box.innerHTML = `<div class="tin"><header class="tbar"><button type="button" class="btn tb" data-a="stop" ${a.p === 'fin' ? 'hidden' : ''}>Stop</button><div class="ttl"><b>${a.p === 'fin' ? 'Finished' : PARTS[pi][1]}</b><span class="tdots" role="img" aria-label="Part ${pi + 1} of 6">${PARTS.map((_, i) => `<i class="${i < pi ? 'on' : i === pi ? 'at' : ''}"></i>`).join('')}</span></div>${a.p === 'fin' ? '' : '<button type="button" class="btn tb" data-a="skip">Skip</button>'}</header><main class="tmain"></main><footer class="tfoot"><button type="button" class="btn quiet" data-a="back">Back</button><span class="tmid"></span><button type="button" class="btn main" data-a="go">Next</button></footer></div>`;
    $('[data-a=stop]', box).onclick = stop; const sk = $('[data-a=skip]', box); if (sk) sk.onclick = () => { G.snd('tick'); const n = { want: 'how', how: 'do', do: 'end', end: 'keep', keep: 'turn', turn: 'fin' }[a.p]; to(n); };
    $('[data-a=back]', box).onclick = back; $('[data-a=back]', box).style.visibility = a.p === 'want' || a.p === 'fin' ? 'hidden' : '';
    ({ want, how, do: together, end, keep: remember, turn, fin }[a.p] || want)(); const m = $('.tmain', box); m.scrollTop = 0; G.zoomPics(box); const f = $('[data-a=go]', box); if (f && !f.disabled && !f.hidden) f.focus({ preventScroll: true });
  }
  const main = () => $('.tmain', box), go = (t, fn, off) => { const b = $('[data-a=go]', box); b.hidden = t === null; if (t) b.textContent = t; b.disabled = !!off; b.onclick = fn; };
  const to = (p, i) => { const a = st(); a.p = p; a.i = i || 0; a.t = 0; if (p === 'end' || p === 'fin') a.seen = 1; if (p === 'turn' && !a.ts) a.ts = G.seed() % 1e6; ptr = null; keep(); draw(); };
  function back() { const a = st(); G.snd('tick'); if ((a.p === 'do' || a.p === 'turn') && a.i > 0) { a.i--; keep(); return draw(); } const o = PARTS.map(p => p[0]), n = o.indexOf(a.p); if (n > 0) to(o[n - 1], o[n - 1] === 'do' ? L.S.length - 1 : 0); }

  /* 1 */
  function want() {
    main().innerHTML = (L.gen ? `<div class="tnote">${T(L.far ? 'I don’t know this sum. So I’ll teach you **how to work through any sum**, using a different one.' : L.like ? 'I don’t know this exact question. So I’ll teach you **how to do this kind**, using one like it.' : 'I’ll teach you how to do this kind of question.')}</div>` : '') + `<div class="tq">${qHTML(L.q)}</div>` + (L.q.odd ? '<p class="tsay">Look at this one in your paper.</p>' : '') + `<div class="tcardb">${say(L.want, 'big')}</div>` + `<div class="tchips">${L.mean === '' ? '' : `<p>${T(L.mean || MEANS[L.c] || MEANS.X)}</p>`}${L.m ? `<p>${T(`It’s worth **${L.m} mark${L.m > 1 ? 's' : ''}**.`)}</p>` : ''}</div>`;
    go('Show me the method', () => to('how'));
  }
  /* 2 */
  function how() {
    main().innerHTML = `<ol class="thow">${L.how.map(x => `<li>${icon(x[0])}<span>${T(x[1])}</span></li>`).join('')}</ol>` + (L.rule ? `<div class="tcardb"><small>The formula</small>${say(L.rule, 'big')}</div>` : L.test ? `<div class="tcardb"><small>Ask yourself</small>${say(L.test)}</div>` : '');
    go('Do it together', () => to('do'));
  }
  /* 3: one easy question on each screen */
  function together() {
    const a = st(); if (a.i >= L.S.length) return to('end'); if (L.like && !a.i) main().dataset.like = 1; const s = L.S[a.i], q = L.like || L.q;
    step(s, L.S.slice(0, a.i), q, `Step ${a.i + 1} of ${L.S.length}`, a.i === L.S.length - 1 ? 'See the answer' : 'Next step', () => { a.i++; if (a.i >= L.S.length) return to('end'); keep(); draw(); });
  }
  const short = q => { const x = qHTML(q); return `<details class="tqs"><summary>${esc((q.real || q.gg || q.kind === 'sum' ? q.q : G.plain(q.q)).replace(/\s*You (are advised to|should) (show|use) .*$/i, '') || 'The question')}</summary><div class="tq">${x}</div></details>`; };
  function step(s, done, q, count, next, on) {
    const L0 = done.filter(x => x.d), pic = picHTML(q, s), tail = L0.slice(-3), more = L0.length > 3; $('.tmid', box).textContent = count;
    main().innerHTML = `<div class="tcols ${pic ? 'two' : ''}">${pic ? `<div class="tpic">${pic}</div>` : ''}<div class="tstep">` + (L.like && q === L.like ? `<div class="tq"><small>A question like yours</small>${qHTML(q)}</div>` : q.html && q.kind === 'sum' || q.kind === 'sum' ? `<div class="tq">${qHTML(q)}</div>` : `<div class="trow">${short(q)}${q.cs && !s.cs ? '<button type="button" class="btn quiet tcs" data-a="cs">Case study</button>' : ''}</div>`) + (more ? '<button type="button" class="btn quiet tall">Show the whole answer so far</button>' : '') + (tail.length ? paperHTML(tail, 0) : '') + `<p class="task">${T(s.a)}</p>` + (s.q ? `<div class="tsum">${T(s.q)}</div>` : '') + '<div class="tans"></div>' + (s.cs ? '<button type="button" class="btn quiet tcs" data-a="hunt">Let me find them in the case study</button>' : '') + '<div class="tfb" aria-live="polite"></div></div></div>';
    const cs = $('[data-a=cs]', box); if (cs) cs.onclick = () => story(q); const fh = $('[data-a=hunt]', box); if (fh) fh.onclick = () => story(q, 1); finger(q, s); const al = $('.tall', box); if (al) al.onclick = () => { $('.tpaper', box).outerHTML = paperHTML(L0, 0); al.remove(); }; const A = $('.tans', box), F = $('.tfb', box);
    const wrote = () => { if (!s.d) return; let p = $('.tpaper', box); if (!p) { p = h('<div class="tpaper"></div>'); $('.task', box).before(p); } p.outerHTML = paperHTML(tail.concat(s), 0, tail.length); };
    const finish = (ok, w) => { wrote(); const m = s.lab && !s.no ? ` <span class="tmk">${T(s.lab)}</span>` : ''; F.className = 'tfb ' + (ok ? 'yes' : 'no'); F.innerHTML = (ok ? `<b>Yes.</b>${m}${s.say || s.w ? ' ' + T(s.say || s.w) : ''}` : `<b>${w === null ? 'Here it is.' : 'Not that one.'}</b>${m} ${T(w || s.w || s.say || '')}`); if (s.st === 3 && q.gg) { const g = $('.tpic .xg', box); if (g) g.innerHTML = q.html(4); } show.remove(); go(next, on); F.scrollIntoView({ block: 'nearest', behavior: G.calm() ? 'auto' : 'smooth' }); $('[data-a=go]', box).focus({ preventScroll: true }); if (O.did) O.did(ok); };
    const show = h('<button type="button" class="btn quiet tshow">Show me</button>');
    if (s.tell) { A.innerHTML = s.tell.split('\n').map((t, i) => say(t, i ? '' : 'big')).join(''); if (s.d) wrote(); return go(next, on); }
    go(null);
    if (s.sort) {
      let i = 0; A.innerHTML = `<div class="tray"></div><div class="bins">${s.bins.map((b, k) => `<button type="button" class="bin" data-id="${k}"><span>${b}</span></button>`).join('')}</div><p class="tsm">Tap the card, then the box. Or drag it.</p>`; const tray = $('.tray', A), cards = mix(s.sort, L.seed + 1), put = () => { if (i >= cards.length) { $$('.bin', A).forEach(b => { b.disabled = true; }); tray.innerHTML = ''; tray.hidden = true; return finish(true); } tray.innerHTML = `<button type="button" class="card">${cards[i][0]}</button>`; dd.refresh(); }, place = k => { const b = $$('.bin', A)[k]; b.insertAdjacentHTML('beforeend', `<small>${cards[i][0]}</small>`); i++; };
      const dd = G.dnd({ cards: () => $$('.card', tray), spots: () => $$('.bin', A), drop: (c, b) => { const k = +b.dataset.id; if (k === cards[i][1]) { G.snd('drop'); place(k); F.innerHTML = ''; } else { G.snd('no'); F.className = 'tfb no'; F.innerHTML = `<b>Other box.</b> ${T(cards[i][1] ? 'This would be a problem for the business.' : 'This would help the business.')}`; place(cards[i][1]); } put(); } }); put(); $('.tmid', box).textContent = count; F.after(show); show.onclick = () => { while (i < cards.length) place(cards[i][1]); put(); }; return;
    }
    const o = s.keep ? s.o : mix(s.o.slice(0, 3), (L.seed % 1000) + done.length * 3 + s.o[0].t.length); A.innerHTML = `<div class="opts ${o.every(x => plainA(x.t).length < (o.length > 2 ? 11 : 17)) ? 'row' : ''} ${s.cs ? 'csq' : ''}">${o.map((x, i) => `<button type="button" class="opt" data-i="${i}"><span>${s.cs ? esc(x.t) : s.line || s.sm ? T(x.t).replace(/<\/?button[^>]*>/g, '') : esc(plainA(x.t))}</span></button>`).join('')}</div>`;
    $$('.opt', A).forEach(b => b.onclick = () => { const x = o[b.dataset.i]; $$('.opt', A).forEach((z, i) => { z.disabled = true; if (o[i].ok) z.classList.add('ok'); else if (z !== b) z.classList.add('dim'); }); if (!x.ok) b.classList.add('no'); G.snd(x.ok ? 'ok' : 'no'); if (s.cs) $$('.opt', A).forEach((z, i) => { if (o[i].ok) z.classList.add('use'); }); finish(!!x.ok, x.w || s.w); });
    F.after(show); show.onclick = () => { G.snd('tick'); $$('.opt', A).forEach((z, i) => { z.disabled = true; z.classList.add(o[i].ok ? 'ok' : 'dim'); if (o[i].ok && s.cs) z.classList.add('use'); }); finish(false, null); };
  }
  /* the whole case study, with the useful parts yellow. hunt: I find them first */
  function story(q, hunt) {
    if (hunt) {
      const v = h(`<div class="zoomv tstory" role="dialog" aria-label="Case study"><div class="tsq">${esc(q.real ? q.q : G.plain(q.q))}</div><div class="zoomin bkt">${G.book.html(q.cs, {})}</div><div class="bkw"></div></div>`); document.body.appendChild(v);
      const st = { p: [] }, out = all => { v.remove(); if (all) story(q); }, tap = G.book.hunt($('.bkt', v), $('.bkw', v), q, st, () => {}, out); $('.bkt', v).onclick = e => { const s = e.target.closest('.sen'); if (s && !e.target.closest('.kw')) tap(+s.dataset.s); }; return;
    } const v = h(`<div class="zoomv tstory" role="dialog" aria-label="Case study"><div class="zoomin bkt">${G.book.html(q.cs, {})}</div><p class="twhy" aria-live="polite">Tap a yellow sentence to see why it’s useful.</p><button type="button" class="btn main">Close</button></div>`); document.body.appendChild(v); $$('.sen', v).forEach(e => { const i = +e.dataset.s; if (!(q.sent || []).includes(i)) return; e.classList.add('use'); e.onclick = () => { $('.twhy', v).innerHTML = `<b>Why it’s useful:</b> ${T(G.whyUse(q, i))}`; }; }); $('.btn', v).onclick = () => v.remove(); $('.btn', v).focus(); }
  /* 4 */
  function end() {
    const D = L.S.filter(s => s.d), ev = D.some(s => /~/.test(s.d)); main().innerHTML = (L.like ? `<div class="tnote">This is the answer to the question **like** yours. Yours needs the same steps.</div>`.replace(/\*\*(.+?)\*\*/, '<b>$1</b>') : '') + paperHTML(D, 1) + (ev ? '<div class="tleg"><em class="aw con">joining words</em><em class="aw tev">case study facts</em></div>' : L.S.some(s => s.p !== undefined) ? '<div class="tleg"><em class="aw con">joining words</em></div>' : ''); go('What to remember', () => to('keep'));
  }
  /* 5 */
  function remember() { main().innerHTML = `<div class="tcardb tkeep">${icon('tick')}${say(L.keep, 'big')}</div>`; const more = !L.noturn && (L.t || (L.t = turnFor(L, Math.min(3, kind(L.type).lv || 1)))); L.t = null; go(more ? 'Your turn' : 'Finish', () => to(more ? 'turn' : 'fin')); }
  /* 6 */
  function turn() {
    const a = st(), k = kind(L.type), lv = a.lv || (a.lv = Math.min(3, k.lv || 1)); L.seed = a.ts || L.seed; if (!L.t) L.t = turnFor(L, lv); if (!L.t) return to('fin'); const t = L.t, n = t.S.length - t.from, i = t.from + a.i, s = t.S[i];
    if (!s) return to('fin'); if (!a.i && !a.t) { a.t = 1; }
    step(s, t.S.slice(0, i), t.q, n === 1 ? 'You do the last step' : `Your step ${a.i + 1} of ${n}`, a.i === n - 1 ? 'Finish' : 'Next step', () => { a.i++; if (a.i >= n) { k.lv = Math.min(3, lv + 1); return to('fin'); } keep(); draw(); });
    if (!a.i) $('.tstep', box).insertAdjacentHTML('afterbegin', `<div class="tnote">${T(t.from ? 'A new question. The first steps are done. **You finish it.**' : 'A new question. **You do every step** this time.')}</div>`);
  }
  function fin() {
    main().innerHTML = `<div class="tfin"><div class="tstar">${icon('tick')}</div>${say('Learned with help', 'big')}${say(O.day === false ? 'That’s practice done. It isn’t counted as right or wrong.' : 'It isn’t counted as right or wrong. One like it will come back **another day**.')}</div>`; $('.tmid', box).textContent = ''; const a = st();
    go(O.next || 'Back to my question', () => { delete S().at[L.key]; keep(); close(); O.done(true); }); if (O.next) { const b = $('[data-a=back]', box); b.style.visibility = ''; b.textContent = 'See my question'; b.onclick = () => { delete S().at[L.key]; keep(); close(); O.back(true); }; } if (!a.h) { a.h = 1; kind(L.type).h = (kind(L.type).h || 0) + 1; keep(); if (O.learned) O.learned(); }
  }
  function close() { if (box) box.remove(); box = null; document.body.classList.remove('teaching'); }
  function stop() { G.snd('tick'); keep(); const a = st(), s = !!(a && a.seen); close(); O.back(s); }

  /* open a lesson. o: { back(seen): stopped, done(): finished, next: words for the last button, learned(): count it } */
  G.teach = {
    open(q, o) { L = q.S ? q : lesson(q, (o && o.seed || 1) % 1e6); if (!L || !L.S.length) { G.toast('Try a hint for this one.'); return false; } O = Object.assign({ back: () => 0, done: () => 0 }, o); L.key = L.key || `${q.id}${q.gg || /^s:/.test(q.id) ? '#' + (o && o.seed || 1) : ''}`; const a = S().at; a[L.key] = a[L.key] || { p: 'want', i: 0 }; a[L.key].n = Date.now(); close(); box = h('<div class="tch" role="dialog" aria-label="Teach me how"></div>'); document.body.appendChild(box); document.body.classList.add('teaching'); ptr = null; keep(); draw(); return true; },
    lesson, typeOf, turnFor, sumSteps, close, kind, has: q => { try { const l = lesson(q, 1); return !!(l && l.S.length); } catch (e) { return false; } },
    started: key => !!S().at[key], can: t => /^(mcq|calc|answer|weak|model|give|sort|gap|order|spot|table|bartap|write|build|charttap|map)$/.test(t || ''), story,
    /* the two big choices. After two right answers on my own, the hint comes first and Teach me how is small */
    choose(type, hint, teach, more) {
      const k = kind(type), own = k.a >= 2, a = ['hint', 'Give me a hint', 'A small clue. You do the rest.'], b = ['teach', 'Teach me how', 'We do it together, one step at a time.'], btn = (x, m) => `<button type="button" class="btn ${m ? 'main' : ''} tbig" data-c="${x[0]}">${x[1]}<small>${x[2]}</small></button>`;
      const v = h(`<div class="tch tchoose" role="dialog" aria-label="Choose your help"><div class="tcho"><p class="tsay big">${more || 'What would help?'}</p>${own ? btn(a, 1) + `<button type="button" class="btn quiet" data-c="teach">Teach me how</button>` : btn(a) + btn(b, 1)}<button type="button" class="btn quiet" data-c="no">Back to my question</button></div></div>`); document.body.appendChild(v); const f = { hint, teach, no: () => 0 }; $$('[data-c]', v).forEach(e => e.onclick = () => { G.snd('tick'); v.remove(); f[e.dataset.c](); }); $('[data-c]', v).focus({ preventScroll: true });
    },
    /* remember how this kind of question is going. Two wrong in a row: offer to teach it, once */
    mark(type, got, m) { const k = kind(type); if (got >= m) { k.a = (k.a || 0) + 1; k.w = 0; delete k.o; } else if (got < m * .6) { k.w = (k.w || 0) + 1; k.a = 0; } else k.w = 0; },
    offer(type) { const k = kind(type); if (k.w >= 2 && !k.o) { k.o = 1; G.save(); return true; } return false; },
    offerHTML: '<div class="toffer"><p>This kind is tricky at first. Shall I show you how it works?</p><button type="button" class="btn" data-a="tch">Teach me how</button></div>',
    ink, paper: paperHTML, CODE, CMD
  };

  /* the hints as screens of their own, for the exam pages. The last one offers the lesson */
  G.teach.hints = function (q, teach) {
    let i = 0; const H = G.hintSteps(q), v = h('<div class="tch" role="dialog" aria-label="Hints"></div>'), end = () => { v.remove(); document.body.classList.remove('teaching'); }; document.body.appendChild(v); document.body.classList.add('teaching');
    const show = () => {
      const last = i === H.length - 1; v.innerHTML = `<div class="tin"><header class="tbar"><button type="button" class="btn tb" data-a="stop">Close</button><div class="ttl"><b>Hint ${i + 1} of ${H.length}</b></div></header><main class="tmain thint"><p class="kicker">${H[i][0]}</p>${H[i][1]()}</main><footer class="tfoot"><button type="button" class="btn quiet" data-a="back" ${i ? '' : 'style="visibility:hidden"'}>Back</button><span class="tmid"></span><button type="button" class="btn main" data-a="go">${last ? 'Try the question' : 'Next hint'}</button></footer></div>`;
      const m = $('.tmain', v); if (last) { const b = h('<button type="button" class="btn xtr">Teach me how<small>We do it together, one step at a time</small></button>'); b.onclick = () => { end(); teach(); }; m.appendChild(b); }
      const l = $('[data-a=lit]', v); if (l) l.onclick = () => story(q); const f = $('[data-a=hunt]', v); if (f) f.onclick = () => story(q, 1); G.zoomPics(v); $('[data-a=stop]', v).onclick = end; $('[data-a=back]', v).onclick = () => { i--; show(); }; $('[data-a=go]', v).onclick = () => { G.snd('tick'); if (last) end(); else { i++; show(); } }; $('[data-a=go]', v).focus({ preventScroll: true });
    }; show();
  };

  /* ---------------- questions in the rounds ---------------- */
  const FORM = { revenue: 'rev', berev: 'rev', total: 'tc', profit: 'pro', be: 'be', mos: 'mos', interest: 'ip', net: 'ncf', closing: 'cb', pct: 'ch' };
  /* what a round question wants, when its words say the same thing twice */
  const DO = { give: 'Match each one to the right card.', sort: 'Put each card in the box it fits.', gap: 'Find the word that makes the sentence true.', order: 'Put these in order. Start with what happens first.', spot: 'Find the line with the mistake.', bartap: 'Read the bars. Find the right one.', charttap: 'Find the right place on the picture.', map: 'Find the right place on the picture.' };
  function fromRound(s, skill, seed) {
    const id = skill.as || skill.id, c0 = s.cmd ? CODE[s.cmd] : null, q = { id: 'k:' + id, real: false, stem: [], figs: [], q: G.plain(s.say || s.ask || ''), u: [], t: [skill.topic] }, L0 = { id: q.id, key: `k:${id}#${seed}`, seed: seed % 1e6 || 1, q, m: 0, own: 1, c: 'W', how: HOW.W, keep: KEEP.W, type: 'K:' + id, mean: '', want: s.say || s.ask || (s.type === 'table' ? 'Work out the missing numbers in the table.' : ''), S: [] };
    const O1 = (t, ok, w) => ({ t: G.plain(t), ok: !!ok, w }), set = (S1, how, kp) => { L0.S = S1; if (how) L0.how = how; if (kp) L0.keep = kp; }, yes = typeof s.yes === 'string' ? s.yes : '';
    if (skill.make) L0.again = sd => { const z = skill.make(G.rng(sd), {}); return fromRound(z, skill, sd); };
    if (s.type === 'mcq') { q.opts = s.opts.map(o => G.plain(o.t)); q.kind = 'mc'; q.c = 'W'; L0.type = 'W'; delete L0.mean; q.m = L0.m = s.exam ? s.opts.filter(o => o.ok).length : 0; set(mcSteps(q.opts, s.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0), s.opts.map(o => o.ok ? yes : o.fix || o.fb || o.why))); if (s.info) q.info = s.info; }
    else if (s.type === 'calc') { q.q = G.plain(s.ask); q.stem = [G.plain(s.why)]; q.html = () => G.xtable('Information', [['What it is', 'Number']].concat(s.data.map(d => [cap(G.plain(d.t)), d.v])), null, 0); L0.c = q.c = 'C'; delete L0.mean; L0.m = s.kick ? 2 : 0; q.m = L0.m; L0.type = 'C:' + sumOf(id); q.pre = s.unit === '£' ? '£' : ''; set(helpSteps(s.help || [], (s.mistakes || []).filter(z => z && isFinite(z.v)).map(z => [z.v, z.did, z.fix]), q), (G.SUMS[L0.type.slice(2)] || {}).how || HOW.C, (G.SUMS[L0.type.slice(2)] || {}).keep || KEEP.C); }
    else if (s.type === 'answer' || s.type === 'weak' || s.type === 'model') { const b = G.bank[s.id] || s, story0 = /State|Outline|Analyse|Justify|Evaluate/.test(b.cmd) && G.book.keyOf ? G.book.story(G.book.keyOf(s.id)) : null, Q = G.prac.meta('b:' + s.id) ? G.question('b:' + s.id, 1) : Object.assign(q, { c: c0, m: b.marks, kind: 'write', bank: b, q: `${b.cmd} ${G.plain(b.q)}`, cs: story0, sent: [] }); const M = lesson(Q, L0.seed); if (!M) return null; M.key = L0.key; return M; }
    else if (s.type === 'give') { q.q = G.plain(s.say); set(s.rounds.map(r => { const T0 = s.things.filter(t => !r.only || r.only.includes(t.id)), ok = T0.find(t => t.id === r.ok) || s.things.find(t => t.id === r.ok), no = T0.filter(t => t !== ok).slice(0, 2); return { a: G.plain(s.say).length < 60 ? s.say : 'Which one fits?', q: `“${r.ask}”`, o: [O1(ok.t, 1)].concat(no.map(t => O1(t.t, 0, r.why))), d: `“${G.plain(r.ask)}” → ${G.plain(ok.t)}`, say: r.why, w: r.why, lab: '', line: 1 }; }), [['eye', 'Read what the person says.'], ['point', 'Find the important word.'], ['link', 'Match it to the right card.']], yes || 'Look for the word that gives it away.'); }
    else if (s.type === 'sort') { set(s.cards.map(k => { const ok = s.bins.find(b => b.id === k.bin); return { a: 'Where does this go?', q: k.t, o: [O1(ok.t, 1)].concat(s.bins.filter(b => b !== ok).slice(0, 2).map(b => O1(b.t, 0, k.why))), d: `${G.plain(k.t)} → ${G.plain(ok.t)}`, say: k.why || k.yes, w: k.why || k.yes, lab: '', line: 1 }; }), [['eye', 'Read what each box means.'], ['point', 'Take one card at a time.'], ['tick', 'Ask: which box does it fit?']].concat([]), yes || 'Test each card against what the box means.'); if (s.bins.some(b => b.s)) L0.test = s.bins.map(b => `**${G.plain(b.t)}**${b.s ? `: ${G.plain(b.s)}` : ''}`).join('. ') + '.'; }
    else if (s.type === 'gap') { const k = s.ok || 0; q.q = G.plain(s.say); set([{ a: 'Which word fits the gap?', q: s.say, o: s.words.slice(0, 3).map((w, i) => O1(w, i === k, (s.no && s.no[i]) || s.fix)), d: G.plain(s.say).replace('___', G.plain(s.words[k])), say: yes || s.fix, w: s.fix || yes, lab: '', line: 1 }], [['eye', 'Read the whole sentence.'], ['point', 'Try each word in the gap.'], ['tick', 'Keep the one that makes sense.']], s.fix || yes); }
    else if (s.type === 'order') { set(s.items.slice(0, -1).map((x, i) => ({ a: i ? 'What happens next?' : 'What happens first?', o: [O1(x.t, 1)].concat(s.items.slice(i + 1, i + 3).map(z => O1(z.t, 0, 'That comes later.'))), d: `${i + 1}. ${G.plain(x.t)}`, w: s.fix, say: '', lab: '', line: 1 })).concat({ a: 'That leaves the last one.', tell: `**${G.plain(s.items[s.items.length - 1].t)}**`, d: `${s.items.length}. ${G.plain(s.items[s.items.length - 1].t)}`, line: 1 }), [['point', 'Find what starts it.'], ['link', 'Each time ask: what does that cause?']], s.fix || yes); }
    else if (s.type === 'spot') { set(s.rows.map((r, i) => ({ a: `Is line ${i + 1} right?`, q: r, o: [O1('Yes, it’s right', i !== s.bad), O1('No, it’s wrong', i === s.bad)], keep: 1, d: `${i === s.bad ? '✗' : '✓'} Line ${i + 1}`, say: i === s.bad ? s.fix : 'This line is fine.', w: i === s.bad ? s.fix : 'This line is fine. Keep going.', lab: i === s.bad ? 'The mistake' : '' })).slice(0, s.bad + 1), [['eye', 'Start at the top line.'], ['sum', 'Check each number.'], ['cross', 'Stop at the first wrong one.']], 'Check one line at a time, from the top.'); }
    else if (s.type === 'table') { const f = v => G.sumNum(v, '£'); q.html = () => { const g = s.gaps.map(x => x.r + ',' + x.c); return G.xtable('Table', [['']].map(x => x.concat(s.cols)).concat(s.rows.map((r, i) => [G.plain(r.t)].concat(r.v.map((v, j) => g.includes(i + ',' + j) ? '?' : f(v))))), null, 0); }; set(s.gaps.map((g, i) => { const v = s.rows[g.r].v[g.c], o = s.rows.map(r => r.v[g.c]).filter(z => z !== v).slice(0, 2); return { a: g.ask, o: [O1(f(v), 1)].concat(o.map(z => O1(f(z), 0, g.hint))), d: `${G.plain(s.rows[g.r].t)}, ${s.cols[g.c]}: ${f(v)}`, say: g.hint, w: g.hint, lab: '', line: 1 }; }), HOW.T, s.fix || KEEP.T); }
    else if (s.type === 'bartap') { set([{ a: s.say, tell: s.chart.bars.map(b => `${b.t}: ${G.sumNum(b.v, '£')}`).join('. ') + '.' }, { a: s.say, o: [O1((s.chart.bars.find(b => b.id === s.ok) || {}).t, 1)].concat(s.chart.bars.filter(b => b.id !== s.ok).slice(0, 2).map(b => O1(b.t, 0, s.fix))), d: (s.chart.bars.find(b => b.id === s.ok) || {}).t, say: yes, w: s.fix, lab: '', line: 1 }], HOW.I, s.fix); }
    else if (s.type === 'write') { q.q = `${s.cmd || ''} ${G.plain(s.q || '')}`.trim(); L0.c = c0 || 'F'; delete L0.mean; q.m = s.marks; L0.want = s.prompt || s.q; L0.m = s.marks || 0; set([{ a: 'Which answer gets the mark?', o: [O1(s.model, 1), O1(`It’s when a business has ${G.plain(s.q || '').replace(/^the term /, '').replace(/[.?]/g, '')}.`, 0, 'That uses the same word to explain it. Use other words.')], d: s.model, say: yes, w: 'It says what it means, in other words.', lab: 'The mark', line: 1 }], HOW[L0.c], KEEP[L0.c]); L0.again = null; L0.type = 'F'; L0.q.c = 'F'; }
    else if (s.type === 'build') { const k = FORM[String(s.f).toLowerCase().replace(/[^a-z]/g, '')], F = k && G.SUMS[k]; if (!F) return null; q.q = `Build the formula for ${F.n}.`; L0.want = `We need the sum that finds **${F.n}**. ${F.say}`; set([{ a: `Which sum finds **${F.n}**?`, o: [O1(F.rule, 1)].concat(F.not.map(x => O1(x[0], 0, x[1]))), d: F.rule, say: F.say, w: F.not[0][1], lab: '', line: 1 }], HOW.C, F.keep); L0.again = null; const g = F.gen(G.rng(seed)); L0.again = sd => { const g2 = F.gen(G.rng(sd)); return { q: turnSum(k, g2), S: sumSteps(k, g2.v) }; }; }
    else if (s.type === 'charttap' || s.type === 'map') { const sp = s.type === 'map' ? s.spots || [] : s.chart.spots, ok = sp.find(p => p.ok), live = $('.stage svg, .panel svg.chart, .chartbox svg, .in svg', app); if (!ok) return null; const pc = $('.chartbox', app) || live; if (pc) q.pic = `<div class="xg tclone">${pc.outerHTML.replace(/<button/g, '<span').replace(/<\/button/g, '</span')}</div>`; set([{ a: s.say, o: [O1(ok.t, 1)].concat(sp.filter(p => p !== ok).slice(0, 2).map(p => O1(p.t, 0, p.did || p.fb || s.fix))), d: `${G.plain(ok.t)}`, say: yes, w: s.fix || yes, lab: '', line: 1 }], HOW.I, G.plain(s.fix || yes)); L0.again = null; L0.noturn = 1; }
    else return null;
    if (DO[s.type]) L0.want = DO[s.type]; else if (s.type === 'mcq' && G.PMC[id]) L0.want = ((G.PASKQ[id] || []).find(x => q.q.includes(x[0])) || [0, G.PASKQ[id] ? '' : G.PMC[id]])[1] || L0.want;
    return L0.S.length ? L0 : null;
  }
  G.teach.round = fromRound;
})();
