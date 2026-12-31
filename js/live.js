/* Watch it happen: customers walk in, choose, pay and leave, and the money moves with every one of them.
   Nothing is decided here. The quest works out the day first, and this only shows it, one step at a time.
   Calm mode, or a tap on Skip, goes straight to the end. */
(function () {
  const G = window.G, h = G.h, $ = G.$, $$ = G.$$, T = G.T, gbp = G.gbp, r2 = G.M.r2, L = G.live = {};
  const pics = {};
  const src = (a, o) => { const k = a + JSON.stringify(o || {}); return pics[k] || (pics[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(G.art(a, o))); };
  const FOLK = [['frog', '#FF8FA8'], ['duck', '#2F7DE1'], ['mouse', '#3CA07A'], ['rabbit', '#FFC928'], ['hedgehog', '#D8486A'], ['otter', '#7C4DBB'], ['mole', '#C7B08A'], ['goose', '#E0701F']];
  L.folk = (i, o) => ['critter', Object.assign({ sp: FOLK[i % 8][0], coat: FOLK[(i * 3 + 1) % 8][1], mood: 'ok' }, o)];
  /* shares n out between k people: 13 between 4 is 4, 3, 3, 3 */
  L.share = (n, k) => { k = Math.min(n, k); return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0)); };
  const signed = v => (v < 0 ? '−' : '+') + gbp(Math.abs(v));

  /* o: start (money), label, goal, max. play(v) tells the story. then() is called at the end, or straight away in calm mode */
  L.run = function (c, o, play, then) {
    const box = h('<div class="lv" aria-hidden="true"></div>'), calm = G.calm(), alive = () => box.isConnected && G.quest.now() === c; let skip = calm, over = false; const waits = new Set(); c.stage.appendChild(box);
    const tin = h(`<div class="lvt"><small></small><b></b>${o.goal ? '<i><em></em></i><small class="g"></small>' : ''}</div>`); c.stage.appendChild(tin);
    const v = { box, total: r2(o.start || 0), log: [], calm }, W = () => c.stage.clientWidth, H = () => c.stage.clientHeight;
    const show = () => { const b = $('b', tin), low = v.total < 0; $('small', tin).textContent = v.label || o.label || 'Money today'; b.textContent = (low ? '−' : '') + gbp(Math.abs(v.total)); b.className = low ? 'low' : ''; if (o.goal) { $('em', tin).style.width = Math.max(0, Math.min(100, v.total / o.goal * 100)) + '%'; $('em', tin).className = v.total >= o.goal ? 'ok' : ''; $('.g', tin).textContent = `Goal ${gbp(o.goal)}`; } };
    v.sign = t => { v.label = t; show(); };
    v.count = n => { v.left = n; $('small', tin).textContent = o.label; $('b', tin).textContent = n; };
    v.wait = ms => new Promise(r => { if (skip || !alive()) return r(); const done = () => { clearTimeout(t); waits.delete(done); r(); }, t = setTimeout(done, ms / (o.fast || 1)); waits.add(done); });
    const at = (e, p) => `translate(${p.x / 100 * W()}px,${-p.y / 100 * H()}px) translate(-50%,0) rotate(${p.r || 0}deg) scale(${p.s === undefined ? 1 : p.s})`;
    /* a thing on the stage. x: 0 is the left side. y: 0 is the ground. tall: part of the stage's height */
    v.add = (a, ao, p) => { const e = h(`<div class="lvi" style="height:${p.tall}%;z-index:${p.z || 2}"><img alt="" src="${src(a, ao)}"></div>`); e._p = Object.assign({ x: 50, y: 0, o: 1 }, p); e.style.transform = at(e, e._p); e.style.opacity = e._p.o; if (p.flip) e.firstChild.style.transform = 'scaleX(-1)'; box.appendChild(e); return e; };
    v.look = (e, a, ao) => { const i = $('img', e); if (i) i.src = src(a, ao); };
    v.move = (e, p, ms, ease) => { const from = Object.assign({}, e._p); Object.assign(e._p, p); const f = { transform: at(e, e._p), opacity: e._p.o }; if (!skip && alive() && e.animate) e.animate([{ transform: at(e, from), opacity: from.o }, f], { duration: ms / (o.fast || 1), easing: ease || 'ease-in-out' }); e.style.transform = f.transform; e.style.opacity = f.opacity; return v.wait(ms); };
    v.walk = (e, x, ms) => { if (x < 5 || x > 95) $$(".lvb", e).forEach(q => q.remove()); e.classList.add('go'); return v.move(e, { x }, ms, 'linear').then(() => e.classList.remove('go')); };
    v.gone = e => e.remove();
    v.say = (e, t) => { $$('.lvb', e).forEach(q => q.remove()); if (t && !skip) { const b = h(`<div class="lvb">${G.TF(t)}</div>`); e.appendChild(b); const s = c.stage.getBoundingClientRect(), r = b.getBoundingClientRect(), d = Math.max(0, s.left + 6 - r.left) - Math.max(0, r.right - s.right + 6); if (d) b.style.marginLeft = d + 'px'; } };
    /* words that float up. Money in is green or blue, money out is red */
    v.float = (p, t, cls) => { if (skip || !alive()) return; const e = h(`<div class="lvf ${cls || ''}">${t}</div>`); box.appendChild(e); const w = e.offsetWidth / 2 / W() * 100 + 1, x = Math.max(w, Math.min(100 - w, p.x)), a = at(e, { x, y: p.y }), b = at(e, { x, y: p.y + 24 }); e.animate([{ transform: a, opacity: 0 }, { transform: a, opacity: 1, offset: .12 }, { transform: b, opacity: 1, offset: .75 }, { transform: b, opacity: 0 }], { duration: 1150 / (o.fast || 1), easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); };
    v.coin = (p, to) => { if (skip || !alive()) return; const e = v.add('coin', null, { x: p.x, y: p.y, tall: 9, z: 5 }); e.classList.add('coin'); v.move(e, Object.assign({ s: .8 }, to || { x: 50, y: 88 }), 420, 'cubic-bezier(.4,-.2,.7,1)').then(() => e.remove()); };
    /* the only way the money ever changes, so the total can always be checked */
    v.money = (n, p, words, quiet) => { v.total = r2(v.total + n); v.log.push(n); box.dataset.log = v.log.join(' '); show(); if (skip) return; if (p) { v.float(p, `${signed(n)}${words ? ` <small>${words}</small>` : ''}`, n < 0 ? 'out' : 'in'); if (n > 0) v.coin(p); } G.jolt(tin); if (!quiet) G.snd(n < 0 ? 'drop' : 'coin'); };
    v.hop = e => { if (!skip && e) { e.classList.remove('hopp'); void e.offsetWidth; e.classList.add('hopp'); } };
    /* the big people on the stage */
    v.big = a => $(`.sp[data-a="${a}"]`, c.stage);
    v.mood = (a, m) => { const e = v.big(a); if (e) { L.mood(e, m); v.hop(e); } };
    const end = () => { if (over || !alive()) return; over = true; skip = true; c.main(null); tin.dataset.end = v.total; box.dataset.end = v.total; if (o.tidy !== false) $$('.lvi:not(.stay),.lvf', box).forEach(e => e.remove()); then(v); };
    show(); c.main(null); if (!calm) { c.main('Skip', () => { skip = true; [...waits].forEach(f => f()); }); $('.btn.main', c.foot).classList.add('skip'); }
    Promise.resolve(play(v)).then(end); return v;
  };
  /* changes the face of a character that is already there */
  L.mood = (e, m) => { const im = $('.im', e); if (!im || !G.CAST[e.dataset.a]) return; const old = $('svg', im), n = h(G.art(e.dataset.a, { mood: m })); if (old) old.replaceWith(n); };

  /* ---------------- things that go wrong in a funny way ---------------- */
  /* things fall from the sky and pile up */
  L.rain = (stage, a, n, o) => {
    $$('.lvr', stage).forEach(e => e.remove()); const box = h('<div class="lv lvr" aria-hidden="true"></div>'), W = stage.clientWidth, H = stage.clientHeight, calm = G.calm(); if (H < 70) return; stage.appendChild(box); const s = Math.min(58, H * .24);
    for (let i = 0; i < n; i++) { const e = h(`<div class="lvi" style="height:${s}px"><img alt="" src="${src(a, o)}"></div>`), u = (i * .618) % 1, row = Math.floor(i / 9), x = W * (.06 + .88 * u), y = -row * s * .42, r = (i * 47) % 50 - 25, end = `translate(${x}px,${y}px) translate(-50%,0) rotate(${r}deg)`; e.style.transform = end; box.appendChild(e); if (!calm) e.animate([{ transform: `translate(${x}px,${-H - 60}px) translate(-50%,0) rotate(${r * 6}deg)` }, { transform: `translate(${x}px,${y}px) translate(-50%,0) rotate(${r * 1.4}deg)`, offset: .72 }, { transform: `translate(${x}px,${y - 16}px) translate(-50%,0) rotate(${r}deg)`, offset: .85 }, { transform: end }], { duration: 760, delay: i * 45, easing: 'ease-in', fill: 'backwards' }); }
    G.snd('drop');
  };
  /* somebody pops up at the side to say something */
  L.visit = (stage, who, say) => { $$('.lvr', stage).forEach(e => e.remove()); if (stage.clientHeight < 120) return; const box = h(`<div class="lv lvr" aria-hidden="true"><div class="lvv"><img alt="" src="${src(who, { mood: 'happy' })}"><span>${G.TF(say)}</span></div></div>`); stage.appendChild(box); G.voice(who, say); };
  L.gag = (stage, g) => { if (!g) return; if (typeof g === 'function') return g(stage); if (g.who) L.visit(stage, g.who, g.say); else L.rain(stage, g[0], g[1], g[2]); };

  /* ---------------- voices: a few small notes, different for everyone. Only when sound is on ---------------- */
  const PITCH = { cat: 5, grimble: -9, olive: 2, banker: -12, magpie: 9, dot: 3, stilt: -3, mole: -7, hedge: 7, fox: 1, goose: 4, rabbit: 11, duck: 14, you: 8 };
  G.voice = (who, text) => { if (PITCH[who] === undefined) return; const n = Math.max(3, Math.min(9, Math.round(G.plain(String(text || '')).length / 9))); for (let i = 0; i < n; i++) setTimeout(() => G.snd('voice', PITCH[who] + [0, 2, -1, 3, 0, -2, 1][(i * 3 + n) % 7]), i * 75); };
})();
