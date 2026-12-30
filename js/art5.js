/* Drawings for marketing: adverts, offers, the life cycle, and things for the street. */
(function () {
  const G = window.G, A = G.ART, INK = G.INK, svg = G.svg, { p, c, el, rc, ln, shade } = G.artkit, nest = G.nest, out = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`, thin = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const word = (x, y, t, fs, col, more) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${col || INK}" ${more || ''}>${t}</text>`;
  const brolly = (x, y, k, a, b) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-40 6 A40 40 0 0 1 40 6 Q30 -4 20 6 Q10 -4 0 6 Q-10 -4 -20 6 Q-30 -4 -40 6Z', a || '#FF5A45', out)}${p('M-20 6 Q-14 -28 0 -34 Q14 -28 20 6 Q10 -4 0 6 Q-10 -4 -20 6Z', b || '#FFC9BE')}${ln('M0 4 V34 q0 9 9 9 q8 0 8 -8', '#FFE9B0', 5)}</g>`;
  /* sales over a life: up, along, down */
  A.curve = () => svg('0 0 170 120', rc(4, 4, 162, 112, 14, '#fff', out) + ln('M22 18 V98 H152', INK, 5) + ln('M26 92 C52 90 52 34 84 32 C112 30 118 36 148 82', '#1B66C9', 8));
  /* a football shirt with your name on it */
  A.shirt = o => svg('0 0 170 160', p('M52 14 L18 34 L4 72 L32 84 L38 70 V150 H132 V70 L138 84 L166 72 L152 34 L118 14 Q102 32 85 32 Q68 32 52 14Z', o.col || '#2F7DE1', out) + p('M38 70 V150 H60 V30 L52 14 L18 34 L4 72 L32 84Z', shade) + ln('M52 14 Q68 32 85 32 Q102 32 118 14', '#fff', 6) + brolly(85, 82, .62, '#FFC928', '#FFF0B8') + word(85, 136, o.t || 'DRIP', 19, '#fff'));
  /* free samples on a tray */
  A.tray = o => svg('0 0 190 130', brolly(48, 50, .72) + brolly(98, 42, .72, '#2F7DE1', '#BBD8FA') + brolly(146, 50, .72, '#0E9F8E', '#A9E3DB') + p('M8 84 H182 L172 112 Q168 120 158 120 H32 Q22 120 18 112Z', '#C98B4A', out) + rc(58, 92, 74, 22, 6, '#FFF6DE', thin) + word(95, 109, o.t || 'TRY ME', 15));
  A.coupon = o => svg('0 0 190 110', p('M6 10 H184 V40 A14 14 0 0 0 184 70 V100 H6 V70 A14 14 0 0 0 6 40Z', o.col || '#FFC928', out) + ln('M58 16 V94', INK, 3.5, '') + word(32, 66, '✂', 30) + word(120, 52, o.a || '2 FOR 1', 27) + word(120, 80, o.b || 'this week', 17));
  A.enews = () => svg('0 0 180 130', rc(6, 14, 168, 108, 12, '#fff', out) + p('M10 20 L90 82 L170 20', 'none', out) + c(144, 26, 24, '#D94040', thin) + word(144, 36, '@', 29, '#fff'));
  A.billboard = o => svg('0 0 260 220', ln('M60 136 V214 M200 136 V214', '#8E5A2E', 11) + rc(6, 8, 248, 134, 10, o.col || '#FFC928', `stroke="${INK}" stroke-width="7"`) + brolly(62, 74, 1) + G.lines(o.t || 'DRY FOR LIFE', 8).map((t, i, a) => word(172, 82 + (i - (a.length - 1) / 2) * 32, t, 28)).join(''));
  /* a big screen playing Pip's video */
  A.screen = () => svg('0 0 260 220', ln('M130 150 V214', '#44606A', 14) + rc(84, 204, 92, 12, 6, '#44606A') + rc(6, 8, 248, 146, 14, INK) + rc(16, 18, 228, 126, 8, '#8EC2F7') + p('M16 108 Q80 92 130 112 T244 104 V136 a8 8 0 0 1 -8 8 H24 a8 8 0 0 1 -8 -8Z', '#6FB588') + nest('duck', { mood: 'shock', umb: 1 }, 62, 26, 88, 112) + c(204, 112, 21, 'rgba(255,255,255,.92)', thin) + p('M197 101 L216 112 L197 123Z', '#D94040'));
  /* your very first umbrella, in a glass case */
  A.museum = () => svg('0 0 150 210', rc(20, 146, 110, 58, 6, '#8F2645', out) + rc(38, 160, 74, 22, 4, '#FFC928', thin) + word(75, 176, 'No. 1', 15) + rc(26, 14, 98, 132, 8, 'rgba(190,225,240,.6)', out) + brolly(75, 74, .95, '#8E9AA3', '#C6CED3') + ln('M40 28 V74', '#fff', 6));
  /* a hot-air balloon shaped like an umbrella */
  A.balloon = o => svg('0 0 200 260', p('M8 118 A92 104 0 0 1 192 118 Q170 98 146 118 Q123 98 100 118 Q77 98 54 118 Q30 98 8 118Z', o.col || '#FF5A45', out) + p('M54 118 Q62 34 100 14 Q138 34 146 118 Q123 98 100 118 Q77 98 54 118Z', '#FFE0D6') + ln('M54 118 L78 190 M146 118 L122 190 M100 118 V190', '#FFE9B0', 4) + nest('cat', { mood: 'happy' }, 74, 146, 52, 66) + rc(66, 192, 68, 50, 10, '#C98B4A', out) + ln('M68 208 H132 M68 224 H132', '#8E5A2E', 4));
  A.jelly = o => svg('0 0 170 140', el(85, 122, 78, 13, '#fff', out) + p('M24 118 Q20 64 44 52 Q46 20 85 20 Q124 20 126 52 Q150 64 146 118Z', o.col || '#E8425F', out) + p('M24 118 Q20 64 44 52 Q46 34 56 27 Q50 70 58 118Z', shade) + ln('M104 34 Q114 38 114 52', '#FFC0CB', 7) + c(85, 14, 9, '#FFC928', thin));
  A.sheep = o => svg('0 0 150 120', ln('M48 84 V112 M100 84 V112', INK, 9) + [[44, 54, 26], [74, 40, 28], [104, 54, 26], [58, 72, 24], [92, 72, 24]].map(q => c(q[0], q[1], q[2], o.col || '#FFF6EE', out)).join('') + [[44, 54, 23], [74, 42, 25], [104, 54, 23], [60, 70, 22], [90, 70, 22]].map(q => c(q[0], q[1], q[2], o.col || '#FFF6EE')).join('') + el(24, 56, 17, 21, INK) + c(19, 52, 4, '#fff') + c(31, 52, 4, '#fff'));
  A.hair = () => svg('0 0 130 150', rc(28, 8, 74, 134, 14, '#7C4DBB', out) + rc(40, 24, 50, 40, 8, '#D8C5F0') + word(65, 100, 'BUY', 18, '#fff') + word(65, 122, 'ME', 18, '#fff'));
  /* a stage of life for the other explanation */
  A.cot = () => svg('0 0 150 110', p('M16 46 H134 L124 92 H26Z', '#9ED0F0', out) + c(52, 40, 17, '#F0C29A', thin) + ln('M10 100 Q75 118 140 100', '#8E5A2E', 9) + ln('M46 42 h3 M57 42 h3', INK, 4) + p('M70 46 H134 L130 66 H70Z', '#fff', thin));
})();
