/* The case study page: the whole case study on one scrolling page, with the question always in sight.
   Used by Topic Practice, the topic rounds, exam training and Past Papers.
   Words from a real paper are never saved: highlights are kept as sentence numbers only. */
(function () {
  const G = window.G, { h, $, $$, esc } = G, B = G.book = {}, WIDE = '(min-width:700px) and (min-height:521px)', wide = () => matchMedia(WIDE).matches;

  /* ---------------- one shape for every case study ----------------
     paras: the words   l: what's on the page, in order   ev: useful parts to find in a round [paragraph, from, to, …] */
  const strip = s => G.plain(s);
  const made = {};
  B.story = function (key) {
    if (made[key]) return made[key]; const b = G.BOOKS[key]; if (!b) return null;
    const cs = { key, title: b.t, tag: 'Invented business', say: b.say, art: b.art, paras: [], l: [{ k: 'art' }], ev: [], figs: [], pics: [] };
    if (b.m) { const m = G.MOCKP[b.m[0]].cs[b.m[1]]; m.paras.forEach(p => { cs.l.push({ k: 't', i: cs.paras.length }); cs.paras.push(strip(p)); }); if (m.html) cs.l.push({ k: 'html', get: m.html }); return made[key] = cs; }
    b.text.forEach((part, n) => {
      cs.l.push({ k: 'h', t: b.h[n], n }); let buf = '', marks = [];
      const flush = () => { const lead = buf.length - buf.trimStart().length, t = buf.trim(); if (t) { marks.forEach(m => cs.ev.push({ p: cs.paras.length, a: m.a - lead, b: m.b - lead, n, ok: m.q.ok, card: m.q.card, why: m.q.why })); cs.l.push({ k: 't', i: cs.paras.length }); cs.paras.push(t); } buf = ''; marks = []; };
      part.forEach(x => { if (x === '\n') return flush(); const t = strip(typeof x === 'string' ? x : x.t); if (typeof x !== 'string') marks.push({ a: buf.length, b: buf.length + t.length, q: x }); buf += t; }); flush();
    });
    (b.x || []).forEach(([t, w]) => { cs.l.push({ k: 'h', t }, { k: 't', i: cs.paras.length }); cs.paras.push(w); });
    if (b.table) cs.l.push({ k: 'h', t: b.table.t }, { k: 'html', get: () => G.infoHTML({ info: b.table.get() }), flat: 1 });
    if (b.fig) cs.l.push({ k: 'html', get: b.fig, flat: 1 });
    cs.from = b.from || 0; return made[key] = cs;
  };
  /* a real one, read from the paper on this device */
  B.real = function (p, sec) {
    const P = G.papers, cut = P.cuts[p], c = cut && cut.cs[sec]; if (!c) return null; const F = cut.figs;
    return { key: `${p}:${sec}`, real: 1, p, sec, title: 'Case study', tag: 'Real case study', say: `${P.name(p)}, Section ${sec}`, paras: c.t, l: c.l || c.t.map((t, i) => ({ k: 't', i })), figs: c.f.map(k => F[k]), pics: (c.p || []).map(k => F[k]), pg: c.pg, bad: c.bad, ev: [] };
  };
  const bookKey = id => { const k = id === 't1-justify' || id === 't1-evaluate' ? 't2' : /^x3-/.test(id) ? 'x3' : id.split('-')[0]; return G.BOOKS[k] ? k : null; };
  B.keyOf = bookKey;
  B.count = cs => cs.paras.reduce((a, p) => a + G.sentences(p).length, 0);

  /* ---------------- drawing it ---------------- */
  /* a simple picture made from the game's own drawings */
  B.scene = function (art, name) {
    const [sky, floor, ...items] = art, W = 400, H = 176, base = 160;
    const put = ([a, x, tall, o, up]) => { let s = G.art(a, o || {}), v = s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number); if (v[0] === -50) v = [8, 26, 184, 250]; const w = tall * v[2] / v[3]; return s.replace(/^<svg [^>]*>/, `<svg x="${(x - w / 2).toFixed(1)}" y="${(base - tall - (up || 0)).toFixed(1)}" width="${w.toFixed(1)}" height="${tall}" viewBox="${v.join(' ')}">`); };
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}"><rect width="${W}" height="${H}" fill="${sky}"/><rect y="138" width="${W}" height="${H - 138}" fill="${floor}"/><rect y="138" width="${W}" height="4" fill="rgba(16,48,59,.18)"/>${items.map(put).join('')}</svg>`;
  };
  /* photo: never stretched until it blurs, never taller than the screen */
  const cut = (f, alt, big, hi, photo) => `<button type="button" class="${big || 'xfig'}" data-zoom="1" aria-label="${alt}. Tap to make it bigger"><span class="xin"${photo ? ` style="max-width:min(100%,${Math.round(f.w * 3.75)}px,calc(max(62vh,300px)*${(f.w / f.h).toFixed(3)}))"` : ''}><img src="${f.d}" class="${photo ? 'pho' : 'cut'}" alt="${alt}" style="aspect-ratio:${(f.w / f.h).toFixed(3)}">${hi ? hi.map(b => `<i class="xhi" style="left:${((b[0] - f.x) / f.w * 100).toFixed(1)}%;top:${((b[1] - f.y) / f.h * 100).toFixed(1)}%;width:${((b[2] - b[0]) / f.w * 100).toFixed(1)}%;height:${((b[3] - b[1]) / f.h * 100).toFixed(1)}%"></i>`).join('') : ''}</span><small>Tap to zoom</small></button>`;
  const caps = c => (c || []).map(x => x.b ? `<b class="bkc">${esc(x.t)}</b>` : `<small class="src">${esc(x.t)}</small>`).join('');
  /* o.exam: plain, for Past Papers.  o.hi: a yellow box on a table or graph  o.got: useful parts found in a round */
  B.html = function (cs, o) {
    o = o || {}; let n = 0; const first = []; cs.paras.forEach((p, i) => { first[i] = n; n += G.sentences(p).length; });
    const para = i => {
      const t = cs.paras[i]; if (o.exam) return `<p class="bkb">${esc(t)}</p>`; let at = 0, out = ''; const E = cs.ev.map((e, j) => [e, j]).filter(x => x[0].p === i);
      G.sentences(t).forEach((s, k) => {
        const a = t.indexOf(s, at), b = a + s.length, cuts = [a, b]; E.forEach(([e]) => { [e.a, e.b].forEach(x => { if (x > a && x < b) cuts.push(x); }); }); cuts.sort((x, y) => x - y); at = b; let w = '';
        for (let j = 0; j < cuts.length - 1; j++) { const x = cuts[j], y = cuts[j + 1]; if (x === y) continue; let bit = esc(t.slice(x, y)); if (!x) bit = bit.replace(/^(Option \d:)/, '<b>$1</b>'); const e = E.find(([q]) => q.a <= x && q.b >= y); w += e ? `<span class="ev" data-i="${e[1]}">${bit}</span>` : bit; }
        out += `<span class="sen" data-s="${first[i] + k}">${w}</span> `;
      });
      return `<p class="bkb">${out.trim()}</p>`;
    };
    const one = b => b.k === 't' ? para(b.i) : b.k === 'h' ? `<h4 class="bkb"${b.n !== undefined ? ` data-n="${b.n}"` : ''}>${esc(b.t)}</h4>` : b.k === 's' ? `<small class="src bkb">${esc(b.t)}</small>`
      : b.k === 'p' ? `<figure class="bkb ph">${cut(cs.pics[b.i], 'Photo from your paper', o.exam ? 'xfg ph' : 'xfig photo', null, 1)}${caps(b.c)}</figure>` : b.k === 'f' ? `<figure class="bkb">${cut(cs.figs[b.i], 'Table or graph from your paper', o.exam ? 'xfg ph' : 'xfig', o.hi && o.hi(cs.figs[b.i]))}${caps(b.c)}</figure>`
        : b.k === 'art' ? `<figure class="bkb art">${B.scene(cs.art, cs.say)}<small class="src">${esc(cs.say)} (invented)</small></figure>` : `<div class="bkb ${o.exam ? 'xfg' : b.flat ? '' : 'xg'}">${b.get()}</div>`;
    return cs.l.map(one).join('');
  };

  /* the real pages, big enough to zoom */
  const drawn = {};
  B.pages = async function (box, cs, z) {
    box.innerHTML = '<p class="job">Opening your paper…</p>';
    try {
      const doc = await G.papers.doc(G.PWHERE[cs.p].q); if (!doc) throw new Error('missing'); const out = [];
      for (const [p, end] of cs.pg || []) { const dark = G.look.pages(), k = cs.p + p + dark; if (!drawn[k]) { const ks = Object.keys(drawn); if (ks.length > 3) delete drawn[ks[0]]; drawn[k] = await G.papers.show(doc, p, 2.4, [28, 34, 568, Math.max(300, end)], dark); } out.push(drawn[k]); }
      if (!box.isConnected) return; box.innerHTML = ''; out.forEach((c, i) => { c.className = 'bkb'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `The real page${out.length > 1 ? `, ${i + 1} of ${out.length}` : ''}`); c.style.width = (z || 1) * 100 + '%'; box.appendChild(c); });
    } catch (e) { if (box.isConnected) box.innerHTML = '<p class="job">I couldn’t open that page. Try closing the game and opening it again.</p>'; }
  };

  /* ---------------- opening it next to a question ----------------
     o.scr, o.panel, o.inn: the screen   o.cs: the case study   o.c: where to remember this question's place
     o.q: { short, full, marks }   o.see: the question is already showing beside it   o.lit(): useful sentences   o.found: useful parts found in this round */
  let now = null; const ICO = '<svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true"><path d="M12 6C9 4 6 3.6 2.6 4v14.4c3.4-.4 6.4 0 9.4 2 3-2 6-2.4 9.4-2V4C18 3.6 15 4 12 6zm0 0v14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  const mine = cs => { const s = G.S.prac.hl = G.S.prac.hl || {}; return s[cs.key] || []; };
  /* "Let me find them first". st: { p: sentences I picked, d: 1 once checked }.  T: the page   bar: where the words and buttons go
     save(): keep it   end(): show them all, or done */
  B.hunt = function (T, bar, q, st, save, end) {
    const W = q.sent, need = Math.min(3, W.length), why = i => W.includes(i) ? `<b>Why it’s useful:</b> ${G.T(G.whyUse(q, i))}` : '<b>Not for this question.</b> It’s true, but it won’t get you a mark here.';
    let note = '';
    const paint = () => {
      const good = st.p.filter(i => W.includes(i)).length;
      $$('.sen', T).forEach(s => { const i = +s.dataset.s, a = st.p.includes(i), w = W.includes(i); s.classList.remove('mine', 'use', 'pick', 'nope', 'end'); if (!st.d) { if (a) s.classList.add('pick'); s.dataset.tag = ''; s.setAttribute('aria-pressed', a); return; } if (w) s.classList.add('use', 'end'); else if (a) s.classList.add('nope', 'end'); s.dataset.tag = w ? a ? 'You found it' : W.length > 3 ? 'Useful too' : 'You missed this' : a ? 'Not useful' : ''; });
      bar.innerHTML = st.d ? `<p aria-live="polite">${note || `<b>You found ${good} useful sentence${good === 1 ? '' : 's'}${W.length <= 3 ? ` out of ${W.length}` : ''}.</b> Tap a coloured one to see why.`}</p><button type="button" class="btn main" data-a="hd">Done</button>`
        : `<p><b>Find ${need} useful sentence${need === 1 ? '' : 's'}.</b> <span class="hn">${st.p.length} tapped</span></p><button type="button" class="btn quiet" data-a="hs">Show me</button><button type="button" class="btn main" data-a="hc" ${st.p.length ? '' : 'disabled'}>Check</button>`;
      const on = (a, f) => { const b = $(`[data-a=${a}]`, bar); if (b) b.onclick = f; };
      on('hc', () => { st.d = 1; G.snd(good ? 'good' : 'tick'); save(); paint(); const f = $('.sen.use', T); if (f) T.scrollTop = Math.max(0, f.getBoundingClientRect().top - T.getBoundingClientRect().top + T.scrollTop - 70); }); on('hs', () => end(1)); on('hd', () => end(0));
    };
    paint(); return i => { if (st.d) { if (!W.includes(i) && !st.p.includes(i)) return; note = why(i); paint(); return; } const k = st.p.indexOf(i); if (k < 0) st.p.push(i); else st.p.splice(k, 1); G.snd('tick'); save(); paint(); };
  };
  B.attach = function (o) {
    const cs = o.cs, c = o.c; now = null; if (!cs) return null; let el = null, wait = null, tap = null, say = '';
    const bar = h(`<div class="csb"><button type="button" class="btn csopen" aria-expanded="false">${ICO}<span></span></button></div>`), btn = $('button', bar); o.panel.insertBefore(bar, o.inn);
    const name = () => { $('span', btn).textContent = c.bo ? 'Close case study' : 'Open case study'; btn.setAttribute('aria-expanded', !!c.bo); };
    const view = () => cs.real && (c.bv || (cs.bad ? 'page' : 'text')) === 'page' ? 'page' : 'text';
    const T = () => $('.bkt', el);
    /* the place is kept as "which part, and how far down it", so it survives turning the phone round */
    const keep = () => { if (!el || !T() || !T().clientHeight) return; const t = T(), kids = $$('.bkb', t), top = t.scrollTop; if (!kids.length) return; let i = kids.findIndex(k => k.offsetTop + k.offsetHeight > top + 1); if (i < 0) i = kids.length - 1; const k = kids[i], a = [i, +((top - k.offsetTop) / Math.max(1, k.offsetHeight)).toFixed(3), Math.round(t.scrollLeft)]; if (view() === 'page') c.bp = a; else c.bk = a; };
    const put = () => { const t = T(), a = view() === 'page' ? c.bp : c.bk, k = a && $$('.bkb', t)[a[0]]; if (k) { t.scrollTop = k.offsetTop + a[1] * k.offsetHeight; t.scrollLeft = a[2] || 0; } };
    const lit = () => o.lit ? o.lit() : [];
    const paint = () => {
      if (!el) return; const W = $('.bkw', el); el.classList.toggle('finding', !!(c.hu && o.sq) && view() !== 'page'); if (view() === 'page') { W.hidden = true; return; } if (c.hu && o.sq) { W.hidden = false; $('.bkl', el).innerHTML = ''; tap = B.hunt(T(), W, o.sq, c.hu, G.save, all => { delete c.hu; if (o.light) o.light(); G.save(); paint(); if (all) show(); else close(); }); return; } tap = null; W.hidden = !say; W.innerHTML = say ? `<p aria-live="polite">${say}</p>` : ''; const m = mine(cs), u = lit(), f = o.found ? o.found() : [];
      $$('.sen', el).forEach(s => { const i = +s.dataset.s, a = m.includes(i), b = u.includes(i); s.classList.remove('pick', 'nope'); s.classList.toggle('mine', a); s.classList.toggle('use', b); s.setAttribute('aria-pressed', a); s.dataset.tag = b && a ? 'Useful, and mine' : b ? 'Useful' : a ? 'Mine' : ''; const e = +s.dataset.s + 1; s.classList.toggle('end', (a || b) && !((a && m.includes(e)) || (b && u.includes(e))) || !s.nextElementSibling && (a || b)); });
      $$('.ev', el).forEach(e => e.classList.toggle('got', f.includes(cs.ev[e.dataset.i].card)));
      const any = m.length || u.length || f.length, L = $('.bkl', el);
      L.innerHTML = `<span>${m.length ? '<mark class="h-my">Blue</mark> is mine. ' : ''}${u.length ? '<mark class="h-u">Yellow</mark> is useful for this question. Tap it to see why. ' : f.length ? '<mark class="h-u">Yellow</mark> is what I found. Tap it to see why. ' : ''}${any ? '' : 'Tap a sentence to highlight it.'}</span>${m.length || u.length ? '<button type="button" class="btn quiet" data-a="clear">Clear highlights</button>' : ''}`;
      const k = $('[data-a=clear]', L); if (k) k.onclick = () => { delete G.S.prac.hl[cs.key]; say = ''; if (o.unlit) o.unlit(); G.save(); paint(); };
    };
    const body = () => {
      const t = T(), pg = view() === 'page'; t.classList.toggle('pg', pg);
      if (pg) { t.innerHTML = ''; B.pages(t, cs, c.bz || 1).then(() => { if (el && view() === 'page') put(); }); }
      else { t.innerHTML = `<div class="bkh"><b>${esc(cs.title)}</b><span>${esc(cs.real ? cs.say : cs.tag)}</span></div><div class="bkl"></div>` + B.html(cs, { hi: f => lit().length || c.hp ? o.hi && o.hi(f) : null }); G.zoomPics(t); paint(); put(); }
      const v = $('.bkv', el); if (cs.real) { $('[data-a=view]', v).textContent = pg ? 'Easy to read' : 'Real page'; $$('.zb,.pgw', v).forEach(b => { b.hidden = !pg; }); G.look.sync(); }
    };
    const size = big => { c.bq = big ? 1 : 0; const q = $('.bkq', el); q.classList.toggle('big', !!big); $('.bkqt', q).innerHTML = big ? o.q.full : o.q.short; const b = $('.bkqs', q); b.innerHTML = big ? 'Make smaller ▴' : 'Show all of it ▾'; b.setAttribute('aria-expanded', !!big); if (big) G.zoomPics(q); };
    const open = how => {
      c.bo = 1; name(); const S = o.scr;
      el = h(`<section class="bk ${o.see ? 'see' : ''}" role="region" aria-label="The whole case study"><div class="bkq"><div class="bkqr"><b>Question</b>${o.q.marks ? `<span class="bkm">${o.q.marks} mark${o.q.marks === 1 ? '' : 's'}</span>` : ''}<button type="button" class="btn quiet bkqs"></button></div><div class="bkqt"></div></div><div class="bkt" tabindex="0" aria-label="Case study"></div><div class="bkw" hidden></div><div class="bkf"><div class="bkv">${cs.real ? '<button type="button" class="btn" data-a="view"></button><button type="button" class="btn zb" data-z="-1" aria-label="Zoom out" hidden>−</button><button type="button" class="btn zb" data-z="1" aria-label="Zoom in" hidden>+</button><span class="pgw" hidden>' + G.look.btn('btn') + '</span>' : ''}</div><button type="button" class="btn main bkx">Close case study</button></div></section>`);
      S.appendChild(el); S.classList.add('bkon'); const t = T(); size(c.bq);
      $('.bkq', el).onclick = e => { if (e.target.closest('[data-zoom],.kw')) return; G.snd('tick'); size(!c.bq); G.save(); };
      $('.bkx', el).onclick = () => close(); const v = $('[data-a=view]', el);
      if (v) v.onclick = () => { keep(); c.bv = view() === 'page' ? 'text' : 'page'; G.save(); body(); };
      $$('[data-z]', el).forEach(b => b.onclick = () => { const L = [1, 1.5, 2.1, 3], i = L.indexOf(c.bz || 1), z = L[Math.max(0, Math.min(3, i + +b.dataset.z))]; keep(); c.bz = z; $$('canvas', t).forEach(x => { x.style.width = z * 100 + '%'; }); put(); G.save(); });
      t.onclick = e => { const s = e.target.closest('.sen'); if (!s || e.target.closest('.kw') || String(getSelection())) return; const i = +s.dataset.s; if (tap) return tap(i); const u = lit().includes(i), H = G.S.prac.hl = G.S.prac.hl || {}, a = H[cs.key] = H[cs.key] || [], at = a.indexOf(i); say = u && o.sq ? `<b>Why it’s useful:</b> ${G.T(G.whyUse(o.sq, i))}` : ''; const g = e.target.closest('.ev.got'), f = g && cs.ev[g.dataset.i].why; if (f) say = `<b>Why it’s useful:</b> ${G.T(f)}`; if (at < 0) { if (!u && !f) a.push(i); } else a.splice(at, 1); if (!a.length) delete H[cs.key]; G.snd('tick'); G.save(); paint(); };
      t.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(() => { keep(); G.save(); }, 160); });
      G.look.live(t, () => { if (el && view() === 'page') { keep(); body(); } }); body(); if (how === 'lit') show(); else if (how) { if (wide()) t.focus({ preventScroll: true }); else $('.bkx', el).focus({ preventScroll: true }); } G.save();
    };
    const show = () => { const s = el && ($('.sen.use', el) || $('.xhi', el)); if (!s) return; const t = T(); t.scrollTop = Math.max(0, s.getBoundingClientRect().top - t.getBoundingClientRect().top + t.scrollTop - 70); keep(); G.save(); };
    const close = () => { clearTimeout(wait); keep(); say = ''; c.bo = 0; if (el) el.remove(); el = null; o.scr.classList.remove('bkon'); name(); G.save(); btn.focus({ preventScroll: true }); if (o.fit) o.fit(); };
    btn.onclick = () => { G.snd('tick'); if (c.bo && el) close(); else { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); open('tap'); if (o.fit) o.fit(); } };
    name(); if (c.bo) open();
    /* "I don't get it": colour the useful parts, then open the page at the first one */
    const api = now = { open: () => { if (!el) open('lit'); else { c.bv = 'text'; body(); show(); } }, close, paint, get on() { return !!el && el.isConnected; }, put: () => { if (el) put(); } };
    api.hunt = () => { c.hu = { p: [] }; c.bv = 'text'; if (!el) open('tap'); else { body(); T().scrollTop = 0; } if (o.fit) o.fit(); };
    api.useful = () => { c.bv = 'text'; api.open(); if (o.fit) o.fit(); }; return api;
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && now && now.on && !$('.zoomv') && $('#pop').hidden) now.close(); });
  addEventListener('resize', () => { if (now && now.on) requestAnimationFrame(() => now && now.put()); });

  /* ---------------- in the topic rounds ---------------- */
  const CASEQ = /^(State|Outline|Analyse|Justify|Evaluate)$/;
  /* which case study belongs to this step, if any */
  B.forStep = (n, skill, s) => {
    if (s.type === 'read' || s.ph === 'problem') return null; const own = bookKey(s.id || (skill && skill.id) || ''), night = n && G.BOOKOF[n.id];
    if (night) return own && G.BOOKS[own].t !== G.BOOKS[night].t ? own : night;
    const k = own; return k && (/^c\d\d/.test(k) || CASEQ.test(s.cmd || '') || s.info) ? k : null;
  };
  const ask = s => { const T = G.T, m = s.marks, line = s.cmd && s.q ? `${s.cmd} ${s.q}` : s.q && s.type !== 'read' ? s.q : s.say || s.ask || ''; return { marks: s.cmd ? m : 0, short: `<p>${T(line)}</p>`, full: (s.why && s.why !== line ? `<p>${T(s.why)}</p>` : '') + `<p><b>${T(line)}</b></p>` + (s.ask && s.ask !== line ? `<p>${T(s.ask)}</p>` : '') + (s.info ? G.infoHTML(s) : '') + (s.opts && s.type === 'mcq' ? `<ul>${s.opts.map(x => `<li>${T(x.t)}</li>`).join('')}</ul>` : '') }; };
  B.step = function (ctx, skill) {
    const k = B.forStep(ctx.night, skill, ctx.step); if (!k) return; const c = ctx.cur;
    B.attach({ scr: ctx.panel.parentNode, panel: ctx.panel, inn: ctx.inn, cs: B.story(k), c, q: ask(ctx.step), see: 1, found: () => c.ev || [], fit: ctx.fit });
  };

  /* the first read: the whole page, tapping the parts worth using */
  G.W.read = (s, ctx) => {
    const cs = B.story(s.book), st = ctx.sub || { got: [] }, c = ctx.cur, E = cs.ev, from = cs.from, mineToo = E.map((e, i) => i).filter(i => E[i].ok && E[i].n < from), good = E.map((e, i) => i).filter(i => E[i].ok && E[i].n >= from), need = Math.min(3, good.length);
    c.ev = c.ev || []; mineToo.forEach(i => { if (!c.ev.includes(E[i].card)) c.ev.push(E[i].card); }); ctx.flat(); ctx.panel.parentNode.classList.add('rd');
    const bar = h(`<div class="bkn" aria-live="polite"></div>`); ctx.panel.insertBefore(bar, ctx.inn);
    ctx.inn.classList.add('bkt', 'read'); ctx.inn.innerHTML = `<div class="bkh"><b>${esc(cs.title)}</b><span>${esc(cs.tag)}</span></div>` + B.html(cs); ctx.inn.tabIndex = 0;
    const found = () => good.filter(i => st.got.includes(i)).length;
    const show = msg => {
      const n = found(); $$('.ev', ctx.inn).forEach(b => { const i = +b.dataset.i, on = st.got.includes(i) || mineToo.includes(i); b.classList.toggle('got', on && !!E[i].ok); b.classList.toggle('meh', on && !E[i].ok); });
      bar.innerHTML = `<p>${msg || (from ? 'The new part starts here. Scroll up to read the rest. ' : 'Read the whole case study. ') + `Then tap facts you could use in an exam answer: **numbers**, **problems** and **aims**. Find at least ${need}.`.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p><b>${n} of ${good.length} found</b>`;
      ctx.count(n < need ? `${n ? `Find ${need - n} more` : `Find ${need}`}` : n < good.length ? 'Find more, or go on' : 'You found them all'); ctx.main('Next', ctx.next, n < need);
    };
    $$('.ev', ctx.inn).forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; });
    ctx.inn.addEventListener('click', e => {
      const b = e.target.closest('.ev'); if (!b) { if (!e.target.closest('.kw,[data-zoom]')) show('That part doesn’t help with exam questions. Look for **numbers**, **problems** and **aims**.'.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')); return; }
      const i = +b.dataset.i, q = E[i]; if (!st.got.includes(i)) { st.got.push(i); ctx.save(st); if (q.ok) { if (!c.ev.includes(q.card)) c.ev.push(q.card); G.save(); G.snd('coin'); } else G.snd('tick'); }
      show(q.ok ? `<b>Useful:</b> ${G.T(q.card)}.${q.why ? ' ' + G.T(q.why) : ''}` : G.T(q.why || 'That won’t help you answer an exam question.'));
    });
    let wait = null; ctx.inn.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(() => { st.y = Math.round(ctx.inn.scrollTop); ctx.save(st); }, 200); });
    show(); const go = () => { if (st.y) ctx.inn.scrollTop = st.y; else if (from) { const e = $(`[data-n="${from}"]`, ctx.inn); if (e) ctx.inn.scrollTop = e.offsetTop - 8; } }; go(); requestAnimationFrame(go);
  };
})();
