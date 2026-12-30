/* All pictures in the game. Each one is a small SVG drawing made by code.
   The same drawings are used on the page and painted into the moving street scene. */
(function () {
  const G = (window.G = window.G || {});
  const INK = '#10303B', AMB = '#FFC65C';
  const K = { fixed: '#6B3FA0', vari: '#C24E0A', total: '#7A4A2A', price: '#1463B8', profit: '#0E7A45', loss: '#B3261E', cash: '#0B7285' };
  const A = {};
  const p = (d, f, x) => `<path d="${d}" fill="${f || 'none'}" ${x || ''}/>`;
  const c = (x, y, r, f, e) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e || ''}/>`;
  const el = (x, y, rx, ry, f, e) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e || ''}/>`;
  const rc = (x, y, w, h, r, f, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e || ''}/>`;
  const ln = (d, s, w, e) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e || ''}/>`;
  const svg = (vb, body) => { const b = vb.split(' '); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${b[2]}" height="${b[3]}" aria-hidden="true">${body}</svg>`; };
  const shade = 'rgba(16,48,59,.2)', glow = 'rgba(255,214,130,.55)';

  /* ---------- umbrellas ---------- */
  G.BROLLY = {
    coral: ['#FF5A45', '#FFD9C9'], sun: ['#FFC928', '#FF8A1F'], sky: ['#2F7DE1', '#BFE3FF'], rose: ['#FF8FA8', '#C92B5E'],
    mint: ['#3CC495', '#E8FFF5'], plum: ['#7C4DBB', '#F1C6FF'], check: ['#F6FBF8', '#FF5A45'], patch: ['#7FA39A', '#C7B08A']
  };
  /* canopy centred on 0,0 with the top at -70 and width about 200 */
  function canopy(name, pat) {
    const [a, b] = G.BROLLY[name] || G.BROLLY.coral;
    const rib = 'rgba(16,48,59,.25)';
    let s = p('M-100 0 C-100 -52 -52 -78 0 -78 C52 -78 100 -52 100 0 Q83 -16 66 0 Q50 -16 33 0 Q17 -16 0 0 Q-17 -16 -33 0 Q-50 -16 -66 0 Q-83 -16 -100 0Z', a);
    if (pat === 'dot') s += [[-70, -22, 7], [-40, -40, 8], [-12, -24, 7], [14, -52, 8], [40, -26, 8], [70, -20, 6], [-20, -62, 6], [52, -50, 6]].map(d => c(d[0], d[1], d[2], b)).join('');
    else if (pat === 'patch') s += rc(-62, -48, 26, 24, 4, b, 'transform="rotate(-18 -50 -36)"') + ln('M-64 -42 l6 -3 M-60 -30 l6 -3 M-44 -50 l3 5 M-36 -34 l5 -2', INK, 2.4) + rc(24, -40, 22, 20, 4, '#FFC928', 'transform="rotate(12 35 -30)"') + ln('M24 -34 l5 1 M42 -40 l-1 5 M44 -24 l-5 -1', INK, 2.4);
    else s += p('M-66 0 C-62 -44 -30 -74 0 -78 C-16 -66 -31 -40 -33 0 Q-50 -16 -66 0Z', b) + p('M66 0 C62 -44 30 -74 0 -78 C16 -66 31 -40 33 0 Q50 -16 66 0Z', b);
    s += ln('M0 -78 C-16 -66 -31 -40 -33 0 M0 -78 C16 -66 31 -40 33 0 M0 -78 C-30 -74 -62 -44 -66 0 M0 -78 C30 -74 62 -44 66 0', rib, 2.2);
    s += p('M-100 0 C-100 -52 -52 -78 0 -78 C-46 -70 -80 -44 -84 -12 Q-92 -10 -100 0Z', shade);
    s += ln('M88 -30 C78 -54 52 -70 24 -75', glow, 5);
    return s + rc(-3.5, -90, 7, 14, 3, INK);
  }
  const shaft = (len) => ln(`M0 -78 V${len}`, INK, 6) + ln(`M0 ${len} q0 14 -11 14 q-11 0 -11 -11`, '#C98B4A', 8);
  A.brolly = o => svg('-110 -95 220 215', shaft(88) + canopy(o.c || 'coral', o.p));
  A.closed = o => { const [a, b] = G.BROLLY[o.c || 'coral']; return svg('-30 -100 60 210', ln('M0 -90 V80', INK, 5) + p('M0 -84 C16 -50 17 10 8 50 L-8 50 C-17 10 -16 -50 0 -84Z', a) + p('M0 -84 C6 -50 6 10 3 50 L-4 50 C-7 10 -6 -50 0 -84Z', b) + ln('M-10 34 Q0 40 10 34', INK, 4) + ln('M0 80 q0 14 -11 14 q-11 0 -11 -11', '#C98B4A', 7)); };

  /* ---------- townsfolk ---------- */
  function face(m, x, y, gap, col) {
    col = col || INK; const l = x - gap, r = x + gap;
    if (m === 'happy') return ln(`M${l - 6} ${y + 2} q6 -9 12 0 M${r - 6} ${y + 2} q6 -9 12 0`, col, 4.5);
    if (m === 'sad') return c(l, y + 1, 4.6, col) + c(r, y + 1, 4.6, col) + ln(`M${l - 8} ${y - 8} l12 -5 M${r + 8} ${y - 8} l-12 -5`, col, 3.4);
    if (m === 'shock') return c(l, y, 8.5, '#fff', `stroke="${col}" stroke-width="3"`) + c(r, y, 8.5, '#fff', `stroke="${col}" stroke-width="3"`) + c(l, y, 3, col) + c(r, y, 3, col);
    if (m === 'sly') return c(l, y + 1, 4.8, col) + c(r, y + 1, 4.8, col) + ln(`M${l - 8} ${y - 4} h15 M${r - 7} ${y - 4} h15`, col, 4);
    if (m === 'shut') return ln(`M${l - 6} ${y} h12 M${r - 6} ${y} h12`, col, 4.5);
    return c(l, y, 5.2, col) + c(r, y, 5.2, col) + c(l + 1.8, y - 1.8, 1.6, '#fff') + c(r + 1.8, y - 1.8, 1.6, '#fff');
  }
  const mouth = (m, x, y, w, col) => m === 'sad' ? ln(`M${x - w} ${y + 4} q${w} -8 ${w * 2} 0`, col || INK, 3.4) : m === 'shock' ? el(x, y + 3, 5, 7, col || INK) : m === 'happy' ? p(`M${x - w} ${y - 2} q${w} 16 ${w * 2} 0Z`, col || INK) : ln(`M${x - w} ${y} q${w} 8 ${w * 2} 0`, col || INK, 3.4);

  const HEADS = {
    frog: (m) => c(74, 56, 19, '#7DBB57') + c(126, 56, 19, '#7DBB57') + el(100, 88, 50, 38, '#7DBB57') + p('M52 96 q48 40 96 0 q-6 30 -48 31 q-42 -1 -48 -31Z', '#C9E59B') + (m === 'happy' ? ln('M66 58 q8 -11 16 0 M118 58 q8 -11 16 0', INK, 5) : c(74, 55, 12, '#fff') + c(126, 55, 12, '#fff') + c(76, m === 'sad' ? 60 : 56, 6, INK) + c(124, m === 'sad' ? 60 : 56, 6, INK)) + (m === 'sad' ? ln('M74 106 q26 -12 52 0', INK, 4) : ln('M66 96 q34 22 68 0', INK, 4)) + c(60, 92, 6, '#FF8FA8', 'opacity=".6"') + c(140, 92, 6, '#FF8FA8', 'opacity=".6"'),
    goose: (m) => p('M78 130 C76 100 66 92 66 70 C66 40 134 40 134 70 C134 92 124 100 122 130Z', '#F4F8F4') + p('M66 70 C66 48 90 44 100 47 C78 54 78 90 84 130 L78 130 C76 100 66 92 66 70Z', shade) + face(m, 100, 68, 17) + p('M80 82 Q100 72 120 82 Q116 100 100 101 Q84 100 80 82Z', '#FF9A2E') + ln('M84 88 q16 5 32 0', '#B75A0A', 3),
    mouse: (m) => c(58, 58, 25, '#B9A79B') + c(58, 58, 15, '#FFB3B8') + c(142, 58, 25, '#B9A79B') + c(142, 58, 15, '#FFB3B8') + el(100, 88, 42, 36, '#C9B8AC') + el(100, 104, 24, 17, '#EDE3DB') + face(m, 100, 82, 18) + el(100, 97, 7, 5, '#E0567A') + mouth(m, 100, 107, 8) + ln('M66 98 l-16 -4 M66 104 l-16 3 M134 98 l16 -4 M134 104 l16 3', INK, 1.8),
    rabbit: (m) => p('M82 62 C60 10 72 -12 84 -10 C98 -6 98 30 96 60Z', '#EADCCB') + p('M84 52 C74 20 78 4 84 4 C91 8 91 30 90 52Z', '#FFB3B8') + (m === 'sad' ? p('M108 60 C120 24 146 26 160 58 C164 74 154 78 146 66 C138 52 126 56 118 66Z', '#EADCCB') : p('M118 62 C140 10 128 -12 116 -10 C102 -6 102 30 104 60Z', '#EADCCB') + p('M116 52 C126 20 122 4 116 4 C109 8 109 30 110 52Z', '#FFB3B8')) + el(100, 88, 42, 37, '#F3E8DA') + face(m, 100, 82, 18) + p('M94 94 h12 l-6 7Z', '#E0567A') + mouth(m, 100, 104, 8) + c(68, 98, 7, '#FFB3B8', 'opacity=".7"') + c(132, 98, 7, '#FFB3B8', 'opacity=".7"'),
    fox: (m) => p('M58 72 L52 22 L88 50Z', '#E8703A') + p('M142 72 L148 22 L112 50Z', '#E8703A') + p('M62 58 L59 36 L76 50Z', INK) + p('M138 58 L141 36 L124 50Z', INK) + p('M50 78 C50 46 150 46 150 78 C150 104 118 126 100 126 C82 126 50 104 50 78Z', '#E8703A') + p('M52 86 C70 84 86 92 100 124 C114 92 130 84 148 86 C144 108 116 126 100 126 C84 126 56 108 52 86Z', '#FFF3E4') + face(m, 100, 80, 20) + el(100, 108, 8, 6, INK) + ln('M100 113 v4', INK, 3),
    mole: (m) => el(100, 86, 46, 40, '#5B4A66') + p('M54 86 C54 60 76 46 100 46 C78 56 72 90 82 122 C64 116 54 104 54 86Z', shade) + el(100, 104, 26, 18, '#7A678A') + el(100, 96, 13, 9, '#FF8FA8') + c(80, 78, 13, 'rgba(255,255,255,.25)', `stroke="${AMB}" stroke-width="4"`) + c(120, 78, 13, 'rgba(255,255,255,.25)', `stroke="${AMB}" stroke-width="4"`) + ln('M93 77 h14', AMB, 4) + face(m === 'shock' ? 'ok' : m, 100, 79, 20, '#fff') + mouth(m, 100, 111, 9),
    hedgehog: (m) => p('M46 104 L34 96 L46 86 L32 74 L50 68 L42 50 L62 52 L62 34 L80 42 L90 26 L102 40 L116 26 L122 42 L140 36 L140 52 L158 52 L152 68 L168 76 L154 86 L166 98 L152 104Z', '#7B5A45') + p('M46 104 L34 96 L46 86 L32 74 L50 68 L42 50 L62 52 L62 34 L80 42 C60 60 56 90 60 108Z', shade) + el(100, 94, 40, 32, '#EBCFA9') + face(m, 100, 88, 18) + el(100, 102, 8, 6, INK) + mouth(m, 100, 112, 8) + c(70, 102, 6, '#FF8FA8', 'opacity=".6"') + c(130, 102, 6, '#FF8FA8', 'opacity=".6"'),
    heron: (m) => p('M86 140 C84 90 78 60 84 30 C90 8 122 8 126 30 C130 56 116 90 118 140Z', '#8FB0BF') + p('M86 140 C84 90 78 60 84 30 C86 22 92 16 98 14 C90 50 98 96 98 140Z', shade) + p('M90 20 C70 6 52 10 44 20 C62 18 78 26 88 34Z', INK) + p('M120 34 L186 46 L120 52Z', '#FFB02E') + ln('M122 44 L180 46', '#B7690A', 2.5) + (m === 'happy' ? ln('M100 32 q7 -10 14 0', INK, 4.5) : c(107, 31, 5.5, INK) + c(109, 29, 1.7, '#fff') + (m === 'sad' ? ln('M98 24 l14 -4', INK, 3) : '')),
    badger: (m) => c(58, 54, 14, '#F6F3EC') + c(58, 54, 7, INK) + c(142, 54, 14, '#F6F3EC') + c(142, 54, 7, INK) + p('M46 84 C46 46 154 46 154 84 C154 112 128 130 100 130 C72 130 46 112 46 84Z', '#F6F3EC') + p('M64 50 C74 44 88 48 90 66 C92 92 86 110 74 122 C56 112 46 98 46 84 C46 68 52 57 64 50Z', '#27323B') + p('M136 50 C126 44 112 48 110 66 C108 92 114 110 126 122 C144 112 154 98 154 84 C154 68 148 57 136 50Z', '#27323B') + face(m, 100, 80, 24, '#fff') + el(100, 108, 12, 8, INK) + mouth(m, 100, 119, 8),
    otter: (m) => c(62, 62, 11, '#8A5A3A') + c(138, 62, 11, '#8A5A3A') + el(100, 86, 46, 38, '#A06C45') + p('M54 86 C54 62 76 48 100 48 C80 58 74 90 84 120 C64 114 54 102 54 86Z', shade) + el(100, 104, 30, 19, '#EBD2B4') + face(m, 100, 80, 20) + el(100, 94, 10, 7, INK) + mouth(m, 100, 107, 9) + ln('M72 102 l-20 -3 M72 108 l-19 4 M128 102 l20 -3 M128 108 l19 4', INK, 1.8),
    cat: (m) => p('M56 72 L54 22 L90 48Z', '#F7EFE0') + p('M144 72 L146 22 L110 48Z', '#E99A4C') + p('M61 56 L60 36 L76 50Z', '#FFB3B8') + p('M139 56 L140 36 L124 50Z', '#FFB3B8') + el(100, 84, 48, 40, '#F7EFE0') + p('M108 45 C136 46 150 66 147 88 C132 86 114 70 108 45Z', '#E99A4C') + p('M52 88 C52 62 76 46 96 45 C78 58 72 92 84 120 C64 116 52 104 52 88Z', 'rgba(16,48,59,.1)') + (m === 'happy' || m === 'sad' || m === 'shock' || m === 'shut' ? face(m, 100, 82, 21) : el(79, 82, 9, 10, '#8FD14F') + el(121, 82, 9, 10, '#8FD14F') + el(79, 82, 3, 9, INK) + el(121, 82, 3, 9, INK) + (m === 'sly' ? ln('M69 74 h20 M111 74 h20', INK, 4) : '')) + p('M95 96 h10 l-5 6Z', '#E0567A') + ln('M100 102 v3 q-6 7 -12 2 M100 105 q6 7 12 2', INK, 3) + ln('M68 98 l-22 -4 M68 104 l-21 4 M132 98 l22 -4 M132 104 l21 4', INK, 1.8),
    toad: (m) => c(70, 58, 20, '#8D9A4B') + c(130, 58, 20, '#8D9A4B') + el(100, 92, 56, 38, '#8D9A4B') + p('M48 100 q52 40 104 0 q-8 30 -52 31 q-44 -1 -52 -31Z', '#D8D79A') + c(70, 57, 12, '#FFE28A') + c(130, 57, 12, '#FFE28A') + rc(60, 55, 20, 5, 2, INK) + rc(120, 55, 20, 5, 2, INK) + (m === 'happy' ? '' : rc(56, 44, 28, 9, 4, '#7B8740') + rc(116, 44, 28, 9, 4, '#7B8740')) + ln('M60 100 q40 18 80 0', INK, 4) + c(100, 62, 4, '#6E7A38') + c(88, 72, 3, '#6E7A38') + c(114, 74, 3.4, '#6E7A38'),
    magpie: (m) => p('M58 92 C54 50 76 36 100 36 C124 36 146 50 142 92 C142 116 122 130 100 130 C78 130 58 116 58 92Z', '#1D2B4A') + p('M70 112 C80 98 120 98 130 112 C124 126 112 130 100 130 C88 130 76 126 70 112Z', '#fff') + ln('M118 42 C132 50 138 64 137 84', '#4F8BD6', 5) + c(82, 74, 11, '#fff') + c(118, 74, 11, '#fff') + c(118, 74, 16, 'none', `stroke="${AMB}" stroke-width="4"`) + ln('M133 80 q10 20 2 40', AMB, 2.5) + (m === 'happy' ? ln('M76 76 q6 -9 12 0 M112 76 q6 -9 12 0', INK, 4) : c(83, 75, 5, INK) + c(117, 75, 5, INK)) + p('M88 86 L112 86 L100 112Z', '#3A3F47') + p('M88 86 L112 86 L100 94Z', '#565D68'),
    duck: (m) => el(100, 84, 42, 40, '#FFD54A') + p('M94 46 q-2 -18 12 -20 q-4 10 2 20Z', '#FFD54A') + face(m, 100, 76, 18) + p('M78 92 Q100 80 122 92 Q114 108 100 108 Q86 108 78 92Z', '#FF8A1F') + c(68, 92, 7, '#FF9BB0', 'opacity=".6"') + c(132, 92, 7, '#FF9BB0', 'opacity=".6"')
  };
  const PAW = { frog: '#7DBB57', goose: '#F4F8F4', mouse: '#C9B8AC', rabbit: '#F3E8DA', fox: '#27323B', mole: '#FF8FA8', hedgehog: '#EBCFA9', heron: '#8FB0BF', badger: '#27323B', otter: '#A06C45', cat: '#F7EFE0', toad: '#8D9A4B', magpie: '#1D2B4A', duck: '#FFD54A' };

  function body(o) {
    const co = o.coat, boot = o.boot || '#FFC928', dark = shade;
    const w = o.wide || 0;
    let s = '';
    s += p('M70 238 h26 v24 q0 9 -9 9 h-22 q-9 0 -9 -8 q0 -7 14 -9Z', boot) + p('M130 238 h-26 v24 q0 9 9 9 h22 q9 0 9 -8 q0 -7 -14 -9Z', boot) + rc(68, 236, 30, 9, 4, dark) + rc(102, 236, 30, 9, 4, dark);
    if (o.tail) s += o.tail;
    s += p(`M100 112 C${66 - w} 112 ${56 - w} 150 ${44 - w} 238 Q58 250 72 240 Q86 252 100 241 Q114 252 128 240 Q142 250 ${156 + w} 238 C${144 + w} 150 ${134 + w} 112 100 112Z`, co);
    s += p(`M100 112 C${66 - w} 112 ${56 - w} 150 ${44 - w} 238 Q58 250 72 240 Q76 243 80 245 C74 200 78 140 100 112Z`, dark);
    s += ln(`M${133 + w} 140 C${141 + w} 170 ${146 + w} 205 ${149 + w} 230`, glow, 4);
    if (o.apron) s += p('M74 150 H126 L134 238 Q121 248 114 246 Q107 250 100 241 Q88 252 72 240 L66 238Z', o.apron) + ln('M74 150 L84 124 M126 150 L116 124', o.apron, 6) + rc(82, 190, 36, 26, 6, 'rgba(255,255,255,.28)');
    else if (o.vest) s += p('M84 116 L100 170 L116 116 Q100 126 84 116Z', '#fff') + p('M100 128 l-9 -8 v16Z M100 128 l9 -8 v16Z', o.vest) + ln('M100 170 V238', 'rgba(0,0,0,.3)', 3) + c(107, 186, 3.4, AMB) + c(107, 204, 3.4, AMB) + ln('M108 204 q18 12 26 -8', AMB, 3);
    else s += ln('M100 122 V236', 'rgba(16,48,59,.35)', 3) + c(108, 152, 4, '#fff') + c(108, 178, 4, '#fff') + c(108, 204, 4, '#fff') + ln('M64 196 q9 7 18 2 M118 198 q10 5 18 -2', 'rgba(16,48,59,.35)', 3);
    return s;
  }
  function arms(o) {
    const co = o.coat, paw = PAW[o.sp] || '#ddd', w = o.wide || 0;
    const downL = p(`M${70 - w} 130 C${50 - w} 146 ${40 - w} 172 ${36 - w} 196 L${56 - w} 202 C${60 - w} 184 ${68 - w} 170 ${78 - w} 160Z`, co) + p(`M${70 - w} 130 C${50 - w} 146 ${40 - w} 172 ${36 - w} 196 L${46 - w} 199 C${50 - w} 170 ${60 - w} 150 ${74 - w} 140Z`, shade) + c(45 - w, 204, 10, paw);
    const downR = p(`M${130 + w} 130 C${150 + w} 146 ${160 + w} 172 ${164 + w} 196 L${144 + w} 202 C${140 + w} 184 ${132 + w} 170 ${122 + w} 160Z`, co) + c(155 + w, 204, 10, paw);
    const upR = p(`M${126 + w} 132 C${146 + w} 140 ${160 + w} 134 ${168 + w} 116 L${184 + w} 126 C${174 + w} 156 ${150 + w} 168 ${128 + w} 162Z`, co) + c(177 + w, 116, 10.5, paw);
    const upL = p(`M${74 - w} 132 C${54 - w} 140 ${40 - w} 134 ${32 - w} 116 L${16 - w} 126 C${26 - w} 156 ${50 - w} 168 ${72 - w} 162Z`, co) + c(23 - w, 116, 10.5, paw);
    if (o.arm === 'cheer') return upL + upR;
    if (o.umb || o.arm === 'wave') return downL + upR;
    return downL + downR;
  }
  /* o: sp, coat, boot, mood, umb:[colour,pattern], arm, hat, wet, apron, vest, wide */
  A.critter = o => {
    let s = '';
    const w = o.wide || 0;
    if (o.umb) s += `<g transform="translate(${178 + w} 30) rotate(8)">${ln('M0 -78 V96', INK, 6) + ln('M0 96 q0 13 -10 13 q-10 0 -10 -10', '#C98B4A', 7.5)}</g>`;
    s += body(o) + arms(o);
    s += `<g>${HEADS[o.sp](o.mood || 'ok')}</g>`;
    if (o.sp !== 'heron') s += p('M72 124 Q100 140 128 124 L134 138 Q100 156 66 138Z', o.scarf || o.coat) + p('M72 124 Q86 131 96 132 L94 147 Q78 145 66 138Z', shade);
    if (o.hat === 'souwester') s += p('M52 58 C52 18 148 18 148 58 Q100 40 52 58Z', '#FFC928') + p('M38 62 Q100 34 162 62 Q160 72 150 70 Q100 50 50 70 Q40 72 38 62Z', '#FFC928') + p('M52 58 C52 28 80 26 92 27 C72 36 66 48 66 54Z', shade);
    if (o.hat === 'top') s += rc(66, 2, 68, 50, 6, '#27323B') + rc(66, 36, 68, 10, 0, o.vest || '#6B3FA0') + rc(48, 48, 104, 9, 4, '#27323B') + ln('M124 8 V34', glow, 4);
    if (o.hat === 'cap') s += p('M58 60 C58 30 142 30 142 60 Q100 50 58 60Z', o.scarf || '#C24E0A') + p('M112 56 Q150 50 164 62 Q140 66 112 62Z', o.scarf || '#C24E0A') + ln('M130 42 q8 6 9 14', glow, 4);
    if (o.hat === 'bobble') s += c(100, 22, 11, '#fff') + p('M56 62 C56 26 144 26 144 62 Q100 50 56 62Z', o.scarf || '#2F7DE1') + ln('M56 62 Q100 48 144 62', '#fff', 9);
    if (o.wet) s += `<g fill="#BFEFF0" opacity=".9">${p('M48 116 q-7 11 0 14 q7 -3 0 -14Z', '#BFEFF0')}${p('M154 100 q-7 11 0 14 q7 -3 0 -14Z', '#BFEFF0')}${p('M60 30 q-6 10 0 12 q6 -2 0 -12Z', '#BFEFF0')}${p('M138 22 q-6 10 0 12 q6 -2 0 -12Z', '#BFEFF0')}</g>`;
    if (o.umb) s += `<g transform="translate(${178 + w - 36} 6) rotate(8) scale(1.12)">${canopy(o.umb[0], o.umb[1])}</g>`;
    if (o.hold) s += `<g transform="translate(${46 - w} 196)">${o.hold}</g>`;
    return svg('-50 -92 300 366', s);
  };
  const cast = {
    you: { sp: 'mouse', coat: '#FF5A45', boot: '#FFC928', scarf: '#FFE1B8' },
    cat: { sp: 'cat', coat: '#FFC928', boot: '#FF5A45', hat: 'souwester' },
    grimble: { sp: 'badger', coat: '#6B3FA0', boot: '#27323B', hat: 'top', vest: '#6B3FA0', wide: 12 },
    olive: { sp: 'otter', coat: '#F6E6CF', boot: '#C24E0A', apron: '#E0701F', hat: 'cap', scarf: '#C24E0A' },
    banker: { sp: 'toad', coat: '#2F4858', boot: '#27323B', vest: '#0B7285', wide: 10 },
    magpie: { sp: 'magpie', coat: '#1D2B4A', boot: '#FFC928', vest: '#FF5A45' },
    dot: { sp: 'frog', coat: '#FF8FA8', boot: '#2F7DE1' },
    stilt: { sp: 'heron', coat: '#3A6EA5', boot: '#FF8A1F' },
    mole: { sp: 'mole', coat: '#C7B08A', boot: '#7C4DBB' },
    hedge: { sp: 'hedgehog', coat: '#3CA07A', boot: '#FFC928', hat: null },
    fox: { sp: 'fox', coat: '#2B6C6F', boot: '#FFC928' },
    goose: { sp: 'goose', coat: '#D8486A', boot: '#FF9A2E', hat: 'bobble', scarf: '#2F7DE1' },
    rabbit: { sp: 'rabbit', coat: '#7C4DBB', boot: '#FF5A45' },
    duck: { sp: 'duck', coat: '#2F7DE1', boot: '#FF5A45' }
  };
  G.CAST = cast;
  G.NAMES = { you: 'You', cat: 'Tuppence', grimble: 'Grimble, your landlord', olive: 'Olive, who makes umbrellas', banker: 'Mr Croke, the bank', magpie: 'Madam Pye, investor', dot: 'Dot', stilt: 'Stilt', mole: 'Morris', hedge: 'Hattie', fox: 'Fenn', goose: 'Gladys', rabbit: 'Rory', duck: 'Pip' };
  Object.keys(cast).forEach(n => { A[n] = o => { const x = Object.assign({}, cast[n], o); if (n === 'you' && G.S && G.S.coat) x.coat = G.S.coat; return A.critter(x); }; });

  /* ---------- props ---------- */
  A.coin = o => svg('0 0 100 100', c(50, 54, 40, '#B9770E') + c(50, 48, 40, '#FFC928') + c(50, 48, 31, '#FFDD6E', 'stroke="#E0A114" stroke-width="3"') + ln('M60 34 q-7 -7 -14 -3 q-7 4 -4 14 q3 9 -4 19 h26 M36 49 h18', '#9A5F06', 5.5));
  A.coins = o => svg('0 0 160 120', [[30, 98], [30, 84], [30, 70], [82, 98], [82, 84], [82, 70], [82, 56], [82, 42], [132, 98], [132, 84]].map(q => el(q[0], q[1] + 5, 26, 10, '#B9770E') + el(q[0], q[1], 26, 10, '#FFC928') + el(q[0], q[1], 17, 6, '#FFDD6E')).join(''));
  A.jar = o => { const l = Math.max(0, Math.min(1, o.l === undefined ? .5 : o.l)), h = 104 * l, col = o.col || '#FFC928'; return svg('0 0 140 170', rc(30, 4, 80, 20, 7, '#C98B4A') + rc(30, 14, 80, 8, 3, shade) + `<clipPath id="jc${o.id || ''}"><path d="M34 26 H106 Q126 40 126 62 V142 Q126 162 106 162 H34 Q14 162 14 142 V62 Q14 40 34 26Z"/></clipPath>` + p('M34 26 H106 Q126 40 126 62 V142 Q126 162 106 162 H34 Q14 162 14 142 V62 Q14 40 34 26Z', 'rgba(205,240,238,.5)') + `<g clip-path="url(#jc${o.id || ''})"><rect class="jl" x="10" y="${162 - h}" width="120" height="${h + 6}" fill="${col}"/>${l > .05 ? el(70, 162 - h, 60, 7, '#FFE48F') : ''}</g>` + p('M34 26 H106 Q126 40 126 62 V142 Q126 162 106 162 H34 Q14 162 14 142 V62 Q14 40 34 26Z', 'none', `stroke="${INK}" stroke-width="5"`) + ln('M28 66 V120', 'rgba(255,255,255,.85)', 7)); };
  A.tag = o => svg('0 0 170 100', p('M6 50 L40 10 H154 Q164 10 164 20 V80 Q164 90 154 90 H40Z', o.col || K.price) + p('M6 50 L40 10 H60 L30 50 L60 90 H40Z', shade) + c(40, 50, 8, '#F6FBF8') + ln('M40 50 C20 30 20 10 8 4', INK, 3));
  A.receipt = o => svg('0 0 120 160', p('M12 8 H108 V148 L98 140 L88 148 L78 140 L68 148 L58 140 L48 148 L38 140 L28 148 L20 141 L12 148Z', '#fff', `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`) + ln('M28 34 H70 M84 34 H94', K.price, 7) + ln('M28 58 H60 M80 58 H94', K.fixed, 7) + ln('M28 82 H66 M80 82 H94', K.vari, 7) + ln('M26 102 H94', INK, 3) + ln('M28 118 H56 M76 118 H94', K.profit, 8));
  A.calendar = o => svg('0 0 130 130', rc(8, 18, 114, 104, 12, '#fff', `stroke="${INK}" stroke-width="5"`) + p('M8 30 Q8 18 20 18 H110 Q122 18 122 30 V48 H8Z', '#FF5A45') + ln('M36 8 V28 M94 8 V28', INK, 7) + [0, 1, 2, 3].map(i => [0, 1].map(j => rc(22 + i * 23, 60 + j * 27, 16, 18, 4, i === (o.d || 2) && j === 0 ? '#FFC928' : '#D5E6E2')).join('')).join(''));
  A.crate = o => svg('0 0 140 110', rc(6, 22, 128, 84, 6, '#B97B43') + rc(6, 22, 128, 24, 6, '#D6985B') + rc(6, 50, 128, 24, 2, '#C98B4F') + rc(6, 78, 128, 28, 4, '#B97B43') + rc(6, 22, 14, 84, 4, '#8E5A2E') + rc(120, 22, 14, 84, 4, '#8E5A2E') + (o.full === false ? '' : `<g transform="translate(40 22) scale(.32)">${canopy('coral')}</g><g transform="translate(86 20) scale(.32)">${canopy('sky')}</g>`));
  A.letter = o => svg('0 0 140 100', rc(6, 10, 128, 84, 8, '#fff', `stroke="${INK}" stroke-width="5"`) + ln('M12 18 L70 58 L128 18', INK, 5) + c(70, 60, 13, '#FF5A45'));
  A.lamp = o => svg('0 0 90 130', p('M45 6 q14 0 14 14 h-28 q0 -14 14 -14Z', INK) + p('M22 24 H68 L62 92 H28Z', '#FFE28A', `stroke="${INK}" stroke-width="5"`) + p('M45 44 C60 64 56 80 45 80 C34 80 30 64 45 44Z', '#FF8A1F') + rc(18, 92, 54, 16, 5, INK) + c(45, 100, 4, '#FFC928'));
  A.boat = o => svg('0 0 200 150', ln('M98 14 V96', '#8E5A2E', 7) + p('M104 18 L160 84 H104Z', o.col || '#F6FBF8') + p('M92 26 L92 84 H48Z', o.col2 || '#FF5A45') + p('M16 98 H186 Q178 138 146 138 H52 Q24 138 16 98Z', '#2B6C6F') + p('M16 98 H186 L183 110 H20Z', '#F6FBF8') + p('M16 98 Q24 138 52 138 H76 Q48 128 40 98Z', shade));
  A.bank = o => svg('0 0 180 160', p('M90 8 L172 54 H8Z', '#D7E3E0', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + c(90, 38, 10, '#FFC928') + rc(18, 56, 144, 12, 3, '#B9CBC7') + [30, 66, 102, 138].map(x => rc(x - 4, 70, 18, 62, 3, '#EDF4F1') + rc(x - 4, 70, 7, 62, 3, shade)).join('') + rc(10, 134, 160, 18, 4, '#B9CBC7') + rc(80, 88, 22, 46, 3, '#2F4858'));
  A.hotel = o => svg('0 0 160 200', rc(16, 30, 128, 166, 6, '#D8486A') + rc(16, 30, 30, 166, 6, shade) + rc(8, 18, 144, 18, 5, '#8F2645') + [0, 1, 2].map(r => [0, 1, 2].map(k => rc(32 + k * 36, 50 + r * 34, 22, 24, 4, (r + k) % 3 ? AMB : '#8FC7CF')).join('')).join('') + p('M62 196 V160 Q80 146 98 160 V196Z', '#5A1830') + p('M50 160 H110 L104 146 H56Z', '#FFC928'));
  A.stone = o => svg('0 0 180 70', el(90, 40, 86, 26, '#2F5A62') + el(90, 32, 84, 24, '#A9BFB9') + el(76, 27, 44, 10, '#C8D8D3'));
  A.flag = o => svg('0 0 120 160', ln('M20 10 V152', '#8E5A2E', 8) + p('M24 14 C50 2 70 30 110 14 V74 C74 92 52 62 24 76Z', o.col || '#FF5A45') + p('M24 14 C34 9 44 11 52 15 V70 C44 68 34 70 24 76Z', shade) + c(20, 9, 6, '#FFC928') + (o.icon || ''));
  A.sign = o => svg('0 0 180 170', ln('M90 60 V164', '#8E5A2E', 12) + p('M20 12 H130 L164 38 L130 64 H20Z', '#D6985B', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + p('M160 74 H56 L24 98 L56 122 H160Z', '#E9B77C', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`));
  A.clock = o => svg('0 0 120 120', c(60, 60, 54, INK) + c(60, 60, 45, '#F6FBF8') + ln('M60 60 V28 M60 60 L82 70', INK, 7) + c(60, 60, 6, '#FF5A45'));
  A.fabric = o => svg('0 0 140 90', p('M20 20 H110 Q130 20 130 45 Q130 70 110 70 H20 Q4 70 4 45 Q4 20 20 20Z', '#FF5A45') + el(22, 45, 16, 25, '#FFD9C9') + ln('M22 45 m-7 0 a7 11 0 1 0 14 0 a5 8 0 1 0 -9 3', '#C92B1E', 3) + p('M40 70 H112 V86 Q76 76 40 86Z', '#D9432F'));
  A.phone = o => svg('0 0 90 150', rc(6, 4, 78, 142, 14, INK) + rc(14, 16, 62, 112, 5, '#BFE9E3') + (o.icon || c(45, 60, 18, '#FF5A45') + rc(24, 92, 42, 9, 4, '#fff') + rc(24, 107, 28, 9, 4, '#fff')) + c(45, 137, 5, '#5E7C85'));
  A.trophy = o => svg('0 0 130 140', ln('M34 28 q-28 2 -20 28 q6 18 28 18 M96 28 q28 2 20 28 q-6 18 -28 18', '#E0A114', 9) + p('M32 12 H98 V50 Q98 86 65 88 Q32 86 32 50Z', '#FFC928') + p('M32 12 H52 V82 Q32 74 32 50Z', shade) + rc(57, 86, 16, 22, 3, '#E0A114') + rc(36, 108, 58, 20, 5, INK));
  A.heart = o => svg('0 0 120 110', p('M60 102 C10 66 4 40 18 20 C32 4 54 10 60 30 C66 10 88 4 102 20 C116 40 110 66 60 102Z', '#FF5A78') + p('M60 102 C10 66 4 40 18 20 C22 14 30 12 36 12 C20 30 24 66 60 102Z', shade) + ln('M84 22 q14 4 14 20', '#FFD0D9', 6));
  A.key = o => svg('0 0 140 80', c(36, 40, 30, '#FFC928') + c(36, 40, 13, '#F6FBF8') + p('M62 32 H132 V60 H118 V48 H106 V58 H94 V48 H62Z', '#FFC928') + ln('M20 24 q14 -10 28 -2', '#FFF0B8', 5));
  A.wheel = o => svg('0 0 130 130', ln('M65 6 V124 M6 65 H124 M23 23 L107 107 M107 23 L23 107', '#8E5A2E', 9) + c(65, 65, 40, 'none', 'stroke="#C98B4A" stroke-width="13"') + c(65, 65, 13, '#FFC928'));
  A.shield = o => svg('0 0 120 140', p('M60 6 L112 24 V66 C112 104 84 124 60 134 C36 124 8 104 8 66 V24Z', '#2F7DE1') + p('M60 6 L8 24 V66 C8 104 36 124 60 134Z', shade) + ln('M36 68 L54 86 L86 48', '#fff', 12));
  A.pie = o => { const s = o.s == null ? .25 : o.s; if (s <= 0 || s >= 1) return svg('0 0 130 130', c(65, 65, 58, s <= 0 ? '#C8D8D3' : '#FF5A45', `stroke="${INK}" stroke-width="5"`)); const a = s * Math.PI * 2, x = 65 + 58 * Math.sin(a), y = 65 - 58 * Math.cos(a), big = s > .5 ? 1 : 0; return svg('0 0 130 130', c(65, 65, 58, '#C8D8D3') + p(`M65 65 L65 7 A58 58 0 ${big} 1 ${x} ${y}Z`, '#FF5A45') + c(65, 65, 58, 'none', `stroke="${INK}" stroke-width="5"`)); };
  A.house = o => svg('0 0 150 150', p('M75 8 L144 66 H6Z', '#D8486A') + rc(20, 64, 110, 80, 4, '#EDE1C6') + rc(20, 64, 26, 80, 4, shade) + rc(64, 92, 30, 52, 4, '#2B6C6F') + rc(102, 80, 20, 22, 3, AMB) + rc(30, 80, 22, 22, 3, AMB));
  A.lighthouse = o => svg('0 0 120 200', p('M38 60 H82 L96 194 H24Z', '#F6FBF8') + p('M35 92 H85 L89 126 H31Z', '#FF5A45') + p('M28 158 H92 L95 186 H25Z', '#FF5A45') + p('M38 60 H54 L48 194 H24Z', shade) + rc(34, 30, 52, 32, 4, '#FFE28A', `stroke="${INK}" stroke-width="5"`) + p('M28 30 L60 6 L92 30Z', INK));
  A.barrel = o => { /* rent barrel: fills with money */ const l = Math.max(0, Math.min(1, o.l || 0)), col = o.col || K.fixed, h = 132 * l; return svg('0 0 180 190', `<clipPath id="bc${o.id || ''}"><path d="M26 18 H154 Q176 96 154 176 H26 Q4 96 26 18Z"/></clipPath>` + p('M26 18 H154 Q176 96 154 176 H26 Q4 96 26 18Z', '#EFE3F9') + `<g clip-path="url(#bc${o.id || ''})"><rect class="bfill" x="0" y="${174 - h}" width="180" height="${h + 10}" fill="${o.fill || '#FFC928'}" style="transition:y .5s cubic-bezier(.3,1.5,.5,1),height .5s"/></g>` + p('M26 18 H154 Q176 96 154 176 H26 Q4 96 26 18Z', 'none', `stroke="${col}" stroke-width="9" stroke-linejoin="round"`) + ln('M17 58 H163 M17 138 H163', col, 8, 'opacity=".55"')); };
  A.barrow = o => svg('0 0 220 190', ln('M34 20 V120 M186 20 V120', '#8E5A2E', 9) + p('M16 26 Q110 -8 204 26 L212 56 Q196 70 179 56 Q162 70 145 56 Q128 70 110 56 Q92 70 75 56 Q58 70 41 56 Q24 70 8 56Z', '#FF5A45') + p('M60 13 Q50 34 41 56 Q58 70 75 56 Q80 30 90 8Z M130 8 Q140 30 145 56 Q162 70 179 56 Q172 34 160 13Z', '#FFD9C9') + rc(18, 104, 184, 44, 8, '#C98B4F') + rc(18, 104, 184, 14, 6, '#E0A868') + c(58, 158, 26, INK) + c(58, 158, 14, '#C98B4F') + c(162, 158, 26, INK) + c(162, 158, 14, '#C98B4F'));
  A.kiosk = o => svg('0 0 220 230', p('M10 66 L36 14 H184 L210 66Z', '#2B6C6F') + rc(22, 62, 176, 160, 6, '#FF5A45') + rc(40, 86, 140, 66, 5, '#FFE3A1') + rc(22, 150, 176, 16, 4, '#C98B4F') + rc(22, 62, 26, 160, 6, shade) + p('M14 62 H206 V76 Q190 92 174 76 Q158 92 142 76 Q126 92 110 76 Q94 92 78 76 Q62 92 46 76 Q30 92 14 76Z', '#FFC928') + rc(60, 178, 100, 34, 6, '#FFD9C9'));
  A.note = o => svg('0 0 120 140', rc(8, 6, 104, 128, 6, '#FFF3C4', `stroke="${INK}" stroke-width="4"`) + ln('M26 38 H94 M26 58 H94 M26 78 H70', INK, 5, 'opacity=".55"') + ln('M30 112 q10 -16 18 0 q8 10 16 -6 q8 8 22 2', '#2F7DE1', 4));
  A.puddle = o => svg('0 0 200 60', el(100, 32, 96, 24, '#3E8E97') + el(84, 26, 52, 9, 'rgba(255,255,255,.45)') + ln('M130 38 q14 -5 28 0', 'rgba(255,255,255,.6)', 4));
  A.cloud = o => svg('0 0 180 120', p('M40 84 C8 84 6 46 38 44 C40 12 88 8 100 34 C124 16 160 34 154 60 C182 66 174 86 152 86Z', '#7FA3AC') + p('M40 84 C8 84 6 46 38 44 C30 60 50 78 80 84Z', shade) + ln('M54 96 l-6 14 M90 96 l-6 14 M126 96 l-6 14', '#BFEFF0', 6));
  A.sun = o => svg('0 0 140 140', ln('M70 6 V24 M70 116 V134 M6 70 H24 M116 70 H134 M25 25 L38 38 M102 102 L115 115 M115 25 L102 38 M38 102 L25 115', '#FFC928', 9) + c(70, 70, 36, '#FFC928') + c(70, 70, 25, '#FFDD6E'));
  A.star = o => svg('0 0 120 120', p('M60 6 L76 42 L115 46 L86 72 L95 111 L60 90 L25 111 L34 72 L5 46 L44 42Z', '#FFC928', 'stroke="#E0A114" stroke-width="4" stroke-linejoin="round"'));
  A.lock = o => svg('0 0 100 120', ln('M28 56 V36 a22 22 0 0 1 44 0 V56', INK, 10) + rc(12, 52, 76, 62, 10, '#FFC928') + c(50, 78, 9, INK) + rc(46, 80, 8, 18, 3, INK));
  A.bulb = o => svg('0 0 100 130', p('M50 6 C16 6 6 44 28 68 Q34 76 34 88 H66 Q66 76 72 68 C94 44 84 6 50 6Z', '#FFDD6E') + p('M50 6 C16 6 6 44 28 68 Q34 76 34 88 H46 C40 60 30 30 50 6Z', shade) + ln('M42 86 V60 L50 68 L58 60 V86', '#E08A00', 4) + rc(34, 90, 32, 24, 6, INK));
  A.chart = o => svg('0 0 140 120', rc(4, 4, 132, 112, 10, '#fff', `stroke="${INK}" stroke-width="5"`) + ln('M24 20 V96 H122', INK, 5) + ln('M26 74 H118', K.fixed, 5) + ln('M26 74 L118 44', K.total, 5) + ln('M26 96 L118 20', K.price, 5));
  A.hands = o => svg('0 0 170 110', p('M6 66 L48 40 L92 52 Q104 58 96 68 L70 66 Q90 76 122 58 L142 44 Q156 40 158 52 L108 96 H50 L6 100Z', '#EBCFA9') + `<g transform="translate(92 30) scale(.4)">${canopy('coral')}</g>`);
  A.ledger = o => svg('0 0 160 120', p('M80 20 Q46 4 8 14 V104 Q46 94 80 110 Q114 94 152 104 V14 Q114 4 80 20Z', '#F6FBF8', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + ln('M80 20 V108', INK, 4) + ln('M24 34 q22 -4 40 3 M24 54 q22 -4 40 3 M24 74 q22 -4 40 3', K.price, 5) + ln('M96 37 q18 -7 40 -3 M96 57 q18 -7 40 -3 M96 77 q18 -7 40 -3', K.vari, 5));
  A.van = o => svg('0 0 210 130', p('M8 24 Q8 14 18 14 H132 V100 H8Z', o.col || '#3CA07A') + p('M132 36 H168 L198 68 V100 H132Z', o.col || '#3CA07A') + p('M142 46 H164 L184 68 H142Z', '#BFE9E3') + p('M8 24 Q8 14 18 14 H40 V100 H8Z', shade) + c(50, 102, 22, INK) + c(50, 102, 10, '#C8D8D3') + c(160, 102, 22, INK) + c(160, 102, 10, '#C8D8D3') + (o.icon || rc(52, 34, 62, 34, 6, '#F6FBF8')));
  A.bike = o => svg('0 0 200 130', c(46, 86, 36, 'none', `stroke="${INK}" stroke-width="7"`) + c(154, 86, 36, 'none', `stroke="${INK}" stroke-width="7"`) + ln('M46 86 L78 36 H132 L154 86 M78 36 L98 86 H46 M98 86 L132 36 M68 24 H92 M132 36 L126 18 H146', '#FF5A45', 8));
  A.clip = o => svg('0 0 120 150', rc(6, 14, 108, 130, 10, '#C98B4A') + rc(16, 28, 88, 106, 4, '#fff') + rc(38, 4, 44, 24, 6, INK) + ln('M30 54 l7 7 l12 -14 M60 56 H92 M30 84 l7 7 l12 -14 M60 86 H92 M30 112 l7 7 l12 -14 M60 114 H92', K.profit, 5));
  A.oven = o => svg('0 0 150 150', rc(8, 8, 134, 134, 12, '#5E7C85') + rc(8, 8, 26, 134, 12, shade) + rc(28, 54, 94, 64, 8, '#FFE28A', `stroke="${INK}" stroke-width="6"`) + el(60, 98, 14, 7, '#C98B4F') + el(92, 98, 14, 7, '#C98B4F') + c(40, 30, 8, '#FF5A45') + c(66, 30, 8, '#F6FBF8') + c(92, 30, 8, '#F6FBF8'));
  A.box = o => svg('0 0 140 120', p('M10 40 L70 14 L130 40 V94 L70 116 L10 94Z', '#D6985B') + p('M10 40 L70 62 V116 L10 94Z', '#B97B43') + p('M10 40 L70 14 L130 40 L70 62Z', '#EBB87C') + p('M34 30 L94 53 V70 L106 66 V49 L46 25Z', '#FF8FA8'));
  A.plank = o => svg('0 0 200 40', rc(4, 6, 192, 26, 6, '#D6985B') + rc(4, 20, 192, 12, 6, '#B97B43') + c(16, 17, 3, INK) + c(184, 17, 3, INK));
  A.crowd = o => svg('0 0 330 170', ['frog:#FF8FA8', 'duck:#2F7DE1', 'mouse:#3CA07A', 'rabbit:#FFC928', 'hedgehog:#D8486A'].map((t, i) => { const [sp, co] = t.split(':'); return `<g transform="translate(${i * 58 - 8} ${i % 2 ? 6 : 20}) scale(.56)">${body({ coat: co }) + arms({ sp, coat: co, arm: i % 2 ? 'cheer' : 'wave' }) + HEADS[sp]('happy')}</g>`; }).join(''));
  A.scales = o => { const t = (o.t || 0) * 12; const r = Math.max(-24, Math.min(24, t)) * Math.PI / 180, dx = 70 * Math.cos(r), dy = 70 * Math.sin(r), pan = (x, y, col) => ln(`M${x} ${y} L${x - 25} ${y + 56} M${x} ${y} L${x + 25} ${y + 56}`, '#FFE9B0', 3) + p(`M${x - 30} ${y + 54} H${x + 30} Q${x + 24} ${y + 76} ${x} ${y + 76} Q${x - 24} ${y + 76} ${x - 30} ${y + 54}Z`, col, `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`); return svg('0 0 206 170', ln('M103 26 V150', '#C98B4A', 11) + rc(62, 146, 82, 16, 7, '#C98B4A', `stroke="${INK}" stroke-width="4"`) + ln(`M${103 - dx} ${34 - dy} L${103 + dx} ${34 + dy}`, '#C98B4A', 10) + pan(103 - dx, 34 - dy, '#FF5A45') + pan(103 + dx, 34 + dy, '#5AA9F0') + c(103, 30, 11, '#FFC928', `stroke="${INK}" stroke-width="4"`)); };
  A.none = () => svg('0 0 10 10', '');

  G.A = A; G.INK = INK;
  /* charts use named colours, so they change with dark mode. The values are in css/theme.css */
  G.KCOL = Object.fromEntries(Object.keys(K).map(k => [k, k === 'vari' ? 'var(--c-vari)' : `var(--${k}-t)`])); G.CINK = 'var(--c-ink)';
  G.art = (name, o) => (A[name] || A.none)(o || {});
  G.canopy = canopy; G.svg = svg; G.artkit = { p, c, el, rc, ln, shade, glow };
})();
