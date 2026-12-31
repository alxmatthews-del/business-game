/* The town: a map of Mizzle, eight streets to walk along, and the people in them.
   Money and Sunlight are kept in G.S. Nothing here is ever needed for rounds, practice or papers. */
(function () {
  const G = window.G, h = G.h, $ = G.$, $$ = G.$$, T = G.T, gbp = G.gbp, W = G.world, K = W.kit, app = document.getElementById('app');
  const N = G.town = {}, S = () => G.S.town, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true" class="sunic"><circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M19.2 4.8l-2.1 2.1M6.9 17.1l-2.1 2.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
  N.SUN = SUN;

  /* ---------------- Sunlight ---------------- */
  const topics = () => G.TOPICS.filter(t => G.topics[t.id]).map(t => t.id);
  const finished = t => G.nightsOf(t).every(n => G.S.done[n.id]);
  N.sun = () => Object.values(S().sun).reduce((a, b) => a + b, 0);
  N.bright = () => { if (show) return show.lh; const s = N.sun(); return s / (s + 35); };
  const give = (n, topic) => { S().sun[topic] = (S().sun[topic] || 0) + n; G.save(); return n; };
  /* an older save: finished topics and fixed mistakes become Sunlight */
  N.settle = () => {
    const s = S(); if (!s || s.v) return; s.v = 1;
    topics().forEach(t => { if (finished(t)) { s.top[t] = 1; s.sun[t] = (s.sun[t] || 0) + 3; } });
    Object.keys(G.S.skills).forEach(k => { const q = G.S.skills[k], d = G.skills[k]; if (d && q.w > 0 && !q.fx && q.r > 0 && (q.r > q.w || !(q.due || []).length)) { q.fx = 1; s.sun[d.topic] = (s.sun[d.topic] || 0) + 1; } });
  };
  /* a finished topic: 3 Sunlight, once */
  N.topicWon = topic => { if (!topic || !G.topics[topic] || S().top[topic] || !finished(topic)) return 0; S().top[topic] = 1; return give(3, topic); };
  /* right about something you once got wrong: 1 Sunlight, once for each idea */
  N.fixed = (id, why) => { const k = G.S.skills[id]; if (!k || k.fx || !k.w || why === 'retry' || why === 'fixed') return 0; k.fx = 1; return give(1, (G.skills[id] || {}).topic || 'mix'); };
  N.checked = topic => give(1, topic || 'mix');

  /* ---------------- how awake each place is ---------------- */
  const quests = id => (G.QUESTS || []).filter(q => q.place === id);
  N.quests = quests;
  const helped = id => quests(id).filter(q => S().won[q.id]).length;
  const roundsAt = p => { const a = G.nightsOf(p.topic); return [a.filter(n => G.S.done[n.id]).length, a.length]; };
  /* the opening scene can switch lights on and off without changing anything that is saved */
  let show = null;
  N.light = id => { if (show) return show[id] || .03; const p = G.place(id), q = quests(id).length, k = helped(id); if (q && k === q) return 1; const [a, b] = roundsAt(p); return clamp(.08 + .37 * a / b + (q ? .4 * k / q : 0) + (S().sun[p.topic] ? .05 : 0), 0, .9); };
  const awake = id => quests(id).length > 0 && helped(id) === quests(id).length;
  const seenLight = id => S().glow[id] === undefined ? Math.min(.12, N.light(id)) : S().glow[id];

  /* ---------------- shared bits of screen ---------------- */
  const chips = () => `<button type="button" class="tchip sun" data-a="sunabout" aria-label="Sunlight: ${N.sun()}">${SUN}<span><b>${N.sun()}</b>Sunlight</span></button><button type="button" class="tchip" data-a="money" aria-label="Money: ${gbp(G.S.jar)}"><span><b>${gbp(G.S.jar)}</b>Money</span></button>`;
  const head = (left, icon, title, sub) => `<header class="thud"><button type="button" class="ib" data-a="left" aria-label="${left}">${icon}</button><div class="tname"><b>${title}</b><small>${sub}</small></div>${chips()}</header>`;
  const bindHead = back => {
    $('[data-a=left]', app).onclick = back;
    $('[data-a=sunabout]', app).onclick = () => G.pop(`<h3>${N.sun()} Sunlight</h3><p>You get Sunlight by showing you understand. It can’t be bought.</p><p>Finish a topic: <b>3</b>. Get 3 out of 4 right in a mixed check: <b>1</b>. Get something right that you once got wrong: <b>1</b>.</p><p>It lights lamps and brightens the lighthouse.</p>`);
    $('[data-a=money]', app).onclick = () => G.pop(`<h3>${gbp(G.S.jar)} to spend</h3><p>You earn money from rounds and from helping people. Spend it in the shop on your street.</p>`);
  };
  const dress = () => { document.body.classList.toggle('calm', G.calm()); document.body.classList.toggle('bigtext', !!G.S.set.big); };
  N.music = () => { const p = $('.town[data-p]', app); if (p && G.place(p.dataset.p)) { const q = G.place(p.dataset.p); G.tune(q.tune, q.root, N.light(q.id)); } };
  W.leave = () => { G.tune(null); W.scene = W.hands = null; P = null; clearInterval(ride); };
  let P = null, ride = 0;

  /* ================= one street ================= */
  const TILE = 1500, layers = {};
  const boxOf = {}, ratio = (a, o) => { const k = a + (o ? JSON.stringify(o) : ''); if (!boxOf[k]) { const m = G.art(a, o).match(/viewBox="([-\d. ]+)"/)[1].split(' ').map(Number); boxOf[k] = m[2] / m[3]; } return boxOf[k]; };
  function rows(place, k) {
    const key = place.id + k.scale + '|' + k.dpr; if (layers.key === key) return layers; layers.key = key;
    const r = G.rng(place.root * 7), list = []; let x = 0, i = 0;
    while (x < TILE - 40) { let w = r.int(120, 200); if (x + w > TILE - 100) w = TILE - x; const hh = r.int(place.water ? 170 : 260, place.water ? 260 : 430), gap = place.water && r.f() < .45; if (!gap) list.push({ x, w, h: hh, c: place.wall[i++ % place.wall.length], roof: r.int(0, 2) }); x += w; }
    const wins = [[], [], []];
    list.forEach(b => { const cols = Math.max(2, Math.floor(b.w / 48)), rw = Math.floor((b.h - 96) / 62), gx = b.w / cols; for (let a = 0; a < rw; a++) for (let c = 0; c < cols; c++) wins[r.int(0, 2)].push([b.x + gx * c + gx / 2 - 11, -b.h + 26 + a * 62, r.int(0, 3)]); });
    layers.mid = k.layer(TILE, 640, g => { list.forEach(b => {
      g.fillStyle = b.c; g.fillRect(b.x, -b.h, b.w, b.h); g.beginPath();
      if (b.roof === 0) { g.moveTo(b.x - 9, -b.h); g.lineTo(b.x + b.w / 2, -b.h - b.w * .45); g.lineTo(b.x + b.w + 9, -b.h); } else if (b.roof === 1) { g.moveTo(b.x - 8, -b.h); g.lineTo(b.x + 16, -b.h - 46); g.lineTo(b.x + b.w - 16, -b.h - 46); g.lineTo(b.x + b.w + 8, -b.h); } else { g.moveTo(b.x - 7, -b.h - 14); g.lineTo(b.x + b.w + 7, -b.h - 14); g.lineTo(b.x + b.w + 7, -b.h); g.lineTo(b.x - 7, -b.h); }
      g.fillStyle = 'rgba(6,24,32,.5)'; g.fill(); g.fillRect(b.x + b.w * .7, -b.h - 60, 17, 48); g.fillStyle = 'rgba(6,24,32,.16)'; g.fillRect(b.x, -b.h, b.w * .22, b.h); g.fillStyle = 'rgba(6,24,32,.62)'; g.fillRect(b.x + b.w / 2 - 17, -74, 34, 74);
    }); wins.forEach(a => a.forEach(([X, Y]) => { g.fillStyle = '#12313C'; g.fillRect(X, Y, 22, 32); g.fillStyle = 'rgba(6,24,32,.5)'; g.fillRect(X - 3, Y + 32, 28, 4); })); });
    layers.lit = wins.map(a => k.layer(TILE, 640, g => a.forEach(([X, Y, c]) => { g.fillStyle = ['#FFC65C', '#FFD98A', '#FFB04A', '#FF9E7A'][c]; g.fillRect(X, Y, 22, 32); g.fillStyle = 'rgba(6,24,32,.5)'; g.fillRect(X + 10, Y, 2.5, 32); g.fillRect(X, Y + 14, 22, 2.5); })));
    layers.far = k.layer(TILE, 420, g => { let u = 0; const q = G.rng(place.root); while (u < TILE) { const w = q.int(60, 130), z = q.int(110, 260); if (u + w > TILE) break; g.fillStyle = ['#2F6F73', '#2A6569', '#35787A'][q.int(0, 2)]; g.fillRect(u, -z, w, z); g.beginPath(); g.moveTo(u - 4, -z); g.lineTo(u + w / 2, -z - q.int(20, 50)); g.lineTo(u + w + 4, -z); g.fill(); u += w + q.int(-6, 26); } });
    return layers;
  }
  const mixc = (a, b, u) => { const f = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = f(a), y = f(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(',')})`; };
  /* the beam of the lighthouse, from one point on the screen */
  function beam(cx, x, y, len, t, b, calm) {
    if (b < .02) return; cx.save(); cx.globalCompositeOperation = 'lighter';
    [0, Math.PI].forEach(o => { const a = calm ? -.35 + o : t * .5 + o, w = .13, sq = .42, g = cx.createRadialGradient(x, y, 0, x, y, len); g.addColorStop(0, `rgba(255,232,160,${.1 + .5 * b})`); g.addColorStop(1, 'rgba(255,232,160,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len * sq); cx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len * sq); cx.fill(); });
    const g = cx.createRadialGradient(x, y, 0, x, y, len * .22); g.addColorStop(0, `rgba(255,236,170,${.25 + .6 * b})`); g.addColorStop(1, 'rgba(255,236,170,0)'); cx.fillStyle = g; cx.fillRect(x - len, y - len, len * 2, len * 2); cx.restore();
  }
  const optOf = q => typeof q.o === 'function' ? q.o() : q.o, HILL = () => Math.round(N.bright() * 10) / 10;

  function scene(k, dt, calm) {
    const p = P; if (!p || !p.place) return; const cx = k.cx, vw = k.vw, fl = k.floor, s = k.scale, L = p.glow, pl = p.place, R = rows(pl, k);
    /* walking */
    const me = p.me, gap = me.to - me.x; if (Math.abs(gap) > 2) { const v = (Math.abs(gap) > 420 ? 1500 : 760) * dt; me.x = calm || Math.abs(gap) <= v ? me.to : me.x + Math.sign(gap) * v; me.f = gap < 0; me.w += dt * 11; if (Math.floor(me.w / Math.PI) !== me.st) { me.st = Math.floor(me.w / Math.PI); G.snd('step'); if (L < .95 && !calm) k.rip.push([k.sx(me.x), fl + 8 + Math.random() * 14, 0]); } k.wake(); } else if (p.then) { const f = p.then; p.then = null; me.w = 0; setTimeout(f, 0); } else me.w = 0;
    const pet = p.pet; if (pet) { const to = me.x + (me.f ? 92 : -92), g2 = to - pet.x; if (Math.abs(g2) > 26) { const v = Math.min(Math.abs(g2), Math.max(120, Math.abs(g2) * 3.2) * dt); pet.x = calm ? to : pet.x + Math.sign(g2) * v; pet.f = g2 < 0; pet.w = (pet.w || 0) + dt * 13; k.wake(); } else pet.w = 0; if (pet.hop > 0) { pet.hop -= dt * 2; k.wake(); } }
    if (!p.free) k.cam = clamp(p.look === undefined ? me.x : p.look, p.min + Math.min(vw / 2 / s, (p.max - p.min) / 2) - 40, p.max - Math.min(vw / 2 / s, (p.max - p.min) / 2) + 40);
    if (p.glow !== p.aim) { const st = dt * .3, d = p.aim - p.glow; const before = p.glow; p.glow = calm || Math.abs(d) <= st ? p.aim : p.glow + Math.sign(d) * st; const n = Math.floor(p.glow * 9); if (n !== Math.floor(before * 9)) { G.note([0, 2, 4, 7, 9, 12, 14, 16, 19, 24][n]); } G.tuneLevel(p.glow); k.wake(); }
    /* sky */
    const g = cx.createLinearGradient(0, 0, 0, fl); g.addColorStop(0, mixc('#20313A', '#0F3A4E', L)); g.addColorStop(.45, mixc('#41565F', '#2B7480', L)); g.addColorStop(.8, mixc('#6B8083', '#8CB79B', L)); g.addColorStop(1, mixc('#83928F', '#F6CB7C', L)); cx.fillStyle = g; cx.fillRect(0, 0, vw, fl + 2);
    /* the hill and the lighthouse, always there */
    const hx = Math.min(vw / 2 / s * .62, 460), hh = 370, hy = 150, b = N.bright(); k.draw('hill' + HILL(), () => G.art('hill', { l: HILL() }), hx, hy, hh, { par: .06, w: 1 });
    const lx = k.vw / 2 + (hx - k.cam * .06) * s, ly = fl - (hy + hh * .835) * s; beam(cx, lx, ly, vw * .9, k.t, b * .8, calm);
    const tl = (img, par, H, al) => { if (al <= 0) return; cx.globalAlpha = al; const w = TILE * s, off = ((k.cam * par * s) % w + w) % w; for (let x = vw / 2 - off - w * Math.ceil(vw / 2 / w + 1); x < vw; x += w) if (x + w > 0) cx.drawImage(img, x, fl - H * s, w + 1, H * s); cx.globalAlpha = 1; };
    tl(R.far, .3, 420, .8);
    if (pl.water) { cx.fillStyle = mixc('#4A646C', '#2F8792', L); cx.fillRect(0, fl - 150 * s, vw, 150 * s); cx.strokeStyle = 'rgba(214,246,240,.35)'; cx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = ((i * 173 - k.cam * .5 * s + (calm ? 0 : k.t * 9)) % (vw + 80) + vw + 80) % (vw + 80) - 40, y = fl - (24 + (i * 37) % 112) * s; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + 10, y - 5, x + 20, y); cx.stroke(); } }
    tl(R.mid, .82, 640, 1); R.lit.forEach((q, i) => tl(q, .82, 640, clamp(L * 3.2 - i, 0, 1)));
    const prop = q => { const o = optOf(q), hop = q.hop > 0 ? Math.sin(q.hop * Math.PI) : 0; if (q.hop > 0) { q.hop -= dt * 2.2; k.wake(); } k.draw('t' + q.a + (o ? JSON.stringify(o) : ''), () => G.art(q.a, o), q.x, (q.y || 0) + hop * (q.a === 'front' ? 0 : 22), q.h, { w: 1, sq: 1 + hop * .06, rot: hop * (q.a === 'front' ? 0 : .06) }); };
    const back = pl.props.filter(q => q.z === 1), ok = q => q.q && S().won[q.q];
    back.filter(q => !ok(q)).forEach(prop);
    if (L < 1) { cx.save(); cx.globalCompositeOperation = 'saturation'; cx.fillStyle = `rgba(128,128,128,${.78 * (1 - L)})`; cx.fillRect(0, 0, vw, fl); cx.restore(); cx.fillStyle = `rgba(18,36,46,${.34 * (1 - L)})`; cx.fillRect(0, 0, vw, fl); }
    back.filter(ok).forEach(prop);
    /* lamps, one more for each bit of Sunlight won here */
    p.lamps.forEach((q, i) => { k.draw('lamp' + (q.on ? 1 : 0), G.STREET.lampPost, q.x, 0, 318, { w: 1 }); });
    cx.save(); cx.globalCompositeOperation = 'lighter'; const fz = calm ? 0 : Math.sin(k.t * 9) * .012;
    p.lamps.forEach((q, i) => { const u = clamp(p.glow * p.lamps.length * 1.25 - i, 0, 1); if (u > 0) k.light(q.x, 276, 190, (.36 + fz) * u); }); back.filter(q => q.a === 'front' && (ok(q) || L > .3) && (optOf(q) || {}).open !== false).forEach(q => k.light(q.x - 40, 90, 170, .2 * (ok(q) ? 1 : L) + fz)); cx.restore();
    p.crowd.forEach(a => { if (!calm) { a.x += a.v * dt; if (a.x > p.max + 60) a.v = -Math.abs(a.v); if (a.x < p.min - 60) a.v = Math.abs(a.v); } if (a.hop > 0) { a.hop -= dt * 2; k.wake(); } const st = calm ? 0 : Math.sin(k.t * 5.5 + a.ph); k.draw('w' + a.who + (a.umb ? a.umb.join('') : 'wet'), () => G.art(a.who, { umb: a.umb, wet: !a.umb && L < 1, mood: a.umb || L > .6 ? 'happy' : 'sad' }), a.x, a.y + Math.abs(st) * 5 + (a.hop > 0 ? Math.sin(a.hop * Math.PI) * 46 : 0), 176, { rot: st * .035, flip: a.v < 0 }); });
    p.folk.forEach(f => { const bob = calm ? 0 : Math.sin(k.t * 2 + f.x) * 1.6; if (f.hop > 0) { f.hop -= dt * 2; k.wake(); } k.draw('f' + f.id + f.art + f.m + (f.umb || ''), () => G.art(f.art, f.isWho ? { mood: f.m, umb: f.umb ? [f.umb, 'dot'] : null, arm: f.arm } : {}), f.x, -2 + bob + (f.hop > 0 ? Math.sin(f.hop * Math.PI) * 40 : 0), f.h, { w: 1, flip: f.isWho && me.x < f.x }); });
    if (pet) k.draw('pet', () => G.art('cat', { mood: 'sly' }), pet.x, -12 + Math.abs(Math.sin(pet.w || 0)) * 7 + (pet.hop > 0 ? Math.sin(pet.hop * Math.PI) * 40 : 0), 136, { flip: pet.f });
    const step = Math.sin(me.w); if (!me.off) k.draw('me' + G.S.coat + (L >= .97 ? 'dry' : ''), () => G.art('you', { mood: 'happy', umb: L >= .97 ? null : ['coral', ''], arm: L >= .97 ? 'wave' : null }), me.x, -16 + Math.abs(step) * 9, 196, { rot: step * .05, flip: me.f, w: 1 });
    pl.props.filter(q => q.z === 2).forEach(prop);
    W.wet = clamp(1.15 - L * 1.2, 0, 1); k.rainFall(dt, calm, .5, 0); k.ground(calm); k.rainFall(dt, calm, 1, 1);
    tags(k);
  }
  /* names float above people: real buttons, so they are easy to read and to tap */
  function tags(k) { const p = P; if (!p || !p.tags) return; p.tags.forEach(q => { const x = k.sx(q.x()), y = k.floor - q.y() * k.scale; const X = Math.round(x), Y = Math.round(y); if (q.X !== X || q.Y !== Y) { q.X = X; q.Y = Y; q.e.style.transform = `translate(${X}px,${Y}px) translate(-50%,-100%)`; q.e.style.visibility = X < -90 || X > k.vw + 90 ? 'hidden' : 'visible'; } }); }

  const folkOf = pl => {
    const L = quests(pl.id).map(q => ({ id: q.id, quest: q, art: q.who, isWho: true, name: G.NAMES[q.who].split(',')[0], x: q.x, h: 190, m: S().won[q.id] ? 'happy' : q.mood || 'sad', arm: S().won[q.id] ? 'wave' : null })), g = pl.giver;
    const cast = !!G.CAST[g.who]; L.push({ id: 'giver', giver: g, art: g.art || g.who, isWho: cast, name: g.name || G.NAMES[g.who].split(',')[0], x: g.x, h: g.h || 190, m: 'ok' });
    (pl.id === 'market' ? [{ id: 'fenn', art: 'fox', isWho: true, name: 'Fenn', x: -210, h: 190, m: S().mem.fenn === 'friend' ? 'happy' : 'sly', chat: true }] : []).forEach(q => L.push(q));
    return L;
  };
  const state = f => { if (f.quest) { const id = f.quest.id; return S().q[id] ? 'Halfway' : S().won[id] ? 'Helped' : 'Needs help'; } if (f.giver) { const [a, b] = roundsAt(P.place); return a === b ? 'Rounds done' : `Rounds: ${a} of ${b}`; } return 'Say hello'; };

  function open(id, o) {
    o = o || {}; const pl = G.place(id); if (!pl) return N.map(); show = null; G.ui.stop(); G.unpop(); dress(); const s = S(); s.at = id; const first = !s.been[id]; s.been[id] = 1; s.x = undefined; G.save();
    const xs = pl.props.map(q => q.x).concat(folkOf(pl).map(f => f.x)), min = Math.min(...xs) - 190, max = Math.max(...xs) + 190, i = G.RING.indexOf(id), prev = G.place(G.RING[(i + G.RING.length - 1) % G.RING.length]), next = G.place(G.RING[(i + 1) % G.RING.length]);
    const folk = folkOf(pl), start = o.who ? (folk.find(f => f.id === o.who) || folk[0]).x - 90 : o.side === 'l' ? min + 120 : o.side === 'r' ? max - 120 : pl.giver.x - 110;
    const who = ['dot', 'stilt', 'mole', 'hedge', 'goose', 'rabbit', 'duck', 'olive'].filter(w => !folk.some(f => f.art === w)), L = N.light(id), r = G.rng(G.seed()), n = awake(id) ? 7 : 2 + Math.round(L * 5);
    const p = P = { place: pl, min, max, me: { x: start, to: start, w: 0, f: o.side === 'r' }, pet: pl.giver.who === 'cat' ? null : { x: start - 92 }, folk, glow: seenLight(id), aim: L, lamps: [], crowd: Array.from({ length: Math.min(n, who.length + 2) }, (_, j) => ({ who: who[j % who.length], x: min + r.f() * (max - min), v: (j % 2 ? 1 : -1) * (16 + r.f() * 16), y: 6 + (j % 3) * 6, umb: j % 3 === 0 || awake(id) ? [['coral', 'sun', 'sky', 'rose', 'mint'][j % 5], j % 2 ? 'dot' : ''] : null, ph: j })) };
    const nl = Math.max(3, Math.round((max - min) / 420)); for (let j = 0; j < nl; j++) p.lamps.push({ x: min + (j + .5) * (max - min) / nl + (j % 2 ? 24 : -24) });
    if (pl.giver.who === 'cat') p.pet = null;
    app.innerHTML = `<div class="scr town" data-p="${id}">${head('Go to the map', G.ICON.map, pl.name, subOf(pl))}<div class="tags"></div><div class="tbot"></div></div>`; bindHead(() => { G.snd('tick'); N.map(); });
    p.tags = folk.map(f => ({ x: () => f.x, y: () => f.h + 14, f })).concat([{ x: () => min + 60, y: () => 150, go: prev, side: 'r', dir: -1 }, { x: () => max - 60, y: () => 150, go: next, side: 'l', dir: 1 }]).map(q => { const e = h(q.f ? `<button type="button" class="ttag ${q.f.quest && !S().won[q.f.id] ? 'want' : ''}" data-f="${q.f.id}"><b>${q.f.name}</b>${q.f.quest && !S().won[q.f.id] ? '<small>Needs help</small>' : ''}</button>` : `<button type="button" class="ttag sign" data-go="${q.go.id}">${q.dir < 0 ? '← ' : ''}${q.go.name}${q.dir > 0 ? ' →' : ''}</button>`); e.onclick = () => q.f ? visit(q.f) : walk(q.dir < 0 ? min + 30 : max - 30, () => { G.snd('door'); open(q.go.id, { side: q.side }); }); $('.tags', app).appendChild(e); q.e = e; return q; });
    bar(); W.scene = scene; W.hands = hands; layout(true); K.jump(start); N.music(); N.tick();
    const grew = p.aim > p.glow + .015; s.glow[id] = p.aim; G.save();
    if (o.then) return o.then(); if (o.who) { const f = folk.find(q => q.id === o.who); if (f && !o.quiet) return visit(f); }
    if (awake(id) && !s.seen['awake-' + id]) return big(pl);
    if (grew && !first && !o.quiet) G.toast(`${pl.name} is a little brighter`);
    if (first && !o.quiet) hello(pl); else if (!N.news()) N.nudge();
  }
  N.open = open;
  const subOf = pl => { const q = quests(pl.id).length; return awake(pl.id) ? 'Awake again!' : q ? `Helped ${helped(pl.id)} of ${q} people` : `Topic ${pl.topic}`; };
  /* the camera and the ground. The size never changes while you talk, so nothing jumps */
  function layout(fresh) { const b = $('.tbot', app) || $('.tpanel', app); if (!b || !P) return; const top = b.getBoundingClientRect().top, wide = innerWidth > 700; if (fresh) { const z = clamp(Math.min((top - 60) / 560, innerWidth / 470), .42, 1.15); W.zoom = Math.round(z * 20) / 20; } W.view('town', Math.round(top - Math.min(58, top * .12)), K.cam, 0); }
  N.relay = () => { const t = $('.town', app); if (!t) return; if (t.dataset.p === 'map') return N.map(); if (t.dataset.p === 'mine') return N.mine(); if (P && !$('.tpanel', app)) { bar(); layout(true); } else layout(); };

  function bar() {
    const b = $('.tbot', app); if (!b) return; b.className = 'tbot';
    b.innerHTML = `<div class="tpeople">${P.folk.map(f => `<button type="button" class="tman ${f.quest && !S().won[f.id] ? 'want' : ''}" data-f="${f.id}"><span class="fc">${f.isWho ? G.face(f.art, f.m) : G.art(f.art)}</span><b>${f.name}</b><small>${state(f)}</small></button>`).join('')}</div><div class="trow"><button type="button" class="btn" data-a="book">Notebook</button><button type="button" class="btn main" data-a="what">What should I do?</button></div>`;
    $$('.tman', b).forEach(e => e.onclick = () => visit(P.folk.find(f => f.id === e.dataset.f))); $('[data-a=book]', b).onclick = () => N.book(); $('[data-a=what]', b).onclick = () => N.what();
  }
  const walk = (x, fn) => { const p = P; p.free = false; p.look = undefined; p.me.to = clamp(x, p.min + 20, p.max - 20); p.then = fn || null; K.wake(); };
  function visit(f) { if (!f) return; G.snd('tick'); close(); const side = P.me.x < f.x ? -1 : 1; walk(f.x + side * 104, () => { if (!P || !P.folk || !P.folk.includes(f)) return; P.me.f = side > 0; meet(f); }); }

  /* ---------------- talking ---------------- */
  /* o: name, say, opts:[{t, main, fn}] */
  function talk(o) {
    const b = $('.tbot,.tpanel', app); if (!b) return; b.className = 'tpanel panel';
    b.innerHTML = `<div class="in">${o.face ? `<div class="spk"><span class="fc">${o.face}</span><b>${o.name}</b></div>` : o.name ? `<div class="spk"><b>${o.name}</b></div>` : ''}<p class="say">${T(o.say)}</p>${o.html || ''}</div><div class="topts">${o.opts.map((q, i) => `<button type="button" class="btn ${q.main ? 'main' : ''}" data-i="${i}">${q.t}</button>`).join('')}</div>`;
    $$('.topts .btn', b).forEach(e => e.onclick = () => { G.snd('tick'); o.opts[e.dataset.i].fn(); }); layout();
    if (o.at !== undefined && P) { P.look = o.at; P.free = false; }
  }
  const close = () => { const b = $('.tpanel', app); if (b) { b.className = 'tbot'; P.look = undefined; bar(); layout(); } };
  N.talk = talk; N.close = close;
  /* nobody is locked out, but it helps to have done the round first */
  const first = q => { const L = G.nightsOf(q.topic.slice(0, 3)).filter(n => n.id.startsWith(q.topic)); return L.length && !L.some(n => G.S.done[n.id]) ? ' It’s easier after round ' + q.topic + '.' : ''; };
  const faceOf = f => f.isWho ? G.face(f.art, f.m === 'sad' ? 'sad' : f.m) : G.art(f.art);
  function meet(f) {
    if (!P || !$('.town', app)) return; const at = (P.me.x + f.x) / 2, bye = { t: 'Bye', fn: close }; f.hop = 1; G.snd('hop'); K.wake(); const base = { name: f.name, face: faceOf(f), at };
    if (f.quest) { const q = f.quest, run = S().q[q.id], won = S().won[q.id];
      if (run) return talk(Object.assign(base, { say: q.back || 'You’re back! Shall we carry on?', opts: [bye, { t: 'Carry on', main: 1, fn: () => G.quest.open(q.id) }] }));
      if (won) return talk(Object.assign(base, { say: q.after(S().mem), opts: [bye, { t: 'Help again', fn: () => G.quest.open(q.id) }] }));
      return talk(Object.assign(base, { say: q.hook, html: `<p class="tinfo"><b>${q.name}</b><br>About ${q.mins} minutes. You’ll need: ${q.idea}.${first(q)}</p>`, opts: [{ t: 'Not now', fn: close }, { t: `Help ${f.name}`, main: 1, fn: () => G.quest.open(q.id) }] }));
    }
    if (f.giver) { const ns = G.nightsOf(P.place.topic), nx = (G.S.cur && ns.find(n => n.id === G.S.cur.n)) || ns.find(n => !G.S.done[n.id]);
      const all = { t: 'All rounds here', fn: () => rounds(P.place) };
      if (nx) return talk(Object.assign(base, { say: f.giver.hi, html: `<p class="tinfo"><b>Next round: ${nx.title}</b><br>It teaches ${P.place.topic}, ${G.topicName(P.place.topic)}.</p>`, opts: [bye, all, { t: 'Start round', main: 1, fn: () => start(nx.id) }] }));
      return talk(Object.assign(base, { say: 'You’ve finished every round here. Shall we check you still remember it?', opts: [bye, all, { t: 'Mixed check', main: 1, fn: () => N.check(P.place.topic) }] }));
    }
    const fx = S().mem.fenn; talk(Object.assign(base, { say: fx === 'friend' ? 'Morning. Don’t tell anyone I said that.' : fx === 'enemy' ? 'Oh. It’s you. I’m writing a song about you. It’s rude.' : 'Nice boots. Did you copy them from me? Everyone does.', opts: [{ t: 'Bye, Fenn', main: 1, fn: close }] }));
  }
  const start = id => { const at = S().at; G.open(id); if (G.S.cur) { G.S.cur.town = at; G.save(); } };
  N.check = topic => { const at = S().at, ids = Object.keys(G.S.skills).filter(k => G.skills[k] && (!topic || G.skills[k].topic === topic)), L = topic ? ids.sort((a, b) => (G.S.skills[b].w || 0) - (G.S.skills[a].w || 0) + Math.random() - .5).slice(0, 4) : G.mixSkills(); if (L.length < 3) return G.toast('Finish a round first. Then you can do a check.'); G.visit(L, true); if (G.S.cur) { G.S.cur.town = at; G.save(); } };
  function rounds(pl) {
    const back = () => open(pl.id, { quiet: 1 }); G.tune(null);
    G.ui.sheet(pl.name, `<p class="press">${pl.topic} ${G.topicName(pl.topic)}. Pick any round.</p>` + G.nightsOf(pl.topic).map(n => `<button type="button" class="nbtn" data-n="${n.id}"><span>${n.title}</span>${G.S.done[n.id] ? '<span class="d">Done</span>' : ''}</button>`).join(''), back); $$('[data-n]', app).forEach(b => b.onclick = () => start(b.dataset.n));
  }
  /* what they say floats next to them */
  function bubble(x, y, t) { $$('.tbub', app).forEach(e => e.remove()); const e = h(`<div class="tbub" role="status">${t}</div>`), box = $('.tags', app); if (!box) return; box.appendChild(e); const w = Math.min(230, innerWidth - 24), X = clamp(K.sx(x), w / 2 + 8, innerWidth - w / 2 - 8); e.style.left = X + 'px'; e.style.top = Math.max(74, K.floor - y * K.scale - 8) + 'px'; setTimeout(() => e.remove(), 3200); }

  /* ---------------- fingers and mouse ---------------- */
  function hands(e) {
    if (!P || !P.place || $('.tpanel', app)) return; const x0 = e.clientX, y0 = e.clientY, cam0 = K.cam; let far = 0;
    const move = v => { const d = v.clientX - x0; far = Math.max(far, Math.abs(d)); if (far > 9 && P) { P.free = true; K.cam = clamp(cam0 - d / K.scale, P.min, P.max); K.wake(); } };
    const up = v => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (far > 9 || v.type === 'pointercancel' || !P) return; touch(K.cam + (x0 - K.vw / 2) / K.scale, (K.floor - y0) / K.scale, x0, y0); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  const jokes = {};
  function touch(x, y, X, Y) {
    const p = P, f = p.folk.find(q => Math.abs(q.x - x) < 62 && y > -10 && y < q.h); K.wake();
    if (f) return visit(f);
    const front = p.place.props.filter(q => q.z === 2), back = p.place.props.filter(q => q.z === 1), over = q => Math.abs(q.x - x) < q.h * ratio(q.a, optOf(q)) / 2 && y > (q.y || 0) - 6 && y < (q.y || 0) + q.h;
    const hit = front.find(over);
    const a = !hit && p.crowd.find(q => Math.abs(q.x - x) < 56 && y > -30 && y < 180);
    if (a) { a.hop = 1; if (!a.umb) a.umb = [['coral', 'sun', 'sky', 'rose', 'mint'][Math.floor(Math.random() * 5)], 'dot']; G.snd('pop'); const L = G.CHAT.filter(q => !q.if || q.if()), news = L.filter(q => q.if), pick = news.length && Math.random() < .5 ? news : L; return bubble(a.x, a.y + 190, pick[Math.floor(Math.random() * pick.length)].say); }
    if (!hit && p.pet && Math.abs(p.pet.x - x) < 46 && y > 0 && y < 130) { p.pet.hop = 1; G.snd('hop'); return N.what(); }
    const q = hit || back.find(over);
    if (q) { q.hop = 1; G.snd('drop'); const key = p.place.id + q.x, L = typeof q.say === 'function' ? q.say() : q.say, i = jokes[key] = ((jokes[key] === undefined ? -1 : jokes[key]) + 1) % L.length; walk(q.x + (p.me.x < q.x ? -1 : 1) * Math.min(120, q.h * .4)); return bubble(q.x, (q.y || 0) + Math.min(q.h * .7, 230), L[i]); }
    if (y > 300 && Math.hypot(X - (K.vw / 2 + (Math.min(K.vw / 2 / K.scale * .62, 460) - K.cam * .06) * K.scale), Y - (K.floor - 420 * K.scale)) < 70) { G.snd('hop'); return bubble(x, y - 60, N.sun() ? 'The lighthouse is waking up. It needs more Sunlight.' : 'The lighthouse is dark. Sunlight might wake it up.'); }
    if (Y > K.floor) { for (let i = 0; i < 3; i++) K.rip.push([X + (i - 1) * 9, Y + i * 3, i * .12]); G.snd('splash'); }
    walk(x);
  }
  addEventListener('keydown', e => { if (!P || !P.place || $('.tpanel', app) || !$('.town', app) || !/^Arrow(Left|Right)$/.test(e.key) || /TEXTAREA|INPUT/.test(e.target.tagName)) return; walk(P.me.x + (e.key === 'ArrowLeft' ? -170 : 170)); e.preventDefault(); });

  /* ---------------- a place comes back to life ---------------- */
  function big(pl) {
    const s = S(), done = () => { P.look = undefined; talk({ say: `**${pl.name} is waking up!** The rain has stopped. Everybody came out to look.`, opts: [{ t: 'Look around', main: 1, fn: () => { G.snd('win'); W.party(); close(); G.toast(`${pl.name} is awake again!`); } }] }); W.party(); };
    s.seen['awake-' + pl.id] = 1; G.save(); if (G.calm()) return done();
    /* dark first. Then the lights come on one by one while we move along the street, and people jump as the light reaches them */
    const p = P, x0 = p.me.x; p.glow = .06; p.aim = .06; p.me.to = p.me.x; p.crowd.forEach(a => { a.keep = a.y; }); const el = h('<button type="button" class="tfilm" aria-label="Skip"><span></span></button>'); $('.town', app).appendChild(el); $('.town', app).classList.add('film');
    const say = t => { const e = $('span', el); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }; let over = false; const t0 = performance.now(), hopped = new Set(), D = 5600;
    const stop = () => { if (over) return; over = true; el.remove(); if (P !== p || !$('.town', app)) return; $('.town', app).classList.remove('film'); p.glow = p.aim = 1; p.free = false; p.me.x = p.me.to = x0; W.party(); done(); };
    el.onclick = stop; say('Wait… something is happening.');
    const f = () => { if (over) return; if (P !== p || !el.isConnected) { over = true; return; } const u = (performance.now() - t0) / D; if (u >= 1) return stop(); if (u > .16) { p.aim = 1; p.glow = Math.max(p.glow, clamp((u - .16) / .72, .06, 1)); G.tuneLevel(p.glow); }
      const n = Math.floor(p.glow * 9); if (n !== f.n) { if (f.n !== undefined) G.note([0, 2, 4, 7, 9, 12, 14, 16, 19, 24][n]); f.n = n; } if (u > .3 && !f.a) { f.a = 1; say('The lights are coming on!'); } if (u > .66 && !f.b) { f.b = 1; say('And the rain has stopped.'); W.party(); }
      p.free = true; const e = clamp((u - .12) / .8, 0, 1), q = e * e * (3 - 2 * e); K.cam = p.min + 200 + (p.max - p.min - 400) * q; p.folk.forEach(o => { if (u > .16 && o.x < K.cam + 90 && !hopped.has(o)) { hopped.add(o); o.hop = 1; o.m = 'happy'; G.snd('hop'); } }); p.crowd.forEach((a, k) => { if (u > .3 && !hopped.has(a) && Math.abs(a.x - K.cam) < 260) { hopped.add(a); a.hop = 1; } }); K.wake(); requestAnimationFrame(f); }; f();
  }
  /* ---------------- the opening: how the town went dark. Once, about 8 seconds, and a tap skips it ---------------- */
  function opening(then) {
    const t = $('.town[data-p=map]', app); if (!t) return; const ids = ['lantern', 'docks', 'hall', 'coin', 'factory', 'market', 'ledger', 'workshop', 'terrace', 'harbour']; show = { lh: 1 }; ids.forEach(i => { show[i] = 1; }); W.wet = 0; P.base = null; t.classList.add('film'); K.wake();
    const el = h('<button type="button" class="tfilm" aria-label="Skip"><span></span></button>'); t.appendChild(el); let over = false, tm = 0; const say = q => { const e = $('span', el); e.textContent = q; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
    const stop = () => { if (over) return; over = true; clearTimeout(tm); show = null; el.remove(); if (P) P.base = null; W.wet = 1; if (t.isConnected) { t.classList.remove('film'); then(); } K.wake(); };
    const steps = [[0, () => say('Mizzle used to be a bright, busy town.')], [2300, () => { say('Then the lighthouse went dark.'); show.lh = 0; G.snd('no'); }], [1500, () => { W.wet = .4; }]].concat(ids.map((q, i) => [i ? 260 : 500, () => { show[q] = 0; P.base = null; W.wet = .4 + i * .08; G.note(12 - i * 2); }]), [[500, () => say('It has rained ever since.')], [2000, stop]]);
    el.onclick = stop; const next = () => { const q = steps.shift(); if (!q) return; tm = setTimeout(() => { if (over) return; if (!t.isConnected || !P || !P.map) { over = true; show = null; return; } q[1](); K.wake(); next(); }, q[0]); }; next();
  }
  function hello(pl) { const L = N.light(pl.id); bubble(P.me.x, 230, quests(pl.id).length ? 'Tap someone to talk. Tap anything to see what happens.' : `${pl.about}. Tap anything to see what happens.`); if (!S().seen.walk) { S().seen.walk = 1; G.save(); } }

  /* ================= the map ================= */
  const pics = {}, CELL = { mine: [1, 1] };
  function pic(name, o, px, grey) {
    const k = name + (o ? JSON.stringify(o) : '') + px + (grey ? 'g' : ''); if (pics[k]) return pics[k]; const q = pics[k] = { ok: 0 }, m = G.art(name, o), b = m.match(/viewBox="([-\d. ]+)"/)[1].split(' ').map(Number), H = Math.round(px * K.dpr), w = Math.round(H * b[2] / b[3]), im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, H); if (grey) { x.globalCompositeOperation = 'saturation'; x.fillStyle = 'rgba(128,128,128,.9)'; x.fillRect(0, 0, w, H); x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(28,48,58,.35)'; x.fillRect(0, 0, w, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, w, H); } q.cv = c; q.ok = 1; q.w = w / K.dpr; q.h = H / K.dpr; K.wake(); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(m.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${H}" font-family="Avenir Next, Verdana, Arial, sans-serif"`)); return q;
  }
  W.sized = () => { Object.keys(pics).forEach(k => delete pics[k]); layers.key = ''; if (P && P.map) P.base = null; };
  function spots() {
    const a = $('.tmap', app).getBoundingClientRect(), flat = a.height < 330, broad = a.width > a.height * 1.05, cols = flat ? 6 : broad ? 4 : 3, rowsN = flat ? 2 : broad ? 3 : 4, sky = flat ? 0 : Math.min(120, a.height * .17), cw = Math.min(a.width / cols, 330), ch = (a.height - sky) / rowsN, x0 = a.left + (a.width - cw * cols) / 2, at = {};
    const put = (id, c, r) => { at[id] = { x: x0 + (c + .5) * cw, y: a.top + sky + (r + .5) * ch, w: cw, h: ch, c, r }; };
    if (flat) { [['workshop', 0, 0], ['hall', 1, 0], ['lantern', 2, 0], ['coin', 3, 0], ['mine', 4, 0], ['market', 0, 1], ['harbour', 1, 1], ['factory', 2, 1], ['docks', 3, 1], ['ledger', 5, 0], ['terrace', 4, 1]].forEach(q => put(...q)); } else { G.PLACES.forEach(p => put(p.id, ...(broad && p.wide || p.at))); put('mine', 1, 1); }
    at.sky = sky; at.top = a.top; at.flat = flat; at.lh = flat ? { x: x0 + 5.5 * cw, y: a.top + ch * 1.95, h: ch * .95 } : { x: a.left + a.width / 2 + Math.min(cw * .5, 90), y: a.top + sky + ch * .08, h: Math.min(sky * 1.25, 190) }; return at;
  }
  const near = (A, a, b) => Math.abs(A[a].c - A[b].c) + Math.abs(A[a].r - A[b].r) === 1, NODES = () => G.PLACES.map(p => p.id).concat('mine');
  const path = (A, a, b) => { const from = { [a]: null }, q = [a]; while (q.length) { const n = q.shift(); if (n === b) break; NODES().forEach(m => { if (!(m in from) && near(A, n, m)) { from[m] = n; q.push(m); } }); } const L = [b]; let n = b; while (from[n]) { n = from[n]; L.unshift(n); } return L; };
  function ground(A) {
    const c = document.createElement('canvas'), d = K.dpr; c.width = K.vw * d; c.height = K.vh * d; const g = c.getContext('2d'); g.scale(d, d); const w = K.vw, hh = K.vh;
    const s = g.createLinearGradient(0, 0, 0, hh); s.addColorStop(0, '#173F4D'); s.addColorStop(1, '#1D6470'); g.fillStyle = s; g.fillRect(0, 0, w, hh);
    const n = NODES(), pt = id => [A[id].x, A[id].y + A[id].h * .12], land = (grow, col) => { g.strokeStyle = g.fillStyle = col; g.lineJoin = g.lineCap = 'round'; n.forEach(i => { const [x, y] = pt(i), rx = A[i].w * .5 + grow, ry = A[i].h * .46 + grow; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }); n.forEach(a => n.forEach(b => { if (a < b && near(A, a, b)) { g.lineWidth = Math.min(A[a].w, A[a].h) * .7 + grow * 2; g.beginPath(); g.moveTo(...pt(a)); g.lineTo(...pt(b)); g.stroke(); } })); };
    g.globalAlpha = .35; land(16, '#4FA3A8'); g.globalAlpha = 1; land(8, '#D9C79A'); land(2, '#3E6A63');
    n.forEach(i => { const [x, y] = pt(i), L = i === 'mine' ? .8 : N.light(i), r = Math.max(A[i].w, A[i].h) * .62, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, mixc('#54706F', '#8DBF7A', L)); q.addColorStop(.55, mixc('#4C6869', '#74AE74', L).replace('rgb', 'rgba').replace(')', ',.8)')); q.addColorStop(1, 'rgba(62,106,99,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, A[i].w * .5, A[i].h * .46, 0, 0, 7); g.fill(); });
    g.lineCap = 'round'; [[15, 'rgba(6,24,32,.28)', 2], [13, '#B9A77D', 0], [9, '#D6C597', 0]].forEach(([lw, col, dy]) => { g.strokeStyle = col; g.lineWidth = lw; n.forEach(a => n.forEach(b => { if (a < b && near(A, a, b)) { const [x, y] = pt(a), [u, v] = pt(b); g.beginPath(); g.moveTo(x, y + 14 + dy); g.quadraticCurveTo((x + u) / 2 + (y - v) * .08, (y + v) / 2 + 14 + dy + (u - x) * .05, u, v + 14 + dy); g.stroke(); } })); });
    const r = G.rng(9); for (let i = 0; i < 70; i++) { const id = n[r.int(0, n.length - 1)], a = r.f() * 6.28, x = A[id].x + Math.cos(a) * A[id].w * .47, y = A[id].y + A[id].h * .12 + Math.sin(a) * A[id].h * .4, k = 4 + r.f() * 4; g.fillStyle = 'rgba(6,24,32,.25)'; g.beginPath(); g.ellipse(x, y + k, k * 1.1, k * .4, 0, 0, 7); g.fill(); g.fillStyle = r.pick(['#2F6B55', '#3B7F5E', '#285C52']); g.beginPath(); g.arc(x, y, k, 0, 7); g.arc(x + k * .7, y + k * .3, k * .7, 0, 7); g.fill(); }
    return c;
  }
  function atlas(k, dt, calm) {
    const p = P; if (!p || !p.map) return; const cx = k.cx, A = p.A; if (!p.base) p.base = ground(A); cx.drawImage(p.base, 0, 0, k.vw, k.vh);
    cx.strokeStyle = 'rgba(214,246,240,.22)'; cx.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = (i * 211 + (calm ? 0 : k.t * 7)) % (k.vw + 60) - 30, y = (i * 97) % k.vh; if (x > A.workshop.x - A.workshop.w * .6 && x < A.lantern.x + A.lantern.w * .6 && !A.flat) continue; cx.beginPath(); cx.arc(x, y, 8, 3.5, 5.9); cx.stroke(); }
    const put = (q, x, y, a, f) => { if (!q.ok || a <= 0) return; cx.globalAlpha = a; if (f) { cx.save(); cx.translate(x, 0); cx.scale(-1, 1); cx.drawImage(q.cv, -q.w / 2, y - q.h, q.w, q.h); cx.restore(); } else cx.drawImage(q.cv, x - q.w / 2, y - q.h, q.w, q.h); cx.globalAlpha = 1; };
    const b = N.bright(); put(pic('hill', { l: HILL() }, Math.round(A.lh.h)), A.lh.x, A.lh.y, 1);
    G.PLACES.forEach(pl => { const q = A[pl.id], u = Math.min(q.w * .9, q.h * 1.05) / 100, L = N.light(pl.id); pl.map.forEach(([a, dx, dy, hh, o]) => { const px = Math.round(hh * u * 1.15); put(pic(a, o, px, 1), q.x + dx * u, q.y + (dy + 16) * u, 1); put(pic(a, o, px), q.x + dx * u, q.y + (dy + 16) * u, clamp(L * 1.4, 0, 1)); });
      cx.save(); cx.globalCompositeOperation = 'lighter'; const g = cx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.w * .5); g.addColorStop(0, `rgba(255,206,110,${.34 * L})`); g.addColorStop(1, 'rgba(255,206,110,0)'); cx.fillStyle = g; cx.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); cx.restore();
      if (L < .97) { const n = Math.round(13 * (1 - L)); cx.strokeStyle = 'rgba(205,240,238,.5)'; cx.lineWidth = 1.5; cx.beginPath(); for (let i = 0; i < n; i++) { const f = calm ? (i * .37) % 1 : (k.t * 1.1 + i * .37) % 1, x = q.x - q.w * .36 + (i * 61 % 100) / 100 * q.w * .72, y = q.y - q.h * .42 + f * q.h * .7; cx.moveTo(x, y); cx.lineTo(x - 2, y + 9); } cx.stroke(); put(pic('cloud', null, Math.round(24 * u)), q.x + (calm ? 0 : Math.sin(k.t * .4 + q.x) * 8), q.y - q.h * .3, .85 * (1 - L)); } });
    const m = A.mine, mu = Math.min(m.w * .9, m.h * 1.05) / 100; put(pic('barrow', null, Math.round(48 * mu)), m.x, m.y + 20 * mu, 1);
    const cr = p.crowd; cr.forEach(a => { if (!calm) { a.u += dt * .16; if (a.u >= 1) { a.a = a.b; const o = NODES().filter(n => near(A, a.a, n)); a.b = o[Math.floor(Math.random() * o.length)]; a.u = 0; } } const x0 = A[a.a], x1 = A[a.b], x = x0.x + (x1.x - x0.x) * a.u, y = x0.y + x0.h * .12 + (x1.y - x0.y) * a.u + 18; put(pic(a.who, { mood: 'happy' }, 30), x, y - (calm ? 0 : Math.abs(Math.sin(k.t * 7 + a.k)) * 3), 1, x1.x < x0.x); });
    beam(cx, A.lh.x - A.lh.h * .005, A.lh.y - A.lh.h * .835, k.vw * .75, k.t, b, calm);
    if (p.go) { const g = p.go; g.u += dt * g.v; const i = Math.min(g.L.length - 1, Math.floor(g.u)), f = Math.min(1, g.u - i), a = A[g.L[i]], c = A[g.L[Math.min(i + 1, g.L.length - 1)]]; if (calm || g.u >= g.L.length - 1) { const id = g.L[g.L.length - 1]; p.go = null; setTimeout(() => arrive(id), 0); } else { p.x = a.x + (c.x - a.x) * f; p.y = a.y + a.h * .12 + 24 + (c.y - a.y) * f - Math.abs(Math.sin(g.u * 9)) * (g.jump ? 30 : 5); p.fl = c.x < a.x; if (Math.floor(g.u * 4) !== g.s) { g.s = Math.floor(g.u * 4); G.snd('step'); } } k.wake(); }
    const e = $('.tme', app); if (e) e.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px) translate(-50%,-100%)${p.fl ? ' scaleX(-1)' : ''}`;
  }
  const arrive = id => { G.snd('door'); if (id === 'mine') N.mine(); else open(id); };
  N.go = (id, o) => { S().been[id] = 1; if (id === 'mine') N.mine(); else open(id, o); };
  N.map = function () {
    show = null; G.ui.stop(); G.unpop(); dress(); const s = S(); if (!A0(s.at)) s.at = 'mine';
    const lab = id => { if (id === 'mine') return ['My street', 'Shop']; const p = G.place(id), q = quests(id).length, k = helped(id), [a, b] = roundsAt(p); return [p.name, awake(id) ? 'Awake!' : q ? (q - k === 1 ? '1 needs help' : `${q - k} need help`) : a === b ? 'Rounds done' : a ? `Round ${a} of ${b}` : 'Rounds']; };
    app.innerHTML = `<div class="scr town" data-p="map">${head('Go to the home screen', G.ICON.home, 'Mizzle', 'Tap a place to go there')}<div class="tmap">${NODES().map(id => { const [n, t] = lab(id), w = /need/.test(t); return `<button type="button" class="tplace ${w ? 'want' : ''}" data-p="${id}"><span><b>${n}</b><small>${t}</small></span></button>`; }).join('')}<button type="button" class="tlh" data-a="lh" aria-label="The lighthouse"></button></div><div class="tme">${G.art('you', { umb: ['coral', ''], mood: 'happy' })}</div><div class="tbot"><div class="trow"><button type="button" class="btn" data-a="book">Notebook</button><button type="button" class="btn main" data-a="what">What should I do?</button></div></div></div>`;
    bindHead(() => { G.home(); }); $('[data-a=book]', app).onclick = () => N.book(); $('[data-a=what]', app).onclick = () => N.what();
    W.view('map', K.vh * .7, 0, 0); G.tune([0, 4, 7, 4, 9, 7], 196, .4); W.wet = 1; W.hands = null;
    const A = spots(), box = $('.tmap', app).getBoundingClientRect(), who = ['dot', 'stilt', 'mole', 'hedge', 'goose', 'rabbit', 'duck'], n = 3 + Math.min(4, Object.keys(s.won).length);
    P = { map: 1, A, x: A[s.at].x, y: A[s.at].y + A[s.at].h * .12 + 24, crowd: who.slice(0, n).map((w, i) => { const ns = NODES(), a = ns[i % ns.length], o = ns.filter(m => near(A, a, m)); return { who: w, a, b: o[i % o.length], u: (i * .3) % 1, k: i }; }) }; W.scene = atlas; K.wake();
    $$('.tplace', app).forEach(e => { const q = A[e.dataset.p]; Object.assign(e.style, { left: q.x - q.w / 2 - box.left + 'px', top: q.y - q.h / 2 - box.top + 'px', width: q.w + 'px', height: q.h + 'px' }); e.onclick = () => walkTo(e.dataset.p); });
    const lh = $('.tlh', app), z = A.lh; Object.assign(lh.style, { left: z.x - 34 - box.left + 'px', top: z.y - z.h - box.top + 'px', width: '68px', height: z.h * .8 + 'px' }); lh.onclick = () => { G.snd('hop'); G.pop(`<h3>The lighthouse</h3><p>${N.sun() ? `It has <b>${N.sun()} Sunlight</b>. The more it has, the brighter it shines.` : 'It has been dark for years. Nobody will say why.'}</p><p>You get Sunlight when you finish a topic, pass a mixed check, or fix an old mistake.</p>`); };
    drag($('.tme', app)); const hi = !s.seen.map, wel = () => { if (hi) G.pop('<h3>You have one umbrella stall</h3><p>And some very good ideas.</p><p>Tap a place to walk there. Help people fix their businesses, and the <b>lights come back on</b>.</p>'); else N.nudge(); };
    if (hi || !s.seen.film) { s.seen.map = s.seen.film = 1; G.save(); if (G.calm()) setTimeout(() => $('.town[data-p=map]', app) && wel(), 0); else opening(wel); } else N.nudge();
  };
  const A0 = id => id === 'mine' || !!G.place(id);
  function walkTo(id) { const p = P; if (!p || p.go) return; G.snd('tick'); const s = S(); if (id === s.at) return arrive(id); const L = path(p.A, s.at, id), been = id === 'mine' || s.been[id]; p.go = { L: been ? [s.at, id] : L, u: 0, v: been ? 2.6 : Math.max(2.4, (L.length - 1) / 1.3), jump: been }; s.at = id; G.save(); K.wake(); }
  /* drag yourself to a place and let go */
  function drag(e) {
    e.onpointerdown = d => { if (!P || !P.map || P.go) return; d.preventDefault(); try { e.setPointerCapture(d.pointerId); } catch (x) { /* older browsers */ } const o = [P.x, P.y]; let far = 0; const sx = d.clientX, sy = d.clientY;
      e.onpointermove = v => { P.x = o[0] + v.clientX - sx; P.y = o[1] + v.clientY - sy; far = Math.max(far, Math.hypot(v.clientX - sx, v.clientY - sy)); K.wake(); };
      e.onpointerup = e.onpointercancel = () => { e.onpointermove = e.onpointerup = e.onpointercancel = null; if (!P || !P.map) return; const at = far < 9 ? S().at : NODES().sort((a, b) => Math.hypot(P.A[a].x - P.x, P.A[a].y - P.y) - Math.hypot(P.A[b].x - P.x, P.A[b].y - P.y))[0]; S().at = at; G.save(); arrive(at); }; };
  }

  /* the street behind a quest: the same place, without the names and buttons */
  N.backdrop = (id, x, top) => {
    const pl = G.place(id); if (!P || P.back !== id) { const xs = pl.props.map(q => q.x), min = Math.min(...xs) - 190, max = Math.max(...xs) + 190, L = N.light(id); P = { back: id, place: pl, min, max, me: { x, to: x, w: 0, off: 1 }, pet: null, folk: [], crowd: [], glow: L, aim: L, lamps: [0, 1, 2, 3, 4].map(j => ({ x: min + (j + .5) * (max - min) / 5 })) }; }
    P.me.x = P.me.to = x; W.zoom = Math.round(clamp(Math.min(innerHeight / 760, innerWidth / 470), .42, 1.15) * 20) / 20; W.hands = null; W.view('town', top, x, 0); W.scene = scene; K.wake();
  };
  N.last = () => { const a = S().at; if (a && a !== 'mine' && G.place(a)) open(a, { quiet: 1 }); else N.map(); };
  N.here = () => P;
  N.head = head; N.bindHead = bindHead; N.helped = helped; N.awake = awake; N.roundsAt = roundsAt; N.start = start; N.folkOf = folkOf;
})();
