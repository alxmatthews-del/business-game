/* Games for the outside world. inspect: walk round a room and judge each thing. news: read a headline and forecast what it does. */
(function () {
  const G = window.G, W = G.W, T = G.T, $ = G.$, $$ = G.$$, say = G.sayHTML;

  /* rooms:[{t, things:[{id,x,y,h,a,o,cap,q,bad,yes,no,after:{a,o,cap}}]}]
     x is across, y is up from the floor, both 0 to 100. q is what the thing is. yes / no is said after a right / wrong verdict. */
  W.inspect = (s, ctx) => {
    const st = ctx.sub || { r: 0, at: null, got: {} }, R = s.rooms; if (st.r >= R.length) Object.assign(st, { r: 0, at: null, got: {} }); ctx.panel.parentNode.classList.add('charty');
    const words = Object.assign({ ok: 'That’s allowed', bad: 'Breaks the law' }, s.words), room = () => R[st.r], left = () => room().things.filter(q => !st.got[q.id]).length;
    const scene = () => {
      const H = ctx.stage.clientHeight || 200;
      ctx.stage.innerHTML = `<div class="room">${room().things.map(q => { const done = st.got[q.id], z = done && q.after ? Object.assign({}, q, q.after) : q; return `<button type="button" class="thing ${st.at === q.id ? 'on' : ''} ${done ? 'done' : ''}" data-id="${q.id}" style="left:${q.x}%;bottom:${q.y}%" aria-label="${G.esc(z.cap)}">${G.art(z.a, z.o || {}).replace(/^<svg /, `<svg style="height:${Math.round(Math.max(40, Math.min(112, H * (q.h || 30) / 100)))}px;width:auto" `)}<span class="tcap">${z.cap}</span>${done ? `<i class="tick">${G.ICON.tick}</i>` : ''}</button>`; }).join('')}</div>`;
      $$('.thing', ctx.stage).forEach(b => { b.onclick = () => look(b.dataset.id); });
    };
    const idle = () => { ctx.count(`${left()} to check`); ctx.inn.innerHTML = say(left() < room().things.length ? 'Tap the next thing to check.' : room().say || s.say); ctx.main(null); };
    const look = id => { const q = room().things.find(x => x.id === id); if (st.got[id]) return; st.at = id; ctx.save(st); G.snd('tick'); scene();
      ctx.inn.innerHTML = say(q.q) + `<div class="opts two"><button type="button" class="opt" data-v="0" style="justify-content:center;text-align:center">${words.ok}</button><button type="button" class="opt" data-v="1" style="justify-content:center;text-align:center">${words.bad}</button></div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { if (!!+b.dataset.v !== !!q.bad) { ctx.slip(); G.snd('no'); b.disabled = true; b.classList.add('dim'); return G.setFb(ctx, 'no', q.no); }
        st.got[id] = 1; st.at = null; st.any = 1; ctx.save(st); G.snd(q.bad ? 'drop' : 'ok'); scene(); ctx.count(left() ? `${left()} to check` : ''); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; x.classList.add(x === b ? 'ok' : 'dim'); });
        if (left()) { G.setFb(ctx, 'yes', q.yes); return ctx.main('Check the next one', idle); }
        if (st.r < R.length - 1) { G.setFb(ctx, 'yes', q.yes); return ctx.main(R[st.r + 1].go || 'Next room', () => { st.r++; st.at = null; ctx.save(st); scene(); idle(); }); }
        ctx.right(q.yes + (s.yes ? ' ' + s.yes : ''), ctx.inn.firstElementChild); }); };
    ctx.turns(R.reduce((a, q) => a + q.things.length, 0)); G.chartOn(ctx.stage, scene); if (st.at && !st.got[st.at]) look(st.at); else idle();
  };

  /* rounds:[{t:'headline', set:{sales:-1, costs:0}, no:{sales:'why', costs:'why'}, yes}], dials:[{id,t}] */
  W.news = (s, ctx) => {
    let D = s.dials || [{ id: 'sales', t: 'Your sales' }, { id: 'costs', t: 'Your costs' }]; const D0 = D, st = ctx.sub || { i: 0, on: {} }, R = s.rounds; if (st.i >= R.length) Object.assign(st, { i: 0, on: {} });
    const V = [[-1, 'Go down', 'M12 4v14m-6-6 6 6 6-6'], [0, 'Same', 'M4 12h16'], [1, 'Go up', 'M12 20V6m-6 6 6-6 6 6']];
    const draw = () => { const q = R[st.i]; D = q.dials || D0; ctx.count(`${st.i + 1} of ${R.length}`); G.pic(ctx.stage, [{ a: 'paper', o: { t: q.t }, h: 84 }]);
      ctx.inn.innerHTML = say(st.i ? s.ask || 'What happens to your sales and costs? Choose one for each.' : s.say) + D.map(d => `<div class="dial" data-d="${d.id}"><b>${d.t}</b><div class="dials">${V.map(v => `<button type="button" class="opt ${st.on[d.id] === v[0] ? 'sel' : ''}" data-v="${v[0]}" aria-pressed="${st.on[d.id] === v[0]}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${v[2]}"/></svg><span>${d.l ? d.l[v[0] + 1] : v[1]}</span></button>`).join('')}</div></div>`).join('');
      $$('.dial .opt', ctx.inn).forEach(b => b.onclick = () => { const id = b.closest('.dial').dataset.d; st.on[id] = +b.dataset.v; ctx.save(st); G.snd('tick'); const f = $('.fb', ctx.inn); if (f) f.remove(); $$('.opt', b.parentNode).forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); go(); }); go(); };
    const go = () => ctx.main('Check it', test, D.some(d => st.on[d.id] === undefined));
    const test = () => { const q = R[st.i], bad = D.find(d => st.on[d.id] !== q.set[d.id]); if (bad) { ctx.slip(); G.snd('no'); G.jolt($(`.dial[data-d="${bad.id}"]`, ctx.inn)); return G.setFb(ctx, 'no', `**${bad.t}:** ${q.no[bad.id]}`); }
      G.snd('ok'); $$('.dial .opt', ctx.inn).forEach(b => { b.disabled = true; if (b.classList.contains('sel')) b.classList.add('ok'); else b.classList.add('dim'); }); st.i++; st.on = {}; ctx.save(st);
      if (st.i >= R.length) { ctx.count(''); return ctx.right(q.yes + (s.yes ? ' ' + s.yes : ''), $('.dial', ctx.inn)); } G.setFb(ctx, 'yes', q.yes); ctx.main('Next headline', draw); };
    ctx.turns(R.length * 2); draw();
  };
})();
