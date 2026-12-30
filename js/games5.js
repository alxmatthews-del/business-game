/* Marketing games. life: keep a product alive. price: find the right price. feed: aim an advert. split: choose where to sell. */
(function () {
  const G = window.G, W = G.W, T = G.T, $ = G.$, $$ = G.$$, say = G.sayHTML, gbp = G.gbp, num = G.num, INK = G.CINK, { line, text, halo } = G.svgkit;
  const PH = ['Introduction', 'Growth', 'Maturity', 'Decline'], EDGE = [0, .245, .47, .755, 1];
  G.PHASES = PH;
  /* how sales rise and fall over a life. t and the answer both go from 0 to 1 */
  const KEY = [[0, .02], [.1, .05], [.245, .15], [.36, .52], [.47, .8], [.58, .9], [.68, .9], [.755, .82], [.87, .42], [1, .1]];
  const at = (t, K) => { K = K || KEY; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [x0, y0] = K[i], [x1, y1] = K[i + 1], m = j => j <= 0 ? (K[1][1] - K[0][1]) / (K[1][0] - K[0][0]) : j >= K.length - 1 ? (K[j][1] - K[j - 1][1]) / (K[j][0] - K[j - 1][0]) : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), h = x1 - x0, u = Math.max(0, Math.min(1, (t - x0) / h)), a = m(i) * h, b = m(i + 1) * h; return (2 * u ** 3 - 3 * u ** 2 + 1) * y0 + (u ** 3 - 2 * u ** 2 + u) * a + (-2 * u ** 3 + 3 * u ** 2) * y1 + (u ** 3 - u ** 2) * b; };
  const LONGER = [[.66, .9], [.75, .93], [.86, .96], [1, .9]];
  /* o: axes only ('time' or 'sales' lights up one), hi: a phase to light up, dot: 0 to 1, till: draw the line this far, names: false hides them, ext: show the longer life */
  G.lifeDraw = (stage, o) => {
    let box = $('.chartbox', stage); if (!box) { stage.innerHTML = '<div class="chartbox"></div>'; box = $('.chartbox', stage); } o = o || {};
    const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), fs = h < 190 ? 12.5 : 15, L = 16, R = 8, top = fs + 12, B = fs * 2 + 18, X = t => L + (w - L - R) * t, Y = v => h - B - (h - B - top) * v, only = o.axes, f2 = Math.min(fs, (w - L - R) * .245 / 6.5);
    let g = '';
    if (!only) PH.forEach((p, i) => { const x = X(EDGE[i]), W2 = X(EDGE[i + 1]) - x, on = o.hi === i; g += `<rect x="${x + 1.5}" y="${top - 6}" width="${W2 - 3}" height="${h - B - top + 6}" rx="8" fill="${on ? 'var(--c-ffe48a)' : i % 2 ? 'var(--c-eaf3f0)' : 'var(--c-f5f9f7)'}"/>`; if (o.names !== false) g += text(x + W2 / 2, h - B + fs + 5, p, on ? 'var(--c-8a5f00)' : 'var(--c-33505a)', f2, 'middle'); else g += text(x + W2 / 2, h - B + fs + 5, 'ABCD'[i], 'var(--c-33505a)', fs, 'middle'); });
    const path = (from, to, K) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = from + (to - from) * i / 60; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(at(t, K)).toFixed(1); } return d; };
    if (!only || only === 'line') g += `<path d="${path(0, o.till === undefined ? 1 : o.till)}" fill="none" stroke="var(--c-1b66c9)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (o.ext) g += `<path d="${path(.66, 1, LONGER)}" fill="none" stroke="var(--c-0f7a45)" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 11"/>` + halo(X(.99), Y(.96) - 9, 'With an extension strategy', 'var(--c-0f7a45)', fs, 'end');
    if (o.dot !== undefined) g += `<circle cx="${X(o.dot)}" cy="${Y(at(o.dot))}" r="11" fill="var(--c-ffc928)" stroke="${INK}" stroke-width="4"/>`;
    const lit = k => only === k ? 'var(--c-d94040)' : INK;
    g += line(L, top - 8, L, h - B, lit('sales'), only === 'sales' ? 7 : 3.5) + line(L, h - B, w - R, h - B, lit('time'), only === 'time' ? 7 : 3.5) + text(L - 8, fs + 1, '▲ Sales', lit('sales'), fs, 'start') + text(w - R, h - 5, 'Time ▶', lit('time'), fs, 'end');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Product life cycle: sales over time">${g}</svg>`;
  };

  /* keep a product alive for ten years.  s: sales by age, goal, uses, moves:[{id,t,say}], early, late, yes, lose(n) */
  const AGE = [2, 10, 30, 62, 80, 84, 84, 74, 46, 24, 10], phase = a => a < 2 ? 0 : a < 4 ? 1 : a < 7 ? 2 : 3;
  W.life = (s, ctx) => {
    const YR = s.years || 10, fresh = () => ({ y: 1, age: 1, log: [AGE[1]], used: [], ok: 0 }), st = ctx.sub || fresh(); ctx.panel.parentNode.classList.add('charty'); if (st.y > YR) Object.assign(st, fresh());
    const paint = () => {
      let box = $('.chartbox', ctx.stage); if (!box) { ctx.stage.innerHTML = '<div class="chartbox"></div>'; box = $('.chartbox', ctx.stage); }
      const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), fs = h < 190 ? 12.5 : 15, L = 16, R = 14, top = fs + 14, B = fs * 2 + 16, X = i => L + 10 + (w - L - R - 20) * (i - 1) / (YR - 1), Y = v => h - B - (h - B - top) * v / 100;
      let g = line(L, Y(s.goal), w - R, Y(s.goal), 'var(--c-d79a00)', 3.5, 'stroke-dasharray="9 7"') + halo(w - R - 4, Y(s.goal) + fs + 6, `Goal in year ${YR}: ${s.goal} a week`, 'var(--c-8a5f00)', fs, 'end');
      for (let i = 1; i <= YR; i++) g += text(X(i), h - B + fs + 5, i, i === st.y ? 'var(--c-8a5f00)' : 'var(--c-33505a)', fs, 'middle');
      g += `<polyline points="${st.log.map((v, i) => X(i + 1) + ',' + Y(v)).join(' ')}" fill="none" stroke="var(--c-1b66c9)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>` + st.used.map(u => `<g transform="translate(${X(u.y)} ${Y(st.log[u.y - 1])})"><circle r="13" fill="${u.ok ? 'var(--c-0f7a45)' : 'var(--c-b8323e)'}" stroke="var(--card)" stroke-width="3"/>${text(0, 5, u.ok ? '✓' : '✗', 'var(--card)', 15, 'middle')}</g>`).join('');
      if (!st.used.some(u => u.y === st.y)) g += `<circle cx="${X(st.y)}" cy="${Y(st.log[st.y - 1])}" r="10" fill="var(--c-ffc928)" stroke="${INK}" stroke-width="4"/>`;
      g += line(L, top - 8, L, h - B, INK, 3.5) + line(L, h - B, w - R, h - B, INK, 3.5) + text(L - 8, fs + 1, '▲ Sold each week', INK, fs, 'start') + text((L + w - R) / 2, h - 5, 'Years since you launched it', INK, fs, 'middle');
      box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Sales so far. Year ${st.y}: ${st.log[st.y - 1]} a week.">${g}</svg>`;
    };
    const left = () => s.uses - st.used.length, end = () => st.y >= YR;
    const draw = () => {
      const now = st.log[st.y - 1], was = st.log[st.y - 2], d = was === undefined ? null : now - was; ctx.count(`Year ${st.y} of ${YR}`); paint();
      ctx.inn.innerHTML = (st.y === 1 ? say(s.say) : '') + `<div class="data">${T(`{q:${now}|sold each week}`)}${d === null ? '' : T(`{${d < 0 ? 'l' : d > 0 ? 'g' : 'q'}:${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}|change since last year}`)}</div>` + (end() ? '' : `<div class="opts two">${s.moves.map(m => { const u = st.used.find(x => x.id === m.id); return `<button type="button" class="opt ${u ? 'ok' : ''}" data-i="${m.id}" ${u || !left() || st.used.some(x => x.y === st.y) ? 'disabled' : ''} style="justify-content:center;text-align:center">${m.t}</button>`; }).join('')}</div>` + say(left() ? `You can use **${left()}** more.` : 'You’ve used both. Tap “Next year”.', 'small'));
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => use(b.dataset.i));
      ctx.main(end() ? 'See the result' : 'Next year', end() ? over : go);
    };
    const use = id => {
      const m = s.moves.find(x => x.id === id), p = phase(st.age), ok = p === 2 || st.age === 7; if (p === 2) st.age = 4; else if (st.age === 7) st.age = 5; else if (p === 3) st.age--;
      st.used.push({ id, y: st.y, ok }); if (ok) st.ok++; ctx.save(st); G.snd(ok ? 'ok' : 'no'); draw(); G.setFb(ctx, ok ? 'yes' : 'no', ok ? m.say : p < 2 ? s.early : s.late);
    };
    const go = () => { st.y++; st.age = Math.min(10, st.age + 1); st.log.push(AGE[st.age]); ctx.save(st); G.snd('drop'); G.setFb(ctx); draw(); };
    const over = () => {
      const n = st.log[YR - 1]; ctx.count(''); ctx.inn.innerHTML = `<div class="data">${T(`{q:${n}|sold each week in year ${YR}}`)}${T(`{q:${s.goal}|your goal}`)}</div>`;
      if (n >= s.goal) return ctx.right(s.yes, ctx.inn.firstElementChild);
      G.snd('no'); G.setFb(ctx, 'no', s.lose(st.used)); ctx.main('Start again', () => { Object.assign(st, fresh()); ctx.save(st); G.setFb(ctx); draw(); });
    };
    G.chartOn(ctx.stage, paint); draw();
  };
  W.life.AGE = AGE; W.life.phase = phase;

  /* find the best price.  rounds:[{say, cost, who:[5], max:[5 most they would pay], goal, from, to, step, start, yes, low, high, art}] */
  W.price = (s, ctx) => {
    const R = s.rounds, st = ctx.sub || { i: 0, p: null, seen: 1 }; if (st.i >= R.length) Object.assign(st, { i: 0, p: null }); st.seen = 1; let busy = false; ctx.turns(R.length * 3);
    const crowd = (q, p) => G.pic(ctx.stage, q.who.map((a, i) => ({ a, h: 68, m: p === undefined ? 'ok' : q.max[i] >= p ? 'happy' : 'sad', arm: p !== undefined && q.max[i] >= p ? 'cheer' : null, cap: st.seen ? (p !== undefined ? (q.max[i] >= p ? '✓ ' : '✗ ') : '') + gbp(q.max[i]) : '?', d: 0 })));
    const still = () => $$('.sp .im', ctx.stage).forEach(e => { e.style.animation = 'none'; });
    const draw = () => {
      const q = R[st.i]; if (st.p === null) st.p = q.start; ctx.count(`${st.i + 1} of ${R.length}`); busy = false; crowd(q);
      ctx.inn.innerHTML = say(q.say) + `<div class="data">${T(`{v:${gbp(q.cost)}|to make one}`)}${T(`{g:${gbp(q.goal)}|profit you need}`)}</div>` + (st.seen ? say('The number under each person is the **most** they would pay.', 'small') : '') + `<div class="sl"><div class="top"><span>Your price</span><span class="v">${T(`{p:${gbp(st.p)}|for each one}`)}</span></div><input type="range" min="${q.from}" max="${q.to}" step="${q.step || 1}" value="${st.p}" style="--c:var(--price)" aria-label="Your price"></div>`;
      const inp = $('input', ctx.inn); inp.oninput = () => { st.p = +inp.value; ctx.save(st); $('.v', ctx.inn).innerHTML = T(`{p:${gbp(st.p)}|for each one}`); }; ctx.main('Check this price', () => test(q));
    };
    const test = q => {
      if (busy) return; busy = true; const p = st.p, n = q.max.filter(m => m >= p).length, each = p - q.cost, all = n * each; st.seen = 1; crowd(q, p); still();
      const sum = `<div class="slate sum">${T(`{q:${n}|people buy} × {${each < 0 ? 'l' : 'g'}:${gbp(each)}|profit each} = {${all < 0 ? 'l' : 'g'}:${gbp(all)}|profit}`)}</div>`;
      if (all >= q.goal) { ctx.inn.innerHTML = sum; G.snd('ok'); st.i++; st.p = null; ctx.save(st); if (st.i >= R.length) { ctx.count(''); return ctx.right(q.yes + (s.yes ? ' ' + s.yes : ''), ctx.inn.firstElementChild); } G.setFb(ctx, 'yes', q.yes); return ctx.main('Next customers', draw); }
      G.snd('no'); ctx.save(st); const best = q.max.reduce((b, m) => q.max.filter(x => x >= m).length * (m - q.cost) > q.max.filter(x => x >= b).length * (b - q.cost) ? m : b, q.max[0]); draw(); crowd(q, p); still(); $('.say', ctx.inn).remove(); $('.say.small', ctx.inn).insertAdjacentHTML('beforebegin', sum); ctx.slip();
      G.setFb(ctx, 'no', p <= q.cost ? `Each one costs ${gbp(q.cost)} to make, so there’s no profit at that price.` : `${p > best ? q.high : q.low} You made ${gbp(all)}. You need **${gbp(q.goal)}**.`); busy = false; ctx.main('Check this price', () => test(q));
    };
    draw();
  };

  /* aim an online advert.  people:[{a, tags:'rain coat', buys}], clues:[{id,t,s}], view (cost each), earn (profit each), goal, wide, thin, off, yes */
  W.feed = (s, ctx) => {
    const st = ctx.sub || { on: {}, ran: 0 }; ctx.panel.parentNode.classList.add('charty'); let shown = null;
    const hit = () => { const f = s.clues.filter(c => st.on[c.id]).map(c => c.id); return s.people.map(p => f.every(id => p.tags.split(' ').includes(id))); };
    const paint = () => {
      let box = $('.chartbox', ctx.stage); if (!box) { ctx.stage.innerHTML = '<div class="chartbox" style="background:var(--c-ddebe6)"></div>'; box = $('.chartbox', ctx.stage); }
      const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), per = Math.ceil(s.people.length / 2), cw = w / per, ch = (h - 4) / 2, k = Math.min(cw * .92, ch * .68); let g = '';
      s.people.forEach((p, i) => { const x = (i % per + .5) * cw, y = Math.floor(i / per) * ch + ch * .42, saw = shown && shown[i], buy = saw && p.buys; g += `<rect x="${x - k / 2}" y="${y - k / 2}" width="${k}" height="${k}" rx="${k * .2}" fill="${buy ? 'var(--c-bfe8cf)' : saw ? 'var(--c-ffd9d2)' : 'var(--card)'}" stroke="${buy ? 'var(--c-0f7a45)' : saw ? 'var(--c-b8323e)' : 'var(--c-9fb6bc)'}" stroke-width="${saw ? 4 : 2.5}" opacity="${shown && !saw ? .45 : 1}"/><g opacity="${shown && !saw ? .4 : 1}"><clipPath id="fc${i}"><rect x="${x - k / 2 + 2}" y="${y - k / 2 + 2}" width="${k - 4}" height="${k - 4}" rx="${k * .17}"/></clipPath><g clip-path="url(#fc${i})">${G.nest(p.a, { mood: buy ? 'happy' : saw ? 'shut' : 'ok' }, x - k * .75, y - k * .47, k * 1.5, k * 1.75)}</g></g>` + (saw ? halo(x, y + k / 2 + 13, buy ? 'Buys' : 'No', buy ? 'var(--c-0f7a45)' : 'var(--c-b8323e)', Math.min(14, cw / 4.4), 'middle') : ''); });
      box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${s.people.length} people online">${g}</svg>`;
    };
    const draw = () => {
      paint(); ctx.inn.innerHTML = say(s.say) + `<div class="opts">${s.clues.map(c => `<button type="button" class="opt ck ${st.on[c.id] ? 'ok' : ''}" data-i="${c.id}" aria-pressed="${!!st.on[c.id]}"><span>${c.t}</span><small>${c.s}</small></button>`).join('')}</div>`;
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const id = b.dataset.i; st.on[id] = !st.on[id]; ctx.save(st); shown = null; G.snd('tick'); G.setFb(ctx); draw(); }); ctx.main('Show the advert', run);
    };
    const run = () => {
      shown = hit(); const n = shown.filter(Boolean).length, buy = s.people.filter((p, i) => shown[i] && p.buys).length, all = s.people.filter(p => p.buys).length, made = buy * s.earn - n * s.view; st.ran++; ctx.save(st); draw(); $('.say', ctx.inn).remove();
      ctx.inn.insertAdjacentHTML('afterbegin', `<div class="data tr3">${T(`{g:${gbp(buy * s.earn)}|from ${buy} sale${buy === 1 ? '' : 's'}}`)}<span class="op">−</span>${T(`{f:${gbp(n * s.view)}|for ${n} view${n === 1 ? '' : 's'}}`)}<span class="op">=</span>${T(`{${made < 0 ? 'l' : 'g'}:${gbp(made)}|left}`)}</div>`);
      if (made >= s.goal) { $$('.opt', ctx.inn).forEach(b => { b.disabled = true; }); return ctx.right(s.yes, $('.data', ctx.inn)); }
      G.snd('no'); G.setFb(ctx, 'no', !n ? 'No one here matches **all** the boxes you tapped. Take one off.' : n - buy > buy / 2 ? s.wide(n - buy) : buy < all ? s.thin(all - buy) : s.off); ctx.main('Show it again', run);
    };
    G.chartOn(ctx.stage, paint); draw();
  };

  /* choose where to sell.  total, step, ways:[{id,t,a,each,max}], goal, yes, over, best */
  W.split = (s, ctx) => {
    const st = ctx.sub || { n: {}, t: 0 }, n = id => st.n[id] || 0, left = () => s.total - s.ways.reduce((a, q) => a + n(q.id), 0); let res = null;
    const paint = () => { G.pic(ctx.stage, s.ways.map(q => { const sold = Math.min(n(q.id), q.max), over = n(q.id) - sold; return { a: q.a, o: q.o, h: 48, cap: res ? (over ? `${over} left over` : `${sold} sold`) : `${n(q.id)} sent`, d: 0 }; })); if (st.t) $$('.sp .im', ctx.stage).forEach(e => { e.style.animation = 'none'; }); };
    const draw = () => {
      paint(); ctx.inn.innerHTML = say(s.say) + `<div class="data">${T(`{q:${left()}|umbrellas left to send}`)}</div><div class="duel">${s.ways.map(q => `<div class="dr gr"><span class="ft">${q.t}<small>${gbp(q.each)} profit each. ${q.max} buyers</small></span><span class="pm"><button type="button" data-f="${q.id}" data-d="-1" aria-label="Fewer to ${q.t}" ${n(q.id) ? '' : 'disabled'}>−</button><b>${n(q.id)}</b><button type="button" data-f="${q.id}" data-d="1" aria-label="More to ${q.t}" ${left() >= s.step ? '' : 'disabled'}>+</button></span></div>`).join('')}</div>`;
      $$('.pm button', ctx.inn).forEach(b => b.onclick = () => { st.n[b.dataset.f] = n(b.dataset.f) + s.step * +b.dataset.d; st.t = 1; res = null; ctx.save(st); G.snd('tick'); G.setFb(ctx); draw(); }); ctx.main('Check my plan', test);
    };
    const test = () => {
      if (left()) { G.snd('no'); return G.setFb(ctx, 'hint', `You still have **${left()}** umbrellas to send.`); }
      res = 1; const made = s.ways.map(q => Math.min(n(q.id), q.max) * q.each), all = made.reduce((a, b) => a + b, 0), waste = s.ways.find(q => n(q.id) > q.max); draw(); $('.say', ctx.inn).remove(); $('.data', ctx.inn).outerHTML = `<div class="data">${T(`{g:${gbp(all)}|profit in all}`)}${T(`{g:${gbp(s.goal)}|your goal}`)}</div>`;
      if (all >= s.goal) { $$('.pm button', ctx.inn).forEach(b => { b.disabled = true; }); return ctx.right(s.yes(all), $('.data', ctx.inn)); }
      G.snd('no'); G.setFb(ctx, 'no', waste ? s.over(waste.t, n(waste.id) - waste.max, waste.max) : s.best); ctx.main('Try again', () => { res = null; G.setFb(ctx); draw(); });
    };
    draw();
  };
})();
