/* Money and people. G.splitDraw: where the money from sales goes. G.orgDraw: who is in charge of who.
   W.invest: compare average rates of return. W.claims: does the chart really show that? */
(function () {
  const G = window.G, W = G.W, T = G.T, $ = G.$, $$ = G.$$, say = G.sayHTML, gbp = G.gbp, num = G.num, M = G.M, INK = G.CINK, { line, text } = G.svgkit;
  const size = stage => { stage.innerHTML = '<div class="chartbox"></div>'; const box = $('.chartbox', stage), w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12); return { box, w, h, fs: h < 190 ? 13 : 15.5 }; };
  const put = (z, g, label) => { z.box.innerHTML = `<svg viewBox="0 0 ${z.w} ${z.h}" width="${z.w}" height="${z.h}" role="img" aria-label="${G.esc(label)}">${g}</svg>`; };

  /* three bars, one under the other. o: rev, cos, oth, show (1 to 3), names {cos, oth} */
  G.splitDraw = (stage, o) => {
    const z = size(stage), { w, h, fs } = z, show = o.show || 3, gp = M.r2(o.rev - o.cos), np = M.r2(gp - o.oth), L = 6, full = w - L * 2, X = v => full * v / o.rev, rowH = Math.min(74, (h - 4) / 3), top = (h - rowH * 3) / 2, bh = Math.max(10, Math.min(32, rowH - fs - 11)), f = n => gbp(n), N = o.names || {};
    const seg = (x, y, W, col) => W > 0 ? `<rect x="${L + x}" y="${y}" width="${Math.max(2, W - 2)}" height="${bh}" rx="5" fill="var(--${col})"/>` : '', row = i => top + rowH * i;
    let g = text(L, row(0) + fs, 'Sales revenue ' + f(o.rev), 'var(--price-t)', fs) + seg(0, row(0) + fs + 6, full, 'price');
    if (show > 1) g += text(L, row(1) + fs, `${N.cos || 'Cost of sales'} ${f(o.cos)}`, 'var(--vari-t)', fs) + text(w - L, row(1) + fs, `Gross profit ${f(gp)}`, 'var(--profit-t)', fs, 'end') + seg(0, row(1) + fs + 6, X(o.cos), 'vari') + seg(X(o.cos), row(1) + fs + 6, X(gp), 'profit');
    if (show > 2) {
      const loss = np < 0;
      g += text(L, row(2) + fs, `${N.oth || 'Other costs'} ${f(o.oth)}`, 'var(--fixed-t)', fs) + text(w - L, row(2) + fs, loss ? `Loss ${f(-np)}` : `Net profit ${f(np)}`, loss ? 'var(--loss-t)' : 'var(--profit-t)', fs, 'end');
      g += seg(X(o.cos), row(2) + fs + 6, X(Math.min(o.oth, gp)), 'fixed') + (loss ? '' : seg(X(o.cos + o.oth), row(2) + fs + 6, X(np), 'profit'));
    }
    put(z, g, `Sales revenue ${f(o.rev)}. Cost of sales ${f(o.cos)}. Gross profit ${f(gp)}.${show > 2 ? ` Other costs ${f(o.oth)}. Net profit ${f(np)}.` : ''}`);
  };

  /* people in layers. o: rows [['You'], ['Pip', 'Dot'], …], hi (row to light up), msg (how many rows a message has reached) */
  G.orgDraw = (stage, o) => {
    const z = size(stage), { w, h, fs } = z, R = o.rows, rh = h / R.length, bh = Math.min(rh * .58, 38), at = R.map((r, i) => r.map((_, k) => [w * (k + .5) / r.length, rh * (i + .5)]));
    let g = '';
    R.forEach((r, i) => {
      if (!i) return;
      r.forEach((_, k) => {
        const up = at[i - 1][Math.min(R[i - 1].length - 1, Math.floor(k * R[i - 1].length / r.length))], [x, y] = at[i][k], my = (up[1] + y) / 2, on = o.msg > i, col = on ? 'var(--c-e0a114)' : 'var(--c-7e9aa0)', sw = on ? 5 : 3;
        g += line(up[0], up[1], up[0], my, col, sw) + line(up[0], my, x, my, col, sw) + line(x, my, x, y, col, sw);
      });
    });
    R.forEach((r, i) => {
      const max = w / r.length - 8;
      r.forEach((t, k) => {
        const [x, y] = at[i][k], f = Math.min(fs, (max - 8) / (String(t).length * .6)), bw = Math.min(max, Math.max(34, String(t).length * f * .62 + 16)), lit = o.hi === i || o.msg > i;
        g += `<rect x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="8" fill="${lit ? 'var(--sun)' : 'var(--card)'}" stroke="${INK}" stroke-width="3"/>` + text(x, y + f * .36, t, lit ? 'var(--onsun)' : INK, f, 'middle');
      });
    });
    put(z, g, `${R.length} layers. ` + R.map(r => r.join(', ')).join('. '));
  };

  /* s.rounds: [{who, line, yes, deals:[{t, a, c (cost), p (total profit), y (years)}]}]. The highest average rate of return wins */
  W.invest = (s, ctx) => {
    const st = ctx.sub || { i: 0 }, rate = d => M.r2(d.p / d.y / d.c * 100);
    const show = () => {
      const q = s.rounds[st.i]; ctx.count(`Choice ${st.i + 1} of ${s.rounds.length}`); ctx.turns(s.rounds.length);
      G.pic(ctx.stage, [{ a: q.who || 'cat', x: 22, h: 84, say: q.line }].concat(q.deals.map((d, i) => ({ a: d.a, x: 54 + i * 27, h: 42, cap: d.t }))));
      ctx.inn.innerHTML = say(s.say) + G.how('Total profit ÷ years ÷ cost × 100. Then tap one.') + `<div class="opts two">${q.deals.map((d, i) => `<button type="button" class="opt" data-i="${i}" style="flex-direction:column;text-align:center;padding:10px 4px;gap:5px"><b>${d.t}</b><span class="n k-t"><b>${gbp(d.c)}</b><i>cost</i></span><span class="n k-g"><b>${gbp(d.p)}</b><i>total profit, ${d.y} years</i></span></button>`).join('')}</div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => {
        const i = +b.dataset.i, d = q.deals[i], R = q.deals.map(rate), sum = `${gbp(d.p)} ÷ ${d.y} = ${gbp(d.p / d.y)} a year. ${gbp(d.p / d.y)} ÷ ${gbp(d.c)} × 100 = **${num(R[i])}%**.`;
        if (R[i] < Math.max(...R)) { ctx.slip(); b.disabled = true; b.classList.add('dim'); G.snd('no'); return G.setFb(ctx, 'no', `${sum} The other one is higher.`); }
        G.snd('ok'); b.classList.add('ok'); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); });
        G.chartOn(ctx.stage, () => G.barChart(ctx.stage, { title: 'Average rate of return', bars: q.deals.map((x, k) => ({ t: x.t, v: R[k], col: k === i ? G.KCOL.profit : G.KCOL.fixed })), fmt: v => num(v) + '%' }));
        G.setFb(ctx, 'yes', `${sum} ${q.yes || ''}`); st.i++; ctx.save(st); if (st.i >= s.rounds.length) ctx.right(null, ctx.inn.firstElementChild); else ctx.main('Next choice', show);
      });
    };
    if (st.i >= s.rounds.length) st.i = 0; show();
  };

  /* s.rounds: [{draw, claims:[{t, ok, why, no}]}]. ok: the chart really shows it */
  W.claims = (s, ctx) => {
    ctx.panel.parentNode.classList.add('charty'); const st = ctx.sub || { r: 0, c: 0 }, all = s.rounds.reduce((a, q) => a + q.claims.length, 0), who = s.who || 'fox';
    const show = () => {
      const q = s.rounds[st.r], c = q.claims[st.c]; G.chartOn(ctx.stage, () => q.draw(ctx.stage)); ctx.turns(all); ctx.count(`${s.rounds.slice(0, st.r).reduce((a, x) => a + x.claims.length, 0) + st.c + 1} of ${all}`);
      ctx.inn.innerHTML = (st.r + st.c ? '' : say(s.say)) + `<div class="spk"><span class="fc">${G.face(who, 'ok')}</span><b>“${T(c.t)}”</b></div><div class="opts two"><button type="button" class="opt" data-v="1" style="justify-content:center;text-align:center">${s.yesWord || 'The chart shows this'}</button><button type="button" class="opt" data-v="0" style="justify-content:center;text-align:center">${s.noWord || 'It doesn’t show this'}</button></div>`; ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => {
        if (+b.dataset.v !== (c.ok ? 1 : 0)) { ctx.slip(); b.disabled = true; b.classList.add('dim'); G.snd('no'); return G.setFb(ctx, 'no', c.no); }
        G.snd('ok'); $$('.opt', ctx.inn).forEach(x => { x.disabled = true; x.classList.add(x === b ? 'ok' : 'dim'); }); G.setFb(ctx, 'yes', c.why); st.c++; if (st.c >= q.claims.length) { st.c = 0; st.r++; } ctx.save(st);
        if (st.r >= s.rounds.length) ctx.right(null, b); else ctx.main(st.c ? 'Next' : 'Next chart', show);
      });
    };
    if (st.r >= s.rounds.length) { st.r = 0; st.c = 0; } show();
  };
})();
