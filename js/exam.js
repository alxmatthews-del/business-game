/* Past Papers: whole exam papers that look and work like the real thing.
   While you answer there are no colours, characters, sounds or hints. Marking comes at the end.
   Real pages are drawn from the PDFs on this device. The save keeps question numbers, marks and what YOU wrote:
   never any words from a paper. */
(function () {
  const G = window.G, { h, $, $$, T, esc } = G, P = G.papers, app = document.getElementById('app');
  const S = () => { const p = G.S.past = G.S.past || {}; p.sits = p.sits || {}; p.log = p.log || []; return p; };
  const secOf = n => +n[0] >= 7 ? 'C' : +n[0] >= 4 ? 'B' : 'A', isMock = p => !!(G.MOCKP && G.MOCKP[p]), src = p => isMock(p) ? G.MOCKP[p] : G.PWHERE[p];
  const name = p => isMock(p) ? src(p).name : P.name(p), qid = (p, n) => isMock(p) ? `m:${p}-${n}` : `r:${p}:${n}`, lab = n => `${n[0]}(${n.slice(1)})`;
  const list = (p, sec) => Object.keys(src(p).qs).filter(n => sec.includes(secOf(n))), sum = a => a.reduce((x, y) => x + y, 0), marks = (p, sec) => sum(list(p, sec).map(n => src(p).qs[n].m));
  /* the real exam gives 105 minutes for 90 marks */
  const mins = m => Math.round(m * 105 / 90), hm = m => m >= 60 ? `${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''}${m % 60 ? ` ${m % 60} minutes` : ''}` : `${m} minute${m === 1 ? '' : 's'}`;
  const open = (p, sec) => list(p, sec).every(n => !src(p).qs[n].nb), secName = s => s === 'ABC' ? 'The whole paper' : `Section ${s}`;
  const sit = () => S().sits[S().cur], cache = {}, q = n => { const id = qid(sit().p, n); return cache[id] || (cache[id] = G.question(id, 0)); };
  G.exam = { secOf, list, marks, mins, name, open };

  /* which questions share a page. A case study comes first in Sections B and C, as in the real exam */
  const book = (p, s) => { const c = src(p).cs[s], o = new Set(); if (c) [].concat(c.t || [], c.p || [], c.f || []).forEach(b => o.add(b[0])); return Array.from(o).sort((a, b) => a - b); };
  function screens(p, sec) {
    const out = [], bk = isMock(p) ? [] : ['B', 'C'].flatMap(s => book(p, s));
    sec.split('').forEach(s => {
      if (s !== 'A' && src(p).cs[s]) out.push({ cs: s });
      if (isMock(p)) return src(p).pages.filter(g => secOf(g[0]) === s).forEach(g => out.push({ n: g, p: [] }));
      let last = null; list(p, s).forEach(n => { const w = src(p).qs[n], at = w.q[0][0], pg = [].concat(w.s || [], w.f || [], w.q, w.o || []).map(b => b[0]).filter(x => !bk.includes(x)); if (!last || last.at !== at) out.push(last = { at, n: [], p: [] }); last.n.push(n); pg.forEach(x => last.p.includes(x) || last.p.push(x)); last.p.sort((a, b) => a - b); });
    });
    return out;
  }
  G.exam.screens = screens;

  /* ---------------- choosing a paper (this part still looks like the game) ---------------- */
  G.pastPapers = async function () {
    leave(); G.ui.stop(); await P.load();
    if (P.stale) { G.ui.sheet('Past papers', '<p class="say">The game has been updated, so it’s sorting your papers again. It only does this once. It can take up to a minute.</p><p class="job pt" aria-live="polite"></p>'); await P.tidy((i, n) => { const e = $('.pt', app); if (e) e.textContent = `Paper ${i + 1} of ${n}`; }); }
    const real = P.order().filter(P.has).reverse(), s = S().sits[S().cur], go = s && ready(s), mock = Object.keys(G.MOCKP || {});
    const line = p => { const l = S().log.filter(x => x.p === p).pop(); return `<button type="button" class="nbtn" data-p="${p}"><span>${name(p)}<br><small>${l ? `Last time: ${l.got} of ${l.max} marks, ${secName(l.sec).toLowerCase().replace('section', 'Section').replace(/ ([abc])$/, x => x.toUpperCase())}` : isMock(p) ? src(p).about : `${marks(p, 'ABC')} marks. ${/2$/.test(p) ? 'Theme 2' : 'Theme 1'}`}</small></span></button>`; };
    G.ui.sheet('Past papers', `<p class="job">These look like the real exam. There are no hints. You mark your answers at the end.</p>` + (go ? `<button type="button" class="btn main xtr" data-a="on">Carry on<small>${name(s.p)}, ${secName(s.sec).toLowerCase().replace('section', 'Section').replace(/ ([abc])$/, x => x.toUpperCase())}${s.ph === 'mark' ? ': marking' : ''}</small></button>` : '')
      + (real.length ? `<div class="tcard"><div class="h"><b>Real papers</b></div>${real.map(line).join('')}</div>` : '')
      + `<div class="tcard"><div class="h"><b>Practice paper, written for this game</b></div>${mock.map(line).join('')}</div>`
      + `<div class="tcard"><div class="h"><b>My papers</b></div><p class="job">${real.length ? `${real.length} paper${real.length === 1 ? '' : 's'} added.` : 'Add your PDFs, and the real papers will show here.'}</p><button type="button" class="btn" data-a="add">${real.length ? 'See my papers' : 'Add my papers'}</button></div>`);
    $('[data-a=add]', app).onclick = () => P.page(G.pastPapers); if (go) $('[data-a=on]', app).onclick = view; $$('[data-p]', app).forEach(b => b.onclick = () => { G.snd('tick'); choose(b.dataset.p); });
  };
  const ready = s => isMock(s.p) || P.has(s.p);
  function choose(p) {
    const secs = ['ABC', 'A', 'B', 'C'].filter(s => open(p, s)), row = s => { const m = marks(p, s), o = S().sits[p + '.' + s], l = S().log.filter(x => x.p === p && x.sec === s).pop(); return `<button type="button" class="nbtn" data-s="${s}"><span>${secName(s)}<br><small>${m} marks. About ${hm(mins(m))}.${s === 'A' ? ' No case study.' : s === 'ABC' ? '' : ' One case study.'}</small></span>${o && o.ph !== 'done' ? '<span class="d" style="background:#B65F00">Carry on</span>' : l ? `<span class="d">${l.got} of ${l.max}</span>` : ''}</button>`; };
    G.ui.sheet(name(p), `<div class="tcard"><div class="h"><b>How much do you want to do?</b></div>${secs.map(row).join('')}</div>${secs.length < 4 ? '<p class="job">The case study booklet for this paper isn’t free to download, so only Section A is here.</p>' : ''}<div class="setcol">${G.ui.sw('timer', S().timer, 'Show a timer')}${G.ui.sw('paper', S().paper, 'I’ll write on paper')}<p class="job">You can change these later.</p></div>`, G.pastPapers);
    $$('[data-sw]', app).forEach(b => G.ui.flip(b, v => { S()[b.dataset.sw] = v ? 1 : 0; }));
    $$('[data-s]', app).forEach(b => b.onclick = () => { const k = p + '.' + b.dataset.s, o = S().sits[k]; if (o && o.ph === 'done') return again(p, b.dataset.s, k); if (!o) fresh(p, b.dataset.s, k); S().cur = k; G.save(); view(); });
  }
  function fresh(p, sec, k) { S().sits[k] = { p, sec, id: Date.now(), at: 0, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: S().timer ? 1 : 0, paper: S().paper ? 1 : 0, ph: 'do' }; const done = Object.keys(S().sits).filter(x => S().sits[x].ph === 'done').sort((a, b) => S().sits[a].id - S().sits[b].id); done.slice(0, Math.max(0, done.length - 4)).forEach(x => delete S().sits[x]); }
  function again(p, sec, k) { G.ui.sheet(`${name(p)}, ${secName(sec).replace('The', 'the')}`, `<p class="say">You’ve finished this one.</p><button type="button" class="btn main xtr" data-a="look">See my marks</button><button type="button" class="btn xtr" data-a="new">Start it again</button><p class="job">Starting again clears what you wrote. Your old mark is kept.</p>`, () => choose(p)); $('[data-a=look]', app).onclick = () => { S().cur = k; view(); }; $('[data-a=new]', app).onclick = () => { fresh(p, sec, k); S().cur = k; G.save(); view(); }; }

  /* ---------------- the exam ---------------- */
  let clock = null, saving = null;
  const leave = () => { clearInterval(clock); clock = null; G.hush(false); };
  const keep = now => { clearTimeout(saving); if (now) G.save(); else saving = setTimeout(G.save, 350); };
  const has = (s, n) => { const a = s.a[n]; return s.pap[n] === 2 || (Array.isArray(a) ? a.some(x => String(x).trim()) : !!(a && a.trim())); };
  const view = () => { const s = sit(); if (!s || !ready(s)) return G.pastPapers(); G.ui.stop(); if (s.ph === 'done') return result(); if (s.ph === 'mark') return markView(); doView(); };
  G.examView = view;
  const left = s => mins(marks(s.p, s.sec)) * 60 - s.used, two = n => String(n).padStart(2, '0'), clockTxt = x => `${x < 0 ? '+' : ''}${Math.floor(Math.abs(x) / 60)}:${two(Math.abs(x) % 60)}`;
  const paint = () => { const s = sit(), e = $('.xtime', app); if (!e) return; const l = left(s); e.hidden = !s.timer; e.innerHTML = `<b>${clockTxt(l)}</b>${l < 0 ? 'over' : 'left'}`; };
  function run() { clearInterval(clock); let n = 0; clock = setInterval(() => { const s = sit(); if (!s || s.ph !== 'do' || !$('.xm.do', app)) { clearInterval(clock); clock = null; return; } if (document.hidden) return; s.used++; paint(); if (++n % 10 === 0) G.save(); }, 1000); }
  const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), mk = m => `<b class="xmk1">(${m} mark${m === 1 ? '' : 's'})</b>`;

  /* pages from the PDF, kept for a moment so going back is instant */
  const pics = new Map();
  async function page(p, n) { const k = p + ':' + n; if (pics.has(k)) return pics.get(k); const c = await P.draw(await P.doc(src(p).q), n, 2.2), u = c.toDataURL('image/png'); c.width = c.height = 0; pics.set(k, u); if (pics.size > 7) pics.delete(pics.keys().next().value); return u; }
  /* on a narrow screen the empty answer lines are cut off the bottom, so the place to type is close by. A tap shows the whole page */
  const bottom = (p, n) => { const y = Object.values(src(p).qs).flatMap(w => [].concat(w.s || [], w.q, w.o || []).filter(b => b[0] === n).map(b => b[2]).concat((w.f || []).filter(b => b[0] === n).map(b => b[4]))); return y.length ? Math.min(842, Math.max(...y) + 34) : 842; };
  function fill(box, p, nums, cut, done) { let left = nums.length; nums.forEach(n => { const b = h(`<button type="button" class="xpg" data-zoom="1" aria-label="Page ${n} of the paper. Tap to make it bigger"><span class="xim" style="--b:${cut ? bottom(p, n) : 842}"><img alt="Page ${n} of the paper"></span><small>Opening the page…</small></button>`); box.appendChild(b); page(p, n).then(u => { $('img', b).src = u; $('small', b).textContent = 'Tap the page to make it bigger'; b.onclick = () => zoom(u); if (!--left && done) requestAnimationFrame(done); }).catch(() => { $('small', b).textContent = 'This page didn’t open. Close the game and open it again. Your answers are saved.'; }); }); }
  const zoom = u => { const v = h(`<div class="zoomv wh" role="dialog" aria-label="Bigger page"><div class="zoomin"><img src="${u}" alt="The page, bigger"></div><button type="button" class="xb main">Close</button></div>`); document.body.appendChild(v); $('.xb', v).onclick = () => v.remove(); $('.xb', v).focus(); };

  /* on a big screen, a picture that is already on the page beside you isn’t shown twice (class pf) */
  const figs = (x, n, pg) => (x.html && !x.inBook ? `<div class="xfg">${x.html(0)}</div>` : '') + x.figs.map((f, i) => `<button type="button" class="xfg ph ${pg && pg.includes(((src(sit().p).qs[n].f || [])[i] || [])[0]) ? 'pf' : ''}" data-big="1" aria-label="Make it bigger"><img src="${f.d}" alt="A graph or table from the paper"></button>`).join('');
  const stemOf = x => x.stem.map(s => `<p>${bold(s)}</p>`).join(''), wordsOf = x => G.qParts.splitQ(x.q).map(bold).join('<br>');
  function ans(s, n, x) {
    if (x.kind === 'mc') return `<div class="xops">${x.pick > 1 ? `<p>Choose <b>${x.pick}</b> answers.</p>` : ''}${x.opts.map((o, i) => { const l = 'ABCDE'[i], on = (s.a[n] || []).includes(l); return `<button type="button" class="xo" data-l="${l}" aria-pressed="${on}"><i></i><b>${l}</b><span>${bold(o)}</span></button>`; }).join('')}</div>`;
    if (x.kind === 'num' || x.kind === 'two') { const b = (i, t) => `<label class="xnum"><span>${t}</span>${x.pre ? `<b>${x.pre}</b>` : ''}<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${t}">${x.unit ? `<b>${esc(x.unit)}</b>` : ''}</label>`; return (x.kind === 'num' ? `<label class="xwl">Working<textarea class="xta w" rows="4" aria-label="Working"></textarea></label>` : '') + (x.kind === 'two' ? b(0, '(i)') + b(1, '(ii)') : b(0, 'Answer')); }
    if (s.pap[n]) return `<button type="button" class="xo pap" data-a="tick" aria-pressed="${s.pap[n] === 2}"><i></i><span>I’ve written this one on paper</span></button>`;
    return `<textarea class="xta" rows="${{ 1: 2, 2: 4, 3: 6, 6: 11, 9: 15, 12: 18 }[x.m] || 6}" aria-label="My answer to ${lab(n)}"></textarea>`;
  }
  const question = (s, n, first, pg) => { const x = q(n); if (x.kind === 'write' && s.paper && s.pap[n] === undefined && !s.a[n]) s.pap[n] = 1; return `<section class="xq" data-n="${n}"><div class="xqn">${first ? `<b>${n[0]}</b>` : ''}<b>(${n.slice(1)})</b></div><div class="xqb">${stemOf(x)}${figs(x, n, pg)}<p class="xqw">${x.odd ? '<span class="xodd"></span>' : wordsOf(x)} ${mk(x.m)}</p><div class="xan">${ans(s, n, x)}</div><div class="xtl"><button type="button" class="xb sm" data-a="flag" aria-pressed="${!!s.flag[n]}">${s.flag[n] ? '⚑ Flagged' : '⚐ Flag'}</button>${x.kind === 'write' ? `<button type="button" class="xb sm" data-a="way">${s.pap[n] ? 'Type it' : 'Write on paper'}</button>` : ''}</div></div></section>`; };
  function wire(s, el, pg) {
    const n = el.dataset.n, x = q(n), grow = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 4, t._min || (t._min = t.offsetHeight)) + 'px'; };
    const redo = () => { const f = h(question(s, n, !!$('.xqn b + b', el), pg)); el.replaceWith(f); wire(s, f, pg); keep(1); };
    if (x.odd && !isMock(s.p)) P.crop(s.p, n).then(L => { const d = $('.xodd', el); if (d) L.forEach(c => { c.style.width = '100%'; d.appendChild(c); }); }).catch(() => 0);
    $$('.xo[data-l]', el).forEach(b => b.onclick = () => { const a = s.a[n] = s.a[n] || [], i = a.indexOf(b.dataset.l); if (i >= 0) a.splice(i, 1); else { a.push(b.dataset.l); if (a.length > x.pick) a.shift(); } $$('.xo[data-l]', el).forEach(c => c.setAttribute('aria-pressed', a.includes(c.dataset.l))); keep(1); });
    $$('input', el).forEach(i => { i.value = (s.a[n] || [])[i.dataset.i] || ''; i.oninput = () => { const a = s.a[n] = s.a[n] || (x.kind === 'two' ? ['', ''] : ['']); a[i.dataset.i] = i.value; keep(); }; });
    const w = $('.xta.w', el), t = $('.xta:not(.w)', el); if (w) { w.value = s.w[n] || ''; w.oninput = () => { s.w[n] = w.value; keep(); grow(w); }; if (w.value) grow(w); } if (t) { t.value = typeof s.a[n] === 'string' ? s.a[n] : ''; t.oninput = () => { s.a[n] = t.value; keep(); grow(t); }; if (t.value) grow(t); }
    const k = $('[data-a=tick]', el); if (k) k.onclick = () => { s.pap[n] = s.pap[n] === 2 ? 1 : 2; k.setAttribute('aria-pressed', s.pap[n] === 2); keep(1); };
    const y = $('[data-a=way]', el); if (y) y.onclick = () => { s.pap[n] = s.pap[n] ? 0 : 1; redo(); };
    $('[data-a=flag]', el).onclick = e => { s.flag[n] = s.flag[n] ? 0 : 1; const b = e.currentTarget; b.setAttribute('aria-pressed', !!s.flag[n]); b.textContent = s.flag[n] ? '⚑ Flagged' : '⚐ Flag'; keep(1); };
    $$('[data-big]', el).forEach(b => b.onclick = () => zoom($('img', b).src));
  }
  /* the case study: the real pages, or the same words in big text */
  const story = (p, sec) => isMock(p) ? G.book.story(p + sec) : G.book.real(p, sec);
  function bookIn(box, s, sec, done) {
    const cs = story(s.p, sec), mock = isMock(s.p), big = mock || (S().big && !cs.bad), text = () => { const b = $('.xbk', box); b.innerHTML = (mock ? `<h2>Extract ${sec === 'B' ? 'A' : 'B'}: ${esc(cs.title)}</h2>` : '') + G.book.html(cs, { exam: 1 }); $$('[data-zoom]', b).forEach(x => { x.onclick = () => zoom($('img', x).src); }); };
    box.innerHTML = (mock ? '' : `<div class="xsg" role="group" aria-label="How to show it"><button type="button" class="xb sm" data-v="0" aria-pressed="${!big}">Real page</button><button type="button" class="xb sm" data-v="1" aria-pressed="${!!big}">Big text</button></div>`) + `<div class="${big ? 'xbk' : 'xps'}"></div>`;
    if (big) { text(); if (done) done(); } else fill($('.xps', box), s.p, book(s.p, sec), 0, done);
    $$('[data-v]', box).forEach(b => b.onclick = () => { S().big = +b.dataset.v; keep(1); bookIn(box, s, sec); });
  }
  /* on a phone the booklet covers the page, so the question sits on top of it in a plain bar */
  const strip = (ns, all) => ns.map(n => { const x = q(n); return `<div class="xkl">${all ? x.stem.map(t => `<p>${esc(x.real ? t : G.plain(t))}</p>`).join('') : ''}<p class="${all ? '' : 'cl'}"><b>${lab(n)}</b> ${esc(x.real ? x.q : G.plain(x.q))} <b>(${x.m})</b></p>${all && x.opts ? `<ul>${x.opts.map((o, i) => `<li><b>${'ABCDE'[i]}</b> ${esc(o)}</li>`).join('')}</ul>` : ''}</div>`; }).join('');
  function doView(jump) {
    const s = sit(), L = screens(s.p, s.sec), i = s.at = Math.max(0, Math.min(L.length - 1, s.at)), c = L[i], sec = c.cs || secOf(c.n[0]), hasBook = !c.cs && sec !== 'A' && src(s.p).cs[sec], pgs = !c.cs && c.p.length, prev = i ? L[i - 1] : null, newSec = !prev || (prev.cs || secOf(prev.n[0])) !== sec; G.hush(true); G.unpop();
    app.innerHTML = `<div class="scr xm do"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>${name(s.p)}</b><span>Section ${sec}</span></div><span class="xtime" role="timer"></span>${hasBook ? '<button type="button" class="xb sm" data-a="book" aria-expanded="false">Case study</button>' : ''}<button type="button" class="xb sm" data-a="all">Questions</button></header>`
      + `<main class="xbody ${pgs ? 'pg' : ''}"><div class="xside" ${pgs ? '' : 'hidden'}>${pgs ? `<button type="button" class="xb sm hidep">${S().nopage ? 'Show the real page' : 'Hide the real page'}</button><div class="xps" ${S().nopage ? 'hidden' : ''}></div>` : ''}</div><div class="xbook" hidden></div><div class="xans">${newSec ? `<div class="xsec"><h1>Section ${sec}</h1><p>${c.cs ? `Read this first. Then answer ${sec === 'B' ? 'Questions 4, 5 and 6' : 'Question 7'}. You can open it again at any time.` : 'Answer every question.'}</p><p>${marks(s.p, sec)} marks. Spend about ${hm(mins(marks(s.p, sec)))} on it.</p></div>` : ''}${c.cs ? '<div class="xcs"></div>' : c.n.map((n, k) => question(s, n, !k || c.n[k - 1][0] !== n[0], c.p)).join('')}</div></main>`
      + `<footer class="xfoot"><button type="button" class="xb" data-a="p" ${i ? '' : 'disabled'}>Back</button><span>Page ${i + 1} of ${L.length}</span><button type="button" class="xb main" data-a="n">${i === L.length - 1 ? 'Finish' : 'Next'}</button></footer></div>`;
    const wide = matchMedia('(min-width:900px)').matches; if (pgs && (wide || !S().nopage)) fill($('.xps', app), s.p, c.p, 1); if (c.cs) bookIn($('.xcs', app), s, sec); $$('.xq', app).forEach(e => wire(s, e, c.p));
    const hp = $('.hidep', app); if (hp) hp.onclick = () => { S().nopage = S().nopage ? 0 : 1; const b = $('.xps', app); b.hidden = !!S().nopage; if (!b.hidden && !b.children.length) fill(b, s.p, c.p, 1); hp.textContent = b.hidden ? 'Show the real page' : 'Hide the real page'; keep(1); };
    const go = d => { s.at = i + d; keep(1); doView(); };
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=p]', app).onclick = () => go(-1); $('[data-a=n]', app).onclick = () => i === L.length - 1 ? finishAsk() : go(1); $('[data-a=all]', app).onclick = () => map();
    const bb = $('[data-a=book]', app);
    if (bb) {
      const box = $('.xbook', app), main = $('.xbody', app); box.innerHTML = '<div class="xkq"><div class="xkt"></div><button type="button" class="xb sm" aria-expanded="false">Show all</button></div><div class="xbin"></div>';
      const all = on => { $('.xkt', box).innerHTML = strip(c.n, on); const b = $('.xkq .xb', box); b.textContent = on ? 'Show less' : 'Show all'; b.setAttribute('aria-expanded', on); b.onclick = () => all(!on); }; all(false);
      /* the same place next time, even on another question or after closing the game */
      const place = () => { box.scrollTop = ((s.bk || {})[sec] || 0) * box.scrollHeight; }, mark = () => { if (!box.hidden && box.scrollHeight) { (s.bk = s.bk || {})[sec] = +(box.scrollTop / box.scrollHeight).toFixed(4); keep(); } };
      let wait = null, was = 0; box.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(mark, 160); });
      bb.onclick = () => {
        const on = box.hidden; if (!on) { clearTimeout(wait); mark(); } else was = main.scrollTop;
        box.hidden = !on; main.classList.toggle('withbk', on); main.scrollTop = on ? 0 : was; bb.setAttribute('aria-expanded', on); bb.textContent = on ? 'Close case study' : 'Case study';
        if (on) { const inn = $('.xbin', box); if (!inn.children.length) bookIn(inn, s, sec, place); else place(); }
      };
    }
    if (jump) { const e = $(`.xq[data-n="${jump}"]`, app); if (e) e.scrollIntoView(); }
    paint(); run(); const nx = L[i + 1]; if (nx && nx.p && nx.p.length && (wide || !S().nopage) && !isMock(s.p)) setTimeout(() => page(s.p, nx.p[0]).catch(() => 0), 900);
  }
  const over = html => { const v = h(`<div class="xover" role="dialog"><div class="xcard">${html}</div></div>`); $('.xm', app).appendChild(v); return v; };
  function map() {
    const s = sit(), L = screens(s.p, s.sec), v = over(`<div class="xh"><h1>Questions</h1><button type="button" class="xb sm" data-a="c">Close</button></div>${s.sec.split('').map(sec => `<h2>Section ${sec}</h2><div class="xgrid">${list(s.p, sec).map(n => `<button type="button" class="xb sm" data-g="${n}"><b>${s.flag[n] ? '⚑ ' : ''}${lab(n)}</b><small>${has(s, n) ? 'Done' : 'Empty'}</small></button>`).join('')}</div>`).join('')}<div class="xrow"><button type="button" class="xb" data-a="t">${s.timer ? 'Hide the timer' : 'Show a timer'}</button><button type="button" class="xb main" data-a="f">Finish and mark</button></div>`);
    $('[data-a=c]', v).onclick = () => v.remove(); $('[data-a=t]', v).onclick = () => { s.timer = s.timer ? 0 : 1; keep(1); paint(); v.remove(); }; $('[data-a=f]', v).onclick = () => { v.remove(); finishAsk(); };
    $$('[data-g]', v).forEach(b => b.onclick = () => { s.at = L.findIndex(c => c.n && c.n.includes(b.dataset.g)); keep(1); doView(b.dataset.g); }); $('[data-a=c]', v).focus();
  }
  function finishAsk() {
    const s = sit(), all = list(s.p, s.sec), empty = all.filter(n => !has(s, n)), flag = all.filter(n => s.flag[n]);
    const v = over(`<h1>Finish?</h1><p>${empty.length ? `<b>Not answered:</b> ${empty.map(lab).join(', ')}. Never leave a blank. One point can get you a mark.` : 'You’ve answered every question.'}</p>${flag.length ? `<p><b>Flagged:</b> ${flag.map(lab).join(', ')}.</p>` : ''}<p>Next, you mark it. You can’t change your answers after that.</p><div class="xrow"><button type="button" class="xb" data-a="c">Go back and check</button><button type="button" class="xb main" data-a="f">Finish and mark</button></div>`);
    $('[data-a=c]', v).onclick = () => { v.remove(); if (empty.length || flag.length) map(); }; $('[data-a=f]', v).onclick = () => { s.ph = 'mark'; s.mi = 0; s.mk = {}; s.tk = {}; s.own = {}; all.forEach(n => { auto(s, n); }); keep(1); leave(); view(); };
  }

  /* ---------------- marking ---------------- */
  const auto = (s, n) => { const x = q(n), a = s.a[n]; if (x.kind === 'mc') s.mk[n] = (a || []).filter(l => x.ans.includes(l)).length; else if (x.kind === 'two') s.mk[n] = x.ans.filter((v, i) => G.numRight(G.parseNum((a || [])[i] || ''), v, x)).length; else if (x.kind === 'num') s.mk[n] = G.numRight(G.parseNum((a || [])[0] || ''), x.ans, x) ? x.m : 0; else s.mk[n] = 0; };
  const right = x => { const f = v => (v < 0 ? '−' : '') + (x.pre || '') + (x.dp || (x.pre && !Number.isInteger(v)) ? Math.abs(v).toFixed(2) : G.num(Math.abs(v))) + (x.unit ? (x.unit === '%' ? '%' : ' ' + x.unit) : ''); return x.kind === 'mc' ? x.ans.map(l => `<p><b>${l}</b> ${bold(x.opts['ABCDE'.indexOf(l)])}</p>`).join('') : [].concat(x.ans).map((v, i) => `<p>${x.kind === 'two' ? `<b>${['(i)', '(ii)'][i]}</b> ` : ''}${esc(f(v))}</p>`).join(''); };
  const mine = (s, n, x) => { const a = s.a[n]; if (s.pap[n]) return `<p>${s.pap[n] === 2 ? 'Your answer is on paper. Look at it now.' : 'You didn’t tick that you’d written this one on paper.'}</p>`; if (!has(s, n)) return '<p>You left this one blank.</p>'; if (x.kind === 'mc') return a.map(l => `<p><b>${l}</b> ${bold(x.opts['ABCDE'.indexOf(l)])}</p>`).join(''); if (Array.isArray(a)) return a.map((v, i) => `<p>${x.kind === 'two' ? `<b>${['(i)', '(ii)'][i]}</b> ` : ''}${(x.pre || '') + esc(v || 'blank')}</p>`).join('') + (s.w[n] ? `<p><b>Working:</b> ${esc(s.w[n])}</p>` : ''); return a.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join(''); };
  const FULL = { D: 'Discuss', A: 'Analyse', J: 'Justify', E: 'Evaluate' };
  function markView() {
    const s = sit(), L = list(s.p, s.sec), i = s.mi = Math.max(0, Math.min(L.length - 1, s.mi || 0)), n = L[i], x = q(n), self = x.kind === 'write', tk = s.tk[n] = s.tk[n] || [], blank = !has(s, n) && s.pap[n] !== 1; G.hush(false);
    const steps = self && (x.m <= 3 ? G.STEP[x.c] || G.STEP.X : G.TICK[FULL[x.c]]), missW = x.kind === 'num' && s.mk[n] < x.m;
    app.innerHTML = `<div class="scr xm mkg"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>Marking ${name(s.p)}</b><span>Question ${i + 1} of ${L.length}</span></div><span class="xtot"></span></header><main class="xbody one"><div class="xans"><section class="xq"><div class="xqn"><b>${n[0]}</b><b>(${n.slice(1)})</b></div><div class="xqb">${figs(x)}<p class="xqw">${x.odd ? 'Look at this one in your paper.' : wordsOf(x)} ${mk(x.m)}</p></div></section>`
      + `<div class="cmp"><div class="xbox"><h2>Your answer</h2>${mine(s, n, x)}</div><div class="xbox sch"><h2>${self ? (x.real ? 'Mark scheme' : 'What gets the marks') : 'The right answer'}</h2>${self ? G.schemeHTML(x) : right(x) + (x.work && x.work.length ? x.work.map(w => `<p><b>${T(w[0])}</b><br>${T(w[1])}</p>`).join('') : x.why ? x.opts.map((o, k) => !x.ans.includes('ABCDE'[k]) && (s.a[n] || []).includes('ABCDE'[k]) && x.why[k] ? `<p>Not ${'ABCDE'[k]}: ${T(x.why[k])}</p>` : '').join('') : '')}${x.real && P.files[src(s.p).a] ? '<button type="button" class="xb sm" data-a="ms">See the real mark scheme page</button>' : ''}</div></div>`
      + (self && !blank ? `<div class="xbox"><h2>${x.m <= 3 ? 'Tick each mark your answer gets' : 'What does your answer have? Tick each one that’s true.'}</h2>${self && x.real && x.m <= 3 && x.m > 1 ? '<p>Your answer only needs to be like <b>one</b> of the answers in the mark scheme.</p>' : ''}<div class="xtk">${steps.map((t, k) => `<button type="button" class="xo" data-k="${k}" aria-pressed="${tk.includes(k)}"><i></i>${x.m <= 3 && steps.length > 1 ? `<b>Mark ${k + 1}</b>` : ''}<span>${T(t)}</span></button>`).join('')}</div>${x.m > 3 ? '<p class="xsg2"></p><div class="pick"><button type="button" class="xb" data-d="-1" aria-label="One mark less">−</button><b class="mkv"></b><button type="button" class="xb" data-d="1" aria-label="One mark more">+</button></div>' : ''}</div>` : missW && !blank ? `<div class="xbox"><h2>Did your working show the right sum?</h2><div class="xtk"><button type="button" class="xo" data-k="0" aria-pressed="${tk.includes(0)}"><i></i><span>Yes, so I get 1 mark</span></button></div></div>` : '')
      + (s.mk[n] < x.m || self ? `<div class="xbox"><h2>How people lose marks on this kind of question</h2><p>${T(G.LOSE[x.c] || (x.kind === 'mc' ? 'Choosing too quickly. Read **every** answer, then cross out the wrong ones.' : ''))}</p></div>` : '')
      + `</div></main><footer class="xfoot"><button type="button" class="xb" data-a="p" ${i ? '' : 'disabled'}>Back</button><span class="xgot"></span><button type="button" class="xb main" data-a="n">${i === L.length - 1 ? 'See my result' : 'Next'}</button></footer></div>`;
    const show = () => { $('.xgot', app).innerHTML = `<b>${s.mk[n]} of ${x.m}</b> mark${x.m === 1 ? '' : 's'}`; $('.xtot', app).innerHTML = `<b>${sum(L.map(k => s.mk[k] || 0))}</b>total so far`; const v = $('.mkv', app); if (v) { v.textContent = `${s.mk[n]} of ${x.m}`; const g = G.suggest(x.c, x.m, tk); $('.xsg2', app).innerHTML = tk.length ? `From your ticks, your answer gets about <b>${g.n} out of ${x.m}</b> marks. ${g.cap} Use − and + if you think it should be different.` : 'Tick first. Then choose your mark.'; } };
    $$('[data-k]', app).forEach(b => b.onclick = () => { const k = +b.dataset.k, at = tk.indexOf(k); if (at < 0) tk.push(k); else tk.splice(at, 1); b.setAttribute('aria-pressed', at < 0); G.snd('tick'); if (missW) s.mk[n] = tk.length ? 1 : 0; else if (x.m <= 3) s.mk[n] = /[XO]/.test(x.c) && !tk.includes(0) ? 0 : tk.length; else if (!s.own[n]) s.mk[n] = tk.length ? G.suggest(x.c, x.m, tk).n : 0; keep(1); show(); });
    $$('[data-d]', app).forEach(b => b.onclick = () => { s.mk[n] = Math.max(0, Math.min(x.m, s.mk[n] + +b.dataset.d)); s.own[n] = 1; G.snd('tick'); keep(1); show(); });
    const ms = $('[data-a=ms]', app); if (ms) ms.onclick = async () => { ms.textContent = 'Opening…'; try { const c = await P.cropScheme(s.p, n); c.forEach((k, j) => { const b = h('<button type="button" class="xfg ph" aria-label="Make it bigger"><img alt="This part of the mark scheme"></button>'), u = k.toDataURL('image/png'); $('img', b).src = u; b.onclick = () => zoom(u); ms.before(b); }); ms.remove(); } catch (e) { ms.textContent = 'That page didn’t open'; } };
    $$('.msch .xfig', app).forEach(b => b.onclick = () => zoom($('img', b).src)); $$('[data-big]', app).forEach(b => b.onclick = () => zoom($('img', b).src));
    const go = d => { s.mi = i + d; keep(1); markView(); };
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=p]', app).onclick = () => go(-1); $('[data-a=n]', app).onclick = () => i === L.length - 1 ? finish() : go(1); show();
  }

  /* ---------------- the result ---------------- */
  function finish() {
    const s = sit(), L = list(s.p, s.sec), got = sum(L.map(n => s.mk[n] || 0)), max = marks(s.p, s.sec), old = S().log.find(x => x.id === s.id);
    L.forEach(n => G.prac.note(qid(s.p, n), s.mk[n] || 0, src(s.p).qs[n].m, !!old)); s.ph = 'done';
    if (old) { old.got = got; } else { const first = !S().log.some(x => x.p === s.p && x.sec === s.sec); S().log.push({ id: s.id, p: s.p, sec: s.sec, got, max, day: G.day() }); S().log = S().log.slice(-40); s.pay = first ? 5 + Math.ceil(got / 2) : 5; }
    keep(1); result(); if (!old) G.earn(s.pay, $('.xbig', app));
  }
  const table = (s, by) => { const o = {}; list(s.p, s.sec).forEach(n => by(n).forEach(k => { o[k] = o[k] || [0, 0]; o[k][0] += s.mk[n] || 0; o[k][1] += src(s.p).qs[n].m; })); return o; };
  const topics = s => table(s, n => G.qMeta(qid(s.p, n)).t), tname = t => (G.TOPICS.find(x => x.id === t) || {}).name || { 2.4: 'Making financial decisions', 2.5: 'Making human resource decisions' }[t] || '';
  G.exam.weak = s => { const o = topics(s), L = Object.keys(o).filter(t => G.topics[t] && o[t][0] < o[t][1]); return L.sort((a, b) => (o[a][0] + .5) / (o[a][1] + 1) - (o[b][0] + .5) / (o[b][1] + 1) || o[b][1] - o[a][1])[0]; };
  function result() {
    const s = sit(), o = topics(s), y = table(s, n => [G.QNAME[src(s.p).qs[n].c]]), L = list(s.p, s.sec), got = sum(L.map(n => s.mk[n] || 0)), max = marks(s.p, s.sec), w = G.exam.weak(s), low = L.filter(n => (s.mk[n] || 0) < src(s.p).qs[n].m * .6); G.hush(false);
    const rows = (t, o, nm) => `<div class="xbox"><h2>${t}</h2><div class="xrs">${Object.keys(o).sort().map(k => `<div><span>${nm(k)}</span><b>${o[k][0]} of ${o[k][1]}</b><i><em style="width:${o[k][0] / o[k][1] * 100}%"></em></i></div>`).join('')}</div></div>`;
    app.innerHTML = `<div class="scr xm mkg res"><header class="xbar"><button type="button" class="xb sm" data-a="x">Past papers</button><div class="xttl"><b>${name(s.p)}</b><span>${secName(s.sec)}</span></div><span></span></header><main class="xbody one"><div class="xans"><div class="xbox xbig"><b>${got} out of ${max} marks</b><p>${s.timer ? `You took ${hm(Math.max(1, Math.round(s.used / 60)))}. ` : ''}Grade boundaries change every year, so there’s no grade here.</p>${s.pay ? `<p>+£${s.pay} into your savings.</p>` : ''}</div>`
      + (w ? `<div class="xbox"><h2>What to do next</h2><p>Your weakest topic here is <b>${w} ${tname(w)}</b>.</p><button type="button" class="xb main" data-a="go">Practise ${w} now</button>${low.length ? `<p>${low.length} question${low.length === 1 ? '' : 's'} with low marks will come back in Topic Practice, starting tomorrow.</p>` : ''}</div>` : got === max ? '<div class="xbox"><h2>What to do next</h2><p>Full marks. Try another paper.</p></div>' : '')
      + rows('Marks by topic', o, k => `<b>${k}</b> ${tname(k)}${G.topics[k] ? '' : ' (not in the game yet)'}`) + '<p class="xnote">Some questions cover two topics, so they count in both.</p>' + rows('Marks by kind of question', y, k => k)
      + `<div class="xrow"><button type="button" class="xb" data-a="re">Look at my marking again</button><button type="button" class="xb" data-a="home">Home</button></div></div></main></div>`;
    $('[data-a=x]', app).onclick = G.pastPapers; $('[data-a=home]', app).onclick = G.home; $('[data-a=re]', app).onclick = () => { s.ph = 'mark'; s.mi = 0; keep(1); markView(); }; if (w) $('[data-a=go]', app).onclick = () => G.practise(w);
  }
})();
