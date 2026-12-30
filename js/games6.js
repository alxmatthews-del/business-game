/* Stock. G.stockDraw: a bar gate stock graph. W.stock: keep the shelf stocked by choosing when to reorder. */
(function () {
  const G = window.G, W = G.W, T = G.T, $ = G.$, say = G.sayHTML, num = G.num, INK = G.CINK, { line, text, halo } = G.svgkit;
  const COL = { max: 'var(--c-0f7a45)', re: 'var(--c-8a5f00)', min: 'var(--c-b8323e)' }, NAME = { max: 'Maximum stock', re: 'Reorder level', min: 'Buffer stock' };
  /* the shape: down, then straight back up when a delivery comes */
  const shape = o => { const pts = []; let w = 0, down = (o.max - o.min) / o.use; for (let i = 0; i < 2; i++) { pts.push([w, o.max]); w += down; pts.push([w, o.min]); } pts.push([w, o.max]); return { pts, down, order: (o.max - o.re) / o.use }; };
  /* o: max, re, min, use (a week); show: which lines ('max re min lead size'); hi: the one to light up; axes: 'time' or 'stock'; abc: letters, not names; pts: draw these points; weeks */
  G.stockDraw = (stage, o) => {
    let box = $('.chartbox', stage); if (!box) { stage.innerHTML = '<div class="chartbox"></div>'; box = $('.chartbox', stage); }
    const S = shape(o), has = k => (' ' + (o.show === undefined ? 'max re min' : o.show) + ' ').includes(` ${k} `), weeks = o.weeks || S.down * 2, only = o.axes;
    const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), fs = h < 190 ? 12.5 : 15, L = fs * 2.5 + 6, R = 10, top = fs + 16, B = fs * 2 + 14, hiY = o.max * 1.13, lab = only ? 12 : fs * 7.4, X = v => L + (w - L - R - lab) * v / weeks, Y = v => h - B - (h - B - top) * v / hiY;
    let g = '';
    const lit = k => o.hi === k, a = S.order, b = S.down;
    if (has('lead')) g += `<rect x="${X(a)}" y="${top - 4}" width="${X(b) - X(a)}" height="${h - B - top + 4}" fill="var(--c-ffe48a)"/>` + halo((X(a) + X(b)) / 2, Y(0) - 7, 'Lead time', 'var(--c-8a5f00)', fs, 'middle');
    ['max', 're', 'min'].filter(has).forEach((k, i) => { g += line(L, Y(o[k]), w - R, Y(o[k]), COL[k], lit(k) ? 7 : 3.5, 'stroke-dasharray="9 7"') + text(L - 6, Y(o[k]) + fs * .36, num(o[k]), COL[k], fs, 'end'); });
    if (!only && o.line !== false) { const p = o.pts || S.pts; g += `<polyline points="${p.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')}" fill="none" stroke="var(--c-1b66c9)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`; const z = p[p.length - 1]; if (o.pts) g += `<circle cx="${X(z[0])}" cy="${Y(z[1])}" r="9" fill="var(--c-ffc928)" stroke="${INK}" stroke-width="4"/>`; }
    if (has('size')) { const x = X(b); g += line(x, Y(o.min) - 4, x, Y(o.max) + 4, 'var(--c-7c4dbb)', 8) + halo(x + 9, (Y(o.min) + Y(o.max)) / 2 + fs * .3, 'Order size', 'var(--c-7c4dbb)', fs, 'start'); }
    if (has('lead')) g += `<circle cx="${X(a)}" cy="${Y(o.re)}" r="7" fill="var(--c-ffc928)" stroke="${INK}" stroke-width="3"/>`;
    ['max', 're', 'min'].filter(has).forEach((k, i) => { g += halo(w - R - 2, Y(o[k]) - 6, o.abc ? `Line ${'ABC'[i]}` : NAME[k], COL[k], fs, 'end'); });
    const gap = weeks > 9 ? 2 : 1; for (let i = 0; i <= weeks; i += gap) g += text(X(i), h - B + fs + 3, i, INK, fs, 'middle');
    const c = k => only === k ? 'var(--c-d94040)' : INK;
    g += line(L, top - 8, L, h - B, c('stock'), only === 'stock' ? 7 : 3.5) + line(L, h - B, w - R, h - B, c('time'), only === 'time' ? 7 : 3.5) + text(6, fs + 1, '▲ Umbrellas in stock', c('stock'), fs, 'start') + text(w - R, h - 4, 'Time (weeks) ▶', c('time'), fs, 'end');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Stock graph. Most: ${o.max}. Reorder at ${o.re}. Least: ${o.min}.">${g}</svg>`;
  };

  /* s: max, re, min, use, size, lead, weeks, late (which order comes a week late), say, early, empty, good, storm, saved, yes */
  W.stock = (s, ctx) => {
    ctx.panel.parentNode.classList.add('charty');
    const fresh = () => ({ w: 0, q: s.max, pts: [[0, s.max]], due: null, n: 0, ok: 0, at: null, snap: null, bad: null }), st = ctx.sub || fresh();
    const copy = x => JSON.parse(JSON.stringify(x));
    const paint = () => G.stockDraw(ctx.stage, { max: s.max, re: s.re, min: s.min, use: s.use, weeks: s.weeks, pts: st.pts, show: st.ok ? 'max re min' : 'max min' });
    const draw = msg => {
      ctx.count(`Week ${st.w} of ${s.weeks}`); paint(); const over = st.w >= s.weeks;
      ctx.inn.innerHTML = (st.w === 0 && st.due === null ? say(s.say) : '') + `<div class="data">${T(`{q:${num(st.q)}|umbrellas left}`)}${T(`{q:${num(s.use)}|sold each week}`)}${st.due !== null ? T(`{c:${num(s.size)}|coming in the delivery}`) : ''}</div>`;
      if (st.bad) { G.setFb(ctx, 'no', st.bad); return ctx.main('Try again', () => { const b = st.snap || fresh(); Object.keys(st).forEach(k => delete st[k]); Object.assign(st, copy(b), { snap: copy(b), bad: null }); ctx.save(st); G.setFb(ctx); draw(); }); }
      if (msg) G.setFb(ctx, msg[0], msg[1]);
      if (over) return ctx.right(s.yes, ctx.inn.firstElementChild);
      if (st.due === null) { const b = document.createElement('div'); b.className = 'opts'; b.innerHTML = `<button type="button" class="opt" data-i="order" style="justify-content:center;text-align:center">Order ${num(s.size)} more now</button>`; $('.data', ctx.inn).after(b); $('.opt', b).onclick = order; }
      ctx.main('Next week', next);
    };
    const order = () => { st.n++; st.at = st.q; st.due = st.w + s.lead + (st.n === s.late ? 1 : 0); ctx.save(st); G.snd('tick'); draw(['hint', `You’ve ordered ${num(s.size)}. The delivery takes **${s.lead} ${s.lead === 1 ? 'week' : 'weeks'}**. Tap “Next week”.`]); };
    const next = () => {
      let msg = null; st.w++; const lost = Math.max(0, s.use - st.q); st.q = Math.max(0, st.q - s.use); st.pts.push([st.w, st.q]); G.snd('drop');
      if (lost) st.bad = st.at !== null ? s.slow : s.empty.replace('#', num(lost));
      else if (st.due !== null && st.w >= st.due) {
        const was = st.q; st.q += s.size; st.pts.push([st.w, Math.min(st.q, s.max)]); st.due = null; st.at = null;
        if (st.q > s.max) { const x = st.q - s.max; st.q = s.max; st.bad = s.early.replace('#', num(x)); }
        else { st.ok++; G.snd('coin'); msg = ['yes', was < s.min ? (st.n === s.late ? s.saved : s.close) : st.ok === 1 ? s.good : 'The delivery is here, and you didn’t run out.']; st.snap = null; const c = copy(st); st.snap = c; }
      } else if (st.due !== null && st.n === s.late && st.w === st.due - 1) msg = ['hint', s.storm];
      ctx.save(st); if (st.bad) { ctx.slip(); G.snd('no'); } draw(msg);
    };
    ctx.turns(s.weeks); G.chartOn(ctx.stage, paint); draw();
  };
})();
