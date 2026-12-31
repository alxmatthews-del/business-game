/* Your own street: the shop with 15 things, photos, the notebook, and "What should I do?" */
(function () {
  const G = window.G, h = G.h, $ = G.$, $$ = G.$$, T = G.T, gbp = G.gbp, W = G.world, N = G.town, app = document.getElementById('app'), S = () => G.S.town;
  /* everything together costs more than all the rounds and quests can pay, so there is always a choice to make */
  const SHOP = G.SHOP = [
    { id: 'mat', name: 'Welcome mat', p: 25, prop: 'mat', x: -18, y: -5, h: 24, z: 2, about: 'It says “Come in”. Friendly, and cheap.', tap: 'Squelch. A very wet welcome.' },
    { id: 'bed', name: 'Bed for Tuppence', p: 40, prop: 'bed', x: 205, y: -6, h: 52, z: 2, about: 'She says she doesn’t want it. She’s already in it.', tap: 'Still warm. She was just here.' },
    { id: 'pots', name: 'Flower pots', p: 60, prop: 'pots', x: -205, y: -5, h: 86, z: 2, about: 'They love the rain. Somebody has to.', tap: 'The flowers wave back.' },
    { id: 'bench', name: 'Dry bench', p: 90, prop: 'bench', x: 330, y: -5, h: 76, z: 2, about: 'It has its own little drain. People stop and stay.', tap: 'Dry! Actually dry!' },
    { id: 'post', name: 'Red postbox', p: 120, prop: 'postbox', x: -318, y: -4, h: 132, z: 2, about: 'Letters get wet much more slowly in here.', tap: 'Something inside says “Thank you”.' },
    { id: 'lights', name: 'Paper lanterns', p: 150, prop: 'lanterns', x: 0, y: 398, h: 88, z: 3, light: [300, 120], about: 'Six lanterns over your stall. They glow all night.', tap: 'They swing, and the whole street changes colour.' },
    { id: 'rack', name: 'Umbrella stand', p: 180, prop: 'rack', x: 470, y: -4, h: 150, z: 2, about: 'People can see more of what you sell.', tap: 'Fwump, fwump, fwump. All open.' },
    { id: 'tree', name: 'Rain tree', p: 220, prop: 'tree', x: -470, y: -4, h: 268, z: 2, about: 'The driest place in Mizzle is under it.', tap: 'Drip. Right down your neck.' },
    { id: 'cocoa', name: 'Cocoa cart', p: 290, prop: 'cocoa', x: 660, y: -4, h: 178, z: 2, about: 'Hot chocolate for people who are waiting in the rain.', tap: 'Two cups, please. Both for you.' },
    { id: 'neon', name: 'Neon sign', p: 360, prop: 'neon', x: 0, y: 432, h: 128, z: 1, light: [360, 130], about: 'It says “Stay dry”. You can see it from the Docks.', tap: 'Bzzz. It winks at you.' },
    { id: 'clock', name: 'Street clock', p: 480, prop: 'streetclock', x: -620, y: -4, h: 300, z: 2, light: [252, 120], about: 'Nobody can say they were late because of the rain.', tap: 'Ding! It’s always nearly teatime.' },
    { id: 'harp', name: 'Rain organ', p: 560, prop: 'harp', x: 850, y: -4, h: 200, z: 2, about: 'Seven pipes. The rain plays them. Tap it to join in.', tap: 'The rain knows this song.', harp: 1 },
    { id: 'pond', name: 'Duck fountain', p: 640, prop: 'fountain', x: -830, y: -4, h: 190, z: 2, about: 'More water. In Mizzle. Pip says it’s art.', tap: 'The duck looks very proud.' },
    { id: 'statue', name: 'Statue of Tuppence', p: 780, prop: 'catstatue', x: 1050, y: -4, h: 290, z: 2, about: 'She says it was your idea. It wasn’t.', tap: 'Tuppence is behind you, taking notes.' },
    { id: 'balloon', name: 'Umbrella balloon', p: 950, prop: 'airballoon', x: -170, y: 330, h: 300, z: 1, bob: 9, about: 'It floats over your street. You can see it for miles.', tap: 'Someone up there drops a tiny umbrella.' }
  ];
  SHOP.forEach(i => { i.shop = i.id; W.items.push(i); });
  G.words['opportunity cost'] = 'The next best thing you gave up when you made a choice.';
  let note = 0;
  W.onItem = (x, y) => { const L = SHOP.filter(i => S().own[i.id]).reverse(), i = L.find(q => Math.abs(q.x - x) < Math.max(60, q.h * .45) && y > (q.y || 0) - 10 && y < (q.y || 0) + q.h); if (!i) return false; i.hop = 1; if (i.harp) { [0, 4, 7, 9, 12, 7, 4].forEach((n, k) => setTimeout(() => G.note(n + (note % 3) * 2), k * 130)); note++; } else G.snd('pop'); G.toast(i.tap); return true; };

  /* ---------------- your street ---------------- */
  N.mine = function (cam) {
    G.ui.stop(); G.unpop(); const s = S(); s.at = 'mine'; G.save(); const n = SHOP.filter(i => s.own[i.id]).length;
    document.body.classList.toggle('calm', G.calm());
    app.innerHTML = `<div class="scr town" data-p="mine">${N.head('Go to the map', G.ICON.map, 'My street', n ? `${n} of ${SHOP.length} things bought` : G.S.name || 'Your stall')}<div class="tags"></div><div class="tbot"><div class="trow"><button type="button" class="btn" data-a="photo">Photo</button><button type="button" class="btn" data-a="shop">Street things</button><button type="button" class="btn main" data-a="room">Go inside</button></div></div></div>`;
    N.bindHead(() => { G.snd('tick'); N.map(); }); $('[data-a=shop]', app).onclick = () => { G.snd('door'); N.shop(); }; $('[data-a=photo]', app).onclick = N.photo; $('[data-a=room]', app).onclick = () => { G.snd('door'); G.tune(null); G.room.open(); };
    W.view('home', Math.min(innerHeight * .8, $('.tbot', app).getBoundingClientRect().top - 40), cam || 0, 0); W.refresh(); G.tune([0, 4, 7, 9, 12, 9, 7, 4], 220, .5);
  };

  /* ---------------- the shop ---------------- */
  N.shop = function () {
    const own = S().own; G.tune(null);
    G.ui.sheet('Things for my street', `<p class="shopm">You have {c:${gbp(G.S.jar)}|to spend}. Everything here goes on your street.</p>`.replace(/\{.*\}/, m => T(m)) + `<div class="shopg">${SHOP.map(i => `<button type="button" class="shopi ${own[i.id] ? 'own' : i.p > G.S.jar ? 'dear' : ''}" data-i="${i.id}"><span class="pc">${G.art(i.prop)}</span><b>${i.name}</b><small>${own[i.id] ? 'On your street' : gbp(i.p)}</small></button>`).join('')}</div>`, () => N.mine());
    $$('.shopi', app).forEach(b => b.onclick = () => item(SHOP.find(i => i.id === b.dataset.i)));
  };
  function item(i) {
    G.snd('tick'); const own = S().own[i.id], short = i.p - G.S.jar;
    G.ui.sheet(i.name, `<div class="shopone">${G.art(i.prop)}</div><p class="say">${i.about}</p>` + (own ? '' : `<p class="shopm">${T(`{p:${gbp(i.p)}|price} {c:${gbp(G.S.jar)}|you have}`)}</p>`) + (own ? '<button type="button" class="btn main" data-a="see">See it on my street</button>' : short > 0 ? `<p class="say">You need <b>${gbp(short)}</b> more. A new round pays about £50. Helping someone pays £120.</p>` : `<button type="button" class="btn main" data-a="buy">Buy it for ${gbp(i.p)}</button>`), N.shop);
    const b = $('[data-a=buy]', app); if (b) b.onclick = () => buy(i); const c = $('[data-a=see]', app); if (c) c.onclick = () => N.mine(look(i));
  }
  const look = i => Math.sign(i.x) * Math.max(0, Math.abs(i.x) - 40);
  function buy(i) {
    if (S().own[i.id] || G.S.jar < i.p) return; const before = G.S.jar, lost = SHOP.filter(q => !S().own[q.id] && q !== i && q.p <= before && q.p > before - i.p).sort((a, b) => b.p - a.p)[0];
    G.S.jar = G.M.r2(G.S.jar - i.p); S().own[i.id] = 1; G.save(); G.snd('win'); N.mine(look(i)); setTimeout(() => W.party(), G.calm() ? 0 : 250);
    G.toast(`${i.name}: it’s yours!`);
    if (lost) setTimeout(() => { if ($('.town[data-p=mine]', app)) G.pop(`<h3>Tuppence says</h3><p>Good choice. But now you can’t afford the <b>${lost.name.toLowerCase()}</b>.</p><p>The next best thing you give up is called the <b>opportunity cost</b>.</p>`); }, G.calm() ? 0 : 1500);
  }

  /* ---------------- photos ---------------- */
  N.photo = function () {
    G.snd('tick'); $('.scr', app).innerHTML = '<div class="snap"><i></i></div><div class="tbot"><p class="snapp">Drag the street to choose your picture.</p><div class="trow"><button type="button" class="btn" data-a="no">Back</button><button type="button" class="btn main" data-a="snap">Save photo</button></div></div>';
    $('[data-a=no]', app).onclick = () => N.mine(W.kit.cam);
    $('[data-a=snap]', app).onclick = () => {
      const src = W.picture(), d = W.kit.dpr, b = $('.snap', app).getBoundingClientRect(), pad = 26 * d, c = document.createElement('canvas'), w = Math.round(b.width * d), hh = Math.round(b.height * d); c.width = w + pad * 2; c.height = hh + pad * 2 + 44 * d; const x = c.getContext('2d');
      x.fillStyle = '#FFF6DE'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, b.left * d, b.top * d, w, hh, pad, pad, w, hh); x.fillStyle = '#10303B'; x.font = `${30 * d}px "Bagel Fat One", sans-serif`; x.textAlign = 'center'; x.fillText(`${G.S.name || 'My street'}, Mizzle`, c.width / 2, c.height - 24 * d);
      const flash = h('<div class="flashy"></div>'); document.body.appendChild(flash); setTimeout(() => flash.remove(), 420); G.snd('pop');
      c.toBlob(async bl => { if (!bl) return G.toast('This browser can’t save photos.'); const f = window.File && new File([bl], 'my-street.png', { type: 'image/png' }); try { if (f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'my-street.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); G.toast('Photo saved'); }, 'image/png');
    };
  };

  /* ---------------- the notebook ---------------- */
  const QS = () => G.QUESTS || [], place = q => G.place(q.place).name, first = q => G.NAMES[q.who].split(',')[0];
  const goTo = q => N.go(q.place, { who: q.id });
  N.book = function (tab) {
    const back = () => N.last(), s = S(); G.tune(null); tab = tab || 'todo';
    const tabs = `<div class="tabs" role="tablist">${[['todo', 'To do'], ['clues', 'Clues'], ['know', 'What I know']].map(([a, b]) => `<button type="button" role="tab" aria-selected="${a === tab}" data-t="${a}">${b}</button>`).join('')}</div>`; let b = '';
    if (tab === 'todo') { const L = QS().slice().sort((x, y) => rank(x) - rank(y));
      b = L.map(q => `<div class="qrowc"><span class="fc">${G.face(q.who, s.won[q.id] ? 'happy' : q.mood || 'sad')}</span><div><b>${q.name}</b><small>${first(q)}, ${place(q)}</small></div><button type="button" class="btn" data-q="${q.id}">${s.q[q.id] ? 'Carry on' : s.won[q.id] ? 'Visit' : 'Go'}</button></div>`).join('') + `<p class="press">Your next round is on the home screen too. Tap Play there at any time.</p>`; }
    else if (tab === 'clues') { const ids = Object.keys(s.clue).filter(k => QS().some(q => q.id === k) && s.clue[k].length);
      b = ids.length ? ids.map(k => `<div class="tcard"><b class="ct">${QS().find(q => q.id === k).name}</b><ul class="clues">${s.clue[k].map(c => `<li>${T(c)}</li>`).join('')}</ul></div>`).join('') : '<p class="say">No clues yet. When you help someone, everything you find out is written here.</p>'; }
    else { const known = N.known();
      b = `<p class="say">You’ve shown you understand <b>${known.ok}</b> ideas so far.${known.bad.length ? ` <b>${known.bad.length}</b> need another go.` : ''}</p>` + (known.bad.length ? '<button type="button" class="btn main" data-a="fix">Practise the shaky ones</button>' : '') + known.topics.map(t => `<div class="kn"><span><b>${t.id.length > 3 ? '' : t.id + ' '}${t.name}</b><small>${t.ok} of ${t.all} ideas right last time${t.bad ? `, ${t.bad} shaky` : ''}</small></span><i><em style="width:${100 * t.ok / t.all}%"></em></i></div>`).join(''); }
    G.ui.sheet('Notebook', tabs + b, back);
    $$('[data-t]', app).forEach(e => e.onclick = () => { G.snd('tick'); N.book(e.dataset.t); }); $$('[data-q]', app).forEach(e => e.onclick = () => goTo(QS().find(q => q.id === e.dataset.q)));
    const f = $('[data-a=fix]', app); if (f) f.onclick = () => { const at = S().at; G.visit(N.known().bad.slice(0, 4), true); G.S.cur.town = at; G.save(); };
  };
  const rank = q => S().q[q.id] ? 0 : S().won[q.id] ? 2 : 1;
  /* honest: an idea only counts if the last answer was right */
  N.known = () => { const sk = G.S.skills, good = k => sk[k].ok !== undefined ? sk[k].ok : sk[k].r > sk[k].w, all = Object.keys(sk).filter(k => G.skills[k] && sk[k].r + sk[k].w > 0), by = t => Object.keys(G.skills).filter(k => G.skills[k].topic === t && !/^m1-/.test(k)); const bad = all.filter(k => !good(k));
    return { ok: all.length - bad.length, bad, topics: G.TOPICS.filter(t => G.topics[t.id]).map(t => { const l = by(t.id), d = l.filter(k => all.includes(k)); return { id: t.id, name: t.name, all: l.length, ok: d.filter(good).length, bad: d.filter(k => !good(k)).length, seen: d.length }; }).filter(t => t.seen) }; };

  /* ---------------- "What should I do?" always says one thing ---------------- */
  N.idea = function () {
    const s = S(), run = QS().find(q => s.q[q.id]); if (run) return { say: `You were in the middle of helping **${first(run)}**. Let’s finish that.`, t: 'Carry on', go: () => G.quest.open(run.id) };
    const p = G.pick(), due = G.due(); if (due.length >= 3 && s.last !== 'c') return { say: 'You learned some things a few days ago. Do you still know them? Get 3 out of 4 right for **1 Sunlight**.', t: 'Quick check', go: () => { s.last = 'c'; const at = s.at; G.visit(due.slice(0, 4)); G.S.cur.town = at; G.save(); } };
    const left = QS().filter(q => !s.won[q.id]).sort((a, b) => (a.place === s.at ? 0 : 1) - (b.place === s.at ? 0 : 1) || readyFor(b) - readyFor(a)), q = left[0];
    const round = p.go === 'night' ? G.nights[p.id] : p.go === 'resume' && G.nights[G.S.cur.n] ? G.nights[G.S.cur.n] : null;
    if (q && (s.last !== 'q' || !round)) return { say: `**${first(q)}** needs help on ${place(q)}. It’s about ${q.idea}.`, t: `Go to ${first(q)}`, go: () => { s.last = 'q'; goTo(q); } };
    const cheap = SHOP.filter(i => !s.own[i.id] && i.p <= G.S.jar)[0]; if (cheap && s.last === 'q' && Object.keys(s.own).length < 2) return { say: `You have **${gbp(G.S.jar)}**. Your street looks a bit empty. Want to look in the shop?`, t: 'Go to the shop', go: () => { s.last = 's'; N.mine(); N.shop(); } };
    if (round) return { say: `Learn something new. Next is **${round.title}**.`, t: 'Start round', go: () => { s.last = 'r'; N.start(round.id); } };
    return { say: 'You’ve done a lot! A mixed check keeps it in your head. It can earn **1 Sunlight**.', t: 'Mixed check', go: () => { s.last = 'c'; N.check(); } };
  };
  /* people whose topic you have started come first */
  const readyFor = q => { const a = G.nightsOf(q.topic.slice(0, 3)); return a.filter(n => G.S.done[n.id]).length / a.length; };
  N.what = function () { const i = N.idea(); G.snd('tick'); N.talk({ name: 'Tuppence', face: G.face('cat', 'sly'), say: i.say, opts: [{ t: 'Not now', fn: () => { $('.town[data-p=map]', app) ? N.map() : N.close(); } }, { t: i.t, main: 1, fn: () => { G.save(); i.go(); G.save(); } }] }); };

  /* ---------------- news, and one gentle reminder ---------------- */
  /* something you did earlier comes back: only after you have done something else first */
  N.news = function () { const s = S(), e = s.later.find(q => s.n >= q.n); if (!e) return false; const q = QS().find(x => x.id === e.id), m = q && q.later && q.later(e.k, s.mem); s.later = s.later.filter(x => x !== e); G.save(); if (!m) return false; G.snd('door');
    if (m.pay) { G.S.jar += m.pay; G.save(); } N.talk({ name: 'A letter for you', face: G.art('letter'), say: m.say, html: m.pay ? `<p class="center">${T(`{g:+${gbp(m.pay)}|for you}`)}</p>` : '', opts: [{ t: 'Good to know', main: 1, fn: N.close }] }); return true; };
  let secs = 0, told = false, timer = 0;
  N.tick = () => { if (timer) return; timer = setInterval(() => { if (!document.hidden && $('.town,.quest', app)) secs += 5; }, 5000); };
  N.nudge = () => { if (told || secs < (N.nudgeAt || 1500) || !$('.tbot', app)) return; told = true; const p = G.pick(); N.talk({ name: 'Tuppence', face: G.face('cat', 'sly'), say: 'You’ve been out in the rain for a while. A round, or a break? Either is good.', opts: [{ t: 'Keep exploring', main: 1, fn: () => { $('.town[data-p=map]', app) ? N.map() : N.close(); } }, { t: 'Do a round', fn: () => G.play() }] }); };
  N._clock = v => { secs = v; told = false; };
})();
