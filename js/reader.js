/* Reads the words on a PDF page and puts them back into lines. No paper is stored in the game:
   this only works on PDFs that have been added on this device. */
(function () {
  const G = typeof window === 'undefined' ? (globalThis.G = globalThis.G || {}) : (window.G = window.G || {});
  const JUNK = /^(DO|NOT|WRITE|IN|THIS|AREA|DO NOT WRITE.*|\*?[PS]\d{5}A?\d*\*?|Turn over|BLANK PAGE)$/;
  /* tc: what pdf.js found.  view: the page box.  Gives lines from top to bottom, measured from the top left. */
  G.pageLines = function (tc, view) {
    const top = view[3], left = view[0], bits = [];
    tc.items.forEach(i => {
      if (!i.str || !i.str.trim()) return; const m = i.transform;
      if (Math.abs(m[1]) > .01 || Math.abs(m[2]) > .01) return;            /* sideways words in the margin */
      if (/^[.\s_…]{6,}$/.test(i.str)) return;                              /* dotted answer lines */
      bits.push({ s: i.str, x: m[4] - left, y: top - m[5], w: i.width, h: Math.abs(m[3]) || i.height || 10 });
    });
    bits.sort((a, b) => a.y - b.y || a.x - b.x);
    const rows = [];
    bits.forEach(b => { const r = rows.find(q => Math.abs(q.y - b.y) < 3.2); if (r) r.b.push(b); else rows.push({ y: b.y, b: [b] }); });
    rows.sort((a, b) => a.y - b.y);
    return rows.map(r => {
      r.b.sort((a, b) => a.x - b.x); let s = '', end = null, was = 0; const cells = [];
      r.b.forEach(b => {
        const gap = end === null ? 0 : b.x - end;
        if (end === null || gap > 14 || (gap > 3 && was && b.h > was * 1.15)) { cells.push({ x: b.x, s: b.s, r: b.x + b.w }); } else { const c = cells[cells.length - 1]; c.s += (gap > b.h * .16 && !/\s$/.test(c.s) && !/^\s/.test(b.s) ? ' ' : '') + b.s; c.r = b.x + b.w; }
        end = b.x + b.w; was = b.h;
      });
      cells.forEach(c => { c.s = c.s.replace(/\s+/g, ' ').replace(/\.{6,}/g, '').trim(); });
      const ok = cells.filter(c => c.s && !JUNK.test(c.s)); s = ok.map(c => c.s).join('  ');
      return { y: r.y, h: Math.max(...r.b.map(b => b.h)), x: ok.length ? ok[0].x : 0, r: Math.max(0, ...ok.map(c => c.r)), s, c: ok };
    }).filter(l => l.s);
  };
})();

/* Cuts one question, one case study or one part of a mark scheme out of the lines on a page.
   "where" is a list of [page, top, bottom] and never holds any of the paper's words. */
(function () {
  const G = typeof window === 'undefined' ? globalThis.G : window.G;
  const inside = (pages, w) => { const out = []; (w || []).forEach(([p, a, b, x0, x1]) => (pages[p] || []).forEach(l => { if (l.y >= a && l.y <= b) { const c = x0 === undefined ? l.c : l.c.filter(q => q.x >= x0 && q.x < x1); if (c.length) out.push({ p, y: l.y, x: c[0].x, r: c[c.length - 1].r, s: c.map(q => q.s).join(' '), c }); } })); return out; };
  G.linesIn = inside;
  const tidy = s => s.replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim();
  /* lines back into paragraphs: a bigger gap, a new page, a bullet or an option starts a new one */
  const parasAt = L => { const out = []; let last = null; L.forEach(l => { const gap = last && l.p === last.p ? l.y - last.y : 99, fresh = !last || (l.p === last.p ? gap > 18.5 : !/[a-z,]$/.test(last.s)) || /^(Option \d|•)/.test(l.s) || (/^•/.test(last.s) && l.s.length < 3); if (fresh && !(last && last.s === '•')) out.push({ p: l.p, y: l.y, s: l.s }); else out[out.length - 1].s += ' ' + l.s; last = l; }); return out.map(o => Object.assign(o, { s: tidy(o.s.replace(/^•\s*/, '')) })).filter(o => o.s); };
  const paras = L => parasAt(L).map(o => o.s);
  G.parasOf = paras;
  G.sentences = t => (t.match(/[^.!?]+(?:[.!?]+(?=[^\s’'”])[^.!?]*)*[.!?]*[’'”]?\s*/g) || [t]).map(s => s.trim()).filter(Boolean);
  const NOISE = /^(\(Source|\(Sources|© |Source:|Figure \d+:? ?$|Extract [AB]$|c$)/;
  /* a small raised c (as in the start of some surnames) sits on a line of its own: put it back */
  const mc = t => t.replace(/\bM (?=[A-Z][a-z]+’s)/g, 'Mc');
  G.cutCase = (pages, w) => paras(inside(pages, w).filter(l => !NOISE.test(l.s))).map(mc);
  /* the whole case study, in the order it has on the page: headings (h), paragraphs (t), pictures and tables (b) with their captions, sources (s).
     Every line that isn't an instruction ends up somewhere, so nothing is left out.
     cs: t = boxes of text, p = pictures, f = tables and graphs */
  const SKIP = /^(SECTION [A-C]$|Answer ALL|Read the following|Write your answers|Look at (the )?Figure|Pearson Edexcel|Issue \d|P\d{5}|Turn over|\d{1,2}$|c$)/;
  G.cutStory = function (pages, cs) {
    const box = (cs.p || []).map((b, i) => ({ k: 'p', i, b })).concat((cs.f || []).map((b, i) => ({ k: 'f', i, b }))).map(x => Object.assign(x, { p: x.b[0], y: x.b[2], end: x.b[4], c: [] }));
    const body = inside(pages, cs.t).filter(l => !NOISE.test(l.s)), used = new Set(); body.forEach(l => l.c.forEach(c => used.add(c)));
    const out = parasAt(body).map((o, i) => ({ k: 't', i, p: o.p, y: o.y })).concat(box), end = {}; let run = null;
    [].concat(cs.t, cs.p || [], cs.f || []).forEach(b => { end[b[0]] = 0; });
    Object.keys(end).map(Number).sort((a, b) => a - b).forEach(p => (pages[p] || []).forEach(l => {
      l.c.filter(c => used.has(c)).length && (end[p] = Math.max(end[p], l.y));
      const c = l.c.filter(c => !used.has(c) && l.y < 800 && /[A-Za-z]{2}/.test(c.s) && !SKIP.test(c.s) && !box.some(b => b.p === p && l.y > b.b[2] - 3 && l.y < b.b[4] + 3 && c.x > b.b[1] - 8 && c.r < b.b[3] + 8)); if (!c.length) return;
      const s = tidy(mc(c.map(x => x.s).join(' '))), x0 = c[0].x, x1 = c[c.length - 1].r; end[p] = Math.max(end[p], l.y);
      if (run && run.p === p && l.y - run.last < 14) { run.t += ' ' + s; run.last = l.y; return; }
      const at = /adapted/.test(s) ? null : box.filter(b => b.p === p && l.y > b.b[4] - 4 && l.y - b.end < 44 && x0 < b.b[3] + 6 && x1 > b.b[1] - 6).sort((a, b) => b.end - a.end)[0];
      run = null;
      if (at) { const src = /^\(?(Source|©|photo)/i.test(s); at.end = l.y; at.c.push({ t: s, b: src ? 0 : 1 }); if (src) run = Object.assign(at.c[at.c.length - 1], { p, last: l.y }); }
      else { const o = { k: /^\(?(Source|©|photo)/i.test(s) ? 's' : 'h', p, y: l.y, t: s }; out.push(o); if (o.k === 's') { run = o; o.last = l.y; } }
    }));
    box.forEach(b => { end[b.p] = Math.max(end[b.p], b.end, b.b[4]); });
    out.sort((a, b) => a.p - b.p || a.y - b.y);
    return { l: out.map(o => o.k === 't' ? { k: 't', i: o.i } : o.b ? { k: o.k, i: o.i, c: o.c.map(c => ({ t: c.t, b: c.b })) } : { k: o.k, t: o.t }), pg: Object.keys(end).map(Number).sort((a, b) => a - b).map(p => [p, Math.round(Math.min(800, end[p] + 14))]) };
  };
  G.cutQuestion = function (pages, q) {
    const out = { stem: paras(inside(pages, q.s)).map(s => s.replace(/^[1-9]\s+(?=[A-Z])/, '')) };
    const L = inside(pages, q.q).map(l => Object.assign({}, l, { s: l.c.filter(c => !/^\(\d{1,2}\)$/.test(c.s)).map(c => c.s).join(' ') })).filter(l => l.s && !/^Select (one|two) answers?[.:]?$/.test(l.s));
    out.q = tidy(L.map(l => l.s).join(' ')).replace(/^(\d\s+)?\([a-h]\)\s*/, '');
    if (q.o) { out.opts = []; inside(pages, q.o).forEach(l => { const m = l.s.match(/^([A-E])\s+(.*)$/); if (m) out.opts.push(tidy(m[2])); else if (out.opts.length && !/^Select/.test(l.s)) out.opts[out.opts.length - 1] = tidy(out.opts[out.opts.length - 1] + ' ' + l.s); }); }
    return out;
  };
  const num = s => { const m = String(s).replace(/[−–]/g, '-').match(/-?\d[\d ,]*(?:\.\d+)?/); return m ? Math.abs(parseFloat(m[0].replace(/[ ,]/g, ''))) : null; };
  G.numIn = num;
  /* the mark scheme: words for reading, plus the letter or number where there is only one right answer */
  G.cutScheme = function (pages, q, kind) {
    const L = inside(pages, q.a).filter(l => !/Pearson Edexcel Level 1|© Pearson/.test(l.s)).map(l => Object.assign({}, l, { c: l.c.filter(c => !/^(\(\d{1,2}\)|AO\d.*|Mark|Question|number|Answer|Additional guidance|Additional guidance Mark|Indicative content|Justify|Evaluate|Analyse|Discuss|= ?\d)$/i.test(c.s)) }))
      .map(l => Object.assign(l, { s: l.c.map(c => c.s).join('  ').replace(/^\d\s?\(\s?[a-h]\s?\)(\((i|ii)\))?\s*/, '').replace(/\s*\(\d{1,2}\)\s*$/, m => /\(1\)/.test(m) ? ' (1)' : '').replace(/\s*AO\d[ab]?\s?=?\s?\d?\s*$/, '').replace(/\s*\(AO\d[ab]?\)/g, '') })).filter(l => l.s.trim());
    const cut = L.findIndex(l => /^Level(\s|$)/.test(l.s)), body = cut < 0 ? L : L.slice(0, cut), all = body.map(l => l.s).join(' ');
    const out = { text: paras(body.map(l => Object.assign({}, l, { s: l.s.replace(/\s+/g, ' ') }))) };
    if (kind === 'mc') { const t = all.split(/[A-E] is not correct/)[0], m = t.match(/(?:^|[\s(])([A-E])\s*[–-]\s/g) || (t.match(/^\s*[A-E](\s*,\s*[A-E])*\b/) || [''])[0].match(/[A-E]/g) || []; out.ans = Array.from(new Set(m.map(x => x.replace(/[^A-E]/g, '')))); }
    if (kind === 'num') { const m = all.match(/Answer:\s*([^()]*)/); const e = m ? null : (all.match(/=\s*[£$]?\s*\d[\d ,]*(?:\.\d+)?/g) || []).pop(); if (m) out.ans = num(m[1]); else if (e) out.ans = num(e); }
    if (kind === 'num' || kind === 'two') {
      /* sums sit in one column and notes to the examiner in another, so read one column at a time */
      const note = [].concat(...body.map(l => l.c)).find(c => /^(Award full|Do not accept)/.test(c.s)), edge = note ? note.x - 4 : 1e9, side = [], sums = [];
      body.forEach(l => { let a = l.c.filter(c => c.x < edge).map(c => c.s).join(' ').replace(/^\d\s?\(\s?[a-h]\s?\)\s*/, '').trim(), b = l.c.filter(c => c.x >= edge).map(c => c.s).join(' ').replace(/\s*\(2\)\s*$/, '').replace(/\s*\bAO\d[ab]?\b/g, '').trim(), p = sums[sums.length - 1] || ''; if (/ answer without$/.test(a) || / answer without /.test(a)) { a = a.replace(/ answer without/, ''); side.push('answer without'); } if (b && !side.includes(b)) side.push(b); if (!a || (/^Answer/.test(a) && sums.some(x => /^Answer/.test(x)))) return; if (p && (/[x×÷+–−-]$/.test(p) || (p.match(/\(/g) || []).length > (p.match(/\)/g) || []).length || /^[x×÷+–−-]\s/.test(a))) sums[sums.length - 1] += ' ' + a; else sums.push(a); });
      out.text = sums.concat(side.length ? side.join(' ') : []).map(tidy);
    }
    if (kind === 'two') out.ans = body.map(l => l.s.match(/^\s*(\d[\d ,]*)(\s|$)/)).filter(Boolean).map(m => num(m[1]));
    return out;
  };
})();
