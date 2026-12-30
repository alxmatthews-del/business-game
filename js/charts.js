/* Break-even chart: every axis and every line carries its name. */
(function () {
  const G = window.G, K = G.KCOL, M = G.M, gbp = G.gbp;
  const line = (x1, y1, x2, y2, col, w, e) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${e || ''}/>`;
  const text = (x, y, s, col, size, anchor, e) => `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" text-anchor="${anchor || 'start'}" ${e || ''}>${s}</text>`;
  const halo = (x, y, s, col, size, anchor) => text(x, y, s, col, size, anchor, 'stroke="var(--card)" stroke-width="5" paint-order="stroke" stroke-linejoin="round"');
  G.svgkit = { line, text, halo };
  /* o: fixed, price, vari, maxQ, maxY, item, show:{fixed,total,rev,be,zones,mos}, q (sold marker), tapZones */
  G.beChart = function (stage, o) {
    let box = G.$('.chartbox', stage); if (!box) { stage.innerHTML = '<div class="chartbox"></div>'; box = G.$('.chartbox', stage); }
    const w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), s = o.show || {}, fs = h < 190 ? 12.5 : 15, L = 50, R = 12, T = fs + 12, B = fs * 2 + 16;
    const X = q => L + (w - L - R) * q / o.maxQ, Y = v => h - B - (h - B - T) * v / o.maxY, be = M.breakEvenExact(o.fixed, o.price, o.vari), beY = be * o.price, inside = isFinite(be) && be > 0 && be <= o.maxQ;
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = o.maxY / 4 * i; g += line(L, Y(v), w - R, Y(v), 'var(--c-e3eeea)', 2) + text(L - 7, Y(v) + fs * .36, gbp(Math.round(v)), 'var(--c-33505a)', fs - 1.5, 'end'); }
    for (let i = 0; i <= 5; i++) { const q = o.maxQ / 5 * i; g += line(X(q), h - B, X(q), h - B + 5, 'var(--c-33505a)', 2) + text(X(q), h - B + fs + 5, G.num(q), 'var(--c-33505a)', fs - 1.5, 'middle'); }
    const clip = `clip${Math.random().toString(36).slice(2, 7)}`;
    g = `<clipPath id="${clip}"><rect x="${L}" y="${T - 8}" width="${w - L - R}" height="${h - B - T + 8}"/></clipPath>` + g;
    let body = '';
    if (s.zones) { if (inside) body += `<path d="M${X(0)} ${Y(0)} L${X(be)} ${Y(beY)} L${X(0)} ${Y(o.fixed)}Z" fill="${K.loss}" opacity=".17"/><path d="M${X(be)} ${Y(beY)} L${X(o.maxQ)} ${Y(o.price * o.maxQ)} L${X(o.maxQ)} ${Y(o.fixed + o.vari * o.maxQ)}Z" fill="${K.profit}" opacity=".2"/>`; else body += `<path d="M${X(0)} ${Y(0)} L${X(o.maxQ)} ${Y(o.price * o.maxQ)} L${X(o.maxQ)} ${Y(o.fixed + o.vari * o.maxQ)} L${X(0)} ${Y(o.fixed)}Z" fill="${K.loss}" opacity=".17"/>`; }
    if (s.mos && inside && o.q > be) body += `<rect x="${X(Math.ceil(be))}" y="${T - 8}" width="${X(o.q) - X(Math.ceil(be))}" height="${h - B - T + 8}" fill="${K.cash}" opacity=".16"/>`;
    if (s.fixed) body += line(X(0), Y(o.fixed), X(o.maxQ), Y(o.fixed), K.fixed, 5);
    if (s.total) body += line(X(0), Y(o.fixed), X(o.maxQ), Y(o.fixed + o.vari * o.maxQ), K.total, 5);
    if (s.rev) body += line(X(0), Y(0), X(o.maxQ), Y(o.price * o.maxQ), K.price, 5);
    g += `<g clip-path="url(#${clip})">${body}</g>`;
    g += line(L, T - 8, L, h - B, G.CINK, 3.5) + line(L, h - B, w - R, h - B, G.CINK, 3.5);
    g += text(L - 8, fs + 1, '£ money', G.CINK, fs, 'start') + text((L + w - R) / 2, h - 5, `${o.item || 'Umbrellas'} sold`, G.CINK, fs, 'middle');
    /* names sit on their own lines, nudged apart so they never overlap */
    const top = (h - B - T), clampX = (slope, base) => { const qAt = (o.maxY * .97 - base) / slope; return Math.min(o.maxQ, slope > 0 ? qAt : o.maxQ); }, lab = [];
    if (s.rev) { const q = clampX(o.price, 0); lab.push({ q: q * .97, v: o.price * q * .97, t: 'Revenue', c: K.price }); }
    if (s.total) { const q = clampX(o.vari, o.fixed); lab.push({ q: o.maxQ * .985, v: o.fixed + o.vari * Math.min(q, o.maxQ) * .985, t: 'Total costs', c: K.total }); }
    if (s.fixed) lab.push({ q: o.maxQ * .985, v: o.fixed, t: 'Fixed costs', c: K.fixed });
    lab.forEach((l, i) => { l.x = X(l.q) - 4; l.y = Y(l.v) - 9; if (l.t === 'Fixed costs') l.y = Y(l.v) + fs + 4; if (l.t === 'Total costs' && s.rev) l.y = Y(l.v) + fs + 5; });
    /* when break-even is far to the right, that corner is busy: name the total costs line at its start instead */
    const busy = s.total && s.rev && (!inside || be > o.maxQ * .5), tl = lab.find(l => l.t === 'Total costs'); if (busy && tl) { const wide = (fs * 6.2) / (w - L - R) * o.maxQ; lab.splice(lab.indexOf(tl), 1); g += halo(L + 8, Math.max(T + 4, Y(o.fixed + o.vari * wide) - 8), 'Total costs', K.total, fs, 'start'); }
    lab.sort((a, b) => a.y - b.y); for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < fs + 3 && Math.abs(lab[i].x - lab[i - 1].x) < 96) lab[i].y = lab[i - 1].y + fs + 3;
    lab.forEach(l => { g += halo(l.x, Math.max(fs, Math.min(h - B - 5, l.y)), l.t, l.c, fs, 'end'); });
    if (o.q !== undefined && o.q !== null) { const a = o.price * o.q, b = o.fixed + o.vari * o.q; g += line(X(o.q), T - 6, X(o.q), h - B, G.CINK, 2.5, 'stroke-dasharray="3 6"') + `<circle cx="${X(o.q)}" cy="${Y(a)}" r="7" fill="${K.price}" stroke="var(--card)" stroke-width="2.5"/><circle cx="${X(o.q)}" cy="${Y(b)}" r="7" fill="${K.total}" stroke="var(--card)" stroke-width="2.5"/>`; if (s.gap !== false && Math.abs(Y(a) - Y(b)) > 8) g += line(X(o.q), Y(a), X(o.q), Y(b), a >= b ? K.profit : K.loss, 7, 'opacity=".75"'); }
    if (s.be && inside) { g += line(X(be), Y(beY), X(be), h - B, G.CINK, 2.5, 'stroke-dasharray="6 6"') + `<circle cx="${X(be)}" cy="${Y(beY)}" r="9" fill="var(--c-ffc928)" stroke="${G.CINK}" stroke-width="3.5"/>`; const right = X(be) < w * .55; if (s.be !== 'dot') g += halo(X(be) + (right ? 14 : -14), Y(beY) + (right ? fs * .9 + 6 : -8), 'Break-even', G.CINK, fs, right ? 'start' : 'end'); }
    if (s.mos && inside && o.q > be) g += halo((X(Math.ceil(be)) + X(o.q)) / 2, T + 6, 'Margin of safety', K.cash, fs - (X(o.q) - X(be) < 110 ? 2 : 0), 'middle');
    if (o.spots) o.spots.forEach(p => { const px = X(p.q), py = Y(p.v); g += `<g class="tap" data-id="${p.id}" tabindex="0" role="button" aria-label="${p.name || 'spot'}"><circle cx="${px}" cy="${py}" r="24" fill="transparent"/><circle cx="${px}" cy="${py}" r="14" fill="var(--card)" stroke="${G.CINK}" stroke-width="4"/><text x="${px}" y="${py + 6}" font-size="17" text-anchor="middle" fill="${G.CINK}">${p.t}</text></g>`; });
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Break-even chart">${g}</svg>`;
    return { be, X, Y };
  };
  /* bars with a name and a value on every one. o: bars:[{t,v,k,col}], unit, title, zero, line */
  G.barChart = function (stage, o) {
    stage.innerHTML = '<div class="chartbox"></div>'; const box = G.$('.chartbox', stage), w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12);
    const fs = h < 190 ? 13 : 15.5, vals = o.bars.map(b => b.v), hi = Math.max(0, ...vals) * 1.16 || 1, lo = Math.min(0, ...vals) * 1.3, T = fs * 1.9, B = fs * 1.9, Y = v => T + (h - T - B) * (hi - v) / (hi - lo), bw = (w - 16) / o.bars.length;
    let g = text(8, fs, o.title || '', G.CINK, fs, 'start');
    o.bars.forEach((b, i) => { const x = 8 + bw * i + bw * .16, W = bw * .68, y0 = Y(0), y1 = Y(b.v), col = b.col || (b.v < 0 ? K.loss : (o.col || K.cash)); g += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${W}" height="${Math.max(3, Math.abs(y1 - y0))}" rx="7" fill="${col.replace('-t)', ')')}" stroke="${col}" stroke-width="0" class="bar ${b.id !== undefined ? `tap" data-id="${b.id}` : ''}" style="transition:all .3s"/>` + halo(x + W / 2, b.v < 0 ? y1 + fs + 3 : y1 - 6, o.fmt ? o.fmt(b.v) : gbp(b.v), col, fs, 'middle') + text(x + W / 2, h - 5, b.t, G.CINK, fs, 'middle'); });
    g += line(8, Y(0), w - 8, Y(0), G.CINK, 3.5); if (o.zero) g += halo(w - 10, Y(0) - 6, o.zero, G.CINK, fs - 2, 'end');
    if (o.goal !== undefined) g += line(8, Y(o.goal), w - 8, Y(o.goal), 'var(--c-d79a00)', 3.5, 'stroke-dasharray="9 7"') + halo(12, Y(o.goal) - 6, o.goalName || 'Goal', 'var(--c-8a5f00)', fs, 'start');
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${G.esc(o.title || 'Bar chart')}">${g}</svg>`;
    return box;
  };
  /* line graph. o: lines:[{t,k,pts:[..]}], xs:[..], xName, yName, fmt */
  G.lineChart = function (stage, o) {
    stage.innerHTML = '<div class="chartbox"></div>'; const box = G.$('.chartbox', stage), w = Math.max(240, box.clientWidth - 12), h = Math.max(110, box.clientHeight - 12), fs = h < 190 ? 12.5 : 15;
    const all = [].concat(...o.lines.map(l => l.pts)), maxY = o.maxY || Math.max(...all) * 1.15, minY = o.minY || 0, L = o.L || 52, R = 14, T = fs + 14, B = fs * 2 + 16, n = o.xs.length, X = i => L + (w - L - R) * i / (n - 1), Y = v => h - B - (h - B - T) * (v - minY) / (maxY - minY), fmt = o.fmt || gbp;
    let g = ''; for (let i = 0; i <= 4; i++) { const v = minY + (maxY - minY) / 4 * i; g += line(L, Y(v), w - R, Y(v), 'var(--c-e3eeea)', 2) + text(L - 7, Y(v) + 5, fmt(Math.round(v)), 'var(--c-33505a)', fs - 1.5, 'end'); }
    o.xs.forEach((x, i) => { if (n <= 7 || i % 2 === 0) g += text(X(i), h - B + fs + 5, x, 'var(--c-33505a)', fs - 1.5, i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'); });
    o.lines.forEach(l => { g += `<polyline points="${l.pts.map((v, i) => X(i) + ',' + Y(v)).join(' ')}" fill="none" stroke="${l.col}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" ${l.dash ? 'stroke-dasharray="4 9"' : ''}/>`; if (l.dots !== false) l.pts.forEach((v, i) => { g += `<circle cx="${X(i)}" cy="${Y(v)}" r="5.5" fill="${l.col}" stroke="var(--card)" stroke-width="2"/>`; }); const e = l.at === undefined ? n - 1 : l.at; g += halo(X(e) - (e === n - 1 ? 2 : 0), Y(l.pts[e]) + (l.below ? fs + 8 : -12), l.t, l.col, fs, e === 0 ? 'start' : e === n - 1 ? 'end' : 'middle'); });
    g += line(L, T - 8, L, h - B, G.CINK, 3.5) + line(L, h - B, w - R, h - B, G.CINK, 3.5) + text(L - 8, fs + 1, o.yName, G.CINK, fs, 'start') + text((L + w - R) / 2, h - 5, o.xName, G.CINK, fs, 'middle');
    if (o.extra) g += o.extra(X, Y, fs, { w, h, L, R, T, B });
    box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${G.esc(o.yName + ' against ' + o.xName)}">${g}</svg>`; return box;
  };
})();
