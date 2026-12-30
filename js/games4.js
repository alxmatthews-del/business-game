/* Games for a bigger business. grow: build or buy shops, year by year. trade: where in the world should you make it? */
(function () {
  const G = window.G, W = G.W, T = G.T, $ = G.$, $$ = G.$$, say = G.sayHTML, gbp = G.gbp, INK = G.CINK, { halo } = G.svgkit;

  /* s: cash, earn (profit per shop per year), build (cost), max (builds a year), buy (cost), gain (shops you get), years, goal */
  W.grow = (s, ctx) => {
    const fresh = () => ({ y: 1, cash: s.cash, b: 0, q: 0, nb: 0, nq: 0, n: 0 }), st = ctx.sub || fresh(); ctx.panel.parentNode.classList.add('charty');
    const shops = () => 1 + st.nb + st.nq * s.gain, left = () => st.cash - st.b * s.build - st.q * s.buy;
    const paint = () => {
      let box = $('.chartbox', ctx.stage); if (!box) { ctx.stage.innerHTML = '<div class="chartbox" style="background:var(--c-ddebe6)"></div>'; box = $('.chartbox', ctx.stage); }
      const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), N = Math.max(s.goal, shops()), per = Math.ceil(N / 2), fs = h < 190 ? 13.5 : 16, top = fs + 10, ch = (h - top - 4) / 2, cw = Math.min((w - 8) / per, ch * 1.06), x0 = (w - cw * per) / 2; let g = halo(6, fs, st.y > s.years ? 'The end of year ' + s.years : `Year ${st.y} of ${s.years}`, INK, fs) + halo(w - 6, fs, `Goal: ${s.goal} shops`, 'var(--c-8a5f00)', fs, 'end');
      for (let i = 0; i < N; i++) { const x = x0 + (i % per) * cw, y = top + Math.floor(i / per) * ch, mine = i <= st.nb, on = i < shops(); g += on ? G.nest('shop', mine ? { awn: G.S.awn } : { col: '#2C5F74', awn: '#FFC928' }, x + cw * .05, y, cw * .9, ch * .96) : `<rect x="${x + cw * .14}" y="${y + ch * .16}" width="${cw * .72}" height="${ch * .72}" rx="7" fill="none" stroke="var(--c-93afa9)" stroke-width="2.5" stroke-dasharray="6 6"/>`; }
      box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${shops()} shops open. The goal is ${s.goal}.">${g}</svg>`;
    };
    const row = (id, t, small, plus) => `<div class="dr gr"><span class="ft">${t}<small>${small}</small></span><span class="pm"><button type="button" data-f="${id}" data-d="-1" aria-label="One less" ${st[id] ? '' : 'disabled'}>−</button><b>${st[id]}</b><button type="button" data-f="${id}" data-d="1" aria-label="One more" ${plus ? '' : 'disabled'}>+</button></span></div>`;
    const draw = () => {
      ctx.count(`Year ${st.y} of ${s.years}`); paint();
      ctx.inn.innerHTML = (st.y === 1 ? say(s.say) : '') + `<div class="data">${T(`{c:${gbp(left())}|cash left to spend}`)}${T(`{q:${shops()} shop${shops() === 1 ? '' : 's'}|open now}`)}</div><div class="duel">${row('b', 'Build a new shop', `${gbp(s.build)} each. ${s.max} a year at most`, st.b < s.max && left() >= s.build)}${row('q', `Buy a rival’s ${s.gain} shops`, `${gbp(s.buy)} for all ${s.gain}`, left() >= s.buy)}</div>`;
      $$('.pm button', ctx.inn).forEach(b => b.onclick = () => { st[b.dataset.f] += +b.dataset.d; ctx.save(st); G.snd(+b.dataset.d > 0 ? 'coin' : 'tick'); const f = $('.fb', ctx.inn); draw(); if (f) f.remove(); });
      ctx.main(st.y < s.years ? 'Next year' : 'Finish', go);
    };
    const go = () => {
      const was = shops(), made = was * s.earn, nb = st.b, nq = st.q; st.cash = left() + made; st.nb += nb; st.nq += nq; st.b = st.q = 0; st.y++; ctx.save(st); G.snd('coin');
      if (st.y > s.years) return end();
      draw(); G.setFb(ctx, nb || nq ? 'yes' : 'hint', `Your ${was === 1 ? 'shop' : was + ' shops'} made **${gbp(made)}**. ${nq ? s.fbBuy : nb ? `${nb === 1 ? 'One new shop opens.' : nb + ' new shops open.'}` : 'Nothing new opened.'}`);
    };
    const end = () => {
      paint(); const n = shops(); ctx.inn.innerHTML = `<div class="data">${T(`{q:${n} shop${n === 1 ? '' : 's'}|open now}`)}${T(`{q:${st.nb}|you built}`)}${T(`{q:${st.nq * s.gain}|you bought}`)}</div>`; ctx.count('');
      if (n >= s.goal) return ctx.right(s.yes(n, st.nb, st.nq * s.gain), ctx.inn.firstElementChild);
      G.snd('no'); st.n++; G.setFb(ctx, 'no', `You have **${n} shop${n === 1 ? '' : 's'}**. You need ${s.goal}. ` + (!st.nq ? s.noBuy : !st.nb ? s.noBuild : s.noBoth)); ctx.main('Try again', () => { const n1 = st.n; Object.assign(st, fresh(), { n: n1 }); ctx.save(st); draw(); });
    };
    G.chartOn(ctx.stage, paint); if (st.y > s.years) Object.assign(st, fresh()); draw();
  };

  /* s: places:[{id,t,x,y,a}] on a sea, bloc:{t,x,y,rx,ry}, rounds:[{to, say, from:{id:[make, ship, tariff]}, ok, yes, no:{id}}] */
  W.trade = (s, ctx) => {
    const st = ctx.sub || { i: 0, at: null }, R = s.rounds; ctx.turns(R.length); ctx.panel.parentNode.classList.add('charty'); if (st.i >= R.length) Object.assign(st, { i: 0, at: null }); let over = false;
    const at = id => s.places.find(q => q.id === id), sum = c => c[0] + c[1] + c[2];
    const paint = () => {
      let box = $('.chartbox', ctx.stage); if (!box) { ctx.stage.innerHTML = '<div class="chartbox" style="background:var(--c-8ec2f7);padding:0;overflow:hidden"></div>'; box = $('.chartbox', ctx.stage); }
      const w = Math.max(240, box.clientWidth), h = Math.max(110, box.clientHeight), fs = h < 200 ? 13.5 : 16, X = v => w * v / 100, Y = v => h - h * v / 100, q = R[Math.min(st.i, R.length - 1)], U = Math.min(w * .15, h * .3);
      let g = [[12, 40], [55, 88], [40, 22], [88, 66], [62, 44], [24, 76]].map(a => `<path d="M${X(a[0])} ${Y(a[1])} q7 -7 14 0 t14 0" fill="none" stroke="var(--card)" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`).join('');
      if (s.bloc) { const b = s.bloc; g += `<ellipse cx="${X(b.x)}" cy="${Y(b.y)}" rx="${X(b.rx)}" ry="${h * b.ry / 100}" fill="rgba(255,246,222,.35)" stroke="var(--card)" stroke-width="4" stroke-dasharray="9 8"/>` + halo(X(b.x), Y(b.ly === undefined ? b.y : b.ly), b.t, 'var(--c-5a3a00)', fs, 'middle'); }
      const to = at(q.to);
      if (st.at && st.at !== q.to) { const a = at(st.at), x1 = X(a.x), y1 = Y(a.y), x2 = X(to.x), y2 = Y(to.y), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - h * .1; g += `<path d="M${x1} ${y1} Q${mx} ${my - h * .08} ${x2} ${y2}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>` + G.nest('ship', {}, mx - U * .5, my - U * .5, U, U * .66); }
      s.places.forEach(p => { const x = X(p.x), y = Y(p.y), on = st.at === p.id, buyer = p.id === q.to; g += `<g class="spot" data-id="${p.id}" style="cursor:pointer">${on ? `<ellipse cx="${x}" cy="${y + U * .1}" rx="${U * .86}" ry="${U * .56}" fill="var(--c-ffc928)" stroke="${INK}" stroke-width="3"/>` : ''}<ellipse cx="${x}" cy="${y + U * .16}" rx="${U * .72}" ry="${U * .36}" fill="var(--c-e9c98b)"/><ellipse cx="${x}" cy="${y + U * .09}" rx="${U * .63}" ry="${U * .29}" fill="var(--c-6fb588)"/>${G.nest(p.a, p.o || {}, x - U * .42, y - U * .74, U * .84, U * .84)}${buyer ? G.nest(p.who || 'dot', {}, x + U * .3, y - U * .62, U * .6, U * .74) : ''}${halo(x, y + U * .58 + fs * .62, p.t, INK, fs, 'middle')}</g>`; });
      box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-weight="700" role="img" aria-label="Map with ${s.places.map(p => p.t).join(', ')}">${g}</svg>`; $$('.spot', box).forEach(e => e.addEventListener('click', () => look(e.dataset.id)));
    };
    const cost = () => { const q = R[st.i], v = q.from[st.at]; return v ? `<div class="data tr3">${T(`{v:${gbp(v[0])}|to make}`)}<span class="op">+</span>${T(`{v:${gbp(v[1])}|to ship}`)}<span class="op">+</span>${T(`{v:${gbp(v[2])}|tariff}`)}<span class="op">=</span>${T(`{t:${gbp(sum(v))}|each one}`)}</div>` : ''; };
    const draw = () => { const q = R[st.i], F = s.places.filter(p => q.from[p.id]); ctx.count(`${st.i + 1} of ${R.length}`); ctx.inn.innerHTML = say(q.say) + `<div class="opts three">${F.map(p => `<button type="button" class="opt ${st.at === p.id ? 'sel' : ''}" data-id="${p.id}" style="justify-content:center;text-align:center;font-size:16.5px;padding:8px 5px">${p.t}</button>`).join('')}</div>` + cost(); $$('.opt', ctx.inn).forEach(b => b.onclick = () => look(b.dataset.id)); ctx.main('Make them here', test, !st.at); };
    const look = id => { if (over || !R[st.i].from[id]) return; st.at = id; ctx.save(st); G.snd('tick'); paint(); draw(); };
    const test = () => { const q = R[st.i]; if (st.at !== q.ok) { ctx.slip(); G.snd('no'); draw(); return G.setFb(ctx, 'no', q.no[st.at]); }
      over = true; G.snd('ok'); ctx.inn.innerHTML = cost(); const yes = q.yes; st.i++; ctx.save(st);
      if (st.i >= R.length) { ctx.count(''); return ctx.right(yes + (s.yes ? ' ' + s.yes : ''), ctx.inn.firstElementChild); } G.setFb(ctx, 'yes', yes); ctx.main('Next order', () => { over = false; st.at = null; ctx.save(st); paint(); draw(); }); };
    G.chartOn(ctx.stage, paint); draw();
  };
})();
