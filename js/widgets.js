/* The building blocks every round is made from. Each one draws into a stage (picture) and a panel (words + controls). */
(function () {
  const G = window.G, W = G.W, T = G.T, h = G.h, $ = G.$, $$ = G.$$, gbp = G.gbp;
  const isWho = n => !!G.CAST[n];

  /* ---------- pictures ----------
     pic: ['cat', {a:'jar', o:{l:.3}, cap:'Your cash', x:70, h:50, say:'Hi', m:'sad'}] */
  G.pic = function (stage, pic) {
    stage.innerHTML = ''; stage._draw = null; if (!pic) return;
    const list = (Array.isArray(pic) ? pic : [pic]).map(q => typeof q === 'string' ? { a: q } : q), n = list.filter(q => q.x === undefined && !q.chip).length;
    const auto = { 1: [50], 2: [28, 72], 3: [18, 50, 82], 4: [13, 38, 63, 88], 5: [10, 30, 50, 70, 90], 6: [8, 25, 42, 58, 75, 92] }[n] || [50]; let i = 0;
    list.forEach((q, j) => {
      if (q.chip) { const e = h(`<div class="stagechip" style="left:${q.x || 50}%;bottom:${q.y || 50}%">${T(q.chip)}</div>`); stage.appendChild(e); return; }
      const x = q.x === undefined ? auto[i++] : q.x, who = isWho(q.a), o = Object.assign({ id: 's' + j }, q.o || {}); if (q.m) o.mood = q.m; if (q.arm) o.arm = q.arm; if (q.umb) o.umb = q.umb; if (q.wet) o.wet = true;
      const ht = q.h || (who ? 88 : 50), cap = q.cap ? `<div class="cap${q.capUp ? ' up' : ''}">${T(q.cap)}</div>` : '';
      const e = h(`<div class="sp ${who ? 'who' : ''} ${q.fx || ''} ${x < 26 ? 'lefty' : x > 74 ? 'righty' : ''}" data-h="${ht}" style="left:${x}%;height:${ht}%;bottom:calc(${q.y || 0}% + ${q.cap && !q.capUp ? (/\{/.test(q.cap) ? 66 : 44) : 17}px);--d:${(q.d === undefined ? j * .13 : q.d)}s"><div class="im">${G.art(q.a, o)}</div>${q.say ? `<div class="bub">${T(q.say)}</div>` : ''}${cap}</div>`);
      if (q.id !== undefined) e.dataset.id = q.id; e.dataset.under = q.cap && !q.capUp ? (/\{/.test(q.cap) ? 66 : 44) : 17;
      e.addEventListener('click', () => { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); G.snd('drop'); setTimeout(() => e.classList.remove('hop'), 460); });
      /* wide pictures must not spill out on a phone */
      const v = $('svg', e); if (v) { const vb = v.getAttribute('viewBox').split(' '); e.dataset.ar = vb[2] / vb[3]; }
      stage.appendChild(e);
    });
    G.fitPic(stage);
  };
  G.fitPic = function (stage) {
    const sw = stage.clientWidth, sh = stage.clientHeight, all = $$('.sp[data-h]', stage); stage.classList.toggle('tiny', sh < 46); if (!sw || !sh || !all.length) return;
    const room = sw / Math.max(1, all.length) * 1.32;
    all.forEach(e => {
      const who = e.classList.contains('who'), cap = $('.cap:not(.up)', e), base = +e.dataset.h, max = (sh - 6 - e.dataset.under), px = Math.min(sh * base / 100, max), w = px * e.dataset.ar;
      const at = parseFloat(e.style.left), lim = who ? room * 1.45 : Math.min(room, sw * .9, 2 * Math.min(at, 100 - at) / 100 * sw + 14); const f = w > lim ? lim / w : 1;
      e.style.height = (px * f) / sh * 100 + '%';
      const c = $('.cap', e); if (c) { c.style.width = c.style.marginLeft = ''; c.style.maxWidth = Math.max(96, room * .86) + 'px'; c.style.whiteSpace = c.scrollWidth > room * .86 ? 'normal' : 'nowrap'; if (c.style.whiteSpace === 'normal') c.style.width = Math.max(96, room * .86) + 'px'; }
      const b = $('.bub', e); if (b) b.style.display = sh < 100 ? 'none' : ''; if (b && sh >= 100) {
        b.style.maxWidth = Math.min(all.length === 1 ? 300 : 250, sw * (all.length > 2 ? .4 : all.length === 1 ? .8 : .5)) + 'px';
        const under = +e.dataset.under, bh = b.offsetHeight + 12, now = sh * parseFloat(e.style.height) / 100, most = (sh - under - bh) / .68;
        const tall = Math.max(Math.min(now, 58), Math.min(now, most)); e.style.height = tall / sh * 100 + '%'; b.style.bottom = Math.min(tall * .68 + 8, sh - under - bh + 4) + 'px';
      }
    });
    /* captions near an edge slide back inside */
    const L = stage.getBoundingClientRect(); $$('.cap,.stagechip', stage).forEach(c => { c.style.marginLeft = ''; const r = c.getBoundingClientRect(), over = r.right - (L.right - 4), under = L.left + 4 - r.left; if (over > 0) c.style.marginLeft = -over + 'px'; else if (under > 0) c.style.marginLeft = under + 'px'; });
  };
  /* the picture, or a chart. Charts are drawn again whenever their space changes size. */
  G.chartOn = (stage, d) => { stage._draw = d; d(); };
  G.scene = (ctx, s, pic) => { const st = ctx.stage, d = s.draw || (s.chart && s.chart.fixed !== undefined ? q => G.beChart(q, s.chart) : null); if (d) G.chartOn(st, () => d(st)); else G.pic(st, pic || s.pic || [{ a: 'cat', h: 86 }]); };
  const pct = l => Math.max(0, Math.min(1, l));
  G.fillLevel = (el, l) => { const f = $('.bfill', el); if (f) { const H = 132 * pct(l); f.setAttribute('y', 174 - H); f.setAttribute('height', H + 10); f.style.y = 174 - H + 'px'; f.style.height = H + 10 + 'px'; } };

  /* ---------- shared bits ---------- */
  const say = (s, cls) => `<p class="say ${cls || ''}">${T(s)}</p>`;
  G.sayHTML = say;
  /* info: {cols:['You','Fenn'], rows:[['Price','£9','£6'], …]} is a small table to read from */
  const info = s => s.info ? `<table class="cf info"><tr><th></th>${s.info.cols.map(c => `<th>${T(c)}</th>`).join('')}</tr>${s.info.rows.map(r => `<tr>${r.map(c => `<td>${T(c)}</td>`).join('')}</tr>`).join('')}</table>` : '';
  G.infoHTML = info;
  /* what to press, in a few words. Left out when the question already says it. */
  const how = (t, s) => s && /\b(tap|drag|pick|choose|move|build)\b/i.test(G.plain(s)) ? '' : `<p class="press">${T(t)}</p>`;
  G.how = how;
  const nums = s => info(s) + (s.data && !s.data[0].k ? `<div class="data">${s.data.map(T).join('')}</div>` : '');
  G.numsHTML = nums;
  const fbHTML = (kind, html) => `<div class="fb ${kind}" role="status"><span class="ic">${kind === 'yes' ? G.ICON.tick : G.ICON.look}</span><div>${html}</div></div>`;
  G.fbHTML = fbHTML;
  const setFb = (ctx, kind, s) => { let b = $('.fbbox', ctx.inn); if (!b) { b = h('<div class="fbbox"></div>'); ctx.inn.appendChild(b); } b.innerHTML = s ? fbHTML(kind, T(s)) : ''; if (s) ctx.inn.scrollTop = ctx.inn.scrollHeight; };
  G.setFb = setFb;
  const jolt = e => { e.classList.remove('back'); void e.offsetWidth; e.classList.add('back'); };
  G.jolt = jolt;

  /* ---------- simple steps ---------- */
  W.talk = (s, ctx) => { G.scene(ctx, s); ctx.inn.innerHTML = (s.sum ? `<div class="slate sum">${T(s.sum)}</div>` : '') + say(s.say, s.big ? 'big' : '') + nums(s); ctx.main(s.main || 'Next', ctx.next); };

  W.guess = (s, ctx) => {
    G.scene(ctx, s);
    const pics = s.opts.every(o => o.a);
    ctx.inn.innerHTML = say(s.say) + nums(s) + how('Tap what you think. It’s OK to guess.', s.say) + `<div class="opts ${pics ? 'pics ' + (s.opts.length === 3 ? 'three' : 'two') : ''}">` + s.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o.a ? G.art(o.a, o.o) : ''}<span>${T(o.t)}</span></button>`).join('') + '</div>';
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const o = s.opts[b.dataset.i]; G.snd('drop'); $$('.opt', ctx.inn).forEach(x => x.classList.toggle('dim', x !== b)); b.classList.add('sel'); $$('.opt.dim', ctx.inn).forEach(x => x.style.display = 'none'); setFb(ctx, 'hint', o.fb); ctx.main(s.main || 'Next', ctx.next); });
  };

  W.explore = (s, ctx) => {
    const seen = ctx.sub || []; let cur = null;
    const draw = () => {
      const it = cur === null ? null : s.items[cur];
      if (it && it.draw) G.chartOn(ctx.stage, () => it.draw(ctx.stage)); else if (!it) G.scene(ctx, s); else G.pic(ctx.stage, it.pic || [{ a: it.a, o: it.o, m: it.m, h: isWho(it.a) ? 92 : 66 }]);
      ctx.inn.innerHTML = say(it ? it.say : s.say) + (it ? seen.length < s.items.length ? how('Tap the next one.') : '' : how('Tap each one.', s.say)) + `<div class="opts pics ${s.items.length === 4 || s.items.length === 2 ? 'two' : 'three'}">` + s.items.map((x, i) => `<button type="button" class="opt ${i === cur ? 'sel' : ''} ${seen.includes(i) && i !== cur ? 'ok' : ''}" data-i="${i}">${s.nopic ? '' : G.art(x.a, x.o)}<span>${x.t}</span></button>`).join('') + '</div>';
      $$('.opt svg', ctx.inn).forEach(v => v.style.height = s.items.length > 4 ? 'min(44px,6vh)' : 'min(56px,7.5vh)');
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { cur = +b.dataset.i; if (!seen.includes(cur)) seen.push(cur); ctx.save(seen); G.snd('drop'); draw(); });
      ctx.main('Next', ctx.next, seen.length < s.items.length);
    };
    draw();
  };

  /* one missing word: drag it in */
  W.gap = (s, ctx) => {
    G.scene(ctx, s); let miss = 0;
    const parts = s.say.split('___'), order = ctx.r.shuffle(s.words.map((w, i) => i));
    ctx.inn.innerHTML = `<p class="say">${T(parts[0])}<button type="button" class="slot">?</button>${T(parts[1])}</p>${how('Tap the missing word.')}<div class="tray">${order.map(i => `<button type="button" class="card" data-i="${i}">${s.words[i]}</button>`).join('')}</div>`;
    const slot = $('.slot', ctx.inn);
    G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => [slot], one: true, drop: c => {
      const i = +c.dataset.i;
      if (i === (s.ok || 0)) { slot.textContent = s.words[i]; slot.classList.add('full'); slot.style.background = 'var(--profit)'; $('.tray', ctx.inn).remove(); G.snd('ok'); ctx.right(s.yes, slot, miss); }
      else { miss++; c.classList.add('used'); c.style.opacity = .35; jolt(c); G.snd('no'); if (ctx.isQ && miss >= 1) ctx.wrong({ did: `You chose “${s.words[i]}”.`, why: s.no && s.no[i] ? s.no[i] : 'It is a real business word, so it sounds right.', fix: s.fix || `The missing word is **${s.words[s.ok || 0]}**. ${s.yes}` }); else setFb(ctx, 'no', s.no && s.no[i] ? s.no[i] : 'That’s not the word. Try another one.'); }
    } });
  };

  /* pick one answer. Used for multiple choice and quick checks. */
  W.mcq = (s, ctx) => {
    G.scene(ctx, s);
    const idx = s.keep ? s.opts.map((o, i) => i) : ctx.r.shuffle(s.opts.map((o, i) => i)), pics = s.opts.every(o => o.a), need = s.opts.filter(o => o.ok).length, picked = [];
    ctx.inn.innerHTML = (s.kick ? `<p class="kicker">${T(s.kick)}</p>` : '') + say(s.say) + nums(s) + how(need > 1 ? `Tap ${need} answers, then check them.` : 'Tap one answer.', need > 1 ? '' : s.say) + `<div class="opts ${pics ? 'pics ' + (idx.length === 3 ? 'three' : 'two') : s.two ? 'two' : ''}">` + idx.map((i, k) => `<button type="button" class="opt" data-i="${i}">${s.exam ? `<span class="l">${'ABCDE'[k]}</span>` : ''}${s.opts[i].a ? G.art(s.opts[i].a, s.opts[i].o) : ''}<span>${T(s.opts[i].t).replace(/<\/?button[^>]*>/g, m => m[1] === '/' ? '</span>' : '<span class="n ' + ((m.match(/k-\w/) || [''])[0]) + '">')}</span></button>`).join('') + '</div>';
    const all = $$('.opt', ctx.inn);
    all.forEach(b => b.onclick = () => {
      if (b.disabled) return; const o = s.opts[b.dataset.i];
      if (need > 1) { if (picked.includes(b)) { picked.splice(picked.indexOf(b), 1); b.classList.remove('sel'); } else { picked.push(b); b.classList.add('sel'); } G.snd('tick'); ctx.main('Check my answers', () => { const bad = picked.find(q => !s.opts[q.dataset.i].ok); all.forEach(q => { q.disabled = true; }); if (!bad) { picked.forEach(q => q.classList.add('ok')); ctx.right(s.yes, b); } else { bad.classList.add('no'); const w = s.opts[bad.dataset.i]; ctx.wrong({ did: `You picked “${G.plain(w.t).replace(/[“”]/g, "")}”.`, why: w.why, fix: w.fix || s.fix }); } }, picked.length !== need); return; }
      all.forEach(q => { q.disabled = true; if (q !== b) q.classList.add('dim'); });
      if (o.ok) { b.classList.add('ok'); ctx.right(o.fb || s.yes, b); }
      else { b.classList.add('no'); if (ctx.isQ) ctx.wrong({ did: `You picked “${G.plain(o.t).replace(/[“”]/g, "")}”.`, why: o.why || 'These answers look alike.', fix: o.fix || s.fix }); else { G.snd('no'); setFb(ctx, 'no', o.fb || o.fix || o.why); setTimeout(() => { all.forEach(q => { q.classList.remove('dim'); if (q !== b) q.disabled = false; }); b.classList.remove('no'); b.classList.add('dim'); }, 500); } }
    });
    if (need > 1) ctx.main('Check my answers', null, true);
  };

  /* sort cards into bins, one card at a time */
  W.sort = (s, ctx) => {
    const cards = s.keep ? s.cards : ctx.r.shuffle(s.cards), st = ctx.sub || { i: 0, miss: 0 };
    G.scene(ctx, s);
    ctx.inn.innerHTML = say(s.say) + how('Tap the card, then tap the right box.') + `<div class="tray" style="min-height:74px"></div><div class="bins">${s.bins.map(b => `<button type="button" class="bin ${b.k ? 'k k-' + b.k : ''}" data-id="${b.id}">${b.a ? G.art(b.a, b.o) : ''}<span>${b.t}</span>${b.s ? `<small>${b.s}</small>` : ''}</button>`).join('')}</div>`;
    const tray = $('.tray', ctx.inn), bins = $$('.bin', ctx.inn);
    const dd = G.dnd({ cards: () => $$('.card', tray), spots: () => bins, drop: (c, b) => {
      const card = cards[st.i];
      if (b.dataset.id === card.bin) { G.snd('drop'); b.classList.remove('got'); void b.offsetWidth; b.classList.add('got'); st.i++; ctx.save(st); if (card.yes) setFb(ctx, 'yes', card.yes); else setFb(ctx); show(); }
      else { st.miss++; st.last = card; st.put = b.textContent; ctx.save(st); jolt(c); G.snd('no'); setFb(ctx, 'no', card.why); }
    } });
    const show = () => {
      if (st.i >= cards.length) { tray.innerHTML = ''; tray.style.display = 'none'; bins.forEach(b => b.disabled = true); const lim = Math.max(1, Math.floor(cards.length / 4)); if (ctx.isQ && st.miss > lim) ctx.wrong({ did: `You put ${st.miss} cards in the wrong box. One was “${G.plain(st.last.t)}”.`, why: s.trap || 'Some of these look alike.', fix: `“${G.plain(st.last.t)}” goes in **${G.plain((s.bins.find(b => b.id === st.last.bin) || {}).t || '')}**. ${st.last.why}` }); else ctx.right(s.yes, bins[0], st.miss); return; }
      const c = cards[st.i]; tray.innerHTML = `<button type="button" class="card">${c.a ? G.art(c.a, c.o) : ''}<span>${c.t}</span></button>`; dd.refresh(); ctx.count(`${cards.length - st.i} to sort`);
    };
    show();
  };

  /* a character says what they need; hand them the right thing */
  W.give = (s, ctx) => {
    const st = ctx.sub || { i: 0, miss: 0 }, rounds = s.rounds;
    const show = () => {
      const q = rounds[st.i];
      G.pic(ctx.stage, [{ a: q.who, m: q.m || 'ok', say: q.ask, x: 50, h: 94, fx: 'walk', wet: q.wet, d: 0 }].concat(q.pic || []));
      const th = s.fixed ? s.things : ctx.r.shuffle(s.things.filter(x => !q.only || q.only.includes(x.id)));
      ctx.inn.innerHTML = say(s.say) + how('Tap the right card.', s.say) + `<div class="tray">${th.map(x => `<button type="button" class="card ${x.k ? 'k k-' + x.k : ''}" data-id="${x.id}" ${x.k ? '' : ''}>${x.a ? G.art(x.a, x.o) : ''}<span>${x.t}</span></button>`).join('')}</div>`;
      ctx.count(`${st.i + 1} of ${rounds.length}`); ctx.main(null);
      const spot = $('.sp.who', ctx.stage);
      G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => [spot], one: true, drop: c => {
        if (c.dataset.id === q.ok) { G.pic(ctx.stage, [{ a: q.who, m: 'happy', arm: 'cheer', say: q.thanks || 'Yes! Thank you.', x: 50, h: 94, d: 0 }]); G.snd('ok'); $$('.card', ctx.inn).forEach(x => { x.classList.add('used'); if (x !== c) x.style.display = 'none'; }); st.i++; ctx.save(st); setFb(ctx, 'yes', q.why); if (st.i >= rounds.length) { if (ctx.isQ && st.miss > Math.floor(rounds.length / 3)) ctx.wrong({ did: `“${st.bad}” was the wrong card.`, why: s.trap || 'These words are easy to mix up.', fix: st.why }); else ctx.right(rounds.length > 1 ? s.yes : null, c, st.miss); } else ctx.main('Next person', show); if (s.nextWord && st.i < rounds.length) ctx.main(s.nextWord, show); }
        else { st.miss++; st.bad = c.textContent.trim(); st.why = q.no && q.no[c.dataset.id] || q.hint || q.why; ctx.save(st); jolt(c); G.snd('no'); c.classList.add('used'); c.style.opacity = .35; setFb(ctx, 'no', st.why); }
      } });
    };
    if (st.i >= rounds.length) st.i = 0; show();
  };

  /* put things in order: tap or drag each one into the next space */
  W.order = (s, ctx) => {
    G.scene(ctx, s); let at = 0, miss = 0; const cards = ctx.r.shuffle(s.items.map((x, i) => i));
    ctx.inn.innerHTML = say(s.say) + how('Tap the one that comes first. Then the next.', s.say) + `<div class="steps ord">${s.items.map((x, i) => `<div class="s"><em>${s.nums ? s.nums[i] : i + 1}</em><button type="button" class="slot" style="width:100%;min-height:46px" data-i="${i}"></button></div>`).join('')}</div><div class="tray">${cards.map(i => `<button type="button" class="card" style="font-size:17px" data-i="${i}">${s.items[i].t}</button>`).join('')}</div>`;
    const slots = $$('.slot', ctx.inn), hot = () => slots.forEach((q, i) => { q.style.display = ''; q.parentNode.style.display = i <= at ? '' : 'none'; q.classList.toggle('hot', i === at); }); hot();
    G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => slots, one: true, oneSpot: () => slots[at], drop: c => {
      const i = +c.dataset.i;
      if (i === at) { slots[at].textContent = s.items[i].t; slots[at].classList.add('full'); slots[at].style.background = 'var(--profit)'; c.remove(); at++; G.snd('drop'); setFb(ctx, 'yes', s.items[i].yes); if (at >= s.items.length) { $('.tray', ctx.inn).remove(); if (ctx.isQ && miss > 2) ctx.wrong({ did: 'You put a few steps in too early.', why: 'All the steps happen, so it’s easy to mix up the order.', fix: s.fix || s.yes }); else ctx.right(s.yes, slots[at - 1], miss); } else hot(); }
      else { miss++; jolt(c); G.snd('no'); setFb(ctx, 'no', s.items[i].no || 'That comes later. What has to happen first?'); }
    } });
  };

  /* ---------- formulas ---------- */
  const piece = (f, id) => f.pieces[id];
  W.build = (s, ctx) => {
    const f = G.formulas[s.f], line = f.line, slots = line.filter(x => x.s), extra = (s.recall ? f.extra : (f.extra || []).slice(0, 1)) || [];
    let miss = 0, left = slots.length; ctx.flat();
    G.pic(ctx.stage, s.pic || f.pic || [{ a: 'cat', m: 'sly', h: 86 }]);
    const ids = ctx.r.shuffle(slots.map(x => x.s).concat(extra.map(x => x.id)));
    const get = id => piece(f, id) || extra.find(x => x.id === id);
    ctx.inn.innerHTML = say(s.say || (s.recall ? `How do you work out **${f.name.toLowerCase()}**? Build the sum from memory.` : `How do you work out **${f.name.toLowerCase()}**? Build the sum.`)) + how(`Tap a card, then tap its space.${extra.length ? extra.length > 1 ? ` You won’t need ${extra.length} of them.` : ' You won’t need one of them.' : ''}`) +
      `<div class="slate formula"><span class="n k-${f.k}" style="font-size:19px"><b>${f.name}</b></span><span class="op">=</span>${line.map(x => x === '(' ? '<span class="grp"><span class="op">(</span>' : x === ')' ? '<span class="op">)</span></span>' : x.s ? `<button type="button" class="slot" data-s="${x.s}">${s.recall ? '?' : piece(f, x.s).clue || '?'}</button>` : `<span class="op">${x}</span>`).join('')}</div><div class="tray${ids.length > 3 ? ' tight' : ''}">${ids.map(id => `<button type="button" class="card k k-${get(id).k}" data-id="${id}">${get(id).t}</button>`).join('')}</div>`;
    const same = (a, b) => a === b || (f.same || []).some(g => g.includes(a) && g.includes(b) && !slotEl(a, b));
    const slotEl = () => false;
    G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => $$('.slot:not(.full)', ctx.inn), drop: (c, sl) => {
      const id = c.dataset.id, want = sl.dataset.s;
      if (same(id, want) && piece(f, id)) {
        /* price x quantity and quantity x price are both right: swap the labels over */
        if (id !== want) { const other = $$('.slot:not(.full)', ctx.inn).find(q => q.dataset.s === id); if (other) other.dataset.s = want; }
        sl.dataset.s = id; sl.textContent = piece(f, id).t; sl.classList.add('full', 'k-' + piece(f, id).k); c.remove(); left--; G.snd('drop'); setFb(ctx, 'yes', piece(f, id).say);
        if (!left) { $('.tray', ctx.inn).remove(); G.snd('ok'); if (ctx.isQ && miss > 1) ctx.wrong({ did: 'You put some cards in the wrong space.', why: 'All the cards are about money, so they’re easy to mix up.', fix: f.means }); else ctx.right(f.means, sl, miss); }
      } else { miss++; jolt(c); G.snd('no'); const w = (f.wrong || {})[id + '>' + want] || (get(id).no) || `This space needs ${piece(f, want).hint || piece(f, want).say}`; setFb(ctx, 'no', w); }
    } });
  };

  /* worked example, one line at a time */
  W.worked = (s, ctx) => {
    let i = ctx.sub || 0; const n = s.rows.length;
    const draw = () => {
      const row = s.rows[i - 1], old = s.rows[i - 2];
      if (row && row.draw) G.chartOn(ctx.stage, () => row.draw(ctx.stage)); else G.scene(ctx, s, row && row.pic);
      if (i === 0) ctx.inn.innerHTML = say(s.why) + (s.data ? `<div class="data">${s.data.map(T).join('')}</div>` : '');
      else ctx.inn.innerHTML = (old ? `<div class="slate sum old">${T(old.sum)}</div>` : '') + `<div class="slate sum">${T(row.sum)}</div>` + say(row.say);
      ctx.count(i ? `Step ${i} of ${n}` : `Example: ${n} step${n > 1 ? 's' : ''}`);
      if (i >= n && !s.main) return ctx.main('Next', ctx.next); ctx.main(i === 0 ? 'Show step 1' : i < n ? `Show step ${i + 1}` : s.main, () => { if (i >= n) return ctx.next(); i++; ctx.save(i); G.snd('drop'); draw(); });
    };
    draw();
  };

  /* ---------- calculations ---------- */
  const near = (a, b, tol) => Math.abs(a - b) <= (tol || .005);
  /* what the answer should look like */
  const form = s => s.form || (s.unit === '£' ? 'Your answer: a number in £.' : s.unit === '%' ? 'Your answer: a %.' : s.unit ? `Your answer: a number of ${s.unit}.` : 'Your answer: a number.') + (s.neg ? ` ${s.neg}` : '');
  G.formOf = form;
  const showAns = (v, u) => u === '£' ? gbp(v) : u === '%' ? G.num(v) + '%' : G.num(v) + (u ? ' ' + u : '');
  G.showAns = showAns;
  const key = (ctx, fn) => { const f = e => { if (!ctx.inn.isConnected) return document.removeEventListener('keydown', f); if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return; if (fn(e.key)) e.preventDefault(); }; document.addEventListener('keydown', f); return () => document.removeEventListener('keydown', f); };

  /* type one number with a small keypad */
  G.askNumber = function (ctx, o) { /* o: html, unit, check(n) -> true | message, done */
    let v = '';
    ctx.inn.innerHTML = o.html + `<div class="ask">${o.unit === '£' ? '<span>£</span>' : ''}<span class="ansbox" aria-live="polite"></span>${o.unit && o.unit !== '£' ? `<span>${o.unit}</span>` : ''}</div><div class="pad num">${['1', '2', '3', '4', '5', '−', '6', '7', '8', '9', '0', '.'].map(k => `<button type="button" data-k="${k}" class="${k === '−' ? 'o' : ''}">${k === '−' ? '<span aria-label="minus">−</span>' : k}</button>`).join('')}</div>`;
    const box = $('.ansbox', ctx.inn), show = () => { box.textContent = v; ctx.main('Check my answer', check, v === '' || v === '−'); };
    const press = k => { if (k === 'back') v = v.slice(0, -1); else if (k === '−') v = v[0] === '−' ? v.slice(1) : '−' + v; else if (k === '.' && v.includes('.')) return; else if (v.length < 8) v += k; G.snd('tick'); show(); };
    const off = key(ctx, k => { if (/^[0-9.]$/.test(k)) { press(k); return true; } if (k === '-') { press('−'); return true; } if (k === 'Backspace') { press('back'); return true; } if (k === 'Enter' && v) { check(); return true; } });
    const check = () => { const n = parseFloat(v.replace('−', '-')), r = o.check(n); if (r === true) { off(); $('.pad', ctx.inn).remove(); box.style.background = 'var(--okbg)'; o.done(n); } else { jolt(box); G.snd('no'); setFb(ctx, 'no', r); v = ''; box.textContent = ''; ctx.main('Check my answer', check, true); } };
    const p = $('.pad', ctx.inn); p.insertAdjacentHTML('afterend', ''); $$('button', p).forEach(b => b.onclick = () => press(b.dataset.k));
    box.onclick = () => press('back'); box.title = 'Tap to rub out'; show();
  };

  const chip = d => `{${d.k}:${d.v}|${d.t}${d.why ? '|' + d.why : ''}}`;
  G.chipOf = chip;
  W.calc = (s, ctx) => {
    const st = ctx.sub || { p: 0, i: 0 };
    const help = s.help && (s.guided || ctx.guided);
    const intro = () => { G.scene(ctx, s); ctx.inn.innerHTML = (s.kick ? `<p class="kicker">${T(s.kick)}</p>` : '') + say(s.why) + `<div class="data">${s.data.map(d => T(chip(d))).join('')}</div><p class="say ques">${T(s.ask)}</p>` + (s.note ? say(s.note, 'small') : ''); ctx.main(help ? 'Do it step by step' : 'Open calculator', () => { st.p = 1; ctx.save(st); go(); }); };
    const go = () => help ? guided() : alone();
    function guided() {
      const q = s.help[st.i];
      if (!q) { G.scene(ctx, s); ctx.inn.innerHTML = `<div class="slate sum">${T(s.help[s.help.length - 1].done)}</div>` + say(s.end); return ctx.right(null, ctx.inn.firstElementChild); }
      const prev = s.help[st.i - 1]; ctx.count(`Step ${st.i + 1} of ${s.help.length}`);
      G.askNumber(ctx, { unit: q.unit, html: say(q.ask) + `<div class="slate sum">${T(q.sum)} <span class="op">=</span> <b>?</b></div>`, check: n => near(n, q.ans, q.tol) ? true : (q.no && q.no(n)) || q.hint, done: () => { G.snd('drop'); ctx.inn.innerHTML = `<div class="slate sum">${T(q.done)}</div>` + say(q.say); st.i++; ctx.save(st); if (st.i >= s.help.length) { ctx.inn.innerHTML += ''; ctx.main('What does it mean?', guided); } else ctx.main('Next step', guided); } });
    }
    function alone() {
      let tk = [], res = null; if (!s.chart) ctx.flat();
      G.scene(ctx, s); ctx.count('');
      ctx.inn.innerHTML = say(s.ask, 'ques') + (s.note ? say(s.note, 'small') : '') + how(form(s)) + `<div class="data noexplain">${s.data.map((d, i) => T(chip(d)).replace('<button', `<button data-i="${i}"`)).join('')}</div><div class="disp" aria-live="polite"></div><div class="pad">${[['7'], ['8'], ['9'], ['÷', 'o'], ['(', 'o'], ['4'], ['5'], ['6'], ['×', 'o'], [')', 'o'], ['1'], ['2'], ['3'], ['−', 'o'], ['⌫', 'rub'], ['0'], ['.'], ['=', 'eq'], ['+', 'o'], ['C', 'rub']].map(k => `<button type="button" data-k="${k[0]}" class="${k[1] || ''}" ${k[0] === '⌫' ? 'aria-label="rub out"' : k[0] === 'C' ? 'aria-label="clear"' : ''}>${k[0]}</button>`).join('')}</div>`;
      const disp = $('.disp', ctx.inn), map = { '÷': '/', '×': '*', '−': '-', '+': '+', '(': '(', ')': ')' };
      const val = () => { const out = []; tk.forEach(q => { if (q.op) out.push(map[q.op]); else out.push(parseFloat(q.v)); }); return G.evalTokens(out); };
      const show = () => { const v = val(); disp.innerHTML = tk.length ? tk.map(q => q.chip ? `<span class="n k-${q.chip.k}"><b>${q.chip.v}</b><i>${q.chip.t}</i></span>` : q.op ? `<span class="op">${q.op}</span>` : `<span>${q.v}</span>`).join('') + (res !== null ? `<span class="res">= ${s.unit === '£' ? gbp(G.M.r2(res)) : G.num(res)}</span>` : '') : `<span class="ph">Type your sum, or just your answer</span>`; ctx.main('Check my answer', check, v === null); };
      const press = k => {
        const lastT = tk[tk.length - 1];
        if (res !== null && k !== '=' && k !== '⌫' && k !== 'C') { if (map[k]) tk = [{ v: String(res) }]; else if (k !== '=') tk = []; res = null; }
        if (k === 'C') { tk = []; res = null; } else if (k === '⌫') { if (res !== null) res = null; else { const l = tk[tk.length - 1]; if (l && l.v && !l.chip && l.v.length > 1) l.v = l.v.slice(0, -1); else tk.pop(); } }
        else if (k === '=') { const v = val(); if (v !== null) res = v; else G.toast('Your sum isn’t finished yet.'); }
        else if (map[k]) tk.push({ op: k });
        else { const l = tk[tk.length - 1]; if (l && l.v !== undefined && !l.chip) { if (!(k === '.' && l.v.includes('.')) && l.v.length < 9) l.v += k; } else tk.push({ v: k === '.' ? '0.' : k }); }
        G.snd('tick'); show();
      };
      const off = key(ctx, k => { const m = { '/': '÷', '*': '×', 'x': '×', '-': '−', '+': '+', '(': '(', ')': ')', 'Backspace': '⌫', '=': '=' }; if (/^[0-9.]$/.test(k)) { press(k); return true; } if (m[k]) { press(m[k]); return true; } if (k === 'Enter') { if (res !== null) check(); else press('='); return true; } });
      $$('.pad button', ctx.inn).forEach(b => b.onclick = () => press(b.dataset.k));
      $$('.data .n', ctx.inn).forEach(b => b.onclick = () => { if (res !== null) { tk = []; res = null; } const d = s.data[b.dataset.i]; tk.push({ v: String(d.n), chip: d }); G.snd('tick'); show(); });
      function check() {
        const v = val(); if (v === null) return; off(); $$('.pad,.data', ctx.inn).forEach(x => x.remove()); disp.innerHTML = `<span class="ph">Your answer</span><span class="res">${showAns(G.M.r2(v), s.unit)}</span>`; ctx.count('');
        if (near(v, s.ans, s.tol)) ctx.right(s.end, disp);
        else { const m = (s.mistakes || []).find(q => q && isFinite(q.v) && !near(q.v, s.ans, s.tol) && near(v, q.v, .02)); const right = ` The right answer is **${showAns(G.M.r2(s.ans), s.unit)}**.`; ctx.wrong(m ? Object.assign({}, m, { fix: m.fix + right }) : { did: `You got ${showAns(G.M.r2(v), s.unit)}. That isn’t the answer.`, why: s.data.length > 2 ? 'There are a few numbers here, so it’s easy to use one in the wrong place.' : 'It’s easy to pick the wrong sign: ÷, ×, − or +.', fix: s.first + right }); }
      }
      show();
    }
    if (st.p === 0) intro(); else go();
  };

  /* find the wrong line in somebody's working */
  W.spot = (s, ctx) => {
    G.scene(ctx, s);
    ctx.inn.innerHTML = say(s.say) + `<div class="opts">${s.rows.map((r, i) => `<button type="button" class="opt" data-i="${i}" style="justify-content:center"><span class="sum" style="font-size:19px">${T(r).replace(/<button/g, '<span').replace(/<\/button>/g, '</span>')}</span></button>`).join('')}</div>`;
    const all = $$('.opt', ctx.inn);
    all.forEach(b => b.onclick = () => { all.forEach(q => { q.disabled = true; if (q !== b) q.classList.add('dim'); }); if (+b.dataset.i === s.bad) { b.classList.add('ok'); ctx.right(s.yes, b); } else { b.classList.add('no'); ctx.wrong({ did: 'You tapped a different line.', why: s.trap || 'It’s easy to miss the mistake in another line.', fix: s.fix }); } });
  };

  /* ---------- long answers ---------- */
  const CMD = { Explain: '3 marks. Write one point. Then 2 sentences that say what happens next. If it says “way” or “method”, say how it works. If it says “benefit”, “drawback” or “impact”, say what it causes.', Outline: '2 marks. Write one point. Then a joining word, like “as a result”, and what happens next. Use a fact from the case study.', Discuss: '6 marks. Write 2 paragraphs. In each one, make a point, then write 3 sentences that say what happens next. Use the business word more than once.', Analyse: '6 marks. Write 2 paragraphs, with a different point in each. Say what happens next at least 5 times. Use at least 4 facts from the case study.', Justify: '9 marks. Choose one option. Write what’s good about it. Then “However” and what’s bad about it. Then your decision.', Evaluate: '12 marks, only in Section C. Write the reasons for. Then “However” and the reasons against. Then your decision.', Calculate: '2 marks. Work out a number. Show your working, and write the answer with its unit.', State: '1 mark. Write one short point, with a fact from the case study.', Identify: 'Find or name the right thing.', Define: 'Say what the word means.' };
  G.CMD = CMD;
  Object.keys(CMD).forEach(k => { G.words[k.toLowerCase()] = CMD[k]; });
  const qLine = s => `<p class="kicker"><button type="button" class="kw" data-w="${s.cmd.toLowerCase()}">${s.cmd}</button> ${s.q} <b>(${s.marks} mark${s.marks === 1 ? '' : 's'})</b></p>`;
  G.qLine = qLine;
  W.chain = (s, ctx) => {
    const st = ctx.sub || { i: 0, miss: 0 }, n = s.links.length;
    ctx.flat(); G.scene(ctx, s); if (s.ph === 'play') ctx.turns(n);
    const chips = () => `<div class="links">${s.links.map((l, i) => `<button type="button" class="link ${i < st.i ? '' : i === st.i ? 'now' : 'todo'}" data-i="${i}" ${i >= st.i ? 'disabled' : ''}>${i < st.i ? G.ICON.tick : ''}${l.role}</button>`).join('')}${s.write ? `<span class="link ${st.i >= n ? 'now' : 'todo'}">${s.write.role || 'You write'}</span>` : ''}</div>`;
    const recall = () => $$('.link[data-i]', ctx.inn).forEach(b => b.onclick = () => G.pop(`<h3>${s.links[b.dataset.i].role}</h3><p>${T(s.links[b.dataset.i].opts.find(o => o.ok).t)}</p><p><b>${s.links[b.dataset.i].mark || ''}</b></p>`));
    const show = () => {
      if (st.i >= n) return s.write ? writeOne() : finish();
      const l = s.links[st.i], op = ctx.r.shuffle(l.opts.map((o, i) => i)); ctx.count(`Sentence ${st.i + 1} of ${n + (s.write ? 1 : 0)}`);
      ctx.inn.innerHTML = qLine(s) + chips() + `<button type="button" class="bin" style="min-height:60px"><span>${l.role}…</span><small>${l.hint ? l.hint + ' ' : ''}Tap the best sentence.</small></button><div class="tray">${op.map(i => `<button type="button" class="card" style="font-size:17.5px;text-align:left" data-i="${i}">${T(l.opts[i].t)}</button>`).join('')}</div>`;
      ctx.main(null); recall();
      const bin = $('.bin', ctx.inn);
      G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => [bin], one: true, drop: c => {
        const o = l.opts[c.dataset.i];
        if (o.ok) { bin.innerHTML = `<span>${T(o.t)}</span>`; bin.style.background = 'var(--okbg)'; $('.tray', ctx.inn).remove(); st.i++; ctx.save(st); G.snd('ok'); setFb(ctx, 'yes', (l.mark ? `**${l.mark}** ` : '') + (o.why || '')); ctx.main(st.i >= n && !s.write ? 'See full answer' : 'Next sentence', show); }
        else { st.miss++; ctx.save(st); if (s.ph === 'play') ctx.slip(); c.classList.add('used'); c.style.opacity = .35; jolt(c); G.snd('no'); setFb(ctx, 'no', o.why); }
      } });
    };
    const writeOne = () => { ctx.count('Write the last sentence'); G.write(ctx, Object.assign({ head: qLine(s) + chips(), cmd: s.cmd }, s.write), finish); recall(); };
    const finish = () => { if (ctx.isQ && st.miss > Math.floor(n / 2)) ctx.wrong({ did: 'You chose the wrong sentence a few times.', why: 'They were true, but they didn’t follow on from the sentence before.', fix: 'Read the last sentence. Then ask: “What happens because of that?”' }); else ctx.right(s.yes || 'That’s a full answer. Each sentence says what happens because of the one before.', ctx.inn.firstElementChild, st.miss); };
    show();
  };
  /* type it, compare it, tick it */
  G.write = function (ctx, o, done) {
    ctx.inn.innerHTML = (o.head || '') + G.sayHTML(o.prompt) + `<textarea aria-label="Your answer" placeholder="${o.start || 'Type your answer here'}"></textarea>`;
    const ta = $('textarea', ctx.inn); const saved = ctx.sub && ctx.sub.txt; if (saved) ta.value = saved;
    const upd = () => ctx.main('Check my answer', mark, ta.value.trim().length < (o.min || 12)); ta.oninput = () => { if (ctx.sub && typeof ctx.sub === 'object') { ctx.sub.txt = ta.value; ctx.save(ctx.sub); } upd(); }; upd();
    ctx.alt('Show me an example', () => { G.pop(`<h3>A good answer</h3><p>${T(o.model)}</p>`); });
    function mark() {
      const mine = G.esc(ta.value.trim()); ctx.alt(null);
      ctx.inn.innerHTML = `<div class="slate" style="font-size:18px;line-height:1.45"><b>Your answer:</b> ${mine}</div><div class="model" style="font-size:18px"><b>A good answer:</b> ${T(o.model)}</div>`; ctx.count('Compare the two'); ctx.main('Mark my answer', tick);
    }
    function tick() {
      const mine = G.esc((ctx.sub && ctx.sub.txt || ta.value).trim()); ctx.count('Mark your answer');
      ctx.inn.innerHTML = `<div class="slate" style="font-size:18px;line-height:1.45"><b>Your answer:</b> ${mine}</div>` + G.sayHTML('What did your answer have? Tick each one that’s true.', 'small') + `<div class="opts">${o.check.map(c => `<button type="button" class="check" role="checkbox" aria-checked="false"><span class="bx">${G.ICON.tick}</span><span>${T(c)}</span></button>`).join('')}</div>`;
      const cs = $$('.check', ctx.inn); const u = () => ctx.main('Finish marking', () => { const n = cs.filter(c => c.getAttribute('aria-checked') === 'true').length; if (n < cs.length && !(o.q && !n && ctx.isQ)) { const miss = cs.filter(c => c.getAttribute('aria-checked') !== 'true').map(c => c.textContent.trim())[0]; G.pop(`<h3>Thanks for being honest</h3><p>Next time, try this one: <b>${miss}</b></p>`); } done(n, cs.length); });
      cs.forEach(c => c.onclick = () => { c.setAttribute('aria-checked', c.getAttribute('aria-checked') !== 'true'); G.snd('tick'); }); u();
    }
  };
  W.write = (s, ctx) => { G.scene(ctx, s); if (!ctx.sub) ctx.sub = {}; G.write(ctx, Object.assign({ head: s.q ? qLine(s) + info(s) : '' }, s), n => n === 0 && ctx.isQ ? ctx.wrong({ did: 'You didn’t tick anything on the list.', why: 'Exam answers take practice.', fix: `Next time, start with this one: **${s.check[0]}**.` }) : ctx.right(s.yes || 'You wrote an answer and marked it yourself.', ctx.inn.firstElementChild)); };

  /* slider that shows cause and effect */
  W.slide = (s, ctx) => {
    let v = s.start, touched = false; const need = s.need;
    ctx.inn.innerHTML = say(s.say) + `<div class="sl"><div class="top"><span>${s.label}</span><span class="v"></span></div><input type="range" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${v}" style="--c:${s.col || 'var(--qty)'}" aria-label="${s.label}"></div><div class="out"></div>`;
    const inp = $('input', ctx.inn), out = $('.out', ctx.inn), vv = $('.v', ctx.inn);
    const upd = () => { v = +inp.value; vv.innerHTML = T(s.val(v)); const r = s.show(v); if (r.pic) { const sig = JSON.stringify(r.pic); if (sig !== upd.sig) { const first = !upd.sig; upd.sig = sig; G.pic(ctx.stage, r.pic); if (!first) $$('.sp .im', ctx.stage).forEach(e => e.style.animation = 'none'); } } out.innerHTML = r.sum ? `<div class="slate sum">${T(r.sum)}</div>` : ''; const top = $('.say', ctx.inn); if (r.say && touched) top.innerHTML = T(r.say); else { top.innerHTML = T(s.say); if (r.say) out.innerHTML += say(r.say, 'small'); } const ok = need ? need(v) : touched; ctx.main(s.main || 'Next', ctx.next, !ok); };
    inp.oninput = () => { touched = true; upd(); }; upd();
  };

})();
