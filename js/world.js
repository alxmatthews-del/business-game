/* The living street scene of Mizzle. Painted on a canvas: sky, town, your stall, people, rain and wet-street reflections. */
(function () {
  const G = window.G, { p, c, el, rc, ln, shade, glow } = G.artkit, INK = G.INK;
  const W = {}; G.world = W;
  let cv, cx, buf, bx, vw = 0, vh = 0, dpr = 1, floor = 500, tFloor = 500, scale = 1, camX = 0, tCam = 0, dim = 0, tDim = 0, t = 0, mode = 'home', last = 0, dirty = true, slow = 0;
  let sky, far, mid, sprites = {}, rainA = [], rip = [], actors = [], spark = [], flash = 0, drag = 0;

  /* ---------- your business: barrow first, shop later ---------- */
  const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16), m = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; };
  const awning = (x, y, w, h, n, a, b) => { let s = ''; const k = w / n; for (let i = 0; i < n; i++) { const f = i % 2 ? b : a, x0 = x + i * k; s += p(`M${x0 + (i - n / 2) * -3} ${y} L${x0 + k + (i + 1 - n / 2) * -3} ${y} L${x0 + k} ${y + h} Q${x0 + k / 2} ${y + h + 22} ${x0} ${y + h}Z`, f); } return s + p(`M${x + n * 1.5} ${y} L${x + w - n * 1.5} ${y} L${x + w - 5} ${y + 12} L${x + 5} ${y + 12}Z`, 'rgba(255,255,255,.25)') + p(`M${x} ${y + h - 12} H${x + w} V${y + h} H${x}Z`, 'rgba(16,48,59,.14)'); };
  const hang = (x, y, col, pat, s) => `<g transform="translate(${x} ${y}) scale(${s || .42})">${G.canopy(col, pat)}</g>`;
  const closed = (x, y, col, r) => { const [a, b] = G.BROLLY[col]; return `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(.62)">` + ln('M0 -90 V80', INK, 5) + p('M0 -84 C16 -50 17 10 8 50 L-8 50 C-17 10 -16 -50 0 -84Z', a) + p('M0 -84 C6 -50 6 10 3 50 L-4 50 C-7 10 -6 -50 0 -84Z', b) + ln('M0 80 q0 14 -11 14 q-11 0 -11 -11', '#C98B4A', 7) + '</g>'; };
  const D = id => !!G.S.done[id];
  const topicDone = t => { const T = G.topics[t]; return !!T && T.rounds.every(r => (r.nights || [r]).every(n => D(n.id))); };
  W.form = () => (D('1.4.2') ? 2 : (G.topics['1.1'] && !topicDone('1.1') && !Object.keys(G.S.done).some(k => k.indexOf('1.1') !== 0)) ? 0 : 1);
  const ART = {
    stallBack: () => { const f = W.form(), A = G.S.awn, B = tint(A, .8);
      if (f === 0) return G.svg('0 0 420 440', `<g transform="translate(222 178) rotate(-7) scale(1.5)">${ln('M0 -78 V150', INK, 5) + G.canopy('patch', 'patch')}</g>`);
      if (f === 2) return G.svg('0 0 520 560', rc(20, 96, 480, 456, 8, '#8E3B4C') + rc(20, 96, 70, 456, 8, shade) + p('M2 104 L46 20 H474 L518 104Z', '#27424F') + rc(150, 34, 60, 54, 5, '#FFC65C', `stroke="${INK}" stroke-width="7"`) + rc(312, 34, 60, 54, 5, '#FFC65C', `stroke="${INK}" stroke-width="7"`) + ln('M180 34 V88 M342 34 V88', INK, 5) + rc(44, 250, 260, 210, 8, '#FFE3A1') + rc(332, 238, 136, 314, 8, '#FFD27A') + (D('1.4.3') ? hang(110, 330, 'coral') + hang(236, 330, 'sky', 'dot') : hang(172, 330, 'coral')));
      return G.svg('0 0 420 440', ln('M64 96 V400 M356 96 V400', '#8E5A2E', 13) + rc(64, 128, 292, 150, 4, '#174652') + rc(64, 128, 292, 22, 0, 'rgba(6,24,32,.4)') + hang(118, 190, 'sun') + hang(304, 190, 'sky', 'dot') + (D('1.3.2b') ? hang(118, 246, 'rose') + hang(304, 246, 'mint', 'dot') : ''));
    },
    stallFront: () => { const f = W.form(), A = G.S.awn, B = tint(A, .8);
      if (f === 0) return G.svg('0 0 420 440', rc(74, 330, 78, 100, 6, '#B97B43') + rc(268, 330, 78, 100, 6, '#B97B43') + ln('M74 364 h78 M74 398 h78 M268 364 h78 M268 398 h78', '#8E5A2E', 5) + rc(46, 308, 328, 26, 7, '#D6985B') + rc(46, 322, 328, 12, 6, '#B97B43') + closed(98, 260, 'patch', -6) + closed(322, 262, 'coral', 8) + rc(158, 344, 104, 56, 6, '#FFF3C4', `stroke="${INK}" stroke-width="4" transform="rotate(-3 210 370)"`));
      if (f === 2) return G.svg('0 0 520 560', rc(332, 238, 136, 314, 8, 'none', `stroke="${INK}" stroke-width="9"`) + rc(44, 250, 260, 210, 8, 'none', `stroke="${INK}" stroke-width="9"`) + rc(44, 420, 260, 40, 4, '#C98B4F') + rc(36, 456, 276, 16, 5, '#E0A868') + rc(44, 472, 260, 80, 4, '#6D2C3B') + ln('M58 266 L100 330', 'rgba(255,255,255,.5)', 8) + awning(26, 196, 468, 44, 9, A, B) + rc(60, 122, 400, 62, 10, INK) + rc(66, 128, 388, 50, 7, '#FFF6DE') + closed(70, 400, 'rose', -5) + closed(276, 402, 'mint', 6));
      return G.svg('0 0 420 440', c(112, 398, 33, INK) + c(112, 398, 18, '#C98B4F') + ln('M112 370 V426 M84 398 H140', INK, 6) + c(308, 398, 33, INK) + c(308, 398, 18, '#C98B4F') + ln('M308 370 V426 M280 398 H336', INK, 6) + rc(40, 290, 340, 92, 9, '#B97B43') + ln('M124 306 V380 M210 306 V380 M296 306 V380', '#9A6334', 4) + rc(28, 272, 364, 26, 8, '#E0A868') + rc(28, 288, 364, 10, 5, '#B97B43') + awning(34, 74, 352, 44, 8, A, B) + rc(76, 20, 268, 58, 10, INK) + rc(82, 26, 256, 46, 7, '#FFF6DE') + (D('1.3.3a') ? rc(250, 244, 56, 30, 5, '#0B7285') + rc(250, 244, 56, 9, 4, '#4FB3C2') + rc(274, 256, 8, 8, 2, '#FFC928') : '') + closed(76, 236, 'coral', -6) + (D('1.3.4b') ? closed(100, 236, 'sun', 4) : ''));
    },
    priceBoard: () => G.svg('0 0 130 190', ln('M30 180 L58 20 M100 180 L72 20', '#8E5A2E', 9) + rc(14, 26, 102, 104, 8, INK) + rc(21, 33, 88, 90, 5, '#24525E') + ln('M36 58 h40 M36 80 h52 M36 102 h30', '#F6FBF8', 6) + c(94, 58, 8, '#FFC928')),
    chalk: () => G.svg('0 0 170 200', ln('M34 194 L66 14 M136 194 L104 14', '#8E5A2E', 9) + rc(12, 22, 146, 116, 8, '#8E5A2E') + rc(20, 30, 130, 100, 4, '#1C3B35') + ln('M36 42 V116 H138', '#F6FBF8', 4) + ln('M38 96 H136', '#C9A6EE', 4) + ln('M38 96 L136 66', '#E8B58F', 4) + ln('M38 116 L136 42', '#8EC2F7', 4) + c(83, 82, 7, '#FFC928')),
    wallCal: () => G.svg('0 0 120 190', ln('M60 100 V186', '#8E5A2E', 10) + rc(8, 12, 104, 100, 9, '#F6FBF8', `stroke="${INK}" stroke-width="5"`) + p('M8 24 Q8 12 20 12 H100 Q112 12 112 24 V40 H8Z', '#FF5A45') + [0, 1, 2, 3].map(i => [0, 1].map(j => rc(19 + i * 22, 50 + j * 28, 16, 19, 4, (i + j) % 3 ? '#CFE3DE' : '#0B7285')).join('')).join('')),
    bunting: () => { let s = ln('M4 10 Q200 74 396 10', '#F6E6CF', 3); for (let i = 1; i < 14; i++) { const x = 4 + i * 28, u = i / 14, y = 10 + 64 * 2 * u * (1 - u); s += c(x, y + 8, 7, ['#FFE28A', '#FFC65C', '#FFD6A0'][i % 3]); } return G.svg('0 0 400 60', s); },
    lampPost: () => G.svg('0 0 90 420', rc(38, 90, 14, 326, 5, '#0A2631') + rc(28, 392, 34, 26, 5, '#0A2631') + p('M45 6 q16 0 16 14 h-32 q0 -14 16 -14Z', '#0A2631') + p('M22 22 H68 L60 86 H30Z', '#FFE28A') + ln('M22 22 H68 L60 86 H30Z M45 22 V86', '#0A2631', 6) + ln('M20 120 H70', '#0A2631', 7)),
    flagpole: () => G.art('flag', { col: '#FFC928' }),
    plaque: () => G.svg('0 0 150 120', rc(6, 40, 138, 18, 6, '#C98B4F') + rc(6, 66, 138, 14, 6, '#B97B43') + ln('M24 80 V114 M126 80 V114', '#0A2631', 10) + ln('M24 20 V80 M126 20 V80', '#0A2631', 8) + rc(6, 12, 138, 18, 6, '#C98B4F') + rc(52, 14, 46, 14, 4, '#FFC928'))
  };
  G.STREET = ART;
  /* things that appear on the street. Each one belongs to a finished round. Topic files can add more. */
  const ITEMS = W.items = [
    { night: '1.3.1', art: 'flagpole', x: -262, h: 200, z: 1 },
    { night: '1.3.2a', art: 'priceBoard', x: 254, h: 150, z: 2 },
    { night: '1.3.2b', prop: 'barrel', o: { l: .8, fill: '#FFC928' }, x: -224, h: 96, z: 2 },
    { night: '1.3.2c', art: 'chalk', x: 366, h: 172, z: 1 },
    { night: '1.3.2d', art: 'lampPost', x: 470, h: 330, z: 1, light: [288, 190] },
    { night: '1.3.3b', art: 'wallCal', x: -352, h: 150, z: 1 },
    { night: '1.3.4a', prop: 'crate', x: -300, h: 74, z: 2 },
    { night: '1.3.4b', art: 'bunting', x: 0, h: 62, y: 372, z: 3 },
    { night: 'case-1.3', art: 'plaque', x: 590, h: 92, z: 1 }
  ];

  /* ---------- sprite cache ---------- */
  function sprite(key, make, hUnits) {
    const px = Math.max(24, Math.round(hUnits * scale * dpr)), k = key + '|' + px;
    let s = sprites[k]; if (s) return s;
    s = sprites[k] = { ok: false }; const markup = make(), m = markup.match(/viewBox="([-\d. ]+)"/)[1].split(' ').map(Number), w = Math.ceil(px * m[2] / m[3]);
    const img = new Image();
    img.onload = () => { const o = document.createElement('canvas'); o.width = w; o.height = px; o.getContext('2d').drawImage(img, 0, 0, w, px); s.cv = o; s.ok = true; dirty = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${px}" font-family="Avenir Next, Verdana, Arial, sans-serif"`));
    s.ar = m[2] / m[3]; return s;
  }
  function draw(key, make, x, y, h, o) {
    const s = sprite(key, make, h); if (!s.ok) return; o = o || {};
    const X = sx(x, o.par), Y = floor - y * scale, H = h * scale, Wd = H * s.ar;
    if (X < -Wd && !o.w || X - Wd > vw) return;
    cx.save(); cx.translate(X, Y); if (o.flip) cx.scale(-1, 1); if (o.rot) cx.rotate(o.rot); if (o.sq) cx.scale(1 / o.sq, o.sq); if (o.a !== undefined) cx.globalAlpha = o.a;
    cx.drawImage(s.cv, -Wd / 2, -H, Wd, H); cx.restore();
  }
  const sx = (x, par) => vw / 2 + (x - camX * (par === undefined ? 1 : par)) * scale;

  /* ---------- background layers, painted once ---------- */
  const TILE = 1500;
  function layer(w, h, fn) { const o = document.createElement('canvas'), k = scale * dpr; o.width = Math.ceil(w * k); o.height = Math.ceil(h * k); const g = o.getContext('2d'); g.scale(k, k); g.translate(0, h); fn(g); return o; }
  function house(g, r, x, w, h, col, lit) {
    const roof = r.int(0, 2);
    g.fillStyle = col; g.fillRect(x, -h, w, h);
    g.beginPath();
    if (roof === 0) { g.moveTo(x - 9, -h); g.lineTo(x + w / 2, -h - w * .5); g.lineTo(x + w + 9, -h); }
    else if (roof === 1) { g.moveTo(x - 8, -h); g.lineTo(x + 14, -h - 46); g.lineTo(x + w - 14, -h - 46); g.lineTo(x + w + 8, -h); }
    else { g.moveTo(x - 7, -h - 14); g.lineTo(x + w + 7, -h - 14); g.lineTo(x + w + 7, -h); g.lineTo(x - 7, -h); }
    g.fillStyle = 'rgba(6,24,32,.42)'; g.fill();
    g.fillStyle = 'rgba(6,24,32,.5)'; g.fillRect(x + w * .7, -h - (roof === 0 ? w * .42 : 74), 17, 48);
    g.fillStyle = 'rgba(6,24,32,.17)'; g.fillRect(x, -h, w * .24, h);
    g.fillStyle = 'rgba(255,198,92,.2)'; g.fillRect(x + w - 4, -h, 4, h);
    const cols = Math.max(2, Math.floor(w / 46)), rows = Math.floor((h - 96) / 62), gx = w / cols;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const X = x + gx * j + gx / 2 - 11, Y = -h + 26 + i * 62, on = r.f() < lit;
      g.fillStyle = on ? ['#FFC65C', '#FFD98A', '#FFB04A', '#FF9E7A'][r.int(0, 3)] : '#0F3441'; g.fillRect(X, Y, 22, 32);
      g.fillStyle = 'rgba(6,24,32,.55)'; g.fillRect(X + 10, Y, 2.5, 32); g.fillRect(X, Y + 14, 22, 2.5); g.fillRect(X - 3, Y + 32, 28, 4);
    }
    /* ground floor: a doorway or a shopfront */
    if (r.f() < .55 && w > 120) { g.fillStyle = r.f() < .6 ? '#FFCF75' : '#0F3441'; g.fillRect(x + 16, -70, w - 66, 52); g.fillStyle = ['#D8486A', '#2B8C7E', '#C24E0A', '#4A6FB5'][r.int(0, 3)]; g.beginPath(); g.moveTo(x + 10, -84); g.lineTo(x + w - 44, -84); g.lineTo(x + w - 38, -62); g.lineTo(x + 4, -62); g.fill(); g.fillStyle = 'rgba(6,24,32,.7)'; g.fillRect(x + w - 38, -72, 26, 72); }
    else { g.fillStyle = 'rgba(6,24,32,.7)'; g.fillRect(x + w / 2 - 16, -72, 32, 72); g.fillStyle = '#FFC65C'; g.fillRect(x + w / 2 - 10, -66, 20, 12); }
  }
  function paint() {
    const r = G.rng(77);
    far = layer(TILE, 560, g => { let x = 0; while (x < TILE) { const w = r.int(60, 130), h = r.int(150, 330); if (x + w > TILE) break; g.fillStyle = ['#2F6F73', '#2A6569', '#35787A'][r.int(0, 2)]; g.fillRect(x, -h, w, h); g.beginPath(); g.moveTo(x - 4, -h); g.lineTo(x + w / 2, -h - r.int(20, 60)); g.lineTo(x + w + 4, -h); g.fill(); for (let i = 0; i < 5; i++) if (r.f() < .6) { g.fillStyle = 'rgba(255,205,110,.75)'; g.fillRect(x + r.int(8, w - 14), -h + r.int(12, h - 90), 7, 10); } x += w + r.int(-6, 26); }
      g.fillStyle = '#2F6F73'; g.beginPath(); g.moveTo(1180, 0); g.lineTo(1196, -430); g.lineTo(1232, -430); g.lineTo(1248, 0); g.fill(); g.fillStyle = '#FFE28A'; g.fillRect(1192, -462, 44, 32); g.fillStyle = '#235459'; g.beginPath(); g.moveTo(1186, -462); g.lineTo(1214, -490); g.lineTo(1242, -462); g.fill(); });
    mid = layer(TILE, 640, g => { let x = 0; const cols = ['#1E4C58', '#254A5C', '#1B4551', '#3B3B5C', '#1F5558', '#2C4152']; let i = 0; while (x < TILE - 40) { let w = r.int(116, 190); if (x + w > TILE - 90) w = TILE - x; const h = r.int(250, 440); house(g, r, x, w, h, cols[i++ % cols.length], .5); x += w; } });
    sky = document.createElement('canvas'); sky.width = 4; sky.height = 256; const s = sky.getContext('2d'), gr = s.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#0C2C3A'); gr.addColorStop(.42, '#1D5963'); gr.addColorStop(.74, '#5E9A8E'); gr.addColorStop(.92, '#E8B667'); gr.addColorStop(1, '#F4C877'); s.fillStyle = gr; s.fillRect(0, 0, 4, 256);
  }
  function tile(img, par, h) { const w = TILE * scale, off = ((camX * par * scale) % w + w) % w; for (let x = vw / 2 - off - w * Math.ceil(vw / 2 / w + 1); x < vw; x += w) if (x + w > 0) cx.drawImage(img, x, floor - h * scale, w + 1, h * scale); }
  const light = (x, y, r, a, col) => { const X = sx(x), Y = floor - y * scale, R = r * scale; if (X < -R || X > vw + R) return; const g = cx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${col || '255,206,110'},${a})`); g.addColorStop(1, `rgba(${col || '255,206,110'},0)`); cx.fillStyle = g; cx.fillRect(X - R, Y - R, R * 2, R * 2); };

  /* ---------- people ---------- */
  const FOLK = ['dot', 'stilt', 'mole', 'hedge', 'fox', 'goose', 'rabbit', 'duck'], COL = ['coral', 'sun', 'sky', 'rose', 'mint', 'plum'];
  function crowd() {
    const n = Math.min(8, 3 + Math.floor(Object.keys(G.S.done).length / 4));
    while (actors.length < n) { const i = actors.length; actors.push({ who: FOLK[i % FOLK.length], x: -700 + i * 260 + Math.random() * 120, v: (i % 2 ? 1 : -1) * (15 + Math.random() * 16), umb: i % 3 === 0 ? [COL[i % 6], i % 2 ? 'dot' : ''] : null, ph: Math.random() * 6, hop: 0, y: -10 - (i % 3) * 7 }); }
  }
  function person(a) {
    const key = 'p' + a.who + (a.umb ? a.umb.join('') : 'wet') + (a.hop > 0 ? 'h' : ''), step = G.calm() ? 0 : Math.sin(t * 5.5 + a.ph);
    draw(key, () => G.art(a.who, { umb: a.umb, wet: !a.umb, mood: a.hop > 0 || a.umb ? 'happy' : 'sad' }), a.x, a.y + Math.abs(step) * 5 + (a.hop > 0 ? Math.sin(a.hop * Math.PI) * 46 : 0), 196, { rot: step * .035, flip: a.v < 0 });
  }

  /* ---------- frame ---------- */
  function frame(now) {
    requestAnimationFrame(frame);
    const calm = G.S && G.calm(); let dt = Math.min(.05, (now - last) / 1000);
    if (document.hidden) { last = now; return; }
    if (calm && !dirty && Math.abs(floor - tFloor) < 1 && Math.abs(camX - tCam) < 1) { last = now; return; }
    if (now - last < 30) return; /* about 30 frames a second is smooth enough and kind to the battery */
    if (dt > .045) { slow++; if (slow > 90 && dpr > 1) { dpr = 1; slow = -1e9; size(); } } else if (slow > 0) slow--;
    last = now; dirty = false; if (!calm) t += dt;
    const k = calm ? 1 : Math.min(1, dt * 7); floor += (tFloor - floor) * k; camX += (tCam - camX) * k; dim += (tDim - dim) * k;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'town' || mode === 'map') { if (W.scene) W.scene(W.kit, dt, calm); fx(dt); return; }
    cx.drawImage(sky, 0, 0, 4, 256, 0, 0, vw, floor + 2);
    light(camX + 170, 150, 620, .3, '255,214,140');
    /* drifting storm cloud bands */
    cx.fillStyle = 'rgba(10,38,49,.33)'; for (let i = 0; i < 5; i++) { const w = vw * (.5 + i * .12), X = ((i * 377 + t * (5 + i * 2)) % (vw + w * 2)) - w, Y = 24 + i * 34; cx.beginPath(); cx.ellipse(X, Y, w / 2, 17 + i * 4, 0, 0, 7); cx.fill(); }
    tile(far, .35, 560); cx.fillStyle = 'rgba(94,154,142,.24)'; cx.fillRect(0, 0, vw, floor);
    tile(mid, .8, 640);
    if (mode !== 'home') { cx.fillStyle = `rgba(9,34,44,${dim})`; cx.fillRect(0, 0, vw, floor); }
    const f = W.form(), show = ITEMS.filter(i => (i.shop ? G.S.town && G.S.town.own[i.shop] : D(i.night)) && !(i.maxForm !== undefined && f > i.maxForm)), item = i => draw('i' + (i.art || i.prop), () => i.art ? ART[i.art]() : G.art(i.prop, i.o), i.x, (i.y || 0) + (i.bob && !calm ? Math.sin(t * .8) * i.bob : 0) + (i.hop > 0 ? Math.sin(i.hop * Math.PI) * 22 : 0), i.h, { w: 1 });
    show.forEach(i => { if (i.hop > 0) { i.hop -= dt * 2; dirty = true; } }); show.filter(i => i.z === 1).forEach(item);
    const key = f + G.S.awn + Object.keys(G.S.done).length, big = f === 2, H = big ? 430 : 372;
    draw('sb' + key, ART.stallBack, 0, big ? -4 : -6, H, { w: 1 });
    const bob = calm ? 0 : Math.sin(t * 2) * 1.5;
    draw('you' + G.S.coat + (W.cheer > 0 ? 1 : 0), () => G.art('you', { mood: W.cheer > 0 ? 'happy' : 'ok', arm: W.cheer > 0 ? 'cheer' : 'wave' }), big ? 118 : -18, (big ? 0 : 42) + bob + (W.cheer > 0 ? Math.abs(Math.sin(W.cheer * 7)) * 22 : 0), 196);
    draw('sf' + key, ART.stallFront, 0, big ? -4 : -6, H, { w: 1 });
    draw('cat' + (W.cat > 0 ? 1 : 0), () => G.art('cat', { mood: W.cat > 0 ? 'happy' : 'sly' }), big ? -196 : 112, (big ? -8 : 122) - bob * .6 + (W.cat > 0 ? Math.sin(W.cat * Math.PI) * 30 : 0), big ? 168 : 132);
    if (W.cheer > 0) W.cheer -= dt; if (W.cat > 0) W.cat -= dt * 1.6;
    name(f);
    show.filter(i => i.z !== 1).forEach(item);
    /* lamps glow */
    cx.globalCompositeOperation = 'lighter';
    const fl = calm ? 0 : Math.sin(t * 9) * .012 + Math.sin(t * 23) * .008;
    light(0, big ? 260 : 210, 260, .27 + fl); light(-430, 285, 170, .33 + fl); show.forEach(i => i.light && light(i.x, i.light[0], i.light[1], .36 + fl));
    if (D('1.3.4b')) light(0, 392, 230, .2 + fl);
    cx.globalCompositeOperation = 'source-over';
    draw('lp', ART.lampPost, -430, 0, 330, { w: 1 });
    if (mode === 'home') actors.forEach(a => { if (!calm) { a.x += a.v * dt; if (a.x > camX + 900) a.x = camX - 900; if (a.x < camX - 900) a.x = camX + 900; } if (a.hop > 0) { a.hop -= dt * 2; dirty = true; } person(a); });
    rainFall(dt, calm, .5, 0);
    ground(calm);
    rainFall(dt, calm, 1, 1);
    fx(dt);
  }
  function fx(dt) {
    if (flash > 0) { cx.fillStyle = `rgba(255,240,190,${flash * .55})`; cx.fillRect(0, 0, vw, vh); flash -= dt * 1.6; dirty = true; }
    for (let i = spark.length - 1; i >= 0; i--) { const s = spark[i]; s.l -= dt; if (s.l <= 0) { spark.splice(i, 1); continue; } s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; cx.globalAlpha = Math.min(1, s.l * 1.5); cx.fillStyle = s.c; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 7); cx.fill(); cx.globalAlpha = 1; dirty = true; }
  }
  function name(f) {
    const n = (G.S.name || 'Umbrellas') + (D('2.1.1b') ? ' plc' : D('1.4.1a') ? ' Ltd' : ''); if (!document.fonts || !document.fonts.check('20px "Bagel Fat One"')) return;
    const w = (f === 2 ? 292 : 214) * scale, y = floor - (f === 2 ? 320 : f === 0 ? 62 : 332) * scale; cx.save(); cx.translate(sx(0), y); if (f === 0) cx.rotate(-.05);
    let fs = (f === 0 ? 24 : 34) * scale; const mw = f === 0 ? 80 * scale : w; cx.font = `${fs}px "Bagel Fat One"`; const m = cx.measureText(n).width; if (m > mw) { fs *= mw / m; cx.font = `${fs}px "Bagel Fat One"`; }
    cx.fillStyle = INK; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(n, 0, 0); cx.restore();
  }
  function rainFall(dt, calm, z, front) {
    const n = Math.round(vw / 14 * (front ? 1 : .8) * (W.wet === undefined ? 1 : W.wet)), a = rainA[front] = rainA[front] || [];
    if (n < 1) return; while (a.length < n) a.push([Math.random() * 1.2, Math.random()]);
    cx.strokeStyle = front ? 'rgba(214,246,240,.38)' : 'rgba(190,232,228,.24)'; cx.lineWidth = front ? 2 : 1.3; cx.beginPath();
    for (let i = 0; i < n; i++) { const d = a[i], L = (front ? 24 : 15); if (!calm) { d[1] += dt * (front ? 1.25 : .8); if (d[1] > 1) { d[1] = -.05; d[0] = Math.random() * 1.2; if (front && Math.random() < .3 && rip.length < 22) rip.push([Math.random() * vw, floor + Math.random() * (vh - floor), 0]); } } const x = d[0] * vw - d[1] * 60, y = d[1] * (front ? vh : floor); cx.moveTo(x, y); cx.lineTo(x - L * .16, y + L); }
    cx.stroke();
  }
  function ground(calm) {
    const Hf = vh - floor; if (Hf < 2) return;
    const h = Math.min(Hf, floor), bw = Math.ceil(vw / 2), bh = Math.ceil(h / 2);
    if (buf.width !== bw || buf.height < bh) { buf.width = bw; buf.height = Math.max(bh, buf.height); }
    bx.clearRect(0, 0, bw, bh); bx.drawImage(cv, 0, (floor - h) * dpr, vw * dpr, h * dpr, 0, 0, bw, bh);
    cx.fillStyle = '#0C2B37'; cx.fillRect(0, floor, vw, Hf);
    const strip = Math.max(5, Math.ceil(h / 34)); cx.globalAlpha = .62;
    for (let y = 0; y < h; y += strip) { const w = calm ? 0 : Math.sin(y * .11 + t * 2.1) * (1.5 + y * .022) + Math.sin(y * .31 - t * 1.4) * 1.1, sy = bh - (y + strip) / 2; if (sy < 0) break; cx.save(); cx.translate(w, floor + y + strip); cx.scale(1, -1); cx.drawImage(buf, 0, sy, bw, strip / 2, 0, 0, vw, strip + .6); cx.restore(); }
    cx.globalAlpha = 1;
    const g = cx.createLinearGradient(0, floor, 0, vh); g.addColorStop(0, 'rgba(12,43,55,.12)'); g.addColorStop(1, 'rgba(8,28,37,.86)'); cx.fillStyle = g; cx.fillRect(0, floor, vw, Hf);
    /* kerb and cobble lines */
    cx.fillStyle = 'rgba(214,246,240,.2)'; cx.fillRect(0, floor, vw, 2.5);
    cx.strokeStyle = 'rgba(6,24,32,.34)'; cx.lineWidth = 2; for (let i = 1; i < 6; i++) { const y = floor + Math.pow(i / 6, 1.6) * Hf; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(vw, y); cx.stroke(); }
    cx.lineWidth = 1.6; for (let i = rip.length - 1; i >= 0; i--) { const r = rip[i]; if (!calm) r[2] += .035; if (r[2] >= 1) { rip.splice(i, 1); continue; } cx.strokeStyle = `rgba(214,246,240,${(1 - r[2]) * .5})`; cx.beginPath(); cx.ellipse(r[0], r[1], 3 + r[2] * 22, 1 + r[2] * 7, 0, 0, 7); cx.stroke(); }
  }

  /* ---------- size and camera ---------- */
  function size() {
    vw = innerWidth; vh = innerHeight; W.sized && W.sized(); cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); fit(); dirty = true;
  }
  let lastScale = 0;
  function fit() {
    const s = mode === 'town' ? W.zoom || 1 : mode === 'home' ? Math.min(tFloor / 600, vw / 440, 1.25) : Math.max(.42, Math.min(1.1, tFloor / 520));
    scale = Math.round(s * 20) / 20 || .5;
    if (scale !== lastScale) { lastScale = scale; sprites = {}; paint(); }
    dirty = true;
  }
  /* what the town map and its streets are painted with (js/town.js) */
  W.kit = { draw, light, rainFall, ground, layer, sx, rip, get cx() { return cx; }, get vw() { return vw; }, get vh() { return vh; }, get dpr() { return dpr; }, get floor() { return floor; }, get scale() { return scale; }, get cam() { return camX; }, get t() { return t; }, set cam(v) { tCam = v; }, jump: v => { camX = tCam = v; }, wake: () => { dirty = true; } };
  W.picture = () => cv;
  W.view = function (m, floorY, cam, dimTo) { if (m !== 'town' && m !== 'map') { W.wet = undefined; if (W.scene) W.leave && W.leave(); } mode = m; tFloor = floorY || vh * .7; tCam = cam || 0; tDim = dimTo === undefined ? .3 : dimTo; if (m !== W._m) { floor = tFloor; W._m = m; } fit(); crowd(); };
  W.floorTo = y => { if (Math.abs(y - tFloor) > 1) { tFloor = y; fit(); } };
  W.refresh = () => { dirty = true; crowd(); };
  W.party = () => { W.cheer = 1.6; W.cat = 1; flash = G.calm() ? 0 : .6; if (!G.calm()) for (let i = 0; i < 60; i++) spark.push({ x: vw / 2 + (Math.random() - .5) * 160, y: floor - 150 * scale, vx: (Math.random() - .5) * 420, vy: -220 - Math.random() * 300, r: 3 + Math.random() * 5, l: 1 + Math.random() * .8, c: ['#FFC928', '#FF5A45', '#3CC495', '#FF8FA8', '#2F7DE1'][i % 5] }); dirty = true; };
  W.itemX = night => { const i = ITEMS.find(q => q.night === night); return i ? i.x : 0; };
  W.extent = () => { let a = -430, b = 470; ITEMS.forEach(i => { if (i.shop ? G.S.town && G.S.town.own[i.shop] : D(i.night)) { a = Math.min(a, i.x); b = Math.max(b, i.x); } }); return [a, b]; };
  W.start = function () {
    cv = document.getElementById('world'); cx = cv.getContext('2d'); buf = document.createElement('canvas'); bx = buf.getContext('2d');
    dpr = Math.min(2, window.devicePixelRatio || 1); size();
    let lastW = innerWidth, lastH = innerHeight; addEventListener('resize', () => { size(); /* iPhone toolbars change the height a little all the time: only redraw the step when the shape really changes */ const big = innerWidth !== lastW || Math.abs(innerHeight - lastH) > 160; if (big) { lastW = innerWidth; lastH = innerHeight; G.relayout && G.relayout(); } });
    /* tap the street: people hop and open an umbrella, puddles splash. Drag to look along the street. */
    let sx0 = 0, cam0 = 0, moved = 0, down = false;
    cv.addEventListener('pointerdown', e => { if (mode !== 'home') { if (W.hands && (mode === 'town' || mode === 'map')) W.hands(e); return; } down = true; sx0 = e.clientX; cam0 = tCam; moved = 0; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx0; moved = Math.max(moved, Math.abs(d)); if (moved > 8) { const [a, b] = W.extent(); tCam = Math.max(a, Math.min(b, cam0 - d / scale)); dirty = true; } });
    addEventListener('pointerup', e => {
      if (!down) return; down = false; if (moved > 8) return;
      const x = camX + (e.clientX - vw / 2) / scale, y = (floor - e.clientY) / scale; dirty = true;
      const a = actors.find(q => Math.abs(q.x - x) < 60 && y > -30 && y < 190);
      if (a) { a.hop = 1; if (!a.umb) a.umb = [COL[Math.floor(Math.random() * 6)], Math.random() < .5 ? 'dot' : '']; G.snd('pop'); }
      else if (W.onItem && W.onItem(x, y)) { /* js/myshop.js */ }
      else if (e.clientY > floor) { for (let i = 0; i < 3; i++) rip.push([e.clientX + (i - 1) * 9, e.clientY + i * 3, i * .12]); G.snd('splash'); }
      else if (Math.abs(x) < 210 && y < 390) { W.cheer = 1.2; W.cat = 1; G.snd('drop'); }
    });
    if (document.fonts) document.fonts.load('20px "Bagel Fat One"').then(() => { dirty = true; });
    requestAnimationFrame(frame);
  };
})();
