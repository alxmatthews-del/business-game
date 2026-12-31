/* Sorts a paper this game has never seen: finds each question, its marks, its picture or table, its case study,
   its part of the mark scheme and its topic. It works only from the words and shapes on the page, on this device.
   Nothing here comes from any paper. If a part doesn't look right, it says so instead of guessing quietly. */
(function () {
  const G = typeof window === 'undefined' ? (globalThis.G = globalThis.G || {}) : (window.G = window.G || {});

  G.SORTER = 2; /* change this when the sorter gets better: papers it sorted before are then sorted again */

  /* ---------------- where the photos are on a page ---------------- */
  /* ops: what pdf.js draws.  Gives [left, top, right, bottom] for each picture, from the top left */
  G.pageImages = function (ops, OPS, view) {
    const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]], out = [], st = []; let m = [1, 0, 0, 1, 0, 0];
    ops.fnArray.forEach((f, i) => {
      const a = ops.argsArray[i];
      if (f === OPS.save) st.push(m); else if (f === OPS.restore) m = st.pop() || m; else if (f === OPS.transform) m = mul(m, a);
      else if (f === OPS.paintFormXObjectBegin) { st.push(m); if (a && a[0]) m = mul(m, a[0]); } else if (f === OPS.paintFormXObjectEnd) m = st.pop() || m;
      else if (f === OPS.paintImageXObject || f === OPS.paintInlineImageXObject || f === OPS.paintJpegXObject) {
        const X = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => [m[0] * x + m[2] * y + m[4] - view[0], view[3] - (m[1] * x + m[3] * y + m[5])]), xs = X.map(q => q[0]), ys = X.map(q => q[1]); out.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round));
      }
    });
    /* a photo is often stored in strips: put strips that touch back together */
    const big = []; out.filter(b => b[2] - b[0] > 8 && b[3] - b[1] > 2).sort((a, b) => a[1] - b[1]).forEach(b => { const n = big.find(q => b[0] < q[2] + 2 && b[2] > q[0] - 2 && b[1] < q[3] + 3 && b[3] > q[1] - 3); if (n) { n[0] = Math.min(n[0], b[0]); n[1] = Math.min(n[1], b[1]); n[2] = Math.max(n[2], b[2]); n[3] = Math.max(n[3], b[3]); } else big.push(b.slice()); });
    return big.filter(b => b[2] - b[0] > 90 && b[3] - b[1] > 60);
  };

  /* ---------------- what is this file? ---------------- */
  const MON = { january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 };
  /* t: the words on the first pages.  Gives the course code, which paper, the year, and if it's a question paper or a mark scheme */
  G.whatPaper = function (t, name) {
    const o = {}, all = `${t} ${name || ''}`, codes = (all.match(/\b[1-9][A-Z]{2}[0-9](?=\b|[_/ -])/g) || []).filter((c, i, L) => L.indexOf(c) === i);
    o.code = codes.includes('1BS0') || /1bs0/i.test(name || '') ? '1BS0' : codes[0] || ''; o.scheme = /mark scheme/i.test(t.slice(0, 1500)) || /[_-](rms|msc|ms)[_-]|mark.?scheme/i.test(name || '');
    const pn = all.match(/1BS0\s*[/_ -]\s*0?([12])\b/i) || t.match(/Paper\s+0?([12])\b/i); o.paper = pn ? +pn[1] : 0; if (!o.paper) o.paper = /Investigating Small Business/i.test(t) ? 1 : /Building a Business/i.test(t) ? 2 : 0;
    const d = t.match(/\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d\d)\b/i), s = t.match(/\b(Summer|Autumn|Winter|June|November|January|October)\s+(20\d\d)\b/i), f = (name || '').match(/(20\d\d)(\d\d)\d\d/);
    if (o.scheme && s) { o.year = +s[2]; o.late = /autumn|winter|nov|oct/i.test(s[1]) ? 1 : 0; } else if (d) { o.year = +d[3]; o.late = MON[d[2].toLowerCase()] > 8 ? 1 : 0; } else if (s) { o.year = +s[2]; o.late = /autumn|winter|nov|oct/i.test(s[1]) ? 1 : 0; } else if (f && !o.scheme) { o.year = +f[1]; o.late = +f[2] > 8 ? 1 : 0; } else if (/specimen|sample/i.test(t)) o.sample = 1;
    return o;
  };

  /* ---------------- finding the questions ---------------- */
  const CMD = { explain: 'X', discuss: 'D', outline: 'O', analyse: 'A', state: 'S', give: 'G', define: 'F', identify: 'I', calculate: 'C', complete: 'T', justify: 'J', evaluate: 'E' };
  const WORTH = { X: [3], D: [6], O: [2], A: [6], S: [1], G: [1], F: [1], I: [1], C: [2], T: [2, 1], J: [9], E: [12], W: [1, 2] };
  const MARK = /^\((\d{1,2})\)$/, LAB = /^(?:(\d)\s+)?\(([a-h])\)\s/;
  const SKIP = l => /^(SECTION [ABC]|Answer ALL|\(Total for|TOTAL FOR|\d{1,2}$|BLANK|Some questions must|answer, put a line|In the Source Booklet|Write your answers)/.test(l.s) || l.y > 797 || l.y < 52;
  /* every line of a paper in one list, measured as if the page were A4 */
  const flat = (pages, size) => { const out = []; Object.keys(pages).map(Number).sort((a, b) => a - b).forEach(p => { const [w, hh] = size[p] || [595, 842], dx = w > 610 ? (w - 595.28) / 2 : 0, dy = hh > 860 ? (hh - 841.89) / 2 : 0; pages[p].forEach(l => out.push({ p, x: l.x - dx, y: l.y - dy, r: l.r - dx, s: l.s, dx, dy, c: l.c.map(c => ({ x: c.x - dx, r: c.r - dx, s: c.s })) })); }); return out; };
  function split(L) {
    const out = []; let num = 0, prev = -1;
    for (let i = 0; i < L.length; i++) {
      const l = L[i]; if (SKIP(l)) { if (/^(\(Total|TOTAL|SECTION|Answer ALL|Write your|In the Source)/.test(l.s)) prev = i; continue; }
      let m = l.x < 56 && l.s.match(/^(\d)\s+(?!\d)/); if (m && +m[1] === num + 1 && (num === 0 || out.some(q => q.num === num))) num = +m[1];
      m = l.s.match(LAB); if (!m || l.x > 84 || !num) continue;
      let j = i; while (j < L.length && j < i + 60 && !L[j].c.some(c => MARK.test(c.s) && c.x > 440)) j++;
      const q = { num, n: num + m[2], i, p: l.p }; if (j >= L.length || j >= i + 60) { q.lost = 1; j = i; } else { const k = L.slice(i + 1, j + 1).findIndex(z => LAB.test(z.s) && z.x <= 84); if (k >= 0) { q.lost = 1; j = i + k; } } if (q.lost) while (j > i && (L[j].p !== l.p || SKIP(L[j]))) j--;
      q.mk = j; q.m = q.lost ? 0 : +L[j].c.find(c => MARK.test(c.s)).s.slice(1, -1);
      let e = j; while (e + 1 < L.length && L[e + 1].p === L[j].p && ((/^[A-E]\s\S/.test(L[e + 1].s) && L[e + 1].x > 92) || /^Select /.test(L[e + 1].s) || (L[e + 1].x > 302 && L[e + 1].s.length < 14 && !SKIP(L[e + 1])) || (e > j && /^[A-E]\s/.test(L[e].s) && L[e + 1].x > 122 && !SKIP(L[e + 1])))) e++;
      /* sometimes the picture sits between the question and its answers */
      if (e === j && /\b(Which (one|two)|Select)\b/.test(L.slice(i, j + 1).map(z => z.s).join(' ')) || /^Select/.test(L[e].s) && e > j) { let k = e + 1; while (k < L.length && L[k].p === L[j].p && !(LAB.test(L[k].s) && L[k].x <= 84) && !/^A\s\S/.test(L[k].s)) k++; if (k < L.length && L[k].p === L[j].p && /^A\s\S/.test(L[k].s) && L[k].x > 92) { q.o = k; e = k; while (e + 1 < L.length && L[e + 1].p === L[j].p && (/^[B-E]\s\S/.test(L[e + 1].s) && L[e + 1].x > 92 || L[e + 1].x > 114 && !SKIP(L[e + 1]) && !LAB.test(L[e + 1].s))) e++; } }
      q.e = e; q.from = Math.max(prev + 1, out.length ? out[out.length - 1].e + 1 : 0); while (q.from < i && SKIP(L[q.from])) q.from++;
      out.push(q); prev = e; i = Math.max(i, j);
    }
    return out;
  }
  /* the mark scheme: which lines belong to which question */
  function scheme(L) {
    const out = {}; let cur = null; const lab = l => l.x < 90 && l.s.match(/^(\d)\s?\(\s?([a-h])\s?\)/);
    L.forEach((l, i) => { const m = lab(l); if (m) { cur = m[1] + m[2]; if (!out[cur]) out[cur] = { a: i, b: i }; else out[cur].b = i; } else if (cur) { if ((/^Question/.test(l.s) && l.x < 90) || /^Section [ABC]|^Pearson Education/i.test(l.s)) { const nx = L.slice(i + 1, i + 5).map(lab).find(Boolean); if (!nx || nx[1] + nx[2] !== cur) cur = null; } else out[cur].b = i; } });
    return out;
  }
  const span = X => { const out = []; X.forEach(l => { const o = out[out.length - 1], y = l.y + l.dy; if (o && o[0] === l.p && y - o[2] < 60) { o[1] = Math.min(o[1], Math.round(y - 10)); o[2] = Math.max(o[2], Math.round(y + 4)); } else out.push([l.p, Math.round(y - 10), Math.round(y + 4)]); }); return out; };

  /* ---------------- graphs and tables: from under the last full line of words, down to the label ---------------- */
  function figures(L, img) {
    const figs = {}, wide = (l, up) => l.x < 72 && l.c.length === 1 && (l.r - l.x > 215 || (up && up.p === l.p && l.y - up.y < 15 && up.x < 72 && up.c.length === 1 && up.r - up.x > 240));
    L.forEach((l, i) => {
      const m = l.s.match(/^(Figure|Table) (\d+)$/); if (!m || figs[m[0]]) return; let k = i - 1, top = null; while (k >= 0 && L[k].p === l.p) { if (wide(L[k], L[k - 1]) || MARK.test(L[k].s) || /^(SECTION |(Figure|Table) \d+)/.test(L[k].s)) { top = L[k].y + 6; break; } k--; }
      figs[m[0]] = [l.p, Math.round(42 + l.dx), Math.round((top === null ? 58 : top) + l.dy), Math.round(558 + l.dx), Math.round(l.y + l.dy + 5)]; if (l.y - (top === null ? 58 : top) < 30) figs[m[0]].thin = 1;
    });
    return figs;
  }

  /* ---------------- case studies ---------------- */
  const HEAD = /^(SECTION [A-C]\b|Answer ALL|Read the following|Write your answers|Look at (the )?(Figure|Table)|Pearson Edexcel|Issue \d|P\d{5}|Turn over|\d{1,2}$|c$|You must|Source Booklet|Do not return|Paper reference|BLANK|Extract [A-C]$)/i, SRC = /^\(?(Sources?\b|©|photo|Adapted)/i;
  /* a booklet of case studies: which lines are for this section? It may say Section B, or Extract A for Section B */
  const MINE = { B: /^SECTION B\b|^Extract A\b|\b(for|in) Section B\b/i, C: /^SECTION C\b|^Extract B\b|\b(for|in) Section C\b/i };
  function fromBook(L, sec, Q, bk) {
    const B = L.filter(l => l.p >= bk && l.y < 800 && l.y > 30), oth = MINE[sec === 'B' ? 'C' : 'B'], short = l => l.s.length < 70; let best = [], heads = 0;
    B.forEach((l, i) => { if (!short(l) || !MINE[sec].test(l.s) || oth.test(l.s)) return; heads++; let e = B.findIndex((z, k) => k > i && short(z) && oth.test(z.s) && !MINE[sec].test(z.s)); if (e < 0) e = B.length; if (e - i > best.length) best = B.slice(i, e); });
    if (heads || B.some(l => short(l) && (MINE.B.test(l.s) || MINE.C.test(l.s)))) return best;
    /* no headings: a page belongs to the questions that name the same business */
    const say = f => L.filter((l, i) => l.p < bk && f(Q.filter(q => q.i <= i).pop())).map(l => l.s).join('\n'), QB = say(q => q && q.num > 3 && q.num < 7), QC = say(q => q && q.num === 7), pg = Array.from(new Set(B.map(l => l.p)));
    const like = (p, t) => { const N = nameSet(B.filter(l => l.p === p).map(l => l.s)); return Array.from(N).reduce((n, x) => n + t.split(x).length - 1, 0); }; let was = 'B'; return B.filter(l => { if (l.p !== B[0].p && pg.length === 1) return false; const b = like(l.p, QB), c = like(l.p, QC); was = b === c ? was : b > c ? 'B' : 'C'; return was === sec; });
  }
  function caseStudy(L, img, figs, sec, Q, bk) {
    const first = Q.find(q => q.num === (sec === 'B' ? 4 : 7)); if (!first && !bk) return null;
    /* in a source booklet at the end, or on the page just before the first question */
    const end = Q.length ? Q[Q.length - 1].e : -1, book = bk ? 0 : L.findIndex((l, i) => i > end && new RegExp(`^(SECTION|Section) ${sec}\\b|(for|in) (Section|SECTION) ${sec}\\b`).test(l.s)); let R;
    if (bk) R = fromBook(L, sec, Q, bk);
    else if (book >= 0) { R = L.slice(book); const next = R.findIndex((l, i) => i > 2 && /^(SECTION|Section) [A-C]\b/.test(l.s) && !new RegExp(` ${sec}\\b`).test(l.s)); if (next > 0) R = R.slice(0, next); R = R.filter(l => l.y < 800); }
    else { const last = Q.filter(q => q.num === first.num - 1).pop(), st = L.findIndex((l, i) => i > (last ? last.e : 0) && new RegExp(`^SECTION ${sec}\\b`).test(l.s)); if (st < 0) return null; R = L.slice(st, first.i).filter(l => l.y < 797); }
    if (!R.length) return null; const pgs = Array.from(new Set(R.map(l => l.p))), P = [], F = [], y0 = R[0].y + R[0].dy;
    /* a caption beside the story shares a line with it: leave the caption out */
    R = R.map(l => l.c.length > 1 && SRC.test(l.s) && l.c[1].x - l.x > 60 ? Object.assign({}, l, { x: l.c[1].x, c: l.c.slice(1), s: l.c.slice(1).map(c => c.s).join(' ') }) : l);
    pgs.forEach(p => (img[p] || []).forEach(b => { if (p === R[0].p && b[3] < y0) return; if (p === first.p && book < 0 && b[1] > L[first.i].y + L[first.i].dy) return; P.push([p, ...b]); }));
    Object.values(figs).filter(f => pgs.includes(f[0]) && R.some(l => l.p === f[0] && Math.abs(l.y + l.dy + 5 - f[4]) < 2)).forEach(f => { const over = P.findIndex(b => b[0] === f[0] && b[2] > f[2] - 4 && b[4] < f[4] + 4); const b = P[over], inside = R.filter(l => l.p === f[0] && l.y + l.dy > f[2] && l.y + l.dy < f[4] - 8 && !SRC.test(l.s) && !HEAD.test(l.s) && !(b && l.y + l.dy > b[2] - 2 && l.y + l.dy < b[4] + 2)).length; if (over >= 0 && inside < 3) return; if (f.thin) return; if (over >= 0) P.splice(over, 1); F.push(f.slice(0, 5)); });
    /* a drawing with a caption such as "Figure 5: ...", and a drawing with words beside it, aren't stored as photos: take the space they sit in, and check later that it isn't empty */
    const near = (p, a, b, x0, x1) => P.concat(F).some(q => q[0] === p && q[2] < b && q[4] > a && q[1] < x1 && q[3] > x0);
    R.forEach((l, i) => { if (!/^(Figure|Table) \d+\s?:/.test(l.s)) return; let k = i - 1; while (k >= 0 && R[k].p === l.p && !(R[k].x < 72 || HEAD.test(R[k].s))) k--; const a = k >= 0 && R[k].p === l.p ? R[k].y + l.dy + 6 : 58, b = l.y + l.dy - 11; if (b - a > 40 && !near(l.p, a, b, l.x + l.dx, l.r + l.dx)) P.push([l.p, Math.round(42 + l.dx), Math.round(a), Math.round(558 + l.dx), Math.round(b), 'maybe']); });
    const inBox = l => P.concat(F).some(b => b[0] === l.p && l.y + l.dy > b[2] - 2 && l.y + l.dy < b[4] + 2 && l.x + l.dx > b[1] - 8 && l.r + l.dx < b[3] + 8);
    /* runs of lines that are real sentences. Short lines on their own are headings or captions, and are kept as those */
    const runs = []; let inSrc = 0; R.filter(l => !HEAD.test(l.s) && !inBox(l)).forEach(l => {
      if (SRC.test(l.s)) { inSrc = /^\(/.test(l.s) && !/\)$/.test(l.s) ? 4 : 0; return; } if (inSrc) { inSrc = /\)$/.test(l.s) ? 0 : inSrc - 1; return; }
      const r = runs[runs.length - 1], z = r && r[r.length - 1]; if (z && z.p === l.p && l.y - z.y < 17.5 && l.y >= z.y && Math.abs(l.x - z.x) < 40) r.push(l); else runs.push([l]);
    });
    const T = []; runs.forEach(r => { const words = r.map(l => l.s).join(' ').split(/\s+/).length, t = r.map(l => l.s).join(' '); if (words < 9 || !/[.!?’'”:]$/.test(t.trim()) && words < 16) return; const x0 = Math.min(...r.map(l => l.x + l.dx)), x1 = Math.max(...r.map(l => l.r + l.dx)), a = Math.round(r[0].y + r[0].dy - 10), b = Math.round(r[r.length - 1].y + r[r.length - 1].dy + 4), side = x0 > 160 + r[0].dx, beside = side || P.some(q => q[0] === r[0].p && q[2] < b && q[4] > a), o = T[T.length - 1]; if (!beside && o && o.length === 3 && o[0] === r[0].p && a - o[2] < 16) o[2] = b; else T.push(beside ? [r[0].p, a, b, Math.floor(x0 - 4), Math.ceil(x1 + 4)] : [r[0].p, a, b]); });
    T.filter(b => b.length > 3 && b[3] > 160).forEach(b => { if (!near(b[0], b[1], b[2], 40, b[3])) { const o = P.find(q => q[5] === 'side' && q[0] === b[0] && b[1] - q[4] < 30); if (o) o[4] = b[2]; else P.push([b[0], 40, b[1], Math.floor(b[3] - 4), b[2], 'side']); } });
    P.forEach(b => { if (b[5]) b[5] = 'maybe'; });
    const n = T.length ? R.filter(l => T.some(b => b[0] === l.p && l.y + l.dy >= b[1] && l.y + l.dy <= b[2])).map(l => l.s).join(' ').split(/\s+/).length : 0;
    const out = { t: T }; if (P.length) out.p = P; if (F.length) out.f = F; return { cs: out, words: n };
  }

  /* ---------------- which topic? ----------------
     Words that belong to each part of the course, with how strongly they point to it. From the course's own list of topics, in our words */
  const KEY = {
    '1.1.1': 'idea .{0,40}came about:7|how the idea:5|new business ideas?:3|changes in technology:2|what consumers want:2|obsolete:5|original idea:4|adapt(?:ing|ed)? (?:an )?(?:existing )?(?:product|idea|good|service):4|new ideas?:2|come up with:1',
    '1.1.2': '\\brisks?\\b:3|rewards?:3|business failure:4|financial loss:3|lack of security:4|independence:4|risk and reward:5',
    '1.1.3': 'examples? of (?:a )?(?:goods?|services?):7|(?:following )?(?:are|is) (?:a )?(?:goods?|services?)\\?:7|strong brand:2|high quality product:3|better quality:2|entrepreneurs?:2|entrepreneurship:4|added value|adding value:5|add(?:s|ed|ing)? value:5|unique selling point|usp:4|enterprise:3|role of an entrepreneur:6|goods and services:2|organise resources:4|convenience:2|meet customer needs:1|branding:1',
    '1.2.1': 'customer needs?:5|meet(?:ing)? (?:the )?needs:4|identify(?:ing)? (?:and understanding )?customers?:3|understanding customers:4|choice and convenience:3',
    '1.2.2': 'market research:6|primary:4|secondary:4|surveys?:4|questionnaires?:4|focus groups?:5|observation:3|quantitative:5|qualitative:5|research:2|reliability:3|social media .{0,30}(?:data|research):3',
    '1.2.3': 'market map(?:s|ping)?:8|segment(?:s|ed|ing|ation)?:6|demographics?:5|gap in the market:6|target market:4|target(?:s|ing)? (?:a )?(?:specific )?(?:segment|customers):3|lifestyle:2',
    '1.2.4': 'market share:4|compet(?:e|es|ing) (?:with|against):6|competitive environment:6|competit(?:ion|ors?|ive):3|rivals?:3|competitive market:4|strengths and weaknesses:3',
    '1.3.1': 'aims?:4|objectives?:4|survival:4|market share:3|financial aims:5|non-financial:5|social objectives?:5|personal satisfaction:4|start-?up aims:3',
    '1.3.2': 'average (?:selling )?price:3|repayments?:4|interest .{0,40}(?:loan|borrowed):7|revenue:3|fixed costs?:5|variable costs?:5|total costs?:4|\\bcosts?\\b:1|break[ -]?even:7|margin of safety:7|interest(?! rates?):2|profit:2|\\bloss\\b:2|selling price .{0,40}variable:3|units? sold:1|repay:2',
    '1.3.3': 'cash:4|cash[ -]?flow:7|net cash:6|overdrafts?:3|insolvency:5|closing balance:6|opening balance:6|inflows?:5|outflows?:5|total payments:4|receipts:4',
    '1.3.4': 'sources? of finance:7|trade credit:6|venture capital:7|crowd ?funding:7|share capital:5|loans?:4|retained profit:4|personal savings:6|overdrafts?:4|raise (?:finance|money|capital):4|finance:3|short-term:2|long-term:1',
    '1.4.1': 'limited liability:6|unlimited liability:7|sole traders?:6|partnerships?:6|private limited compan(?:y|ies):5|franchis(?:e|es|ing|ee|or|ees):7|\\bltd\\b:2|ownership:4|own boss:2',
    '1.4.2': 'locations?:5|located?:4|proximity:6|locat(?:e|ing) (?:near|close):5|close to:2|premises:3|nature of the business:3|internet .{0,30}location:4',
    '1.4.3': 'strong brand:4|\\bbrand\\b:2|marketing mix:6|\\b4 ?ps\\b:5|elements? of the marketing:5',
    '1.4.4': 'business plans?:8|planning:2',
    '1.5.1': 'employees .{0,40}(?:benefit|from):2|benefit to (?:employees|customers|the community):4|stakeholders?:7|shareholders?:3|local communit(?:y|ies):4|pressure groups?:3|conflict:3|owners .{0,20}employees:2',
    '1.5.2': 'online booking:6|having a website:5|new technology:5|using technology:5|technolog(?:y|ies):4|e-?commerce:5|social media:3|digital communication:6|payment systems?:6|app\\b:1|online:1|websites?:1',
    '1.5.3': 'legislation:6|laws?:5|consumer law:7|employment law:7|consumer protection:5|consumer rights?:4|minimum wage:4|recruitment .{0,20}law:4|discrimination:4|health and safety:4',
    '1.5.4': 'value of the pound:8|\\bpounds?\\b .{0,60}(?:euros?|dollars?|worth):6|buy .{0,20}(?:euros?|dollars?):4|import .{0,30}(?:from|clothes):5|exchange:2|save .{0,30}retained profit:3|unemployment:6|inflation:6|interest rates?:6|exchange rates?:4|consumer income:5|incomes?:3|government taxation:6|tax(?:es|ation)?:3|economy|economic climate:4|recession:4|level of employment:4',
    '1.5.5': 'external influences?:7|external factors?:5|respond(?:ing)? to (?:changes|external):4',
    '2.1.1': 'sources? of finance:8|loan capital:7|retained profit:5|loans?:4|venture capital:5|raise .{0,30}finance:5|organic(?:ally)?:4|internal growth:6|external growth:6|inorganic:6|mergers?:6|takeovers?:6|takes? over:4|public limited compan(?:y|ies):5|\\bplc\\b:1|stock market:4|flotation:5|business growth:5|growth:3|new markets?:3|grow(?:ing)?\\b:2|sources of finance for growing:5|selling assets:4|sale of assets:4|assets:2|share capital:3',
    '2.1.2': 'aims and objectives change:7|changing aims:6|changing objectives:6|(?:aims?|objectives?) .{0,40}(?:chang|evolv)\\w*:5|chang\\w* .{0,40}(?:aims?|objectives?):5|entering or exiting markets:5|exit(?:ing)? (?:a |the )?markets?:5|workforce:2|product range:2|downsiz\\w*:4',
    '2.1.3': 'globali[sz]ation:7|imports?:5|exports?:5|tariffs?:7|trade blocs?:7|multinationals?:6|international trade:6|other countries:3|overseas:4|internationally:4|barriers to:3|exchange rates?:2|global(?:ly)?:3|local tastes:3',
    '2.1.4': 'ethic(?:s|al|ally):7|environment(?:al|ally)?(?! influences):4|pressure groups?:5|sustainab(?:le|ility):4|recycl\\w*:3|fair ?trade:4|trade-?offs? between:4|waste:1|pollution:4',
    '2.2.1': 'range of products:4|increas\\w* the range:4|design mix:7|aesthetics?:6|function:3|product life cycle:7|life cycle:6|extension strateg(?:y|ies):7|differentiat\\w*:5|product design:4|introduction phase|maturity|decline phase:5|\\bdesign\\b:2|phase:3',
    '2.2.2': 'pric(?:e|es|ing) strateg(?:y|ies):7|pricing:5|\\bprices?\\b:2|high price:2|low price:2|high margins?:4|high volumes?:4|premium price:3',
    '2.2.3': 'promotion(?:al|s)?:4|advertis\\w*:4|sponsorship:6|product trials?:6|special offers?:5|brand(?:s|ing|ed)?:4|brand image:4|viral:5|e-newsletters?:6|targeted advertising:5|promotional strateg(?:y|ies):6',
    '2.2.4': 'e-?commerce:5|having a website:6|\\bwebsite\\b:2|sell(?:s|ing)? (?:its products )?through:3|own shops?:3|distribution:5|retailers?:4|e-?tailers?:7|retailing:4|method of distribution:6|physical (?:stores?|shops?):4|\\bplace\\b:3|high street:2|sell(?:ing)? online:3|third part(?:y|ies):4',
    '2.2.5': 'element of the marketing mix:7|marketing mix:4|integrated marketing mix:7|marketing mix .{0,60}(?:decisions?|influence|competitive advantage):5|competitive advantage:4|elements? of the marketing mix .{0,30}influence:6',
    '2.3.1': 'new technology:4|using technology:4|in its (?:warehouses?|factor(?:y|ies)):3|job production:7|batch production:7|flow production:7|production process(?:es)?:5|\\bproduction\\b:3|productivity:6|flexib(?:le|ility):2|automation:5|robots?:4|computer aided:6|\\bcad\\b|\\bcam\\b:5|machinery:3|manufactur\\w*:2|mass produc\\w*:4',
    '2.3.2': 'suppliers?:4|\\bstock\\b:4|bar gate:8|buffer stock:8|just[ -]in[ -]time|\\bjit\\b:8|procurement:7|logistics:5|raw materials:3|deliver(?:y|ies):2|stock control:6|re-?order:5|bulk:2|supply chain:4',
    '2.3.3': 'quality control:8|quality assurance:8|\\bquality\\b:4|defects?:4|faulty:3|inspect\\w*:3',
    '2.3.4': 'sales process:7|customer service:6|product knowledge:6|customer engagement:6|post-?sales:6|after-?sales:6|speed and efficiency:5|customer feedback:4|loyalty:3|sales staff:3',
    '2.4.1': 'net profit:4|continuing to make a loss:4|make (?:a )?loss:3|gross profit(?: margin)?:7|net profit(?: margin)?:7|average rate of return:8|\\barr\\b:7|cost of sales:6|profit margins?:6|investment:3|other operating expenses:6',
    '2.4.2': 'percentage (?:increase|decrease|change|reduction):6|average:4|smallest percentage|highest percentage|largest percentage:6|calculate the percentage:3|identify the year:6|using (?:the information in )?(?:figure|table) \\d+, identify:7|sales revenue from:3|financial data:4|market data:4|quantitative (?:business )?data:4|bar charts?:3|financial performance:5|marketing data:4|limitations? .{0,40}(?:data|information):6|use of .{0,20}data:3',
    '2.5.1': 'size of (?:its|the|their) workforce:8|permanent contracts?:7|contracts?:2|temporary contracts?:7|organisational structures?:7|hierarch(?:y|ical):7|flat (?:organisation|structure):6|centrali[sz]ed|centrali[sz]ation:7|decentrali[sz]\\w*:7|communication:4|insufficient communication|excessive communication:6|barriers to .{0,20}communication:7|part-time:5|full-time:4|flexible hours|zero.hours:5|temporary:4|freelance:5|remote working|working from home:5|ways of working:6|jargon:5|span of control:6|chain of command:6',
    '2.5.2': 'recruit(?:ment|ing|s|ed)?:6|job descriptions?:7|person specifications?:7|application forms?:7|\\bcv\\b|curriculum vitae|r[ée]sum[ée]:6|internal(?:ly)? .{0,15}recruit\\w*:6|external(?:ly)? .{0,15}recruit\\w*:6|job roles?:4|directors?|supervisors?|team leaders?:3|senior managers?:4|operational staff|support staff:5|applicants?:4|interview\\w*:4|vacanc(?:y|ies):5',
    '2.5.3': 'train(?:ing|ed)?:6|development:2|formal training|informal training:6|self-?learning:6|performance reviews?:7|target setting:5|retention|retain(?:ing)? (?:staff|employees|workers):5|new technology .{0,20}train:4|ongoing training:6',
    '2.5.4': 'retain (?:its |their )?(?:employees|staff|workers):7|motivat\\w*:7|remuneration:7|bonus(?:es)?:6|commission:6|fringe benefits?:7|job rotation:7|job enrichment:7|autonomy:7|promotion .{0,20}(?:staff|employees|job):3|pay\\b:1|wages?|salar(?:y|ies):2|financial methods:4'
  };
  /* a "|" inside brackets belongs to its own rule, so split only on the ones outside */
  function joinSplit(t) { const L = []; let d = 0, s = ''; for (const ch of t) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === '|' && !d) { L.push(s); s = ''; } else s += ch; } L.push(s); const out = []; let bag = []; L.forEach(x => { const m = x.match(/^(.*):(\d)$/); bag.push(m ? m[1] : x); if (m) { out.push([new RegExp(bag.map(q => /^\\b|^\(\?/.test(q) ? q : '\\b' + q).join('|'), 'gi'), +m[2]]); bag = []; } }); return out; }
  const RULE = {}; Object.keys(KEY).forEach(k => { RULE[k] = joinSplit(KEY[k]); });
  /* text: [[words, how much they count]]. paper: 1 or 2, because each paper only asks about its own theme */
  G.guessTopic = function (text, paper) {
    const sc = {}; Object.keys(RULE).forEach(k => { if (paper === 1 && k[0] === '2') return; let v = 0; text.forEach(([t, w]) => RULE[k].forEach(([re, n]) => { re.lastIndex = 0; const f = (t.match(re) || []).length; if (f) v += w * n * (1 + Math.min(2, f - 1) * .25); })); if (v) sc[k] = v * (paper === 2 && k[0] === '1' ? .55 : 1); });
    const L = Object.keys(sc).sort((a, b) => sc[b] - sc[a]); if (!L.length) return { u: [], sure: 0 };
    const [a, b] = L, u = [a]; if (b && sc[b] > sc[a] * .85 && sc[b] >= 5) u.push(b); return { u, sure: sc[a] >= 5 && (!b || sc[a] > sc[b] * 1.25) ? 1 : 0, top: L.slice(0, 4).map(k => [k, Math.round(sc[k] * 10) / 10]) };
  };

  /* ---------------- the whole paper ---------------- */
  /* does this PDF hold case studies and nothing else? */
  G.isBooklet = function (all) { const L = flat(all.pages, all.size), figs = figures(L, all.img || {}), top = L.slice(0, 60).map(l => l.s).join(' '); return ['B', 'C'].filter(s => L.some(l => l.s.length < 70 && MINE[s].test(l.s)) || /source booklet/i.test(top)).some(s => { const c = caseStudy(L, all.img || {}, figs, s, [], 1); return c && c.words > 60; }); };
  /* q, a: { pages: { page number: lines }, size: { page number: [width, height] }, img: { page number: photos } }. a may be missing */
  G.sortPaper = function (q, a, paper) {
    const L = flat(q.pages, q.size), M = a ? flat(a.pages, a.size) : [], Q = split(q.bk ? L.filter(l => l.p < q.bk) : L), A = scheme(M), figs = figures(L, q.img || {}), w = { qs: {}, cs: {} }, unsure = {}, flag = (n, why) => { (unsure[n] = unsure[n] || []).push(why); }; if (!Q.length) return { w, Q: 0, unsure, marks: 0 };
    const last = {}; Q.forEach((x, at) => {
      const was = Q[at - 1], o = {}, open = x.n === '4a' || x.n === '7a', opts = L.slice(x.mk, x.e + 1), src0 = L.slice(x.from, x.i).filter(l => !open || (l.p === x.p && Q.length && L[x.i].p === l.p && !/./.test('')));
      /* order: a, b, c… and 1, 2, 3… with nothing missing */
      const was0 = last[x.num] === undefined ? 96 : last[x.num], at0 = x.n.charCodeAt(1); if (at0 !== was0 + 1) { if (at0 > was0) for (let k = was0 + 1; k < at0; k++) { const g = x.num + String.fromCharCode(k), y = L[x.i].y + L[x.i].dy; w.qs[g] = { m: 3, c: 'X', q: [[x.p, Math.max(50, Math.round(y - 130)), Math.max(90, Math.round(y - 20))]], gone: 1 }; flag(g, 'gone'); } else flag(x.n, 'order'); } last[x.num] = at0; if (x.lost) { flag(x.n, 'end'); x.m = 0; } if (w.qs[x.n] && !w.qs[x.n].gone) { flag(x.n, 'twice'); return; }
      /* a picture that the question before used stays with that question */
      let st = open ? [] : src0; const own = L.slice(x.i, x.mk + 1).map(l => l.s).join(' '); if (was) { let cutAt = -1; st.forEach((l, k) => { const f = l.s.match(/^(Figure|Table) \d+$/); if (f && was.f && was.f.includes(f[0]) && !own.includes(f[0]) && !st.slice(0, k).some(z => z.s.includes(f[0]))) cutAt = k; }); if (cutAt >= 0) st = st.slice(cutAt + 1); } const txt = L.slice(x.i, x.mk + 1).map(l => l.s).join(' '), lab = new Set(); (`${txt} ${st.map(l => l.s).join(' ')}`.match(/(Figure|Table) \d+/g) || []).forEach(f => { if (figs[f]) lab.add(f); else flag(x.n, 'picture'); }); x.f = [...lab];
      let src = 0; st = st.filter(l => { if (l.y > 797 || l.y < 52) return false; if (/^\(Source/.test(l.s)) src = 1; const s = src; if (src && /\)$/.test(l.s)) src = 0; return !s; }).filter(l => !/^(\(Source|In the source|Look at)/i.test(l.s) && ![...lab].some(f => figs[f][0] === l.p && l.y + l.dy > figs[f][2] && l.y + l.dy <= figs[f][4] + 1) && !((q.img || {})[l.p] || []).some(b => l.y + l.dy > b[1] && l.y + l.dy < b[3]));
      if (was && was.lost) flag(x.n, 'near');
      const at2 = L.slice(x.i, x.mk + 1).filter(l => !/^[A-E]\s\S/.test(l.s) || l.x < 90); o.m = x.m; if (st.length) { o.s = span(st); if (at0 !== was0 + 1 || (was && was.num !== x.num && !/^[1-7]a$/.test(x.n))) flag(x.n, 'near'); } o.q = span(at2);
      const body = txt.replace(LAB, ''), W = /(^|[.:] )(Which|What is|What are|Select)\b|\bwhich (one|two) of\b/.test(body) && !/^(Explain|Discuss|Outline|Analyse|State|Give|Calculate|Justify|Evaluate|Identify)\b/.test(body), cm = (body.match(/\b(Explain|Discuss|Outline|Analyse|State|Give|Define|Identify|Calculate|Complete|Justify|Evaluate)\b/i) || [])[1];
      if (W || opts.some(l => /^A\s/.test(l.s) && l.x > 90)) { const op = L.slice(x.i + 1, x.e + 1).filter(l => l.x > 92 && !/^Select/.test(l.s) && !MARK.test(l.s)), s = x.o ? op.indexOf(L[x.o]) : op.findIndex(l => /^A\s/.test(l.s)); if (s >= 0) o.o = span(op.slice(s)); }
      if (lab.size) o.f = [...lab].map(f => figs[f].slice(0, 5)); if ([...lab].some(f => figs[f].thin)) flag(x.n, 'picture'); if ([...lab].some(f => /^Fig/.test(f))) o.g = 1;
      o.c = W && o.o ? 'W' : cm ? CMD[cm.toLowerCase()] : 'X'; if (!cm && !W) flag(x.n, 'words'); if (W && !o.o) flag(x.n, 'options'); if (!o.m) o.m = WORTH[o.c][0]; else if (!WORTH[o.c].includes(o.m)) flag(x.n, 'marks');
      const r = A[x.n]; if (r) o.a = span(M.slice(r.a, r.b + 1)); else if (a) flag(x.n, 'scheme'); w.qs[x.n] = o;
    });
    ['B', 'C'].forEach(s => { let c = caseStudy(L, q.img || {}, figs, s, Q); if (q.bk && !(c && c.words > 60)) c = caseStudy(L, q.img || {}, figs, s, Q, q.bk); if (c && c.words > 60) w.cs[s] = c.cs; });
    const marks = Object.values(w.qs).reduce((t, o) => t + (o.gone ? 0 : o.m), 0); Object.keys(w.qs).forEach(n => { const s = +n[0] >= 7 ? 'C' : +n[0] >= 4 ? 'B' : 'A'; if (s !== 'A' && !w.cs[s] && !w.qs[n].f) w.qs[n].nb = 1; });
    /* topics: the question's own words count most, then the answers, then the mark scheme */
    w.hp = {}; const say = (pg, r) => G.linesIn(pg, r || []).map(l => l.s).join(' '); Object.keys(w.qs).forEach(n => { const o = w.qs[n], g = G.guessTopic([[say(q.pages, o.q), 3], [say(q.pages, o.s), o.c === 'J' ? 2.5 : 1], [say(q.pages, o.o), o.c === 'W' ? 1.2 : 0], [a ? say(a.pages, o.a).slice(0, 1400) : '', .35]], paper || 0); w.hp[n] = { u: g.u.length ? g.u : [/^[CIT]$/.test(o.c) ? paper === 2 ? '2.4.2' : '1.3.2' : paper === 2 ? '2.2.5' : '1.2.4'], sure: g.sure, top: g.top }; });
    return { w, Q: Q.length, unsure, marks };
  };
  /* one question again, from a box that was moved by hand: [page, top, bottom] */
  G.sortBox = function (q, box, was) {
    const [p, a, b] = box, L = flat({ [p]: q.pages[p] }, q.size).filter(l => l.y + l.dy > a && l.y + l.dy < b + 2 && !(l.y > 797)), o = Object.assign({}, was, { box: box.slice() }); ['s', 'f', 'o', 'gone'].forEach(k => delete o[k]); if (!L.length) { o.q = [box.slice()]; return o; }
    const i = Math.max(0, L.findIndex(l => LAB.test(l.s) && l.x <= 84)), mk = L.findIndex((l, k) => k >= i && l.c.some(c => MARK.test(c.s) && c.x > 440)), s = L.findIndex(l => /^A\s\S/.test(l.s) && l.x > 92 && L.some(z => /^B\s\S/.test(z.s))), end = mk >= 0 ? mk + 1 : s > i ? s : Math.min(L.length, i + 4), T = L.slice(i, end).filter(l => !/^[A-E]\s\S/.test(l.s) || l.x < 90), txt = T.map(l => l.s).join(' '), cm = (txt.match(/\b(Explain|Discuss|Outline|Analyse|State|Give|Define|Identify|Calculate|Complete|Justify|Evaluate)\b/i) || [])[1];
    if (mk >= 0) o.m = +L[mk].c.find(c => MARK.test(c.s)).s.slice(1, -1); o.q = span(T); if (s >= 0) { const e = L.slice(s).findIndex((l, k) => k > 0 && l.x < 92); o.o = span(L.slice(s, e < 0 ? L.length : s + e)); } o.c = s >= 0 ? 'W' : cm ? CMD[cm.toLowerCase()] : was.c; if (mk < 0 && !WORTH[o.c].includes(o.m)) o.m = WORTH[o.c][0]; return o;
  };
  /* how many questions a mark scheme covers, and where each one sits */
  G.schemeSpans = a => { const M = flat(a.pages, a.size), A = scheme(M), o = {}; Object.keys(A).forEach(n => { o[n] = span(M.slice(A[n].a, A[n].b + 1)); }); return o; };
  /* do this paper and this mark scheme belong together? Counts the names of businesses and people that are in both */
  const DULL = /^(Figure|Table|Option|Section|Question|Pearson|Edexcel|Extract|Source|Answer|Level|Mark|Total|Award|Business|Select|Some|Paper|Theme|Candidates|Students|GCSE|January|February|March|April|June|July|August|September|October|November|December)/;
  function nameSet(T) { const o = new Set(); T.forEach(t => (t.match(/(?<=[a-z,’'] )[A-Z][a-z]{3,}(?: [A-Z][a-z]+)?/g) || []).forEach(x => { if (!DULL.test(x)) o.add(x); })); return o; }
  G.fitScheme = function (q, a) {
    const names = pg => nameSet(Object.values(pg.pages).flat().map(l => l.s)), A = names(a), Q = Array.from(names(q)); return Q.filter(x => A.has(x)).length;
  };
})();
