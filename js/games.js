/* Bigger hands-on games. Each one is won by using the idea, not by guessing. */
(function () {
  const G = window.G, W = G.W, T = G.T, h = G.h, $ = G.$, $$ = G.$$, gbp = G.gbp, M = G.M, say = G.sayHTML;
  const FOLK = ['dot', 'goose', 'rabbit', 'mole', 'duck', 'hedge', 'fox', 'stilt'], COLS = ['coral', 'sun', 'sky', 'rose', 'mint', 'plum'];
  const sum = s => `<div class="slate sum">${T(s)}</div>`;
  const f = (v, t) => `{f:${gbp(v)}|${t || 'rent for tonight'}|You pay Grimble ${gbp(v)} for your spot, even if nobody buys.}`, v = (n, t) => `{v:${gbp(n)}|${t || 'cost to make one'}|Olive charges ${gbp(n)} for each umbrella she makes.}`, pr = (n, t) => `{p:${gbp(n)}|${t || 'price'}|This is what one customer pays you.}`;
  G.say3 = { f, v, pr };

  /* ---------- sell to wet people: shows what revenue is ---------- */
  W.till = (s, ctx) => {
    const st = ctx.sub || { n: 0 }, N = 4;
    const draw = () => {
      ctx.stage.innerHTML = ''; G.pic(ctx.stage, Array.from({ length: N }, (_, i) => ({ a: FOLK[i], m: i < st.n ? 'happy' : 'sad', wet: i >= st.n, umb: i < st.n ? [COLS[i], i % 2 ? 'dot' : ''] : null, id: i, h: 78, d: 0 })));
      $$('.sp', ctx.stage).forEach(e => { if (st.n) $('.im', e).style.animation = 'none'; if (+e.dataset.id === st.n - 1 && !G.calm()) { $('.im', e).style.animation = 'hop .45s'; } e.addEventListener('click', serve); });
      ctx.inn.innerHTML = st.n ? sum(`${pr(s.price)} × {q:${st.n}|sold} = {r:${gbp(M.revenue(s.price, st.n))}|revenue so far}`) + say(st.n < N ? `Each umbrella you sell adds another ${gbp(s.price)}.` : `You sold ${N} umbrellas, so customers paid you ${gbp(s.price * N)}. All the money customers pay you is called **[[revenue]]**.`) : say(s.say);
      if (st.n >= N) ctx.main('Next', ctx.next); else ctx.main('Sell one', serve);
      G.fitPic(ctx.stage);
    };
    const serve = () => { if (st.n >= N) return; st.n++; ctx.save(st); G.snd('pop'); setTimeout(() => G.snd('coin'), 120); draw(); };
    draw();
  };

  /* ---------- make one more: a cost that climbs each time ---------- */
  W.count = (s, ctx) => {
    const st = ctx.sub || { n: 0 }, N = s.n || 5;
    const draw = () => {
      ctx.stage.innerHTML = ''; G.pic(ctx.stage, [{ a: s.who, x: 20, h: 84, m: 'happy', d: 0 }].concat(Array.from({ length: st.n }, (_, i) => ({ a: s.item, o: { c: COLS[i % 6] }, x: 42 + i * (54 / N), h: 62, d: 0 })))); $$('.sp .im', ctx.stage).forEach((e, i) => { if (i !== st.n || !st.n) e.style.animation = 'none'; });
      ctx.inn.innerHTML = st.n ? sum(s.sum(st.n)) + say(st.n < N ? s.mid : s.end) : say(s.say);
      if (st.n >= N) ctx.main('Next', ctx.next); else ctx.main(s.btn, () => { st.n++; ctx.save(st); G.snd('pop'); draw(); });
    };
    draw();
  };

  /* ---------- the rent barrel: each sale pours money in ---------- */
  W.fill = (s, ctx) => {
    const st = ctx.sub || { n: 0 }, left = M.leaves(s.price, s.vari), need = M.breakEven(s.fixed, s.price, s.vari), stop = need + (s.over || 0);
    G.pic(ctx.stage, [{ a: 'barrel', o: { l: 0 }, h: 74, cap: `${gbp(s.fixed)} rent to pay`, x: 34 }, { a: 'dot', x: 78, h: 80, m: 'happy', umb: ['sky', 'dot'] }]);
    const b = $('.sp', ctx.stage);
    const draw = () => {
      G.fillLevel(b, st.n * left / s.fixed); const got = st.n * left;
      ctx.inn.innerHTML = st.n ? sum(`{q:${st.n}|sold} × {g:${gbp(left)}|left from each one|The price ${gbp(s.price)} minus the ${gbp(s.vari)} it cost to make.} = {g:${gbp(got)}|to pay the rent}`) + say(st.n < need ? `You still need another ${gbp(s.fixed - got)} to pay the rent.` : st.n === need ? s.hit : `The rent is already paid. The extra ${gbp(got - s.fixed)} is **profit**.`) : say(s.say);
      if (st.n >= stop) ctx.main('Next', ctx.next); else ctx.main('Sell one', () => { st.n++; ctx.save(st); G.snd(st.n === need ? 'ok' : 'pour'); draw(); });
      if (st.n > need) $('.cap', b).textContent = 'Rent paid. The rest is profit';
      else if (st.n === need) $('.cap', b).textContent = 'Full: the rent is paid';
    };
    draw();
  };

  /* ---------- night shift: set a price, serve the queue, see what is left ---------- */
  W.shift = (s, ctx) => {
    const L = s.levels, N = 12, st = ctx.sub || { lv: 0, ph: 'price', price: s.start, night: 1, best: null };
    const lv = () => L[Math.min(st.lv, L.length - 1)];
    const folk = () => { const r = G.rng(st.night * 97 + st.lv * 13); return r.shuffle(lv().max); };
    ctx.turns(8); const go = () => ({ price, serve, count }[st.ph])();
    function price() {
      const l = lv(); ctx.count(`Goal ${st.lv + 1} of ${L.length}`);
      const pic = p => [{ a: 'you', x: 24, h: 84 }, { a: 'tag', x: 64, h: 34, y: 26, cap: `${gbp(p)} price`, o: {} }];
      G.pic(ctx.stage, pic(st.price));
      ctx.inn.innerHTML = say(l.goal) + `<div class="data">${T(f(l.fixed))}${T(v(l.vari))}</div><div class="sl"><div class="top"><span>Your price</span><span class="v">${T(pr(st.price))}</span></div><input type="range" min="${s.min}" max="${s.max}" value="${st.price}" style="--c:var(--price)" aria-label="Your price"></div>`;
      $('input', ctx.inn).oninput = e => { st.price = +e.target.value; ctx.save(st); $('.v', ctx.inn).innerHTML = T(pr(st.price)); $$('.cap', ctx.stage)[0].textContent = `${gbp(st.price)} price`; };
      ctx.main('Open my stall', () => { st.ph = 'serve'; ctx.save(st); go(); });
    }
    function serve() {
      const q = folk(), l = lv(), out = q.map(() => 0); let left = N, sold = 0;
      ctx.stage.innerHTML = q.map((m, i) => `<div class="sp" data-i="${i}" style="left:${9 + (i % 6) * 16.4}%;bottom:${i < 6 ? 47 : 3}%;height:50%;touch-action:none;--d:${i * .03}s"><div class="im">${G.art(FOLK[(i * 3 + st.night) % 8], { mood: 'sad', wet: true })}</div></div>`).join('');
      ctx.inn.innerHTML = say(`Tap each person to offer an umbrella for ${gbp(st.price)}. Some may say it’s too expensive.`) + sum(`${pr(st.price)} × {q:0|sold} = {r:£0|revenue}`); ctx.main('Ask everyone', () => { $$('.sp', ctx.stage).forEach((e, i) => setTimeout(() => one(e), G.calm() ? 0 : i * 70)); });
      const one = e => { const i = +e.dataset.i; if (out[i]) return; out[i] = 1; left--; const buy = q[i] >= st.price; if (buy) sold++; $('.im', e).innerHTML = G.art(FOLK[(i * 3 + st.night) % 8], buy ? { mood: 'happy', umb: [COLS[i % 6], i % 2 ? 'dot' : ''] } : { mood: 'sad', wet: true }); if (!buy) { e.style.opacity = .5; e.insertAdjacentHTML('beforeend', '<div class="cap up" style="font-size:12.5px;padding:2px 7px;bottom:58%">Costs too much</div>'); } else { e.classList.add('hop'); G.snd('pop'); } $('.slate', ctx.inn).innerHTML = T(`${pr(st.price)} × {q:${sold}|sold} = {r:${gbp(M.revenue(st.price, sold))}|revenue}`); if (!left) { st.sold = sold; st.ph = 'count'; st.line = 0; ctx.save(st); ctx.main('Count the money', go); } };
      let press = false; ctx.stage.onpointerdown = ev => { press = true; hit(ev); }; ctx.stage.onpointermove = ev => { if (press) hit(ev); }; const lift = () => { press = false; if (!ctx.stage.isConnected) window.removeEventListener('pointerup', lift); }; window.addEventListener('pointerup', lift);
      const hit = ev => { const e = document.elementFromPoint(ev.clientX, ev.clientY), q2 = e && e.closest && e.closest('.sp'); if (q2 && ctx.stage.contains(q2)) one(q2); };
      ctx.stage.style.touchAction = 'none';
    }
    function count() {
      ctx.stage.onpointerdown = ctx.stage.onpointermove = null; const l = lv(), rev = M.revenue(st.price, st.sold), vc = M.r2(l.vari * st.sold), tc = M.totalCost(l.fixed, l.vari, st.sold), p = M.profit(rev, tc);
      G.pic(ctx.stage, [{ a: 'receipt', h: 70, x: 30, cap: 'Tonight’s receipt' }, { a: 'cat', h: 84, x: 72, m: st.line < 2 ? 'sly' : p > 0 ? 'happy' : p < 0 ? 'shock' : 'ok', say: st.line < 2 ? null : p > 0 ? 'We made a profit!' : p < 0 ? 'We lost money!' : 'We have £0 left.' }]);
      const rows = [
        [`${pr(st.price)} × {q:${st.sold}|sold} = {r:${gbp(rev)}|revenue}`, `${st.sold} people paid you ${gbp(st.price)} each.`],
        [`${f(l.fixed, 'rent')} + {v:${gbp(vc)}|to make ${st.sold}|${st.sold} umbrellas at ${gbp(l.vari)} each.} = {t:${gbp(tc)}|total costs}`, 'This is everything you had to pay tonight.'],
        [`{r:${gbp(rev)}|revenue} − {t:${gbp(tc)}|total costs} = {${p < 0 ? 'l' : 'g'}:${gbp(p)}|${p < 0 ? 'loss' : 'profit'}}`, p < 0 ? 'Costs were bigger than revenue. That’s a **loss**.' : p === 0 ? 'Revenue and costs are the same. So there’s no profit and no loss.' : 'More money came in than went out. What’s left is your **profit**.']];
      ctx.inn.innerHTML = sum(rows[st.line][0]) + say(rows[st.line][1]);
      if (st.line < 2) return ctx.main('Next step', () => { st.line++; ctx.save(st); G.snd('drop'); count(); });
      const won = p >= l.need;
      if (won) { G.setFb(ctx, 'yes', st.lv < L.length - 1 ? 'You reached the goal!' : s.yes); if (st.lv < L.length - 1) ctx.main('Next goal', () => { st.lv++; st.ph = 'price'; st.night++; ctx.save(st); go(); }); else ctx.right(null, $('.slate', ctx.inn)); }
      else { ctx.slip(); const lead = `You needed ${gbp(l.need)} profit. `, hint = lead + (st.price < l.sweet[0] ? 'Lots of people bought one, but you made very little from each. Try a **higher** price.' : st.price > l.sweet[1] ? 'Your price put too many people off. Try a **lower** price.' : 'You were very close. Move the price by £1.'); G.setFb(ctx, 'hint', hint); ctx.main('Change my price', () => { st.ph = 'price'; st.night++; ctx.save(st); go(); }); }
    }
    go();
  };
  /* how much would be left at each price, used to set fair goals */
  G.shiftBest = (max, fixed, vari, lo, hi) => { let best = -1e9, at = []; for (let p = lo; p <= hi; p++) { const q = max.filter(m => m >= p).length, pf = M.profit(M.revenue(p, q), M.totalCost(fixed, vari, q)); if (pf > best) { best = pf; at = [p]; } else if (pf === best) at.push(p); } return { best, at }; };

  /* ---------- pick your pitch: will this spot cover its rent? ---------- */
  W.pitch = (s, ctx) => {
    const st = ctx.sub || { i: 0 };
    const show = () => {
      const q = s.rounds[st.i], left = q.price - q.vari; ctx.count(`Round ${st.i + 1} of ${s.rounds.length}`); ctx.turns(s.rounds.length);
      G.pic(ctx.stage, [{ a: 'barrow', h: 52, x: 26, cap: 'Your stall' }, { chip: pr(q.price), x: 68, y: 66 }, { chip: v(q.vari), x: 68, y: 30 }]);
      ctx.inn.innerHTML = say('Only one of these places brings in enough money to **pay its rent**. Which one?') + G.how('Each umbrella earns you price − cost. Tap a place.') + `<div class="opts three">${q.spots.map((p, i) => `<button type="button" class="opt" data-i="${i}" style="flex-direction:column;text-align:center;padding:10px 5px;gap:5px"><span>${p.t}</span><span class="n k-f"><b>${gbp(p.rent)}</b><i>rent</i></span><span class="n k-q"><b>${p.n}</b><i>customers</i></span></button>`).join('')}</div>`;
      ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => night(q, q.spots[b.dataset.i], left));
    };
    const night = (q, p, left) => {
      const got = p.n * left, be = M.breakEven(p.rent, q.price, q.vari), ok = got >= p.rent;
      G.pic(ctx.stage, [{ a: 'barrel', h: 72, x: 34, cap: `${gbp(p.rent)} rent to pay`, o: { l: 0 } }, { a: 'crowd', h: 46, x: 76, cap: `${p.n} customers` }]);
      setTimeout(() => G.fillLevel($('.sp', ctx.stage), got / p.rent), G.calm() ? 0 : 420); G.snd('pour');
      ctx.inn.innerHTML = sum(`{q:${p.n}|customers} × {g:${gbp(left)}|left from each one|${gbp(q.price)} price minus ${gbp(q.vari)} to make it.} = {g:${gbp(got)}|to pay the rent}`);
      if (ok) { G.snd('ok'); G.setFb(ctx, 'yes', `You needed ${be} sales to pay the rent, and you got ${p.n}.${got > p.rent ? ` The extra ${gbp(got - p.rent)} is profit.` : ''}`); st.i++; ctx.save(st); if (st.i >= s.rounds.length) ctx.right(null, $('.slate', ctx.inn)); else ctx.main('Next round', show); }
      else { ctx.slip(); G.snd('no'); G.setFb(ctx, 'no', `You needed ${be} sales here: ${gbp(p.rent)} rent ÷ ${gbp(left)} from each umbrella. You only got ${p.n}, so you can’t pay ${gbp(p.rent - got)} of the rent.`); ctx.main('Try another place', show); }
    };
    if (st.i >= s.rounds.length) st.i = 0; show();
  };

  /* ---------- live break-even chart ---------- */
  const legendFix = (stage, o) => G.beChart(stage, o);
  /* learn it one line at a time */
  W.chartstep = (s, ctx) => {
    const o = Object.assign({ maxQ: 20, maxY: 200, item: 'Umbrellas' }, s.chart); let q = s.q;
    ctx.stage.innerHTML = ''; const d = () => legendFix(ctx.stage, Object.assign({}, o, { q: s.move ? q : o.q })); G.chartOn(ctx.stage, d);
    if (s.grow) { /* drag and watch one line climb */
      q = 0; ctx.inn.innerHTML = say(s.say) + `<div class="sl"><div class="top"><span>Umbrellas made</span><span class="v"></span></div><input type="range" min="0" max="${o.maxQ}" value="0" aria-label="Umbrellas made"></div><div class="out"></div>`;
      const up = () => { $('.v', ctx.inn).innerHTML = T(`{q:${q}|umbrellas}`); $('.out', ctx.inn).innerHTML = sum(`${f(o.fixed, 'rent')} + {v:${gbp(o.vari * q)}|to make them} = {t:${gbp(o.fixed + o.vari * q)}|total costs}`); const c = G.beChart(ctx.stage, Object.assign({}, o, { q: null })), g = $('svg', ctx.stage); const kit = G.svgkit; g.insertAdjacentHTML('beforeend', kit.line(c.X(0), c.Y(o.fixed), c.X(q), c.Y(o.fixed + o.vari * q), G.KCOL.total, 5) + `<circle cx="${c.X(q)}" cy="${c.Y(o.fixed + o.vari * q)}" r="8" fill="${G.KCOL.total}" stroke="#fff" stroke-width="3"/>` + kit.halo(Math.min(c.X(q) + 6, c.X(o.maxQ) - 90), c.Y(o.fixed + o.vari * q) - 13, 'Total costs', G.KCOL.total, 15, 'start')); ctx.main('Next', ctx.next, q < 12); };
      $('input', ctx.inn).oninput = e => { q = +e.target.value; up(); }; G.chartOn(ctx.stage, up); return;
    }
    ctx.inn.innerHTML = say(s.say) + (s.move ? `<div class="sl"><div class="top"><span>Umbrellas sold</span><span class="v"></span></div><input type="range" min="0" max="${o.maxQ}" value="${q}" aria-label="Umbrellas sold"></div><div class="out"></div>` : '');
    if (!s.move) return ctx.main('Next', ctx.next);
    let seen = {}; const be = M.breakEvenExact(o.fixed, o.price, o.vari);
    const upd = () => { const rev = o.price * q, tc = o.fixed + o.vari * q, p = rev - tc; seen[p < 0 ? 'l' : 'g'] = 1; $('.v', ctx.inn).innerHTML = T(`{q:${q}|sold}`); $('.out', ctx.inn).innerHTML = sum(`{r:${gbp(rev)}|revenue} − {t:${gbp(tc)}|total costs} = {${p < 0 ? 'l' : 'g'}:${gbp(p)}|${p < 0 ? 'loss' : 'profit'}}`); d(); ctx.main('Next', ctx.next, !(seen.l && seen.g)); };
    $('input', ctx.inn).oninput = e => { q = +e.target.value; upd(); }; upd();
  };
  /* tap the right place on the chart */
  W.charttap = (s, ctx) => {
    const d = () => { G.beChart(ctx.stage, s.chart); $$('.tap', ctx.stage).forEach(z => { z.onclick = () => pick(z.dataset.id); z.onkeydown = e => { if (e.key === 'Enter') pick(z.dataset.id); }; }); }; setTimeout(() => ctx.stage.isConnected && G.chartOn(ctx.stage, d), 0);
    ctx.inn.innerHTML = say(s.say) + `<div class="tray">${s.chart.spots.map(p => `<button type="button" class="btn" data-id="${p.id}" style="min-width:62px">${p.t}</button>`).join('')}</div>`; let done = false;
    const pick = id => { if (done) return; done = true; const p = s.chart.spots.find(x => x.id === id); $$('.tray .btn', ctx.inn).forEach(b => { b.disabled = b.dataset.id !== id; }); if (p.ok) ctx.right(s.yes, $('.tray', ctx.inn)); else ctx.wrong({ did: `You tapped ${p.t}. ${p.did}`, why: p.why, fix: s.fix }); };
    $$('.tray .btn', ctx.inn).forEach(b => b.onclick = () => pick(b.dataset.id));
  };
  /* drag price and costs, the lines move */
  W.chartgame = (s, ctx) => {
    const L = s.levels, st = ctx.sub || { i: 0, v: null }; const get = () => L[st.i]; if (!st.v) st.v = Object.assign({}, get().set);
    const draw = () => {
      const l = get(), v0 = st.v; let over = false; ctx.count(`Goal ${st.i + 1} of ${L.length}`); ctx.turns(8);
      const NAMES = { price: ['Price', 'p', '--price'], vari: ['Cost to make one', 'v', '--vari'], fixed: ['Rent', 'f', '--fixed'] };
      ctx.inn.innerHTML = say(l.say) + l.free.map(k => `<div class="sl slim"><span class="v" data-k="${k}"></span><input type="range" data-k="${k}" min="${l.range[k][0]}" max="${l.range[k][1]}" step="${l.range[k][2] || 1}" value="${v0[k]}" style="--c:var(${NAMES[k][2]})" aria-label="${NAMES[k][0]}"></div>`).join('') + '<div class="out"></div>'; ctx.panel.parentNode.classList.add('charty');
      const chart = () => G.beChart(ctx.stage, { fixed: v0.fixed, price: v0.price, vari: v0.vari, maxQ: 20, maxY: 240, show: { fixed: 1, total: 1, rev: 1, be: 1, zones: 1, mos: !!l.sales, gap: false }, q: l.sales || null });
      const upd = () => {
        if (!ctx.inn.isConnected || over) return;
        const be = M.breakEven(v0.fixed, v0.price, v0.vari); chart();
        l.free.forEach(k => { $(`.v[data-k=${k}]`, ctx.inn).innerHTML = T(`{${NAMES[k][1]}:${gbp(v0[k])}|${k === 'price' ? 'price' : k === 'vari' ? 'to make one' : 'rent for tonight'}}`); });
        const mos = l.sales ? M.marginOfSafety(l.sales, be) : null;
        $('.out', ctx.inn).innerHTML = `<div class="data">${T(isFinite(be) ? `{q:${be}|umbrellas to break even}` : '{l:Never|breaks even}')}${l.sales ? T(isFinite(be) && mos >= 0 ? `{c:${mos}|umbrellas margin of safety|You expect to sell ${l.sales}. Take away the ${isFinite(be) ? be : '…'} you need to break even.}` : '{l:None|margin of safety}') : ''}</div>`;
        ctx.main('Check my answer', () => {
          const good = l.win({ be, mos, v: v0 });
          if (good === true) { over = true; $$('input', ctx.inn).forEach(i => i.disabled = true); G.snd('ok'); G.setFb(ctx, 'yes', l.yes({ be, mos, v: v0 })); st.i++; const last = st.i >= L.length; if (!last) { st.v = null; } ctx.save(last ? { i: 0, v: null } : { i: st.i, v: null }); if (last) ctx.right(null, $('.out', ctx.inn)); else ctx.main('Next goal', () => { st.v = Object.assign({}, get().set); ctx.save(st); draw(); }); }
          else { ctx.slip(); G.snd('no'); G.setFb(ctx, 'hint', good); }
        });
      };
      $$('input', ctx.inn).forEach(i => i.oninput = () => { v0[i.dataset.k] = +i.value; ctx.save(st); const b = $('.fbbox', ctx.inn); b && b.remove(); upd(); }); ctx.stage._draw = chart; upd();
    };
    draw();
  };

  /* ---------- the loan dock ---------- */
  W.loans = (s, ctx) => {
    const st = ctx.sub || { i: 0 };
    const show = () => {
      const q = s.rounds[st.i]; ctx.count(`Loan ${st.i + 1} of ${s.rounds.length}`); ctx.turns(s.rounds.length);
      if (q.kind === 'set') {
        let rep = q.borrow; const target = q.borrow * (1 + q.pct / 100);
        G.pic(ctx.stage, [{ a: 'banker', x: 26, h: 86, say: q.line }, { a: 'coins', x: 70, h: 44, cap: `${gbp(q.borrow)} borrowed` }]);
        ctx.inn.innerHTML = say(`You borrow ${gbp(q.borrow)}. The interest is **${q.pct}%** (${gbp(q.pct)} for every £100). How much must you **pay back** in total?`) + G.how('Drag the slider to your answer.') + `<div class="sl"><div class="top"><span>You pay back</span><span class="v"></span></div><input type="range" min="${q.borrow}" max="${q.borrow * 1.4}" step="${q.borrow / 100}" value="${rep}" style="--c:var(--total)" aria-label="Total you pay back"></div><div class="out"></div>`;
        const upd = () => { rep = +$('input', ctx.inn).value; const ex = M.r2(rep - q.borrow), pc = M.interestPct(rep, q.borrow); $('.v', ctx.inn).innerHTML = T(`{t:${gbp(rep)}|total repaid}`); $('.out', ctx.inn).innerHTML = sum(`{t:${gbp(rep)}|paid back} − {c:${gbp(q.borrow)}|borrowed} = {v:${gbp(ex)}|interest you pay|The extra, on top of the ${gbp(q.borrow)} you borrowed.}`); ctx.main('Check my answer', () => { if (Math.abs(pc - q.pct) < .01) ok(`${q.pct}% of ${gbp(q.borrow)} is ${gbp(ex)}. So you pay back ${gbp(q.borrow)} + ${gbp(ex)} = ${gbp(rep)}.`); else { ctx.slip(); G.snd('no'); G.setFb(ctx, 'hint', `${gbp(ex)} ÷ ${gbp(q.borrow)} × 100 = ${G.num(pc)}%. That’s too ${pc < q.pct ? 'low' : 'high'}. You need ${q.pct}% of ${gbp(q.borrow)}.`); } }); };
        $('input', ctx.inn).oninput = () => { const b = $('.fbbox', ctx.inn); b && b.remove(); upd(); }; upd();
      } else {
        G.pic(ctx.stage, [{ a: 'cat', x: 50, h: 88, m: 'sly', say: 'Work out the % for each one.' }]);
        ctx.inn.innerHTML = say('Which of these loans has the **lowest interest** as a percentage?') + G.how('Extra paid ÷ borrowed × 100. Then tap a loan.') + `<div class="opts three">${q.deals.map((d, i) => `<button type="button" class="opt" data-i="${i}" style="flex-direction:column;text-align:center;padding:10px 4px;gap:5px"><span class="n k-c"><b>${gbp(d.b)}</b><i>borrow</i></span><span class="n k-t"><b>${gbp(d.r)}</b><i>pay back</i></span></button>`).join('')}</div>`; ctx.main(null);
        $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const p = q.deals.map(d => M.interestPct(d.r, d.b)), i = +b.dataset.i, best = Math.min(...p), d = q.deals[i]; const line = `${gbp(d.r)} − ${gbp(d.b)} = ${gbp(d.r - d.b)} extra. ${gbp(d.r - d.b)} ÷ ${gbp(d.b)} × 100 = **${G.num(p[i])}%**.`; if (p[i] === best) { b.classList.add('ok'); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); }); ok(line + ' That’s the lowest.'); } else { ctx.slip(); b.classList.add('dim'); b.disabled = true; G.snd('no'); G.setFb(ctx, 'no', line + ' Another loan is lower.'); } });
      }
    };
    const ok = m => { G.snd('ok'); $$('input', ctx.inn).forEach(i => i.disabled = true); G.setFb(ctx, 'yes', m); st.i++; ctx.save(st); if (st.i >= s.rounds.length) ctx.right(null, ctx.inn.firstElementChild); else ctx.main('Next loan', show); };
    if (st.i >= s.rounds.length) st.i = 0; show();
  };

  /* ---------- make it to Friday: cash day by day ---------- */
  W.week = (s, ctx) => {
    const st = ctx.sub || { d: 0, cash: s.cash, due: [], log: [] };
    const jar = () => ({ a: 'jar', x: 22, h: 60, o: { l: Math.max(0, st.cash) / s.full, id: 'wk' }, cap: `${gbp(st.cash)} cash now` });
    const day = () => {
      if (st.d >= s.days.length) return end();
      if (s.goal && !st.d && !st.on) { ctx.count(''); ctx.turns(4); G.pic(ctx.stage, [jar(), { a: 'cat', x: 70, h: 88 }]); ctx.inn.innerHTML = say(`You have ${gbp(st.cash)} cash. Each day, you make one choice. To win, pay every bill and end the week with **${gbp(s.goal)} cash or more**.`); ctx.main('Start the week', () => { st.on = 1; ctx.save(st); day(); }); return; }
      const q = s.days[st.d], inn = st.due.filter(x => x.d === st.d), got = inn.reduce((a, x) => a + x.v, 0);
      ctx.count(`Day ${st.d + 1} of ${s.days.length}`); ctx.turns(4);
      G.pic(ctx.stage, [jar(), { a: q.who, x: 70, h: 88, say: q.ask }]);
      ctx.inn.innerHTML = say(q.say) + `<div class="opts">${q.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"><span>${T(o.t).replace(/<button/g, '<span').replace(/<\/button>/g, '</span>')}</span></button>`).join('')}</div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => choose(q, q.opts[b.dataset.i]));
    };
    const choose = (q, o) => {
      const before = st.cash; let c = M.r2(before + (o.now || 0)); const low = c < 0;
      if (low) { ctx.slip(); G.snd('no'); G.pic(ctx.stage, [Object.assign(jar(), { cap: 'Not enough cash' }), { a: 'cat', x: 70, h: 86, m: 'shock', say: 'We can’t pay!' }]); ctx.inn.innerHTML = sum(`{c:${gbp(before)}|cash you had} − {t:${gbp(-o.now)}|to pay now} = {l:${gbp(c)}|cash}`) + say('Below £0 means you don’t have enough cash to pay. A business that can’t pay its bills is **[[insolvent]]**.'); ctx.main(o.why ? 'Why did that happen?' : 'Choose again', o.why ? () => { ctx.inn.innerHTML = G.fbHTML('hint', T(o.why)); ctx.main('Choose again', back); } : back); return; }
      st.cash = c; if (o.later) st.due.push({ d: o.later[0], v: o.later[1], t: o.later[2] }); st.d++; ctx.save(st); G.snd(o.now > 0 ? 'coin' : 'drop');
      G.pic(ctx.stage, [jar(), { a: q.who, x: 70, h: 88, m: 'happy', say: o.thanks || 'OK!' }]);
      ctx.inn.innerHTML = sum(o.now ? `{c:${gbp(before)}|cash before} ${o.now < 0 ? '−' : '+'} {${o.now < 0 ? 't' : 'r'}:${gbp(Math.abs(o.now))}|${o.now < 0 ? 'cash out' : 'cash in'}} = {c:${gbp(c)}|cash now}` : `{c:${gbp(c)}|cash now, no change}`) + say(o.fb);
      ctx.main(st.d < s.days.length ? 'Next day' : 'Finish the week', arrive);
    };
    const arrive = () => { const a = st.due.filter(x => x.d === st.d); if (!a.length) return day(); const x = a[0]; st.due = st.due.filter(q => q !== x); const b4 = st.cash; st.cash = M.r2(st.cash + x.v); ctx.save(st); G.snd('coin'); G.pic(ctx.stage, [jar(), { a: 'letter', x: 68, h: 40, y: 20, cap: x.t }]); ctx.inn.innerHTML = sum(`{c:${gbp(b4)}|cash before} ${x.v < 0 ? '−' : '+'} {${x.v < 0 ? 't' : 'r'}:${gbp(Math.abs(x.v))}|${x.v < 0 ? 'cash out' : 'cash in'}} = {c:${gbp(st.cash)}|cash now}`) + say(x.v < 0 ? 'You put this bill off. You have to pay it today.' : 'The customer has paid you the rest of the money.'); ctx.main(st.d < s.days.length ? 'See today’s choice' : 'Next', arrive); };
    const back = () => day();
    const end = () => { if (s.goal && st.cash < s.goal) { G.snd('no'); G.pic(ctx.stage, [jar(), { a: 'cat', x: 70, h: 88, m: 'sad' }]); ctx.inn.innerHTML = say(`You paid every bill, but you ended with ${gbp(st.cash)}. You need **${gbp(s.goal)} or more**.`) + say(s.tip, 'small'); ctx.main('Try again', () => { Object.assign(st, { d: 0, cash: s.cash, due: [], log: [], on: 1 }); ctx.save(st); G.S.cur.slips = Math.min(0, G.S.cur.slips || 0); day(); }); return; } G.pic(ctx.stage, [jar(), { a: 'cat', x: 70, h: 88, m: 'happy', arm: 'cheer', say: 'We paid every bill!' }]); ctx.inn.innerHTML = say(s.end(st.cash)); ctx.right(s.yes, ctx.inn.firstElementChild); };
    day();
  };

  /* ---------- the cash-flow game: slide payments between months ---------- */
  W.months = (s, ctx) => {
    const st = ctx.sub || { i: 0, at: null };
    const show = () => {
      const l = s.levels[st.i]; if (!st.at) st.at = l.cards.map(c => c.m); ctx.count(`Puzzle ${st.i + 1} of ${s.levels.length}`); ctx.turns(8);
      const n = l.names.length; let sel = null;
      const calc = () => G.M.forecast(l.open, l.names.map((_, m) => { const o = { in: l.in[m], out: l.out[m] }; l.cards.forEach((c, i) => { if (st.at[i] === m) { if (c.v > 0) o.in += c.v; else o.out -= c.v; } }); return o; }));
      ctx.inn.innerHTML = say(l.say) + G.how('Tap a card, then tap the month to move it to.') + `<div class="bins months">${l.names.map((m, i) => `<div class="bin" data-m="${i}" role="button" tabindex="0" style="justify-content:flex-start;padding:7px 4px;min-height:96px;gap:8px"><span>${m}</span><div class="hold" style="display:grid;gap:9px;justify-items:center;width:100%"></div></div>`).join('')}</div><div class="fbbox"></div>`;
      const bins = $$('.bin', ctx.inn);
      const card = i => { const c = l.cards[i]; return `<button type="button" class="card k k-${c.v > 0 ? 'r' : 't'}" data-i="${i}" style="flex-direction:column;gap:1px;padding:7px 6px 8px;font-size:17px;min-height:50px;width:min(94%,132px);line-height:1.12;box-shadow:0 0 0 2px var(--ink),0 5px 0 2px var(--ink)"><b>${c.v > 0 ? '+' : '−'}${gbp(Math.abs(c.v))}</b><span style="font-size:13px;font-weight:600">${c.t}</span></button>`; };
      const place = () => { bins.forEach((b, m) => { $('.hold', b).innerHTML = l.cards.map((c, i) => st.at[i] === m ? card(i) : '').join(''); }); dd && dd.refresh(); chart(); };
      const chart = () => { if (!st.at || !ctx.stage.isConnected || s.levels[st.i] !== l) return; const f = calc(); G.barChart(ctx.stage, { title: 'Closing balance (cash left at month end)', bars: f.map((x, i) => ({ t: l.names[i], v: x.close })), zero: 'empty: £0' }); const bad = f.findIndex(x => x.close < 0); ctx.main('Check my plan', () => { if (bad < 0) { G.snd('ok'); G.setFb(ctx, 'yes', l.yes); st.i++; st.at = null; const last = st.i >= s.levels.length; ctx.save(last ? { i: 0, at: null } : st); if (last) ctx.right(null, ctx.stage); else ctx.main('Next puzzle', show); } else { ctx.slip(); G.snd('no'); G.setFb(ctx, 'hint', `${l.names[bad]} ends on ${gbp(f[bad].close)}, which is below £0. ${l.hint}`); } }); };
      let dd = null;
      dd = G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => bins, empty: () => G.toast('Tap a card first, then tap a month.'), pick: c => { const q = l.cards[c.dataset.i]; if (q.tip) G.setFb(ctx, 'hint', q.tip); }, drop: (c, b) => { const i = +c.dataset.i, m = +b.dataset.m, q = l.cards[i]; if (m === st.at[i]) return; if (m < q.from || m > q.to) { G.jolt(c); G.snd('no'); G.setFb(ctx, 'no', q.no); return; } st.at[i] = m; ctx.save(st); G.snd('pour'); G.setFb(ctx, 'hint', ''); place(); } });
      place(); ctx.stage._draw = chart; chart();
    };
    if (st.i >= s.levels.length) st.i = 0; show();
  };

  /* fill in a cash-flow table */
  W.table = (s, ctx) => {
    ctx.flat();
    const st = ctx.sub || { i: 0, got: {}, miss: 0 };
    const draw = () => {
      const gap = s.gaps[st.i]; G.scene(ctx, s); const cell = (r, c) => { const g = s.gaps.findIndex(x => x.r === r && x.c === c), v = s.rows[r].v[c]; if (g < 0 || st.got[g]) return `<td class="${v < 0 ? 'neg' : ''}">${v < 0 ? '(' + gbp(-v) + ')' : gbp(v)}</td>`; return `<td class="${g === st.i ? 'ask1' : ''}">${g === st.i ? '?' : '…'}</td>`; };
      const tab = `<table class="cf"><tr><th></th>${s.cols.map(c => `<th>${c}</th>`).join('')}</tr>${s.rows.map((r, i) => `<tr><td>${T(r.t)}</td>${r.v.map((_, c) => cell(i, c)).join('')}</tr>`).join('')}</table>`;
      if (!gap) { ctx.inn.innerHTML = tab; if (ctx.isQ && st.miss > 1) return ctx.wrong({ did: 'You got more than one box wrong at first.', why: 'The table has lots of rows that look alike.', fix: s.fix }); return ctx.right(s.yes, ctx.inn.firstElementChild, st.miss); }
      ctx.count(`Box ${st.i + 1} of ${s.gaps.length}`); const ans = s.rows[gap.r].v[gap.c];
      G.askNumber(ctx, { unit: '£', html: tab + say(gap.ask, 'small') + `<p class="how">Your answer: a number in £. If it’s below £0, put − in front.${/\((£|&pound;)/.test(tab) ? ' Brackets mean below £0: (£40) is −£40.' : ''}</p>`, check: n => { if (Math.abs(n - ans) < .01) return true; st.miss++; if (Math.abs(n + ans) < .01 && ans !== 0) return ans < 0 ? 'The number is right, but it’s below £0. Put a minus (−) in front.' : 'The number is right, but it isn’t below £0. Take the minus (−) off.'; return (gap.no && gap.no(n)) || gap.hint; }, done: () => { st.got[st.i] = 1; st.i++; ctx.save(st); G.snd('drop'); setTimeout(draw, G.calm() ? 0 : 450); } });
    };
    draw();
  };
  /* tap a bar */
  W.bartap = (s, ctx) => {
    let done = false; const d = () => { const b = G.barChart(ctx.stage, s.chart); $$('.tap', b).forEach(e => e.onclick = () => pick(+e.dataset.id)); }; setTimeout(() => ctx.stage.isConnected && G.chartOn(ctx.stage, d), 0);
    ctx.inn.innerHTML = say(s.say) + `<div class="tray">${s.chart.bars.map((b, i) => `<button type="button" class="btn" data-id="${i}">${b.t}</button>`).join('')}</div>`;
    const pick = i => { if (done) return; done = true; $$('.tray .btn', ctx.inn).forEach(b => b.disabled = +b.dataset.id !== i); if (i === s.ok) ctx.right(s.yes, $('.tray', ctx.inn)); else if (ctx.isQ) ctx.wrong({ did: `You tapped ${s.chart.bars[i].t}.`, why: s.trap, fix: s.fix }); else { done = false; $$('.tray .btn', ctx.inn).forEach(b => b.disabled = false); G.snd('no'); G.setFb(ctx, 'no', s.fix); } };
    $$('.tray .btn', ctx.inn).forEach(b => b.onclick = () => pick(+b.dataset.id));
  };

  /* ---------- cross the flood: only stones that fit your aim hold you up ---------- */
  W.cross = (s, ctx) => {
    const st = ctx.sub || { c: 0, r: 0 };
    const show = () => {
      const q = s.trips[st.c], row = q.rows[st.r], r = G.rng(st.c * 31 + st.r * 7 + 5), order = r.shuffle(row.map((_, i) => i)); ctx.count(`Aim ${st.c + 1} of ${s.trips.length}`); ctx.turns(s.trips.reduce((a, t) => a + t.rows.length, 0));
      G.pic(ctx.stage, [{ a: q.who || 'you', x: 14 + st.r * 20, h: 74, arm: 'wave', d: 0 }, { a: 'flag', x: 88, h: 66, cap: q.aim, o: { col: '#FFC928' } }]);
      const w = h(`<div style="position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(#4FA3AB,#2B6C76);opacity:.85;border-radius:8px 8px 0 0"></div>`); ctx.stage.appendChild(w);
      ctx.inn.innerHTML = say(st.r === 0 ? q.say : `${q.who ? G.NAMES[q.who] + '’s' : 'Your'} aim is still **${q.aim.toLowerCase()}**. Which choice helps with that?`) + G.how('Tap the best choice.') + `<div class="opts two">${order.map(i => `<button type="button" class="opt" data-i="${i}" style="justify-content:center;text-align:center;border-radius:40px;background:#C8D8D3;min-height:76px">${row[i].t}</button>`).join('')}</div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const o = row[b.dataset.i]; if (o.ok) { b.classList.add('ok'); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); }); const p = $('.sp', ctx.stage); p.style.transition = 'left .5s'; p.style.left = 14 + (st.r + 1) * 20 + '%'; p.classList.add('hop'); G.snd('drop'); G.setFb(ctx, 'yes', o.fb); st.r++; if (st.r >= q.rows.length) { st.r = 0; st.c++; } ctx.save(st); if (st.c >= s.trips.length) ctx.right(null, b); else ctx.main(st.r === 0 ? 'Next aim' : 'Next choice', show); } else { ctx.slip(); b.classList.add('no'); b.disabled = true; b.style.opacity = .5; G.snd('splash'); const p = $('.sp', ctx.stage); p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop'); G.setFb(ctx, 'no', o.fb); } });
    };
    if (st.c >= s.trips.length) { st.c = 0; st.r = 0; } show();
  };

  /* ---------- fund it: mix sources of finance to reach a target ---------- */
  W.fund = (s, ctx) => {
    const st = ctx.sub || { on: {} };
    const draw = () => {
      const on = s.sources.filter(q => st.on[q.id]), got = on.reduce((a, q) => a + q.v, 0);
      G.pic(ctx.stage, [{ a: s.art, x: 26, h: 66, cap: `${gbp(s.need)} needed` }, { a: 'jar', x: 72, h: 62, o: { l: got / s.need, id: 'fd' }, cap: `${gbp(got)} so far` }]); ctx.turns(4); $$('.sp .im', ctx.stage).forEach(e => e.style.animation = 'none');
      ctx.inn.innerHTML = say(s.say) + `<div class="opts two">${s.sources.map(q => `<button type="button" class="opt ${st.on[q.id] ? 'ok' : ''}" data-i="${q.id}" aria-pressed="${!!st.on[q.id]}" style="flex-direction:column;align-items:flex-start;gap:1px;padding:9px 12px;min-height:50px;font-size:17px"><span><b>${q.t}</b></span><span>${gbp(q.v)}</span></button>`).join('')}</div>`;
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const id = b.dataset.i; st.on[id] = !st.on[id]; ctx.save(st); G.snd('coin'); draw(); const q = s.sources.find(x => x.id === id); if (st.on[id]) G.setFb(ctx, 'hint', `**${q.t}:** ${q.give}`); });
      ctx.main('Check my choices', () => { if (got < s.need) { ctx.slip(); G.snd('no'); return G.setFb(ctx, 'hint', `That isn’t enough money. You still need another ${gbp(s.need - got)}.`); } const bad = s.rules.find(q => !q.ok(st.on)); if (bad) { ctx.slip(); G.snd('no'); return G.setFb(ctx, 'no', bad.say); } $$('.opt', ctx.inn).forEach(b => b.disabled = true); ctx.right(s.yes(on, got), $('.opts', ctx.inn)); });
    };
    draw();
  };

  /* ---------- run it: choices that move labelled meters ---------- */
  W.sim = (s, ctx) => {
    const fresh = () => ({ i: 0, m: Object.fromEntries(s.meters.map(m => [m.id, m.start])) }); const st = ctx.sub || fresh();
    const show1 = (m, val) => m.unit === '£' ? gbp(val) : `${val}${m.unit || ''}`;
    const bar = () => `<div class="meters" style="display:grid;gap:7px;grid-template-columns:repeat(${s.meters.length > 3 ? 2 : s.meters.length},minmax(0,1fr))">${s.meters.map(m => `<div style="background:#fff;border-radius:13px;box-shadow:inset 0 0 0 3px var(--line);padding:6px 9px"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:15px;gap:5px"><span>${m.t}</span><span>${show1(m, st.m[m.id])}</span></div><div style="height:10px;border-radius:6px;background:var(--wet);margin-top:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.max(3, Math.min(100, st.m[m.id] / m.max * 100))}%;background:${st.m[m.id] <= (m.low === undefined ? -1 : m.low) ? 'var(--loss)' : m.col || 'var(--cash)'};border-radius:6px;transition:width .5s"></i></div></div>`).join('')}</div>`;
    const next = () => {
      if (st.i >= s.events.length) return end();
      const e = s.events[st.i]; ctx.count(`${s.unit || 'Day'} ${st.i + 1} of ${s.events.length}`); G.pic(ctx.stage, e.pic || [{ a: e.who, x: 50, h: 92, m: e.m, say: e.ask }]);
      const ord = G.rng(st.i * 17 + 3).shuffle(e.opts.map((_, i) => i));
      ctx.inn.innerHTML = bar() + say(e.say) + `<div class="opts">${ord.map(i => `<button type="button" class="opt" data-i="${i}">${T(e.opts[i].t)}</button>`).join('')}</div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const o = e.opts[b.dataset.i]; Object.keys(o.d || {}).forEach(k => { const m = s.meters.find(x => x.id === k); st.m[k] = Math.max(m.min === undefined ? 0 : m.min, Math.min(m.max, st.m[k] + o.d[k])); }); st.i++; ctx.save(st); G.snd(o.good === false ? 'no' : 'coin'); ctx.inn.innerHTML = bar() + `<div class="opt sel" style="pointer-events:none">${T(o.t)}</div>`; if (o.pic) G.pic(ctx.stage, o.pic); G.setFb(ctx, o.good === false ? 'no' : 'yes', o.fb); ctx.main(st.i < s.events.length ? 'Next' : 'See how you did', next); });
    };
    const end = () => { const win = s.win(st.m); G.pic(ctx.stage, [{ a: 'cat', x: 50, h: 92, m: win ? 'happy' : 'sad', arm: win ? 'cheer' : null, say: win ? s.cheer || 'We did it!' : 'Not this time.' }]); ctx.inn.innerHTML = bar() + say(win ? s.end : s.lose); if (win) ctx.right(null, $('.meters', ctx.inn)); else ctx.main('Try again', () => { Object.assign(st, fresh()); ctx.save(st); next(); }); };
    if (st.i === 0 && s.say && !st.go) { G.pic(ctx.stage, s.pic); ctx.inn.innerHTML = bar() + say(s.say); ctx.main('Start', () => { st.go = 1; ctx.save(st); next(); }); } else next();
  };
})();
