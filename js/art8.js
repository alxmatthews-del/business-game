/* Drawings for money and people: a calculator, soap, job papers, and who is in charge of who. */
(function () {
  const G = window.G, A = G.A, INK = G.INK, svg = G.svg, { p, c, el, rc, ln, shade } = G.artkit, out = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`, thin = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const word = (x, y, t, fs, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${col || INK}">${t}</text>`;
  /* a calculator. n: what it says */
  A.sums = o => { let g = rc(10, 8, 100, 134, 12, o.col || '#2F6F8F', out) + rc(22, 20, 76, 30, 5, '#DDF3D6', thin) + word(60, 43, o.n || '£', 24, '#24424C'); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) g += rc(22 + x * 27, 60 + y * 25, 21, 18, 4, x === 2 ? '#FFC928' : '#F6FBF8', thin); return svg('0 0 120 150', g); };
  /* a bar of soap with bubbles */
  A.soap = o => svg('0 0 160 120', rc(18, 48, 122, 58, 22, o.col || '#F7A8C4', out) + rc(34, 60, 90, 34, 14, 'none', `stroke="#fff" stroke-width="5" opacity=".75"`) + word(79, 85, o.t || 'soap', 21, '#7A2C4B') + [[30, 32, 13], [56, 18, 9], [128, 28, 15], [102, 14, 7]].map(q => c(q[0], q[1], q[2], '#E3F4FF', thin) + c(q[0] - q[2] * .3, q[1] - q[2] * .3, q[2] * .25, '#fff')).join(''));
  /* who is in charge of who: a tall shape and a flat one */
  const box = (x, y, col) => rc(x - 12, y - 9, 24, 18, 5, col, thin);
  A.orgtall = () => svg('0 0 130 160', ln('M65 20 V48 M65 48 V76 M40 76 H90 M40 76 V104 M90 76 V104 M22 132 V118 H58 V132 M72 132 V118 H108 V132 M40 104 V118 M90 104 V118', INK, 4) + box(65, 18, '#FFC928') + box(65, 48, '#FF9E7A') + box(40, 78, '#8EC2F7') + box(90, 78, '#8EC2F7') + box(40, 106, '#A9DDB6') + box(90, 106, '#A9DDB6') + [22, 58, 72, 108].map(x => box(x, 138, '#fff')).join(''));
  A.orgflat = () => svg('0 0 190 100', ln('M95 24 V50 M23 74 V50 H167 V74 M59 50 V74 M95 50 V74 M131 50 V74', INK, 4) + box(95, 22, '#FFC928') + [23, 59, 95, 131, 167].map(x => box(x, 78, '#fff')).join(''));
  /* papers for getting a job. t: the title */
  A.cv = o => svg('0 0 120 150', rc(10, 8, 100, 134, 7, '#fff', out) + rc(18, 16, 84, 24, 4, o.col || '#2F6F8F') + word(60, 34, o.t || 'CV', 17, '#fff') + c(34, 60, 12, '#FFE0B8', thin) + ln('M54 54 H98 M54 66 H88', '#8FA6AD', 5) + ln('M22 86 H98 M22 100 H98 M22 114 H98 M22 128 H70', '#B9CBD0', 5));
  A.briefcase = () => svg('0 0 150 125', `<path d="M52 36 V22 q0 -9 9 -9 h28 q9 0 9 9 V36" fill="none" stroke="${INK}" stroke-width="9"/>` + rc(10, 34, 130, 82, 11, '#A9643A', out) + p('M10 34 H140 V66 Q75 88 10 66Z', shade) + ln('M12 68 Q75 88 138 68', INK, 4) + rc(64, 70, 22, 18, 4, '#FFC928', thin));
  A.medal = o => svg('0 0 110 145', p('M28 6 L55 62 L38 74 L8 12Z', '#2F7DE1', out) + p('M82 6 L55 62 L72 74 L102 12Z', '#FF5A45', out) + c(55, 98, 38, '#FFC928', out) + c(55, 98, 26, '#FFE48A', thin) + word(55, 108, o.t || '1', 30));
  A.gradcap = () => svg('0 0 160 120', p('M36 56 V88 Q80 112 124 88 V56Z', '#33505A', out) + p('M80 16 L152 50 L80 84 L8 50Z', '#44606A', out) + ln('M80 50 Q118 54 136 62 V92', '#FFC928', 5) + el(136, 98, 6, 12, '#FFC928', thin));
  /* buildings for the town */
  A.tally = () => svg('0 0 260 300', rc(26, 70, 208, 222, 6, '#5E5A8A', out) + p('M14 72 L130 12 L246 72Z', '#4A4772', out) + c(130, 50, 15, '#FFE48A', thin) + word(130, 58, '£', 21) + [52, 96, 140, 184].map(x => rc(x, 88, 24, 40, 4, '#FFE48A', thin)).join('') + rc(44, 142, 172, 30, 5, '#24424C', thin) + word(130, 164, '1 2 3 4 5', 21, '#FFC928') + [52, 184].map(x => rc(x, 190, 24, 40, 4, '#FFE48A', thin)).join('') + p('M98 292 V218 Q98 190 130 190 Q162 190 162 218 V292Z', '#7A4A2A', out) + c(150, 246, 4, '#FFC928'));
  A.terrace = () => svg('0 0 300 250', [['#C96A4A', 12], ['#3C7F8C', 104], ['#C79A3B', 196]].map(([col, x]) => rc(x, 74, 92, 168, 4, col, out) + p(`M${x - 6} 78 L${x + 46} 26 L${x + 98} 78Z`, '#5B4A5C', out) + rc(x + 12, 92, 28, 32, 4, '#FFE48A', thin) + rc(x + 52, 92, 28, 32, 4, '#FFE48A', thin) + rc(x + 12, 150, 28, 34, 4, '#FFE48A', thin) + rc(x + 52, 158, 28, 84, 5, '#24424C', thin)).join('') + ln('M10 138 H290', '#FFF6DE', 5));
})();
