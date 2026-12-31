/* More hands-on games, shared by lots of topics. Each one is won by using the idea. */
(function () {
  const G = window.G, W = G.W, T = G.T, h = G.h, $ = G.$, $$ = G.$$, gbp = G.gbp, say = G.sayHTML, { line, text, halo } = G.svgkit;
  const slate = s => `<div class="slate sum">${T(s)}</div>`;
  const TURN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11a7 7 0 1 1 2.2 6M5 20v-4.2h4.2"/></svg>';
  /* just the head of a character, for small cards */
  const face = (who, mood) => G.art(who, { mood: mood || 'ok' }).replace(/viewBox="[^"]+" width="[^"]+" height="[^"]+"/, 'viewBox="32 0 136 128" width="42" height="40"');
  G.face = face;
  /* a row of customers and what each one wants. mark[i]: true happy, false not */
  const folk = (list, mark) => `<div class="folks">${list.map((q, i) => { const m = mark ? mark[i] : undefined; return `<div class="folk${m === true ? ' yes' : m === false ? ' nah' : ''}">${face(q.who, m === true ? 'happy' : m === false ? 'sad' : 'ok')}<span>${T(q.t)}</span>${m === undefined ? '' : `<b>${m ? '✓' : '✗'}</b>`}</div>`; }).join('')}</div>`;
  G.folkHTML = folk;
  /* shows results one at a time, then calls done */
  const reveal = (ctx, n, show, done) => { if (G.calm()) { show(n); return done(); } let i = 0; const go = () => { if (!ctx.inn.isConnected) return; i++; show(i); G.snd('pop'); if (i < n) setTimeout(go, 330); else setTimeout(() => ctx.inn.isConnected && done(), 260); }; setTimeout(go, 200); };

  /* ---------- mix the parts until enough customers are happy ----------
     slots:[{id,t,opts:[{id,t}]}], start:{}, people:[{who,t,ok(on),no}], need, art(on), read(on), rule(on)->message, btn, yes */
  W.mixer = (s0, ctx) => {
    const st = ctx.sub || { on: Object.assign({}, s0.start), n: 0 }, RS = s0.rounds; let busy = false, s = s0;
    /* rounds: the same shop, then new customers who want something else */
    const use = () => { if (RS) { st.k = Math.min(st.k || 0, RS.length - 1); s = Object.assign({}, s0, RS[st.k]); ctx.count(`${st.k + 1} of ${RS.length}`); } }; use();
    /* sent: the picture shows what happened after each try */
    const pic = mark => { if (s.draw) G.chartOn(ctx.stage, () => s.draw(ctx.stage, st.on, mark)); else G.pic(ctx.stage, s.art(st.on, mark)); };
    const draw = mark => {
      pic(mark); if (st.n || st.t) $$('.sp .im', ctx.stage).forEach(e => { e.style.animation = 'none'; });
      ctx.inn.innerHTML = (st.n ? '' : say(s.say)) + (s.people ? folk(s.people, mark) : '') + `<div class="mix${s.slots.length > 3 ? ' two' : ''}">${s.slots.map(q => { const o = q.opts.find(x => x.id === st.on[q.id]); return `<button type="button" class="mixrow" data-s="${q.id}" aria-label="${q.t}: ${G.plain(o.t)}. Tap to change."><span class="mt">${q.t}</span><span class="mv">${G.TF(o.t)}</span><span class="mi">${TURN}</span></button>`; }).join('')}</div>` + (s.read ? `<div class="data">${s.read(st.on).map(T).join('')}</div>` : '');
      $$('.mixrow', ctx.inn).forEach(b => b.onclick = () => { if (busy) return; const q = s.slots.find(x => x.id === b.dataset.s), i = q.opts.findIndex(o => o.id === st.on[q.id]); st.on[q.id] = q.opts[(i + 1) % q.opts.length].id; st.t = 1; ctx.save(st); G.snd('tick'); draw(); const f = $(`.mixrow[data-s="${q.id}"]`, ctx.inn); if (f) { f.focus({ preventScroll: true }); f.classList.add('bump'); } });
      ctx.main(s.btn || 'Open up', test);
    };
    const clear = () => { const m = $('.mix', ctx.inn), p = $('.say', ctx.inn); if (m) m.remove(); if (p) p.remove(); };
    const won = el => { const yes = typeof s.yes === 'function' ? s.yes(st.on) : s.yes; clear(); if (!RS || st.k >= RS.length - 1) return ctx.right(yes, el()); G.snd('ok'); G.setFb(ctx, 'yes', yes); ctx.main(s0.next || 'New customers', () => { st.k++; st.n = 0; ctx.save(st); use(); draw(); }); };
    const test = () => {
      if (busy) return; const bad = s.rule && s.rule(st.on); if (s.sent) pic(1); if (bad) { G.snd('no'); st.n++; ctx.save(st); const p = $('.say', ctx.inn); if (p) p.remove(); return G.setFb(ctx, 'no', bad); }
      st.n++; ctx.save(st);
      if (!s.people) { G.snd('ok'); return won(() => ctx.inn.firstElementChild); }
      const res = s.people.map(q => !!q.ok(st.on)), good = res.filter(Boolean).length; busy = true; ctx.main(s.btn || 'Open up', null, true);
      reveal(ctx, res.length, i => draw(res.slice(0, i)), () => {
        busy = false;
        if (good >= s.need) return won(() => $('.folks', ctx.inn));
        G.snd('no'); const q = s.people[res.indexOf(false)]; G.setFb(ctx, 'no', `**${good} of ${res.length} people ${good === 1 ? 'is' : 'are'} happy.** You need ${s.need}. ${typeof q.no === 'function' ? q.no(st.on) : q.no}`); ctx.main(s.again || 'Try again', test);
      });
    };
    draw();
  };

  /* ---------- how big a risk will you take? ----------
     cash, goal, days:[{c: chance of rain out of 10, t}], sizes:[0,20,40] */
  W.luck = (s, ctx) => {
    const base = ctx.r.int(1, 999999), st = ctx.sub || { i: 0, cash: s.cash, run: 0 }, D = s.days, sizes = s.sizes || [0, 20, 40];
    /* likely days usually come good, so careful choices nearly always pay off */
    const weather = () => { const good = D.map((d, i) => d.c >= 7 ? i : -1).filter(i => i >= 0); for (let k = 0; k < 400; k++) { const r = G.rng(base + st.run * 101 + k * 13), w = D.map(d => r.f() < d.c / 10); if (good.filter(i => w[i]).length >= good.length - 1 && D.every((d, i) => d.c > 3 || !w[i])) return w; } return D.map(d => d.c >= 7); };
    const drops = c => `<div class="drops" role="img" aria-label="${c} in 10 chance of rain">${Array.from({ length: 10 }, (_, i) => `<svg viewBox="0 0 20 26" width="20" height="26"><path d="M10 1C15 9 19 13 19 17a9 8.5 0 0 1-18 0C1 13 5 9 10 1Z" fill="${i < c ? 'var(--c-2f7de1)' : 'var(--card)'}" stroke="var(--c-1c4f96)" stroke-width="2"/></svg>`).join('')}</div>`;
    const day = () => {
      if (!st.on) { ctx.count(''); G.pic(ctx.stage, [{ a: 'you', x: 24, h: 84 }, { a: 'cloud', x: 72, h: 46, y: 34 }]); ctx.inn.innerHTML = say(`You have ${gbp(s.cash)}. Each day, choose how much to risk. If it rains, you **win** that much. If it stays dry, you **lose** it.`) + say(`To win, finish day ${D.length} with **${gbp(s.goal)} or more**.`); ctx.main('Start day 1', () => { st.on = 1; ctx.save(st); day(); }); return; }
      const d = D[st.i]; ctx.count(`Day ${st.i + 1} of ${D.length}`); G.pic(ctx.stage, [{ a: 'you', x: 24, h: 84 }, { a: d.c >= 5 ? 'cloud' : 'sun', x: 72, h: 46, y: 34 }]);
      ctx.inn.innerHTML = `<div class="data">${T(`{c:${gbp(st.cash)}|your money}`)}${T(`{i:${d.c} in 10|chance of rain}`)}</div>` + drops(d.c) + say(d.t || 'How much do you risk today?') + G.how('If it rains, you win that much. If it’s dry, you lose it. Tap one.') + `<div class="opts three">${sizes.map((z, i) => `<button type="button" class="opt" data-i="${i}" style="flex-direction:column;text-align:center;gap:3px;padding:9px 4px;font-size:17px"><span>${['No risk', 'Small risk', 'Big risk'][i]}</span>${G.TF(z ? `{l:${gbp(z)}|to risk}` : '{q:£0|to risk}')}</button>`).join('')}</div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => go(d, sizes[+b.dataset.i]));
    };
    const go = (d, z) => {
      const rain = weather()[st.i], was = st.cash; st.cash += rain ? z : -z; st.i++; ctx.save(st); G.snd(rain ? 'pour' : 'tick');
      G.pic(ctx.stage, [{ a: rain ? 'cloud' : 'sun', x: 26, h: 46, y: 32, cap: rain ? 'It rained' : 'It stayed dry' }, z && rain ? { a: 'crowd', x: 70, h: 46 } : { a: 'you', x: 70, h: 84, m: z ? 'sad' : 'ok' }]);
      ctx.inn.innerHTML = slate(z ? `{c:${gbp(was)}|you had} ${rain ? '+' : '−'} {${rain ? 'g' : 'l'}:${gbp(z)}|${rain ? 'you won' : 'you lost'}} = {c:${gbp(st.cash)}|you have now}` : `{c:${gbp(st.cash)}|you have now, no change}`);
      G.setFb(ctx, z && !rain ? 'no' : 'yes', z ? rain ? `It rained, so people bought umbrellas. That’s your **reward**.` : `It stayed dry, so nobody bought an umbrella. That’s the **risk** you took.` : rain ? 'It rained, but you didn’t risk any money. So you didn’t win any.' : 'It stayed dry. You didn’t risk any money, so you didn’t lose any.');
      ctx.main(st.i < D.length ? 'Next day' : 'See how you did', st.i < D.length ? day : end);
    };
    const end = () => {
      const win = st.cash >= s.goal; G.pic(ctx.stage, [{ a: 'cat', x: 50, h: 92, m: win ? 'happy' : 'sly', arm: win ? 'cheer' : null, say: win ? 'We did it!' : 'Not this time.' }]);
      ctx.inn.innerHTML = slate(`{c:${gbp(s.cash)}|at the start} → {c:${gbp(st.cash)}|at the end}`) + say(win ? s.yes : `You needed ${gbp(s.goal)}. Risk **more** when rain is likely (8 or 9 in 10). Risk **£0** when it isn’t.`);
      if (win) ctx.right(null, $('.slate', ctx.inn)); else ctx.main('Try again', () => { st.i = 0; st.cash = s.cash; st.run++; ctx.save(st); day(); });
    };
    if (st.i >= D.length) { st.i = 0; st.cash = s.cash; } day();
  };

  /* ---------- you against a rival ----------
     feats:[{id,t}], you:{id:n}, them:{id:n}, pts, rival, name, people:[{who,c:id}], need */
  W.duel = (s, ctx) => {
    const st = ctx.sub || { add: {}, n: 0 }, MAX = 5; let busy = false;
    const lv = id => s.you[id] + (st.add[id] || 0), left = () => s.pts - Object.values(st.add).reduce((a, b) => a + b, 0);
    const dots = (n, extra, them) => `<span class="dots">${Array.from({ length: MAX }, (_, i) => `<i class="${i < n ? (them ? 'th' : i >= n - extra ? 'nw' : 'me') : ''}"></i>`).join('')}</span>`;
    const crowd = mark => G.pic(ctx.stage, s.people.map((q, i) => { const m = mark && mark[i]; return { a: q.who, h: 74, m: m === true ? 'happy' : 'ok', arm: m === true ? 'cheer' : null, cap: m === undefined || !mark ? q.cap || s.feats.find(f => f.id === q.c).t : m ? '✓ You' : `✗ ${s.name}`, d: 0 }; }));
    const draw = mark => {
      crowd(mark); if (st.n || st.t) $$('.sp .im', ctx.stage).forEach(e => { e.style.animation = 'none'; });
      ctx.inn.innerHTML = say(s.say) + `<div class="duel"><div class="dr hd"><span class="lf">${left()} dot${left() === 1 ? '' : 's'} left</span><b>You</b><span></span><b>${s.name}</b></div>${s.feats.map(f => `<div class="dr"><span class="ft">${f.t}</span>${dots(lv(f.id), st.add[f.id] || 0)}<span class="pm"><button type="button" data-f="${f.id}" data-d="-1" aria-label="Less ${f.t}" ${st.add[f.id] ? '' : 'disabled'}>−</button><button type="button" data-f="${f.id}" data-d="1" aria-label="More ${f.t}" ${left() > 0 && lv(f.id) < MAX ? '' : 'disabled'}>+</button></span>${dots(s.them[f.id], 0, true)}</div>`).join('')}</div>`;
      $$('.pm button', ctx.inn).forEach(b => b.onclick = () => { if (busy) return; st.add[b.dataset.f] = (st.add[b.dataset.f] || 0) + +b.dataset.d; st.t = 1; ctx.save(st); G.snd('tick'); draw(); });
      ctx.main(s.btn || 'Open the stalls', test);
    };
    const test = () => {
      if (busy) return; if (left() > 0) { G.snd('no'); return G.setFb(ctx, 'hint', `You still have ${left()} dot${left() === 1 ? '' : 's'} to add. Tap **+**.`); }
      st.n++; ctx.save(st); const res = s.people.map(q => lv(q.c) > s.them[q.c]), good = res.filter(Boolean).length; busy = true; ctx.main(s.btn || 'Open the stalls', null, true);
      reveal(ctx, res.length, i => crowd(res.map((x, k) => k < i ? x : undefined)), () => {
        busy = false; if (good >= s.need) { $$('.pm button', ctx.inn).forEach(b => { b.disabled = true; }); return ctx.right(s.yes, $('.duel', ctx.inn)); }
        G.snd('no'); G.setFb(ctx, 'no', `**${good} of the ${res.length} ${s.word || 'customers'} chose you.** You need ${s.need}. ${s.hint}`); ctx.main('Try again', test);
      });
    };
    draw();
  };

  /* ---------- a market map: two axes, rivals, customers and a gap ----------
     x:[left,right], y:[bottom,top], rivals:[{t,x,y}] in 0..100, buyers:[[x,y]…]
     mode 'place': rounds of {t,say,x,y,why}  mode 'gap': tap spots {t,x,y,ok,fb}  mode 'open': pick any spot, need n buyers */
  const mapDraw = (stage, o) => {
    let box = $('.chartbox', stage); if (!box) { stage.innerHTML = '<div class="chartbox mapbox"></div>'; box = $('.chartbox', stage); }
    const w = Math.max(240, box.clientWidth - 12), H = Math.max(110, box.clientHeight - 12), fs = H < 200 ? 13 : 15, X = v => 10 + (w - 20) * v / 100, Y = v => H - fs - 8 - (H - fs * 2 - 16) * v / 100;
    let g = '';
    if (o.hot) [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { const x0 = X(a * 50), y0 = Y(b * 50 + 50); g += `<rect x="${x0 + 3}" y="${y0 + 3}" width="${X(50) - X(0) - 6}" height="${Y(0) - Y(50) - 6}" rx="12" fill="var(--c-eaf5f2)" class="q" data-q="${a}${b}"/>`; });
    if (o.ring) g += `<circle cx="${X(o.ring[0])}" cy="${Y(o.ring[1])}" r="${o.ring[2] || 30}" fill="var(--c-fff0b8)" stroke="var(--c-e0a114)" stroke-width="3" stroke-dasharray="7 6"/>`;
    g += line(X(50), Y(0), X(50), Y(100), 'var(--c-7e9aa0)', 3) + line(X(0), Y(50), X(100), Y(50), 'var(--c-7e9aa0)', 3);
    (o.buyers || []).forEach((b, i) => { const mine = o.mine && o.mine[i]; g += `<circle cx="${X(b[0])}" cy="${Y(b[1])}" r="${mine ? 6.5 : 5}" fill="${mine ? 'var(--c-1e9e77)' : 'var(--c-8fb4bd)'}" ${mine ? 'stroke="var(--c-0f5f47)" stroke-width="2"' : ''}/>`; });
    const pin = (p, col, me) => { const x = X(p.x), y = Y(p.y), t = p.t || ''; const an = p.x > 78 ? 'end' : p.x < 22 ? 'start' : 'middle'; return `<circle cx="${x}" cy="${y}" r="${me ? 12 : 10}" fill="${col}" stroke="var(--card)" stroke-width="3"/>` + halo(x + (an === 'end' ? 10 : an === 'start' ? -10 : 0), y - 16, t, col, fs, an); };
    (o.rivals || []).forEach(p => { g += pin(p, p.col || 'var(--c-8f2645)'); }); if (o.me) g += pin(o.me, 'var(--c-0b7285)', true);
    (o.spots || []).forEach(p => { g += `<g class="spot" data-id="${p.t}"><circle cx="${X(p.x)}" cy="${Y(p.y)}" r="17" fill="var(--card)" stroke="${G.CINK}" stroke-width="3.5"/>${text(X(p.x), Y(p.y) + 6, p.t, G.CINK, 17, 'middle', 'font-weight="800"')}</g>`; });
    const lab = (x, y, s, a) => halo(x, y, s, G.CINK, fs, a);
    g += lab(X(50), fs + 1, `▲ ${o.y[1]}`, 'middle') + lab(X(50), H - 3, `▼ ${o.y[0]}`, 'middle') + lab(X(0), Y(50) - 7, `◀ ${o.x[0]}`, 'start') + lab(X(100), Y(50) - 7, `${o.x[1]} ▶`, 'end');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-weight="700" role="img" aria-label="Market map from ${o.x[0]} to ${o.x[1]}, and ${o.y[0]} to ${o.y[1]}">${g}</svg>`;
    return { box, inv: (px, py) => [Math.max(3, Math.min(97, (px - 10) / (w - 20) * 100)), Math.max(3, Math.min(97, (H - fs - 8 - py) / (H - fs * 2 - 16) * 100))] };
  };
  G.mapDraw = mapDraw;
  W.map = (s, ctx) => {
    const st = ctx.sub || { i: 0, m: 0 }; ctx.panel.parentNode.classList.add('charty'); const base = { x: s.x, y: s.y };
    if (s.mode === 'place') {
      const R = s.rounds, show = () => {
        const q = R[st.i], low = t => t.charAt(0).toLowerCase() + t.slice(1), names = { '00': `${s.x[0]} and ${low(s.y[0])}`, 10: `${s.x[1]} and ${low(s.y[0])}`, '01': `${s.x[0]} and ${low(s.y[1])}`, 11: `${s.x[1]} and ${low(s.y[1])}` }, want = `${q.x > 50 ? 1 : 0}${q.y > 50 ? 1 : 0}`;
        ctx.count(`${st.i + 1} of ${R.length}`); let done = false;
        const paint = () => { mapDraw(ctx.stage, Object.assign({ hot: true, rivals: R.slice(0, st.i + (done ? 1 : 0)) }, base)); $$('.q', ctx.stage).forEach(e => e.addEventListener('click', () => pickQ(e.dataset.q))); }; G.chartOn(ctx.stage, paint);
        ctx.inn.innerHTML = say(q.say) + `<div class="opts two">${['01', '11', '00', '10'].map(k => `<button type="button" class="opt" data-q="${k}" style="justify-content:center;text-align:center;font-size:17px;padding:8px 8px">${names[k]}</button>`).join('')}</div>`; ctx.main(null);
        const pickQ = k => { if (done) return; const b = $(`.opt[data-q="${k}"]`, ctx.inn); if (k !== want) { st.m++; ctx.save(st); if (b) { b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 420); } G.snd('no'); if (ctx.isQ && st.m > 1) return ctx.wrong({ did: `You put ${q.t} in “${names[k]}”.`, why: 'There are two things to check at once.', fix: `Check one line at a time. ${q.why}` }); return G.setFb(ctx, 'hint', q.why); }
          done = true; if (b) b.classList.add('ok'); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; }); paint(); G.snd('ok'); st.i++; ctx.save(st); if (st.i >= R.length) { ctx.count(''); return ctx.right(s.yes, b); } G.setFb(ctx, 'yes', q.yes || q.why); ctx.main('Next one', show); };
        $$('.opt', ctx.inn).forEach(b => b.onclick = () => pickQ(b.dataset.q));
      }; if (st.i >= R.length) st.i = 0; return show();
    }
    if (s.mode === 'gap') {
      const paint = () => { mapDraw(ctx.stage, Object.assign({ rivals: s.rivals, buyers: s.buyers, spots: s.spots }, base)); $$('.spot', ctx.stage).forEach(e => e.addEventListener('click', () => tap(e.dataset.id))); }; G.chartOn(ctx.stage, paint);
      ctx.inn.innerHTML = say(s.say) + `<div class="tray">${s.spots.map(p => `<button type="button" class="card" data-id="${p.t}" style="min-width:60px;justify-content:center">${p.t}</button>`).join('')}</div>`; ctx.main(null); let over = false;
      const tap = id => { if (over) return; const p = s.spots.find(q => q.t === id), b = $(`.card[data-id="${id}"]`, ctx.inn); if (p.ok) { over = true; $$('.card', ctx.inn).forEach(x => { x.disabled = true; if (x !== b) x.style.opacity = .35; }); return ctx.right(s.yes, b); } if (ctx.isQ) { over = true; return ctx.wrong({ did: `You picked ${id}.`, why: p.why, fix: p.fb }); } G.snd('no'); if (b) G.jolt(b); G.setFb(ctx, 'hint', p.fb); };
      $$('.card', ctx.inn).forEach(b => b.onclick = () => tap(b.dataset.id)); return;
    }
    /* open: put your stall anywhere. Each customer walks to the nearest stall, if one is near enough */
    const REACH = s.reach || 26, near = (b, p) => Math.hypot(b[0] - p.x, b[1] - p.y), mineOf = me => s.buyers.map(b => { const d = near(b, me); return d <= REACH && s.rivals.every(q => near(b, q) > d); }); let mine = null, map;
    const count = () => mineOf(st.me).filter(Boolean).length;
    const paint = () => { map = mapDraw(ctx.stage, Object.assign({ rivals: s.rivals, buyers: s.buyers, me: st.me ? { t: 'You', x: st.me.x, y: st.me.y } : null, mine }, base)); $('svg', map.box).style.touchAction = 'none'; $('svg', map.box).addEventListener('pointerdown', put); $('svg', map.box).addEventListener('pointermove', e => { if (e.buttons) put(e); }); };
    const put = e => { if (ctx.over) return; const r = $('svg', map.box).getBoundingClientRect(), v = map.inv(e.clientX - r.left, e.clientY - r.top); st.me = { x: Math.round(v[0]), y: Math.round(v[1]) }; mine = null; ctx.save(st); paint(); ctx.main('Open here', test); };
    const test = () => { if (!st.me) return; mine = mineOf(st.me); paint(); const n = count(), close = Math.min(...s.rivals.map(q => near([st.me.x, st.me.y], q))); st.n = (st.n || 0) + 1; ctx.save(st);
      ctx.inn.innerHTML = say(s.say) + `<div class="data">${T(`{q:${n}|customers chose you}`)}${T(`{q:${s.need}|customers you need}`)}</div>`;
      if (n >= s.need) { ctx.over = true; return ctx.right(s.yes, $('.data', ctx.inn)); }
      G.snd('no'); G.setFb(ctx, 'no', close < 22 ? 'You’re very close to a rival, so you share the same customers. Look for more **space**.' : s.buyers.filter(b => near(b, st.me) <= REACH).length < 6 ? 'There’s space here, but hardly any **customers** want this. An empty spot isn’t always a good gap.' : 'Good area. Move a little closer to the biggest crowd.'); ctx.main('Move and try again', () => { ctx.inn.innerHTML = say('Tap the map to move your stall.'); ctx.main('Open here', test); }); };
    G.chartOn(ctx.stage, paint); ctx.inn.innerHTML = say(s.say); ctx.main('Open here', test, !st.me); ctx._open = { mineOf, put: me => { st.me = me; mine = null; ctx.save(st); paint(); ctx.main('Open here', test); } };
  };

  /* ---------- pick a set of things inside a limit ----------
     items:[{id,t,s,d:{money:10},give}], caps:[{id,t,max,k,unit}], mins:[{id,t,min,no}], rules:[{ok(on),say}], art, btn, yes
     You get 3 tries, then you start again, so it can't be won by tapping without thinking. */
  W.pick = (s, ctx) => {
    const st = ctx.sub || { on: {}, last: null }, TRY = 3, show1 = (c, n) => c.unit === '£' ? gbp(n) : `${n} ${n === 1 ? c.unit.replace(/s$/, '') : c.unit}`;
    const used = c => s.items.filter(q => st.on[q.id]).reduce((a, q) => a + ((q.d || {})[c.id] || 0), 0);
    const goals = () => (s.mins || []).map(c => T(`{${used(c) >= c.min ? 'g' : 'q'}:${Math.max(0, Math.min(c.min, used(c)))} of ${c.min}|${c.t}}`)).join('');
    const draw = () => {
      ctx.count(`Try ${Math.min(TRY, (st.f || 0) + 1)} of ${TRY}`); G.pic(ctx.stage, typeof s.art === 'function' ? s.art(st.on) : s.art || s.pic); if (st.last) $$('.sp .im', ctx.stage).forEach(e => { e.style.animation = 'none'; });
      ctx.inn.innerHTML = say(s.say) + (s.caps ? `<div class="data">${s.caps.map(c => T(`{${used(c) > c.max ? 'l' : c.k || 'c'}:${show1(c, c.max - used(c)).replace('-', '−')}|${c.t}}`)).join('')}${goals()}</div>` : '') + `<div class="opts two">${s.items.map(q => `<button type="button" class="opt pk ${st.on[q.id] ? 'ok' : ''}" data-i="${q.id}" aria-pressed="${!!st.on[q.id]}"><b>${G.TF(q.t)}</b>${q.s ? `<span>${G.TF(q.s)}</span>` : s.caps && q.d ? `<span>${s.caps.map(c => show1(c, q.d[c.id] || 0)).join(', ')}</span>` : ''}</button>`).join('')}</div>`;
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const id = b.dataset.i, q = s.items.find(x => x.id === id); st.on[id] = !st.on[id]; st.last = id; ctx.save(st); G.snd('coin'); draw(); if (st.on[id] && q.give) G.setFb(ctx, 'hint', q.give); });
      ctx.main(s.btn || 'Go', () => {
        const no = t => {
          G.snd('no'); st.f = (st.f || 0) + 1; ctx.save(st); if (st.f < TRY) { ctx.count(`Try ${st.f + 1} of ${TRY}`); return G.setFb(ctx, 'no', t); }
          $$('.opt', ctx.inn).forEach(b => { b.disabled = true; }); G.setFb(ctx, 'no', `${t} That was your last try.`); ctx.main('Try again', () => { st.on = {}; st.last = null; st.f = 0; ctx.save(st); draw(); });
        };
        if (!Object.keys(st.on).some(k => st.on[k])) { G.snd('no'); return G.setFb(ctx, 'hint', 'Tap a box to choose it first.'); }
        const over = (s.caps || []).find(c => used(c) > c.max); if (over) { G.snd('no'); return G.setFb(ctx, 'no', `That’s ${show1(over, used(over) - over.max)} too much. Tap a green box to take it out.`); }
        const low = (s.mins || []).find(c => used(c) < c.min); if (low && s.rules.every(q => q.first !== 1 || q.ok(st.on))) return no(low.no);
        const bad = s.rules.find(q => !q.ok(st.on)); if (bad) return no(typeof bad.say === 'function' ? bad.say(st.on) : bad.say);
        $$('.opt', ctx.inn).forEach(b => { b.disabled = true; }); ctx.right(typeof s.yes === 'function' ? s.yes(st.on) : s.yes, $('.opts', ctx.inn));
      });
    };
    draw();
  };

  /* ---------- a map of the town: put each business in the right place ----------
     spots:[{id,t,a,x,y,rent,pass,near}], rounds:[{who,say,ok:id,no:{id:why},yes}], yes */
  const townDraw = (stage, s, o) => {
    let box = $('.chartbox', stage); if (!box) { stage.innerHTML = '<div class="chartbox mapbox"></div>'; box = $('.chartbox', stage); }
    const w = Math.max(240, box.clientWidth - 12), H = Math.max(110, box.clientHeight - 12), fs = H < 200 ? 13 : 15, X = v => w * v / 100, Y = v => H - H * v / 100, R = Math.max(19, Math.min(30, H / 9));
    const road = d => `<path d="${d}" fill="none" stroke="var(--c-b9cbb9)" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--card)" stroke-width="13" stroke-linecap="round"/>`;
    let g = `<rect width="${w}" height="${H}" rx="12" fill="var(--c-ddebd9)"/><path d="M${X(50)} ${H} Q${X(62)} ${Y(20)} ${X(80)} ${Y(24)} T${w} ${Y(42)} V${H - 12} Q${w} ${H} ${w - 12} ${H}Z" fill="var(--c-8ec2f7)"/>`;
    g += `<path d="M0 ${Y(92)} H${X(48)}" stroke="var(--c-6f868d)" stroke-width="7" stroke-dasharray="3 6"/>`;
    const at = Object.fromEntries(s.spots.map(q => [q.id, q])), l = s.spots; g += road(`M${X(l[0].x)} ${Y(l[0].y)} L${X(l[1].x)} ${Y(l[1].y)}`) + road(`M${X(l[0].x)} ${Y(l[0].y)} L${X(l[2].x)} ${Y(l[2].y)}`) + road(`M${X(l[2].x)} ${Y(l[2].y)} L${X(l[1].x)} ${Y(l[1].y)}`) + (l[3] ? road(`M${X(l[1].x)} ${Y(l[1].y)} L${X(l[3].x)} ${Y(l[3].y)}`) : '');
    [[34, 62], [42, 50], [30, 44], [48, 70], [8, 50], [86, 58], [52, 34], [40, 24]].forEach(([a, b], i) => { g += `<rect x="${X(a)}" y="${Y(b)}" width="${11 + i % 3 * 4}" height="${11 + i % 2 * 5}" rx="2" fill="${['var(--c-e9b9a2)', 'var(--c-c7b7dd)', 'var(--c-f0d49a)'][i % 3]}"/>`; });
    l.forEach(q => { const x = X(q.x), y = Y(q.y), on = o.at === q.id, own = (o.done || {})[q.id]; g += `<g class="spot" data-id="${q.id}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${R}" fill="${on ? 'var(--c-fff0b8)' : 'var(--card)'}" stroke="${on ? 'var(--c-e0a114)' : G.CINK}" stroke-width="${on ? 6 : 3.5}"/>${G.nest(q.a, {}, x - R * .7, y - R * .7, R * 1.4, R * 1.4)}${own ? G.nest(own, { mood: 'happy' }, x + R * .5, y - R * 1.5, R * 1.5, R * 1.7) : ''}${halo(x, y + R + fs, q.t, G.CINK, fs, 'middle')}</g>`; });
    box.innerHTML = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-weight="700" role="img" aria-label="Map of Mizzle with ${l.map(q => q.t).join(', ')}">${g}</svg>`; return at;
  };
  W.town = (s, ctx) => {
    const st = ctx.sub || { i: 0, at: null, done: {} }, R = s.rounds; ctx.panel.parentNode.classList.add('charty'); if (st.i >= R.length) Object.assign(st, { i: 0, at: null, done: {} }); let over = false;
    const paint = () => { townDraw(ctx.stage, s, st); $$('.spot', ctx.stage).forEach(e => e.addEventListener('click', () => look(e.dataset.id))); };
    const facts = () => { const q = s.spots.find(x => x.id === st.at); return q ? `<div class="data">${T(`{f:${gbp(q.rent)}|rent a month|Rent is a fixed cost. You pay it even if nobody comes in.}`)}${T(`{q:${q.pass} people|pass each hour}`)}</div>` + say(`**${q.t}.** ${q.near}`) : ''; };
    ctx.turns(4); const draw = () => { const q = R[st.i]; ctx.count(`${st.i + 1} of ${R.length}`); ctx.inn.innerHTML = say(q.say) + facts() + `<div class="opts two">${s.spots.map(p => `<button type="button" class="opt ${st.at === p.id ? 'sel' : ''}" data-id="${p.id}" style="justify-content:center;text-align:center;font-size:17px;padding:8px">${p.t}</button>`).join('')}</div>`; $$('.opt', ctx.inn).forEach(b => b.onclick = () => look(b.dataset.id)); ctx.main('Open here', test, !st.at); };
    const look = id => { if (over) return; st.at = id; ctx.save(st); G.snd('tick'); paint(); draw(); };
    const test = () => { const q = R[st.i]; if (st.at !== q.ok) { ctx.slip(); G.snd('no'); draw(); return G.setFb(ctx, 'no', q.no[st.at]); }
      over = true; st.done[q.ok] = q.who; paint(); G.snd('ok'); ctx.inn.innerHTML = facts(); st.i++; st.at = null; ctx.save(st);
      if (st.i >= R.length) { ctx.count(''); return ctx.right(`${q.yes} ${s.yes || ''}`, ctx.inn.firstElementChild); } G.setFb(ctx, 'yes', q.yes); ctx.main('Next one', () => { over = false; paint(); draw(); }); };
    G.chartOn(ctx.stage, paint); draw();
  };
})();
