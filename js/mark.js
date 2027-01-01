/* Mark like an examiner. Four things, for every 6, 9 and 12 mark question:
   guess the mark · which is better? · make it better · show where I did each thing in my own answer.
   Every sample answer is our own writing. Each line has a kind, and the mark is counted from the kinds. Nothing is sent anywhere.
   Kinds: p point   h the other side   s linked step   d decision   x what it depends on   0 gets nothing
   Saved in G.S.prac.exm: { g: [how far off each guess was], o: [[my first guess, the mark I proved, marks]], sg: how many of each kind I've done } */
(function () {
  const G = window.G, { h, $, $$, esc } = G, T = G.T, X = G.exr = {}, S = () => { const s = G.S.prac.exm = G.S.prac.exm || {}; s.g = s.g || []; s.o = s.o || []; s.n = s.n || {}; return s; };
  const MAX = { D: 6, A: 6, J: 9, E: 12 }, NAME = { D: 'Discuss', A: 'Analyse', J: 'Justify', E: 'Evaluate' }, plain = t => G.plain(G.plainAnswer(t)), facts = t => t.match(/~[^~]+~/g) || [], is = (c, s) => s.includes(c);

  /* ---------------- the marks ---------------- */
  X.count = P => { const L = P.flat(), last = P[P.length - 1] || [], f = new Set(); L.forEach(l => facts(l.t).forEach(x => f.add(x.toLowerCase()))); return { s: L.filter(l => l.k === 's').length, p: L.filter(l => is(l.k, 'phd')).length, pp: P.filter(p => p.some(l => is(l.k, 'ph'))).length, f: f.size, h: L.some(l => l.k === 'h'), x: L.some(l => l.k === 'x'), n: last.some(l => l.k === 'd') && last.some(l => l.k === 's') }; };
  /* how many linked steps and facts get every mark */
  const TOP = { D: 6, A: 6, J: 5, E: 8 }, FACT = { D: 0, A: 4, J: 3, E: 4 };
  X.score = (c, k, strict) => {
    let v, cap = MAX[c];
    if (is(c, 'DA')) { v = k.s === 0 ? Math.min(2, k.pp) : k.s === 1 ? 2 : k.s === 2 ? (k.pp > 1 ? 3 : 2) : Math.min(6, k.s); if (c === 'A') cap = k.f === 0 ? 3 : k.f < 2 ? 4 : k.f < 4 ? 5 : 6; }
    else { v = Math.max(k.p && !strict ? 1 : 0, Math.min(TOP[c], k.s) + !!k.h + !!k.n + !!k.x + (k.f >= FACT[c])); if (!k.f) cap = c === 'J' ? 3 : 4; else if (!k.h) cap = c === 'J' ? 5 : 6; }
    return Math.min(v, cap);
  };
  X.markOf = (c, P) => X.score(c, X.count(P));
  /* what stopped it from getting more */
  const missing = (c, k) => { const o = [], n = TOP[c]; if (k.s < n) o.push(['s', `It has ${k.s || 'no'} linked step${k.s === 1 ? '' : 's'}. Full marks needs ${n}.`]); if (FACT[c] && k.f < FACT[c]) o.push(['f', k.f ? `It uses ${k.f} case study fact${k.f === 1 ? '' : 's'}. Full marks needs ${FACT[c]}.` : `It has no case study facts. So the most it can get is ${c === 'E' ? 4 : 3}.`]); if (is(c, 'JE')) { if (!k.h) o.push(['h', 'It never says “However”, so it only shows one side.']); if (!k.n) o.push(['n', 'The ending has no **new** reason.']); if (!k.x) o.push(['x', 'It never says “This depends on”.']); } return o.sort((a, b) => 'fhsnx'.indexOf(a[0]) - 'fhsnx'.indexOf(b[0])); };
  X.missing = missing;
  /* each line: what it gets, and why */
  X.notes = (c, P) => {
    let was = 0, n = 0, wf = 0; const all = [], full = MAX[c], steps = X.count(P), floor = is(c, 'JE') && X.score(c, steps, 1) > 0; /* a point on its own gets 1, but only when nothing else does */
    return P.map((p, pi) => p.map((l, li) => {
      all[pi] = (all[pi] || []).concat(l); const K = X.count(all.filter(Boolean)), now = X.score(c, K, floor), more = o => X.score(c, Object.assign({}, K, o), floor), up = now - was, f = facts(l.t).length, end = pi === P.length - 1 && is(c, 'JE') && p[0].k === 'd'; was = now; let tag, why;
      if (l.k === 's') { n++; tag = end ? 'New reason' : `Linked step ${n}`; why = (end ? 'It gives a **new** reason at the end.' + (up > 1 ? ' That’s one mark for the step and one for it being **new**.' : '') : /^\W*this is because|^\W*because/i.test(plain(l.t)) ? 'It explains **why**.' : 'It says what happens next.') + (f ? ' It uses a fact from the case study.' : '') + (up ? '' : now === full ? ' It already has full marks.' : more({ f: 9 }) > now + (is(c, 'JE') ? 1 : 0) ? ' But it needs more case study facts to get more marks.' : is(c, 'JE') && more({ h: true }) > now + 1 ? ' But it needs “However” to get more marks.' : K.s > TOP[c] ? ' It already has every mark for linked steps.' : ' It’s a good start. The next step gets the mark.'); }
      else if (l.k === 'p') { tag = 'Point'; why = up ? 'A clear point. Now it needs linked steps.' : 'A clear point. The marks come from the steps after it.'; if (f) why += ' It uses a fact too.'; }
      else if (l.k === 'h') { tag = 'However'; why = '“However” shows the other side.' + (f ? ' It uses a fact too.' : '') + (up ? '' : ' It needs linked steps to get more marks.'); }
      else if (l.k === 'd') { tag = 'Decision'; why = 'A clear decision. Now it needs a **new** reason.'; }
      else if (l.k === 'x') { tag = 'Depends'; why = '“This depends on” shows what could change the decision.'; }
      else { tag = 'No mark'; why = l.w; }
      if (up > 1 && is(c, 'JE') && wf < FACT[c] && K.f >= FACT[c]) why += ' One of these marks is for using the case study well.'; wf = K.f;
      return { l, up, tag, why };
    }));
  };

  /* ---------------- the answers ---------------- */
  const kindsOf = (c, P) => P.map((p, i) => { const end = is(c, 'JE') && i === P.length - 1; return p.map((t, j) => Object.assign({}, t, { k: /depends on/i.test(t.t) && is(c, 'JE') ? 'x' : j ? 's' : end ? 'd' : is(c, 'JE') && i ? 'h' : 'p' })); });
  /* the full-mark answer for a question: [[{ t, k, no: a wrong line for this place, w: why it’s wrong }]] */
  const cache = {};
  X.model = q => {
    if (cache[q.id]) return cache[q.id]; const c = q.c, x = String(q.id).split(':'), d = x[0] === 'r' && (G.PTEACH[x[1]] || {})[x[2]]; let P = null;
    if (d && d.p) P = d.p.map(p => p.map(s => { const a = s.split('|'); return { t: a[0], no: a[1], w: a[2] && G.teach.why(a[2]) }; })); else if (q.model || q.bank) P = (q.model || q.bank.paras).map(p => p.map(t => ({ t: t.replace(/\|/g, '') })));
    return P && MAX[c] ? cache[q.id] = kindsOf(c, P) : null;
  };
  X.has = q => !!(q && MAX[q.c] && q.m > 3 && X.model(q));
  const VAGUE = [['This would be very good for the business.', '“Very good” doesn’t say what happens. Good **how**?'], ['This is a really important thing for the business.', 'This could go in any answer. It doesn’t say what happens next.'], ['This would make a big difference.', '**What** difference? It doesn’t say what happens.'], ['This would help the business a lot.', 'Help it **how**? Say what happens next.'], ['That’s why this matters so much.', 'It sounds like a step, but it says nothing new.']], BAD = [['This would be very bad for the business.', '“Very bad” doesn’t say what happens. Bad **how**?'], ['This could cause a lot of problems.', '**What** problems? It doesn’t say what happens.']];
  const SAME = [['This is for the reasons that I have already given.', 'It repeats what’s above. The ending needs a **new** reason.'], ['My first paragraph explains why.', 'It sends you back to paragraph 1. The ending needs a **new** reason.']], SIDE = { J: [['The other option has some good points too.', 'You should stay with the option you chose. What’s **bad** about it?']], E: [['There are some bad points as well.', 'It never says what the bad points are.']] };
  const zero = a => ({ k: '0', t: a[0], w: a[1] });
  const vary = (q, r) => {
    const M = X.model(q), c = q.c, out = []; M.forEach((p, i) => {
      const end = is(c, 'JE') && i === M.length - 1, side = is(c, 'JE') && i === 1; if (i && is(c, 'DA') && r.int(0, 5) === 0) return;
      if (side && r.int(0, 3) === 0) { out.push([zero(r.pick(SIDE[c]))]); return; }
      const n = r.int(1, p.length), keep = p.slice(0, n); let L = keep.slice();
      if (end) { const dx = p.find(l => l.k === 'x'); L = keep.filter(l => l.k !== 'x' || n === p.length); if (!L.some(l => l.k === 's')) L = L.concat(zero(r.pick(SAME))); if (dx && n < p.length && r.int(0, 3) === 0) L.push(dx); }
      else if (n < p.length && r.int(0, 2)) { const nx = p[n]; L.push(nx.no && nx.w && r.int(0, 2) ? { k: '0', t: nx.no, w: nx.w } : zero(r.pick(side ? BAD : VAGUE))); }
      out.push(L);
    }); return out;
  };
  /* an answer worth exactly this mark */
  X.make = (q, mark, seed) => { if (!X.model(q)) return null; if (mark >= q.m) return X.model(q); const r = G.rng((seed || 1) * 7919 + mark * 31); let best = null, bs = 99; for (let i = 0; i < 700; i++) { const P = vary(q, r); if (X.markOf(q.c, P) !== mark) continue; const n = P.flat().length, z = P.flat().filter(l => l.k === '0').length, s = Math.abs(P.length - X.model(q).length) * 2 + Math.max(0, 4 - n) + Math.abs(z - 1) + r.f(); if (s < bs) { bs = s; best = P; } } return best; };
  /* the ones written by hand, line by line */
  X.hand = q => { const L = G.SAMPLE && G.SAMPLE[String(q.id).replace(/^b:/, '')]; return L ? L.map(([m, P]) => ({ m, P: P.map(p => p.map(s => { const a = s.split('|'); return { k: a[0], t: a[1], w: a[2] }; })) })) : []; };
  /* two answers that are the same except for one sentence. at: [paragraph, line] of the sentence that matters */
  X.pair = (q, seed) => {
    const r = G.rng(seed * 101 + 5), c = q.c; for (let i = 0; i < 500; i++) {
      const P = vary(q, r).map(p => p.filter(l => l.k !== '0')).filter(p => p.length), v = X.markOf(c, P); if (v < 2 || P.flat().length < 4 || P.length < 2) continue;
      const at = r.shuffle(P.flatMap((p, a) => p.map((l, b) => [a, b])).filter(([a, b]) => b && b === P[a].length - 1 && is(P[a][b].k, 'sx')))[0]; if (!at) continue; const l = P[at[0]][at[1]], end = is(c, 'JE') && P[at[0]][0].k === 'd', bad = is(c, 'JE') && P[at[0]][0].k === 'h';
      const no = l.no && l.w ? { k: '0', t: l.no, w: l.w } : zero(r.pick(end && at[1] < 2 ? SAME : bad ? BAD : VAGUE)), W = P.map((p, a) => p.map((x, b) => a === at[0] && b === at[1] ? no : x)), w = X.markOf(c, W); if (w < v && v - w < 3) return { good: P, weak: W, at, v, w };
    } return null;
  };
  /* ---------------- pieces of a screen ---------------- */
  const words = q => G.qParts.words(q, 0), marksTxt = m => `${m} mark${m === 1 ? '' : 's'}`;
  const paper = (P, o) => { o = o || {}; return `<div class="read paper ansm exa ${o.cls || ''}">${o.t ? `<b>${o.t}</b>` : ''}${P.map((p, a) => `<p>${p.map((l, b) => { const t = o.ink ? G.inkAnswer(T(l.t).replace(/<\/?button[^>]*>/g, '')) : esc(plain(l.t)); return o.tap ? `<button type="button" class="exs" data-s="${a}.${b}">${t}</button>` : o.at && o.at[0] === a && o.at[1] === b ? `<mark class="exn">${t}</mark>` : t; }).join(' ')}</p>`).join('')}</div>`; };
  const dots = (n, m) => `<div class="exd" role="img" aria-label="${n} of ${m} marks"><b>${n} out of ${m}</b><span>${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div>`;
  const nums = (m, on) => `<div class="exnums" role="group" aria-label="Choose a mark">${Array.from({ length: m + 1 }, (_, i) => `<button type="button" class="btn" data-m="${i}" aria-pressed="${on === i}">${i}</button>`).join('')}</div>`;
  let box = null, done = null;
  const close = () => { if (!box) return; box.remove(); box = null; document.body.classList.remove('teaching'); const d = done; done = null; if (d) d(); };
  const open = (title, back) => { if (box) box.remove(); done = back || null; box = h(`<div class="tch exr" role="dialog" aria-label="${title}"><div class="tin"><header class="tbar"><button type="button" class="btn tb" data-a="stop">Close</button><div class="ttl"><b>${title}</b></div><button type="button" class="btn tb" data-a="cs" hidden>Case study</button></header><main class="tmain"></main><footer class="tfoot"><button type="button" class="btn quiet" data-a="alt" hidden></button><span class="tmid"></span><button type="button" class="btn main" data-a="go" hidden></button></footer></div></div>`); document.body.appendChild(box); document.body.classList.add('teaching'); $('[data-a=stop]', box).onclick = close; };
  const show = (q, html, go, alt) => { const m = $('.tmain', box); m.innerHTML = html; m.scrollTop = 0; const cs = $('[data-a=cs]', box); cs.hidden = !(q && q.cs); cs.onclick = () => G.teach.story(q); [['go', go], ['alt', alt]].forEach(([k, v]) => { const b = $(`[data-a=${k}]`, box); b.hidden = !v; if (v) { b.textContent = v[0]; b.disabled = !!v[2]; b.onclick = () => { G.snd('tick'); v[1](); }; } }); $('.ttl', box).setAttribute('tabindex', '-1'); return m; };
  const say = (t, big) => `<p class="tsay ${big ? 'big' : ''}">${T(t)}</p>`, qBox = q => `<div class="tq">${words(q)}</div>`, qSmall = q => `<details class="tqs"><summary>${esc(plain(q.q))} (${q.m})</summary></details>`;
  const save = () => G.save(), count = k => { const s = S(); s.n[k] = (s.n[k] || 0) + 1; G.earn(1, $('.ttl', box)); save(); };
  X.close = close; X.isOpen = () => !!box;

  /* ---------------- 1. guess the mark ---------------- */
  /* weak, middle, strong in turn, so you can’t know what’s coming */
  X.sample = (q, seed) => { const r = G.rng(seed * 13 + 3), H = X.hand(q); if (H.length && r.int(0, 3)) return r.pick(H).P; const m = q.m, lv = r.int(0, 2), at = lv === 0 ? r.int(1, Math.floor(m / 3)) : lv === 1 ? r.int(Math.floor(m / 3) + 1, Math.floor(m * .7)) : r.int(Math.floor(m * .7) + 1, m); for (const d of [0, 1, -1, 2, -2]) { const P = at + d > 0 && at + d <= m && X.make(q, at + d, seed); if (P) return P; } return X.model(q); };
  X.guess = (q, o) => {
    o = o || {}; const P = X.sample(q, o.seed || G.seed()), real = X.markOf(q.c, P); open('Guess the mark', o.back); let g = null;
    const first = () => { const m = show(q, qBox(q) + paper(P, { t: 'Someone’s answer' }) + say(`What mark would you give it, out of ${q.m}?`, 1) + nums(q.m, g), ['See the real mark', see, g === null]); $$('[data-m]', m).forEach(b => b.onclick = () => { g = +b.dataset.m; G.snd('tick'); $$('[data-m]', m).forEach(x => x.setAttribute('aria-pressed', x === b)); $('[data-a=go]', box).disabled = false; }); };
    const see = () => {
      const d = g - real; S().g.push(d); S().g = S().g.slice(-12); count('g'); const k = X.count(P), N = X.notes(q.c, P), no = missing(q.c, k);
      show(q, dots(real, q.m) + say(d === 0 ? `You said ${g}. That’s **exactly right**!` : Math.abs(d) === 1 ? `You said ${g}. Very close! The real mark is **${real}**.` : `You said ${g}. The real mark is **${real}**. ${d > 0 ? 'Let’s see what it’s missing.' : 'Let’s see what it did well.'}`, 1)
        + `<div class="exl">${N.map(p => `<div class="exp">${p.map(x => `<div class="ex1 ${x.l.k === '0' ? 'z' : ''}"><p>${G.inkAnswer(T(x.l.t).replace(/<\/?button[^>]*>/g, ''))}</p><small><b class="ext">${x.tag}</b>${x.up ? `<b class="exu">+${x.up}</b>` : ''} ${T(x.why)}</small></div>`).join('')}</div>`).join('')}</div>`
        + (no.length ? `<div class="tnote"><b>Why it doesn’t get full marks</b><ul>${no.map(x => `<li>${T(x[1])}</li>`).join('')}</ul></div>` : `<div class="tnote"><b>It has everything.</b> That’s why it gets full marks.</div>`) + bias('g'), o.next ? ['Another answer', o.next] : ['Finish', close], o.next ? ['Finish', close] : null);
    }; first();
  };

  /* ---------------- 2. which is better? ---------------- */
  X.which = (q, o) => {
    o = o || {}; const sd = o.seed || G.seed(), D = X.pair(q, sd); if (!D) return false; const A = G.rng(sd + 9).int(0, 1), L = A ? [D.good, D.weak] : [D.weak, D.good], nm = ['Answer A', 'Answer B'], best = nm[A ? 0 : 1], other = nm[A ? 1 : 0]; open('Which is better?', o.back);
    const first = () => { const m = show(q, qSmall(q) + say('One of these gets more marks. Which one?', 1) + `<div class="exab">${L.map((P, i) => `<div>${paper(P, { t: nm[i] })}<button type="button" class="btn" data-w="${i}">${nm[i]} is better</button></div>`).join('')}</div>`); $$('[data-w]', m).forEach(b => b.onclick = () => { const ok = (+b.dataset.w === 0) === !!A; G.snd(ok ? 'ok' : 'no'); find(ok); }); };
    const find = ok => {
      let miss = 0; const m = show(q, say(`${ok ? '**Yes!**' : '**Not this time.**'} ${best} gets ${D.v}. ${other} gets ${D.w}.`, 1) + say(`One sentence makes the difference. Tap it in ${best}.`) + paper(D.good, { t: `${best}: ${D.v} out of ${q.m}`, tap: 1 }) + '<p class="tnote exw" aria-live="polite" hidden></p>' + paper(D.weak, { t: `${other}: ${D.w} out of ${q.m}` }));
      $$('.exs', m).forEach(b => b.onclick = () => { const [a, c] = b.dataset.s.split('.').map(Number), w = $('.exw', m); if (a === D.at[0] && c === D.at[1]) { G.snd('ok'); return end(miss); } G.snd('no'); miss++; b.classList.add('no'); b.disabled = true; w.hidden = false; w.innerHTML = T(`That sentence is in **both** answers. ${miss > 1 ? `Look at the end of paragraph ${D.at[0] + 1}.` : 'Look for one that’s different.'}`); });
    };
    const end = () => { const l = D.good[D.at[0]][D.at[1]], z = D.weak[D.at[0]][D.at[1]], n = X.notes(q.c, D.good)[D.at[0]][D.at[1]]; count('w'); show(q, say('**That’s the one.**', 1) + `<div class="ex1"><p>${G.inkAnswer(esc(plain2(l.t)))}</p><small><b class="ext">${n.tag}</b> ${T(strip0(n.why))}</small></div>` + say(`${other} has this in the same place:`) + `<div class="ex1 z"><p>${esc(plain(z.t))}</p><small><b class="ext">No mark</b> ${T(z.w)}</small></div>` + `<div class="tnote">${T(`That’s the difference between **${D.w}** and **${D.v}**.`)}</div>`, o.next ? ['Another pair', o.next] : ['Finish', close], o.next ? ['Finish', close] : null); };
    first(); return true;
  };
  const plain2 = t => G.plain(t), strip0 = t => t.replace(/ (It already has|But it needs|It’s a good start).*$/, '');

  /* ---------------- 3. make it better ---------------- */
  X.startAt = { D: 3, A: 3, J: 4, E: 5 };
  X.better = (q, o) => {
    o = o || {}; const c = q.c, sd = o.seed || G.seed(), r = G.rng(sd * 17 + 1), M = X.model(q), n = M.map(() => 0);
    /* take lines off the end of the full answer until it’s worth 4 out of 9 */
    const now = () => M.map((p, i) => p.slice(0, n[i])).filter(p => p.length), mk = () => X.markOf(c, now()); M.forEach((p, i) => { n[i] = p.length; }); let guard = 0;
    while (mk() > X.startAt[c] && guard++ < 60) { const can = M.map((p, i) => i).filter(i => n[i] > (i ? 0 : 2)); n[can.reverse().find((i, k) => n[i] && (k === 0 || r.int(0, 1))) ?? can[0]]--; }
    const first = now(), from = mk(); let last = null, tried = 0, duds = r.shuffle(VAGUE.concat(SAME)), log = []; open('Make it better', o.back);
    /* what can go in next: one change for each paragraph. A point or a decision goes in with its first step */
    const moves = () => M.map((p, i) => { if (n[i] >= p.length) return null; let to = n[i] + 1; if (is(p[n[i]].k, 'pd') && p[to]) to++; while (to < p.length && X.score(c, X.count(M.map((z, j) => z.slice(0, j === i ? to : n[j])).filter(z => z.length))) === mk()) to++; const gain = X.score(c, X.count(M.map((z, j) => z.slice(0, j === i ? to : n[j])).filter(z => z.length))) - mk(); return gain > 0 ? { i, to, t: p.slice(n[i], to), gain } : null; }).filter(Boolean);
    const draw = msg => {
      const v = mk(), mv = moves(); if (v >= q.m || !mv.length) return end();
      const z = duds[tried % duds.length], O = r.shuffle(mv.slice(0, 2).map(x => ({ x })).concat({ z })), P = M.map((p, i) => p.slice(0, n[i]).map((l, j) => Object.assign({}, l, { nw: last && last.i === i && j >= last.a }))).filter(p => p.length);
      const m = show(q, dots(v, q.m) + (msg ? `<div class="tnote" aria-live="polite">${T(msg)}</div>` : say(`This answer gets **${v} out of ${q.m}**. Make it better, one change at a time.`, 1)) + qSmall(q) + `<div class="read paper ansm exa"><b>The answer</b>${P.map(p => `<p>${p.map(l => l.nw ? `<mark class="exn">${esc(plain(l.t))}</mark>` : esc(plain(l.t))).join(' ')}</p>`).join('')}</div>` + `<p class="kicker">What would you add?</p><div class="opts">${O.map((x, i) => `<button type="button" class="opt" data-i="${i}"><span>${x.z ? `<small>${/reasons|paragraph/.test(z[0]) ? 'At the end' : 'After paragraph 1'}</small>` : `<small>${n[x.x.i] ? `Paragraph ${x.x.i + 1}` : `A new paragraph ${x.x.i + 1}`}</small>`}${x.z ? esc(z[0]) : x.x.t.map(l => esc(plain(l.t))).join(' ')}</span></button>`).join('')}</div>`);
      $$('.opt', m).forEach(b => b.onclick = () => { const x = O[b.dataset.i]; if (x.z) { tried++; G.snd('no'); last = null; return draw(`**Still ${v}.** ${x.z[1]}`); } const a = n[x.x.i]; n[x.x.i] = x.x.to; last = { i: x.x.i, a }; const w = mk(), K = x.x.t.map(l => l.k), f = facts(x.x.t.map(l => l.t).join('')).length, why = K.includes('x') ? 'You said what it depends on.' : K.includes('h') ? 'You showed the other side with “However”.' : K.includes('d') ? 'You made a decision, with a **new** reason.' : 'You added a linked step. It says what happens next.'; G.snd('ok'); log.push([v, w, why]); draw(`**${v} to ${w}!** ${why}${f ? ' You used the case study too.' : ''}`); });
    };
    const end = () => { const v = mk(); count('b'); show(q, dots(v, q.m) + say(`You took it from **${from} to ${v}**!`, 1) + `<div class="exl">${log.map(x => `<div class="ex1"><small><b class="exu">${x[0]} to ${x[1]}</b> ${T(x[2])}</small></div>`).join('')}</div>` + paper(now(), { t: 'The finished answer', ink: 1 }), o.next ? ['Another answer', o.next] : ['Finish', close], o.next ? ['Finish', close] : null); };
    draw(); return first;
  };

  /* ---------------- 4. mark my own answer, by showing where ---------------- */
  const ASK = {
    s: ['linked step', 'Tap every **linked step**. It says what happens next, and starts with a joining word, like “as a result”.', 'How many **linked steps** can you point to?'],
    p: ['point', 'Tap the sentence that starts each **new point**.', 'How many different **points** can you point to?'],
    f: ['case study fact', 'Tap every sentence that uses a **fact from the case study**.', 'How many **facts from the case study** can you point to?'],
    h: ['“However”', 'Tap where you start the **other side**, with “However”.', 'Point to where you wrote **“However”**. Is it there?'],
    n: ['new reason', 'Look at your last paragraph. Tap the **new reason**. It can’t be one you’ve already used.', 'Point to the **new reason** in your last paragraph. Is it there?'],
    x: ['“This depends on”', 'Tap where you wrote **“This depends on”**.', 'Point to where you wrote **“This depends on”**. Is it there?']
  }, LIST = { D: 'ps', A: 'psf', J: 'shfnx', E: 'shfnx' }, ONE = 'hnx', CAPN = { p: 2, s: 9, f: 6 };
  const STOPW = new Set('this that they them their there then than will would could should have with from what when which more less very also into over just only some most much many because therefore result leads however overall depends business option choose choice good better best it’s'.split(' ')), bag = t => new Set(t.toLowerCase().replace(/[^a-z0-9£’' ]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !STOPW.has(w) || /\d/.test(w)).map(w => w.replace(/(ing|ed|es|s)$/, '')));
  const overlap = (a, b) => { const A = bag(a), B = bag(b); let n = 0; A.forEach(w => B.has(w) && n++); return A.size ? n / A.size : 0; };
  /* a gentle second look. It reads the words only. It never decides the mark */
  X.doubt = (k, L, i, q) => {
    const t = L[i]; if (k === 's') return G.spotted(t) || /\b(so that|this means|so|this causes|which means)\b/i.test(t) ? '' : 'I can’t see a joining word in that one, like “as a result”. Does it really say what happens **next**?';
    if (k === 'h') return /\b(however|but|on the other hand|although)\b/i.test(t) ? '' : 'I can’t see “However” in that one. Does it really start the other side?'; if (k === 'x') return /depend/i.test(t) ? '' : 'I can’t see “depends” in that one. Does it say what could change your mind?';
    if (k === 'n') { const j = L.findIndex((z, n) => n < i && overlap(t, z) > .6); return j >= 0 ? 'That looks a lot like something you said earlier. Is the reason really **new**?' : i < L.length / 2 ? 'That one is near the start. The new reason should be in your **last** paragraph.' : ''; }
    if (k === 'f' && q.cs && q.cs.paras) { const C = bag(q.cs.paras.join(' ')), Q = bag(plain(q.q)); return [...bag(t)].some(w => C.has(w) && !Q.has(w)) ? '' : 'I can’t find those words in the case study. Which fact is it?'; } return '';
  };
  /* text: my answer, or nothing if it’s on paper. end(mark) gets the mark I chose. at: where I got to, kept by whoever asked */
  X.own = (q, text, at, keep, end, back) => {
    const c = q.c, m = q.m, L = text ? text.split(/\n+/).flatMap(X.cut) : null, K = LIST[c].split(''), A = at; A.i = A.i || 0; A.hit = A.hit || {}; open('Mark my answer', back);
    /* what I wrote with a Pencil stays on the screen while I look */
    const pen = el => { const w = !L && q.hw && q.hw(); if (w && el) { w.querySelectorAll('button').forEach(b => b.replaceWith(...b.childNodes)); el.appendChild(w); } };
    const go = i => { A.i = i; keep(); draw(); }, tally = () => { const n = k => L ? (A.hit[k] || []).length : +(A.hit[k] || 0), pp = is('p', LIST[c]) ? n('p') : 1; return { s: n('s'), f: n('f'), p: is(c, 'DA') ? pp : n('s') + n('h') + n('n') + n('x') > 0 ? 1 : 0, pp, h: !!n('h'), n: !!n('n'), x: !!n('x') }; };
    const draw = () => {
      if (A.i === 0) { const v = show(q, say('First, **guess**. What mark do you think your answer gets?', 1) + qSmall(q) + nums(m, A.gut) + '<p class="job">It’s fine to be wrong. Next, you’ll look for where each mark comes from.</p>', ['Now find the marks', () => go(1), A.gut === undefined]); $$('[data-m]', v).forEach(b => b.onclick = () => { A.gut = +b.dataset.m; keep(); G.snd('tick'); draw(); }); return; }
      if (A.i <= K.length) return ask(K[A.i - 1]); if (A.i === K.length + 1) return choose(); return compare();
    };
    const ask = k => {
      const one = is(k, ONE), step = `<p class="kicker">Look for ${A.i} of ${K.length}</p>`, nx = () => go(A.i + 1), bk = ['Back', () => go(A.i - 1)];
      if (!L) { const v = A.hit[k], max = CAPN[k]; const m1 = show(q, step + say(ASK[k][2], 1) + '<p class="job">Put your finger on each one. If you can’t find it, it doesn’t count.</p>' + (one ? `<div class="opts two"><button type="button" class="opt ${v === 1 ? 'on' : ''}" data-v="1"><span>I can point to it</span></button><button type="button" class="opt ${v === 0 ? 'on' : ''}" data-v="0"><span>I can’t find it</span></button></div>` : `<div class="exnums">${Array.from({ length: max + 1 }, (_, i) => `<button type="button" class="btn" data-v="${i}" aria-pressed="${v === i}">${i}${i === max && k !== 'p' ? '+' : ''}</button>`).join('')}</div>`), ['Next', nx, v === undefined], bk); $$('[data-v]', m1).forEach(b => b.onclick = () => { A.hit[k] = +b.dataset.v; keep(); G.snd('tick'); ask(k); }); pen(m1); return; }
      const H = A.hit[k] = A.hit[k] || [], ps = text.split(/\n+/).filter(Boolean); let n = 0; const html = ps.map(p => `<p>${X.cut(p).map(s => { const i = n++; return `<button type="button" class="exs ${H.includes(i) ? 'on' : ''}" aria-pressed="${H.includes(i)}" data-s="${i}">${esc(s)}</button>`; }).join(' ')}</p>`).join('');
      const label = () => H.length ? one ? 'Next' : `${H.length} found. Next` : 'I can’t find one', v = show(q, step + say(ASK[k][1], 1) + `<div class="read paper ansm exa"><b>Your answer</b>${html}</div><p class="tnote exw" aria-live="polite" hidden></p>`, [label(), nx], bk);
      $$('.exs', v).forEach(b => b.onclick = () => { const i = +b.dataset.s, w = $('.exw', v), a = H.indexOf(i); if (a >= 0) H.splice(a, 1); else { if (one || H.length >= CAPN[k]) H.splice(0, one ? H.length : 1); H.push(i); } const d = a < 0 ? X.doubt(k, L, i, q) : ''; w.hidden = !d; w.innerHTML = T(d); $$('.exs', v).forEach(x => { const on = H.includes(+x.dataset.s); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); $('[data-a=go]', box).textContent = label(); G.snd('tick'); keep(); if (d) w.scrollIntoView({ block: 'nearest' }); });
    };
    const choose = () => { const k = tally(), f = X.score(c, k); if (A.mk === undefined || A.fd !== f) { A.fd = f; A.mk = f; keep(); } const no = missing(c, k); const v = show(q, say(`From what you found, your answer gets about **${f} out of ${m}**.`, 1) + `<div class="tnote"><b>${no.length ? 'To get more next time' : 'You found everything.'}</b>${no.length ? `<ul>${no.slice(0, 3).map(x => `<li>${T(x[1].replace(/^It has/, 'You found').replace(/^It uses/, 'You found').replace(/^It never says/, 'You didn’t find').replace(/So the most it can get is/, 'So the most you can get is').replace(', so it only shows one side', ''))}</li>`).join('')}</ul>` : ''}</div>` + `<p class="job">You can change it by 1 if you’re sure.</p><div class="pick"><button type="button" class="btn" data-d="-1" aria-label="One less">−</button><b class="mkv">${A.mk} of ${m}</b><button type="button" class="btn" data-d="1" aria-label="One more">+</button></div>`, ['Check it against another answer', () => { A.sm = A.mk; go(A.i + 1); }], ['Back', () => go(A.i - 1)]); $$('[data-d]', v).forEach(b => b.onclick = () => { A.mk = Math.max(0, Math.min(m, Math.max(f - 1, Math.min(f + 1, A.mk + +b.dataset.d)))); $('.mkv', v).textContent = `${A.mk} of ${m}`; G.snd('tick'); keep(); }); };
    /* an answer to this question worth the mark I chose. If the game has no answer to it, one of the same kind */
    const compare = () => {
      const n = Math.max(0, Math.min(m, A.sm)), q2 = X.has(q) ? q : X.like(q), P = n && q2 ? X.make(q2, n, 3) : null, mine = text ? `<div class="read paper ansm exa"><b>Your answer</b>${text.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : `<div class="read paper ansm exa exh"><b>Your answer</b>${q.hw ? '' : '<p>Look at your answer on paper.</p>'}</div>`;
      if (!P) { A.mk = n; return finish(); }
      show(q, say(`This answer gets **${n} out of ${m}**. Is yours really as good as this?`, 1) + (q2 === q ? '' : `<p class="job">This one answers a different question, but it’s the same kind: ${esc(plain(q2.q))}</p>`) + `<div class="exab">${mine}${paper(P, { t: `An answer that gets ${n}`, ink: 1 })}</div><div class="opts three">${[['1', 'Mine is better'], ['0', 'About the same'], ['-1', 'Mine isn’t as good']].map(x => `<button type="button" class="opt" data-v="${x[0]}"><span>${x[1]}</span></button>`).join('')}</div>`, null, ['Back', () => go(K.length + 1)]); pen($('.exh', box));
      $$('[data-v]', box).forEach(b => b.onclick = () => { const d = +b.dataset.v, seen = A.seen = A.seen || [], to = n + d; G.snd('tick'); seen.push(n); if (!d || to < 0 || to > m || seen.includes(to) || seen.length > 2) { A.mk = d && !seen.includes(to) ? Math.max(0, Math.min(m, to)) : n; return finish(); } A.sm = to; A.mk = to; keep(); compare(); });
    };
    const finish = () => { S().o.push([A.gut, A.mk, m]); S().o = S().o.slice(-12); save(); const d = A.gut - A.mk; A.fin = 1; keep(); show(q, dots(A.mk, m) + say(d ? `You guessed ${A.gut}. After looking, you chose **${A.mk}**.` : `You guessed ${A.gut}, and you were **right**.`, 1) + bias('o') + '<p class="job">Only you have marked this, so a real examiner might give a mark or two more or less.</p>', ['Save my mark', () => { done = null; close(); end(A.mk); }]); };
    draw();
  };
  /* an answer as separate sentences. One very long one, with no full stops, is cut before each joining word */
  X.cut = p => G.sentences(p).flatMap(s => s.split(/\s+/).length < 26 ? [s] : s.replace(/,?\s+(as a result|therefore|however|consequently|thus|this leads to|this means|this is because|because|overall|this depends)\b/gi, '\n$1').split('\n')).filter(s => s.trim());
  X.like = q => { const L = X.pool().filter(i => G.prac.meta(i).c === q.c); if (!L.length) return null; return G.question(G.rng(String(q.id).length + q.m).pick(L), 0); };

  /* ---------------- 5. too high or too low? ---------------- */
  /* over the last answers: + is too high, − is too low, in marks out of 9 */
  X.lean = k => { const L = k === 'g' ? S().g.map(d => d) : S().o.map(x => (x[0] - x[1]) * 9 / x[2]); if (L.length < 3) return null; return L.slice(-8).reduce((a, b) => a + b, 0) / Math.min(8, L.length); };
  X.leanSay = k => { const d = X.lean(k); if (d === null) return ''; const n = Math.max(1, Math.round(Math.abs(d))), mk = `${n} mark${n === 1 ? '' : 's'}`; if (k === 'o') return d >= .75 ? `When you guess your own mark, it’s usually about **${mk} too high**. Lots of people do this. Find each linked step before you choose.` : d <= -.75 ? `When you guess your own mark, it’s usually about **${mk} too low**. Your answers are better than you think!` : 'You’re **good at guessing** your own marks.'; return d >= .75 ? `You usually give sample answers about **${mk} too many**. Look for sentences that say nothing new.` : d <= -.75 ? `You usually give sample answers about **${mk} too few**. Count the linked steps. Each one can get a mark.` : 'You’re **marking like an examiner**. Your guesses are usually right, or very close.'; };
  const bias = k => { const t = X.leanSay(k); return t ? `<div class="tnote exb">${T(t)}</div>` : ''; };

  /* ---------------- where it starts ---------------- */
  /* questions the game wrote itself, so the case study is always there */
  X.pool = () => X._pool || (X._pool = Object.keys(G.bank).map(k => 'b:' + k).filter(id => { const m = G.prac.meta(id); return m && MAX[m.c] && m.m > 3; }));
  const pickQ = k => { const s = S(), on = X.pool().filter(id => G.prac.meta(id).t.every(t => G.S.mock[t] !== false)), P = on.length ? on : X.pool(), hand = k === 'g' ? P.filter(id => G.SAMPLE[id.slice(2)]) : P, n = s.n[k] || 0, L = k === 'b' ? P.filter(id => G.prac.meta(id).c === (n % 3 === 2 ? 'E' : 'J')) : k === 'g' && n % 3 !== 2 && hand.length ? hand : P, seen = s.l = s.l || [], F = L.filter(id => !seen.includes(id)), id = G.rng(G.seed()).pick(F.length ? F : L); s.l = seen.concat(id).slice(-20); save(); return G.question(id, 0); };
  const GO = { g: X.guess, w: X.which, b: X.better };
  X.start = (k, back) => { const run = () => { for (let i = 0; i < 6; i++) { const q = pickQ(k); if (q && X.has(q) && GO[k](q, { next: run, back }) !== false) return; } }; run(); };
  X.ROWS = [['g', 'Guess the mark', 'Read an answer. What would it get?'], ['w', 'Which is better?', 'Two answers. Find the sentence that matters'], ['b', 'Make it better', 'Take an answer from 4 marks to 9']];
  X.card = () => `<div class="tcard"><div class="h"><b>Mark like an examiner</b></div>${X.ROWS.map(([k, n, t]) => `<button type="button" class="nbtn" data-x="${k}"><span>${n}<br><small>${t}</small></span>${S().n[k] ? `<span class="d">${S().n[k]} done</span>` : ''}</button>`).join('')}${['g', 'o'].map(X.leanSay).filter(Boolean).map(t => `<p class="job">${T(t)}</p>`).join('')}</div>`;
  X.wire = (el, back) => $$('[data-x]', el).forEach(b => b.onclick = () => { G.snd('tick'); X.start(b.dataset.x, back); });
  /* the same three, for one question I’m on */
  X.menu = (q, back) => { open('Mark like an examiner', back); const m = show(q, qBox(q) + say('What do you want to do with this question?', 1) + `<div class="tcard">${X.ROWS.map(([k, n, t]) => `<button type="button" class="nbtn" data-y="${k}"><span>${n}<br><small>${k === 'b' ? 'Take an answer up to full marks' : t}</small></span></button>`).join('')}</div>`); $$('[data-y]', m).forEach(b => b.onclick = () => { const k = b.dataset.y; done = null; const again = () => X.menu(q, back); if (GO[k](q, { back: again }) === false) { G.toast('Try one of the others for this question.'); again(); } }); };
  X.btn = q => X.has(q) ? '<button type="button" class="nbtn exbtn" data-a="exr"><span>Mark like an examiner<br><small>See weak and strong answers to this question</small></span></button>' : '';
})();
