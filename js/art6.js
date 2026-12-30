/* Drawings for making and selling: the workshop, machines, stock and quality checks. */
(function () {
  const G = window.G, A = G.A, INK = G.INK, svg = G.svg, { p, c, el, rc, ln, shade } = G.artkit, nest = G.nest, out = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`, thin = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const word = (x, y, t, fs, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${col || INK}">${t}</text>`;
  const brolly = (x, y, k, a, b) => `<g transform="translate(${x} ${y}) scale(${k})">${p('M-40 6 A40 40 0 0 1 40 6 Q30 -4 20 6 Q10 -4 0 6 Q-10 -4 -20 6 Q-30 -4 -40 6Z', a || '#FF5A45', out)}${p('M-20 6 Q-14 -28 0 -34 Q14 -28 20 6 Q10 -4 0 6 Q-10 -4 -20 6Z', b || '#FFC9BE')}${ln('M0 4 V34 q0 9 9 9 q8 0 8 -8', '#FFE9B0', 5)}</g>`;
  const box = (x, y, w, h, col) => rc(x, y, w, h, 4, col || '#D9A05B', thin) + ln(`M${x + w / 2} ${y + 2} V${y + h * .45}`, '#FFF0CF', 6);
  /* umbrellas riding along a moving line */
  A.belt = o => svg('0 0 210 120', [36, 105, 174].map((x, i) => brolly(x, 48, .72, (o.cols || ['#FF5A45', '#FF5A45', '#FF5A45'])[i], '#FFE0D6')).join('') + rc(6, 80, 198, 26, 13, '#5B6B78', out) + [24, 64, 105, 146, 186].map(x => c(x, 93, 8, '#C9D3DA', thin)).join(''));
  /* an umbrella that went wrong */
  A.wonky = o => svg('0 0 150 150', `<g transform="rotate(-9 75 70)">${p('M12 72 A62 62 0 0 1 104 18 L122 40 L112 52 L136 74 Q120 60 106 72 Q90 58 75 72 Q60 58 44 72 Q28 60 12 72Z', o.col || '#FF5A45', out)}${p('M12 72 A62 62 0 0 1 62 14 Q44 40 44 72 Q28 60 12 72Z', shade)}${c(66, 42, 9, '#24424C')}${rc(80, 48, 18, 14, 2, '#FFE9B0', thin)}</g>` + ln('M80 74 V104', '#8E5A2E', 7) + ln('M96 118 V130 q0 11 -12 11 q-11 0 -11 -9', '#8E5A2E', 7) + ln('M82 110 l6 -5 M100 110 l6 -4', INK, 4));
  /* a woolly slipper */
  A.slipper = o => svg('0 0 170 110', p('M12 40 Q10 22 30 22 Q58 22 72 40 Q96 54 134 56 Q160 60 158 88 H14 Q8 64 12 40Z', o.col || '#B4532A', out) + rc(8, 84, 154, 16, 8, '#5B3A1E', out) + [[18, 34], [32, 27], [47, 29], [60, 37], [70, 47]].map(q => c(q[0], q[1], 11, '#FFF6EE', thin)).join('') + ln('M100 66 l8 8 M108 66 l-8 8 M124 68 l8 8 M132 68 l-8 8', '#FFE9B0', 4));
  /* a robot arm */
  A.robot = o => svg('0 0 150 190', rc(30, 158, 92, 24, 8, '#44606A', out) + ln('M76 158 L52 96 L98 44', INK, 27) + ln('M76 158 L52 96 L98 44', o.col || '#FFC928', 18) + c(52, 96, 13, '#fff', out) + c(98, 44, 13, '#fff', out) + ln('M104 54 L118 78', INK, 14) + p('M104 78 L100 104 L110 100 L114 84 M122 78 L138 96 L130 104 L116 86', '#C9D3DA', thin) + c(76, 158, 11, '#FF5A45', thin));
  /* Olive's workshop on the street */
  A.workshop = () => svg('0 0 300 230', p('M14 92 L74 44 V92 L134 44 V92 L194 44 V92 H286 V222 H14Z', '#C96A4A', out) + rc(222, 18, 30, 76, 4, '#8F4A34', out) + el(236, 8, 20, 9, '#DCE6E4') + [[36, 118], [92, 118], [148, 118]].map(q => rc(q[0], q[1], 38, 36, 5, '#FFE48A', thin)).join('') + rc(210, 128, 58, 94, 5, '#2F6F8F', out) + brolly(239, 158, .5, '#FFC928', '#FFF0B8') + rc(34, 172, 154, 30, 6, '#FFF6DE', thin) + word(111, 194, 'WORKSHOP', 20));
  /* a stock shelf.  n: how many boxes (0 to 9) */
  A.shelf = o => { const n = o.n === undefined ? 9 : o.n; let g = ''; for (let i = 0; i < n; i++) g += box(22 + (i % 3) * 45, 110 - Math.floor(i / 3) * 46, 36, 30); return svg('0 0 170 160', g + ln('M12 12 V152 M158 12 V152', INK, 8) + ln('M12 50 H158 M12 96 H158 M12 142 H158', '#8E5A2E', 7)); };
  /* a quality stamp: tick or cross */
  A.stampq = o => svg('0 0 130 130', c(65, 65, 56, '#fff', `stroke="${o.no ? '#B8323E' : '#0F7A45'}" stroke-width="9"`) + (o.no ? ln('M44 44 L86 86 M86 44 L44 86', '#B8323E', 13) : ln('M38 66 L58 86 L94 44', '#0F7A45', 13)));
  /* a crane that unloads boats */
  A.crane = () => svg('0 0 220 300', ln('M60 292 V40 M100 292 V40 M60 292 L100 236 M100 292 L60 236 M60 236 L100 180 M100 236 L60 180 M60 180 L100 124 M100 180 L60 124 M60 124 L100 68 M100 124 L60 68', '#D79A00', 7) + ln('M20 40 H210 M80 12 L20 40 M80 12 L210 40', '#D79A00', 9) + rc(56, 40, 50, 40, 6, '#FFC928', out) + rc(66, 48, 30, 20, 4, '#BBD8FA', thin) + ln('M182 42 V120', INK, 4) + box(152, 120, 60, 46) + rc(14, 40, 30, 28, 4, '#5B6B78', out));
  /* a 3D printer building an umbrella handle */
  A.printer = () => svg('0 0 150 140', rc(12, 10, 126, 122, 10, '#5B6B78', out) + rc(26, 26, 98, 76, 6, '#DCEBF2', thin) + ln('M26 40 H124', INK, 5) + rc(64, 32, 24, 18, 4, '#FF5A45', thin) + ln('M76 50 V60', INK, 5) + ln('M76 64 V82 q0 11 -11 11 q-10 0 -10 -10', '#D79A00', 8) + rc(26, 112, 34, 10, 4, '#FFC928') + c(116, 117, 6, '#6FD59A'));
  /* swap one thing for another */
  A.swap = () => svg('0 0 150 110', ln('M20 36 H112', '#0E9F8E', 13) + p('M106 12 L138 36 L106 60Z', '#0E9F8E', thin) + ln('M130 78 H40', '#FF5A45', 13) + p('M44 54 L12 78 L44 102Z', '#FF5A45', thin));
  /* a headset, for talking to customers */
  A.headset = () => svg('0 0 140 130', `<path d="M24 78 V64 A46 46 0 0 1 116 64 V78" fill="none" stroke="${INK}" stroke-width="13"/><path d="M24 78 V64 A46 46 0 0 1 116 64 V78" fill="none" stroke="#7C4DBB" stroke-width="6"/>` + rc(10, 66, 26, 40, 11, '#7C4DBB', out) + rc(104, 66, 26, 40, 11, '#7C4DBB', out) + ln('M117 106 Q112 122 82 120', INK, 6) + el(76, 120, 11, 7, '#FFC928', thin));
})();
