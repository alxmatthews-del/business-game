/* Past Papers: whole exam papers that look and work like the real thing.
   While you answer there are no colours, characters, sounds or hints.
   Real exam: marking comes at the end. Practice: each question has "Check now". Quick go: a few questions, checked one at a time.
   Real pages are drawn from the PDFs on this device. The save keeps question numbers, marks and what YOU wrote:
   never any words from a paper. */
(function () {
  const G = window.G, { h, $, $$, T, esc } = G, P = G.papers, app = document.getElementById('app');
  const S = () => { const p = G.S.past = G.S.past || {}; p.sits = p.sits || {}; p.log = p.log || []; return p; };
  const secOf = n => +n[0] >= 7 ? 'C' : +n[0] >= 4 ? 'B' : 'A', isMock = p => !!(G.MOCKP && G.MOCKP[p]), mine2 = {}, isBq = n => /^[qb]:/.test(n), src = p => isBq(p) ? mine2[p] || (mine2[p] = G.BQ.src(p)) : isMock(p) ? G.MOCKP[p] : G.PWHERE[p];
  const name = p => isBq(p) || isMock(p) ? src(p).name : P.name(p), qid = (p, n) => isMock(p) ? `m:${p}-${n}` : `r:${p}:${n}`;
  /* in a whole paper a question is just "3b". In a Quick go the questions come from different papers, so each one keeps its paper too */
  const pk = n => { if (!n.includes(':')) return { p: sit().p, k: n }; if (isBq(n)) return { p: n, k: src(n).k }; const x = n.slice(2); return n[0] === 'r' ? { p: x.split(':')[0], k: x.split(':')[1] } : { p: x.slice(0, x.lastIndexOf('-')), k: x.slice(x.lastIndexOf('-') + 1) }; };
  const idOf = n => n.includes(':') ? n : qid(sit().p, n), W = n => { const x = pk(n); return src(x.p).qs[x.k]; }, lab = n => { const k = pk(n).k; if (isBq(n)) return 'this question'; return `${k[0]}(${k.slice(1)})`; }, all = s => s.L || list(s.p, s.sec);
  const list = (p, sec) => Object.keys(src(p).qs).filter(n => sec.includes(secOf(n))), sum = a => a.reduce((x, y) => x + y, 0), marks = (p, sec) => sum(list(p, sec).map(n => src(p).qs[n].m));
  /* the real exam gives 105 minutes for 90 marks */
  const mins = m => Math.round(m * 105 / 90), hm = m => m >= 60 ? `${Math.floor(m / 60)} hour${m >= 120 ? 's' : ''}${m % 60 ? ` ${m % 60} minutes` : ''}` : `${m} minute${m === 1 ? '' : 's'}`;
  const open = (p, sec) => list(p, sec).every(n => !src(p).qs[n].nb), secName = s => s === 'ABC' ? 'The whole paper' : `Section ${s}`;
  const sit = () => S().sits[S().cur], cache = {}, seedOf = (s, id) => id[0] === 'q' ? s.sd || 1 : 0, q = n => { const id = idOf(n), sd = seedOf(sit(), id), k = id + '#' + sd; return cache[k] || (cache[k] = G.question(id, sd)); };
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
    const real = P.order().filter(P.has).reverse(), s = S().sits[S().cur], go = s && ready(s) && s.ph !== 'done', mock = Object.keys(G.MOCKP || {});
    const line = p => { const l = S().log.filter(x => x.p === p).pop(); return `<button type="button" class="nbtn" data-p="${p}"><span>${name(p)}<br><small>${l ? `Last time: ${l.got} of ${l.max} marks, ${secName(l.sec).toLowerCase().replace('section', 'Section').replace(/ ([abc])$/, x => x.toUpperCase())}` : isMock(p) ? src(p).about : `${marks(p, 'ABC')} marks. ${/2$/.test(p) ? 'Theme 2' : 'Theme 1'}`}</small></span></button>`; };
    G.ui.sheet('Past papers', `<p class="job">These look like the real exam. Choose <b>Practice</b> if you want help.</p>` + (go ? `<button type="button" class="btn main xtr" data-a="on">Carry on<small>${s.quick ? `Quick go, ${s.quick} minutes` : `${name(s.p)}, ${secName(s.sec).toLowerCase().replace('section', 'Section').replace(/ ([abc])$/, x => x.toUpperCase())}${s.ph === 'mark' ? ': marking' : ''}`}</small></button>` : '')
      + `<div class="tcard"><div class="h"><b>Quick go</b></div><p class="job">A few exam questions${real.length ? ', some real and some BizQuest ones' : ''}. You check each answer straight away. How much time do you have?</p><div class="opts qgo">${[5, 10, 15].map(m => `<button type="button" class="opt pk" data-q="${m}">${m} minutes</button>`).join('')}</div>${G.ui.sw('qt', S().qt, 'Show a timer')}</div>`
      + (real.length ? `<div class="tcard"><div class="h"><b>Real papers</b></div>${real.map(line).join('')}</div>` : '')
      + `<div class="tcard"><div class="h"><b>Practice paper, written for this game</b></div>${mock.map(line).join('')}</div>`
      + `<div class="tcard"><div class="h"><b>My papers</b></div><p class="job">${real.length ? `${real.length} paper${real.length === 1 ? '' : 's'} added.` : 'Add your PDFs, and the real papers will show here.'}</p><button type="button" class="btn" data-a="add">${real.length ? 'See my papers' : 'Add my papers'}</button></div>`);
    $('[data-a=add]', app).onclick = () => P.page(G.pastPapers); if (go) $('[data-a=on]', app).onclick = view; G.ui.flip($('[data-sw=qt]', app), v => { S().qt = v ? 1 : 0; }); $$('[data-q]', app).forEach(b => b.onclick = () => { G.snd('tick'); quick(+b.dataset.q); }); $$('[data-p]', app).forEach(b => b.onclick = () => { G.snd('tick'); choose(b.dataset.p); });
  };
  const has1 = p => isBq(p) || isMock(p) || P.has(p), ready = s => s.L ? s.L.every(n => has1(pk(n).p)) : has1(s.p);
  function choose(p) {
    const secs = ['ABC', 'A', 'B', 'C'].filter(s => open(p, s)), row = s => { const m = marks(p, s), o = S().sits[p + '.' + s], l = S().log.filter(x => x.p === p && x.sec === s).pop(); return `<button type="button" class="nbtn" data-s="${s}"><span>${secName(s)}<br><small>${m} marks. About ${hm(mins(m))}.${s === 'A' ? ' No case study.' : s === 'ABC' ? '' : ' One case study.'}</small></span>${o && o.ph !== 'done' ? '<span class="d" style="background:var(--amber)">Carry on</span>' : l ? `<span class="d">${l.got} of ${l.max}</span>` : ''}</button>`; };
    G.ui.sheet(name(p), `<div class="tcard"><div class="h"><b>How much do you want to do?</b></div>${secs.map(row).join('')}</div>${secs.length < 4 ? '<p class="job">The case study booklet for this paper isn’t free to download, so only Section A is here.</p>' : ''}<div class="setcol">${G.ui.sw('timer', S().timer, 'Show a timer')}<p class="job">You can change this later.</p></div>`, G.pastPapers);
    $$('[data-sw]', app).forEach(b => G.ui.flip(b, v => { S()[b.dataset.sw] = v ? 1 : 0; }));
    $$('[data-s]', app).forEach(b => b.onclick = () => { const k = p + '.' + b.dataset.s, o = S().sits[k]; if (o && o.ph === 'done') return again(p, b.dataset.s, k); if (!o) return how(p, b.dataset.s, k); S().cur = k; G.save(); view(); });
  }
  const full = (p, sec) => `${name(p)}, ${secName(sec).replace('The', 'the')}`;
  function how(p, sec, k) {
    G.ui.sheet(full(p, sec), `<p class="say">How do you want to do it?</p><button type="button" class="btn main xtr" data-m="chk">Practice<small>Every question has a Check now button</small></button><button type="button" class="btn xtr" data-m="real">Real exam<small>No checking. You mark it all at the end</small></button>`, () => choose(p));
    $$('[data-m]', app).forEach(b => b.onclick = () => { G.snd('tick'); where(p, sec, k, b.dataset.m === 'chk'); });
  }
  /* write on the real pages, type, or use your own paper */
  function where(p, sec, k, chk) {
    const pad = !isMock(p) && matchMedia('(any-pointer:coarse)').matches && Math.min(innerWidth, innerHeight) >= 700, b = (v, t, d, m) => `<button type="button" class="btn ${m ? 'main ' : ''}xtr" data-w="${v}">${t}<small>${d}</small></button>`, L = [!isMock(p) && b('ink', 'Write on the real pages', 'Best on an iPad with an Apple Pencil', pad), b('type', 'Type', 'Tap a box and type your answer', !pad), b('paper', 'Use my own paper', 'Read the questions here and write on paper')].filter(Boolean);
    G.ui.sheet(full(p, sec), `<p class="say">How do you want to answer?</p>${(pad ? L : [L[isMock(p) ? 0 : 1]].concat(L.filter((_, i) => i !== (isMock(p) ? 0 : 1)))).join('')}<p class="job">You can change this later.</p>`, () => how(p, sec, k));
    $$('[data-w]', app).forEach(e => e.onclick = () => { const w = e.dataset.w; G.snd('tick'); const old = S().sits[k]; if (old && G.ink) G.ink.wipe('x' + old.id); fresh(p, sec, k, chk); Object.assign(S().sits[k], { wr: w === 'ink' ? 1 : 0, paper: w === 'paper' ? 1 : 0 }); S().cur = k; G.save(); view(); });
  }
  function fresh(p, sec, k, chk) { S().sits[k] = Object.assign({ p, sec, id: Date.now(), at: 0, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: S().timer ? 1 : 0, paper: 0, ph: 'do' }, chk ? checks() : {}); const done = Object.keys(S().sits).filter(x => S().sits[x].ph === 'done').sort((a, b) => S().sits[a].id - S().sits[b].id); done.slice(0, Math.max(0, done.length - 4)).forEach(x => delete S().sits[x]); }
  const checks = () => ({ chk: 1, ck: {}, mk: {}, tk: {}, own: {}, nt: {} });
  function again(p, sec, k) { G.ui.sheet(full(p, sec), `<p class="say">You’ve finished this one.</p><button type="button" class="btn main xtr" data-a="look">See my marks</button><button type="button" class="btn xtr" data-a="new">Start it again</button><p class="job">Starting again clears what you wrote. Your old mark is kept.</p>`, () => choose(p)); $('[data-a=look]', app).onclick = () => { S().cur = k; view(); }; $('[data-a=new]', app).onclick = () => how(p, sec, k); }

  /* ---------------- the exam ---------------- */
  let clock = null, saving = null;
  let ink = null; const inkOff = () => { if (ink) { ink.close(); ink = null; } G.ink.guard(false); };
  const leave = () => { clearInterval(clock); clock = null; G.hush(false); inkOff(); };
  const keep = now => { clearTimeout(saving); if (now) G.save(); else saving = setTimeout(G.save, 350); };
  const inked = (s, n) => !!(s.ik && s.ik[n]), typed = (s, n) => { const a = s.a[n]; return Array.isArray(a) ? a.some(x => String(x).trim()) : !!(a && a.trim()); };
  const has = (s, n) => { const a = s.a[n]; if (inked(s, n)) return true; return s.pap[n] === 2 || (Array.isArray(a) ? a.some(x => String(x).trim()) : !!(a && a.trim())); };
  const view = () => { const s = sit(); if (!s || !ready(s)) return G.pastPapers(); G.ui.stop(); if (s.quick) return s.ph === 'done' ? quickEnd() : s.now ? checkView() : quickView(); if (s.ph === 'done') return result(); if (s.ph === 'mark') return markView(); if (s.now) return checkView(); doView(); };
  G.examView = view;
  const left = s => (s.quick || mins(marks(s.p, s.sec))) * 60 - s.used, two = n => String(n).padStart(2, '0'), clockTxt = x => `${x < 0 ? '+' : ''}${Math.floor(Math.abs(x) / 60)}:${two(Math.abs(x) % 60)}`;
  const paint = () => { const s = sit(), e = $('.xtime', app); if (!e) return; const l = left(s); e.hidden = !s.timer; e.innerHTML = `<b>${clockTxt(l)}</b>${l < 0 ? 'over' : 'left'}`; };
  function run() { clearInterval(clock); let n = 0; clock = setInterval(() => { const s = sit(); if (!s || s.ph !== 'do' || !$('.xm.do', app)) { clearInterval(clock); clock = null; return; } if (document.hidden) return; s.used++; paint(); if (++n % 10 === 0) G.save(); }, 1000); }
  const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), mk = m => `<b class="xmk1">(${m} mark${m === 1 ? '' : 's'})</b>`;

  /* pages from the PDF, kept for a moment so going back is instant */
  const pics = new Map();
  async function page(p, n) { const dark = G.look.pages(), k = p + ':' + n + dark; if (pics.has(k)) return pics.get(k); const c = await P.show(await P.doc(src(p).q), n, 2.2, null, dark), u = c.toDataURL('image/png'); c.width = c.height = 0; pics.set(k, u); if (pics.size > 7) pics.delete(pics.keys().next().value); return G.look.pages() === dark ? u : page(p, n); }
  /* on a narrow screen the empty answer lines are cut off the bottom, so the place to type is close by. A tap shows the whole page */
  const bottom = (p, n) => { const y = Object.values(src(p).qs).flatMap(w => [].concat(w.s || [], w.q, w.o || []).filter(b => b[0] === n).map(b => b[2]).concat((w.f || []).filter(b => b[0] === n).map(b => b[4]))); return y.length ? Math.min(842, Math.max(...y) + 34) : 842; };
  function fill(box, p, nums, cut, done) { let left = nums.length; nums.forEach(n => { const b = h(`<button type="button" class="xpg" data-zoom="1" aria-label="Page ${n} of the paper. Tap to make it bigger"><span class="xim" style="--b:${cut ? bottom(p, n) : 842}"><img alt="Page ${n} of the paper"></span><small>Opening the page…</small></button>`); box.appendChild(b); const im = $('img', b); G.look.live(b, () => page(p, n).then(u => { im.src = u; }).catch(() => 0)); page(p, n).then(u => { im.src = u; $('small', b).textContent = 'Tap the page to make it bigger'; b.onclick = () => zoom(im); if (!--left && done) requestAnimationFrame(done); }).catch(() => { $('small', b).textContent = 'This page didn’t open. Close the game and open it again. Your answers are saved.'; }); }); }
  const zoom = im => { const v = h(`<div class="zoomv wh" role="dialog" aria-label="Bigger page"><div class="zoomin"><img src="${im.src}" class="${im.className}" alt="The page, bigger"></div><button type="button" class="xb main">Close</button></div>`); document.body.appendChild(v); $('.xb', v).onclick = () => v.remove(); $('.xb', v).focus(); };

  /* on a big screen, a picture that is already on the page beside you isn’t shown twice (class pf) */
  const figs = (x, n, pg) => (x.html && !x.inBook ? `<div class="xfg">${x.html(0)}</div>` : '') + x.figs.map((f, i) => `<button type="button" class="xfg ph ${pg && pg.includes(((W(n).f || [])[i] || [])[0]) ? 'pf' : ''}" data-big="1" aria-label="Make it bigger"><img src="${f.d}" class="cut" alt="A graph or table from the paper"></button>`).join('');
  const stemOf = x => x.stem.map(s => `<p>${bold(s)}</p>`).join(''), wordsOf = x => G.qParts.splitQ(x.q).map(bold).join('<br>');
  function ans(s, n, x) {
    if (x.kind === 'mc') return `<div class="xops">${x.pick > 1 ? `<p>Choose <b>${x.pick}</b> answers.</p>` : ''}${x.opts.map((o, i) => { const l = 'ABCDE'[i], on = (s.a[n] || []).includes(l); return `<button type="button" class="xo" data-l="${l}" aria-pressed="${on}"><i></i><b>${l}</b><span>${bold(o)}</span></button>`; }).join('')}</div>`;
    if (x.kind === 'num' || x.kind === 'two') { const b = (i, t) => `<label class="xnum"><span>${t}</span>${x.pre ? `<b>${x.pre}</b>` : ''}<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${t}">${x.unit ? `<b>${esc(x.unit)}</b>` : ''}</label>`; return (x.kind === 'num' ? `<label class="xwl">Working<textarea class="xta w" rows="4" aria-label="Working"></textarea></label>` : '') + (x.kind === 'two' ? b(0, '(i)') + b(1, '(ii)') : b(0, 'Answer')); }
    if (s.pap[n]) return `<button type="button" class="xo pap" data-a="tick" aria-pressed="${s.pap[n] === 2}"><i></i><span>I’ve written this one on paper</span></button>`;
    return `<textarea class="xta" rows="${{ 1: 2, 2: 4, 3: 6, 6: 11, 9: 15, 12: 18 }[x.m] || 6}" aria-label="My answer to ${lab(n)}"></textarea>`;
  }
  const question = (s, n, first, pg) => { const x = q(n); if (x.kind === 'write' && s.paper && s.pap[n] === undefined && !s.a[n]) s.pap[n] = 1; return `<section class="xq" data-n="${n}"><div class="xqn">${s.quick ? `<b>${s.at + 1}</b>` : `${first ? `<b>${n[0]}</b>` : ''}<b>(${n.slice(1)})</b>`}</div><div class="xqb">${stemOf(x)}${figs(x, n, pg)}<p class="xqw">${x.odd ? '<span class="xodd"></span>' : wordsOf(x)} ${mk(x.m)}</p><div class="xan">${ans(s, n, x)}</div><div class="xtl">${s.chk && !s.quick ? `${s.ck[n] ? `<span class="xckd">Checked: <b>${s.mk[n]} of ${x.m}</b> mark${x.m === 1 ? '' : 's'}</span>` : ''}${hd(s, n) ? '<span class="xckd">Learned with help</span>' : ''}<button type="button" class="xb sm chk" data-a="chk">${s.ck[n] ? 'See it again' : 'Check now'}</button>` : ''}${s.chk && !s.quick && !s.ck[n] ? '<button type="button" class="xb sm" data-a="idk">I don’t get it</button>' : ''}${s.quick ? '' : `<button type="button" class="xb sm" data-a="flag" aria-pressed="${!!s.flag[n]}">${s.flag[n] ? '⚑ Flagged' : '⚐ Flag'}</button>`}${x.kind === 'write' ? `<button type="button" class="xb sm" data-a="way">${s.pap[n] ? 'Type it' : 'Write on paper'}</button>` : ''}<button type="button" class="xb sm" data-a="wk">Working out</button></div></div></section>`; };
  function wire(s, el, pg) {
    const n = el.dataset.n, x = q(n), grow = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 4, t._min || (t._min = t.offsetHeight)) + 'px'; };
    const redo = () => { const f = h(question(s, n, !!$('.xqn b + b', el), pg)); el.replaceWith(f); wire(s, f, pg); keep(1); };
    /* a changed answer needs checking again */
    const edit = () => { if (s.ck && s.ck[n]) { delete s.ck[n]; const e = $('.xckd', el), b = $('[data-a=chk]', el); if (e) e.remove(); if (b) b.textContent = 'Check now'; } };
    if (x.odd && x.real) P.crop(pk(n).p, pk(n).k).then(L => { const d = $('.xodd', el); if (d) L.forEach(c => { c.style.width = '100%'; d.appendChild(c); }); }).catch(() => 0);
    $$('.xo[data-l]', el).forEach(b => b.onclick = () => { edit(); const a = s.a[n] = s.a[n] || [], i = a.indexOf(b.dataset.l); if (i >= 0) a.splice(i, 1); else { a.push(b.dataset.l); if (a.length > x.pick) a.shift(); } $$('.xo[data-l]', el).forEach(c => c.setAttribute('aria-pressed', a.includes(c.dataset.l))); keep(1); });
    $$('input', el).forEach(i => { i.value = (s.a[n] || [])[i.dataset.i] || ''; i.oninput = () => { edit(); const a = s.a[n] = s.a[n] || (x.kind === 'two' ? ['', ''] : ['']); a[i.dataset.i] = i.value; keep(); }; });
    const w = $('.xta.w', el), t = $('.xta:not(.w)', el); if (w) { w.value = s.w[n] || ''; w.oninput = () => { edit(); s.w[n] = w.value; keep(); grow(w); }; if (w.value) grow(w); } if (t) { t.value = typeof s.a[n] === 'string' ? s.a[n] : ''; t.oninput = () => { edit(); s.a[n] = t.value; keep(); grow(t); }; if (t.value) grow(t); }
    const k = $('[data-a=tick]', el); if (k) k.onclick = () => { s.pap[n] = s.pap[n] === 2 ? 1 : 2; k.setAttribute('aria-pressed', s.pap[n] === 2); keep(1); };
    const y = $('[data-a=way]', el); if (y) y.onclick = () => { edit(); s.pap[n] = s.pap[n] ? 0 : 1; redo(); };
    $('[data-a=wk]', el).onclick = () => G.ink.pad(wkOf(s, n), G.ink.parts(x.odd && x.real ? Object.assign({}, x, { id: `r:${pk(n).p}:${pk(n).k}` }) : x, s.quick ? '' : lab(n)));
    const ck = $('[data-a=chk]', el); if (ck) ck.onclick = () => check(n); const dk = $('[data-a=idk]', el); if (dk) dk.onclick = () => stuck(n);
    const fl = $('[data-a=flag]', el); if (fl) fl.onclick = e => { s.flag[n] = s.flag[n] ? 0 : 1; const b = e.currentTarget; b.setAttribute('aria-pressed', !!s.flag[n]); b.textContent = s.flag[n] ? '⚑ Flagged' : '⚐ Flag'; keep(1); };
    $$('[data-big]', el).forEach(b => b.onclick = () => zoom($('img', b)));
  }
  const wkOf = (s, n) => `x${s.id}.w.${n.replace(/\|/g, '')}`;
  /* the case study: the real pages, or the same words in big text */
  const story = (p, sec) => isBq(p) ? G.book.story(G.book.keyOf(p.slice(2))) : isMock(p) ? G.book.story(p + sec) : G.book.real(p, sec);
  function bookIn(box, p, sec, done) {
    const cs = story(p, sec), mock = isMock(p) || isBq(p), big = mock || (S().big && !cs.bad), text = () => { const b = $('.xbk', box); b.innerHTML = (mock ? `<h2>${isBq(p) ? '' : `Extract ${sec === 'B' ? 'A' : 'B'}: `}${esc(cs.title)}</h2>` : '') + G.book.html(cs, { exam: 1 }); $$('[data-zoom]', b).forEach(x => { x.onclick = () => zoom($('img', x)); }); };
    box.innerHTML = (mock ? '' : `<div class="xsg" role="group" aria-label="How to show it"><button type="button" class="xb sm" data-v="0" aria-pressed="${!big}">Real page</button><button type="button" class="xb sm" data-v="1" aria-pressed="${!!big}">Big text</button></div>`) + `<div class="${big ? 'xbk' : 'xps'}"></div>`;
    if (big) { text(); if (done) done(); } else fill($('.xps', box), p, book(p, sec), 0, done);
    $$('[data-v]', box).forEach(b => b.onclick = () => { S().big = +b.dataset.v; keep(1); bookIn(box, p, sec); });
  }
  /* on a phone the booklet covers the page, so the question sits on top of it in a plain bar */
  const strip = (ns, all) => ns.map(n => { const x = q(n); return `<div class="xkl">${all ? x.stem.map(t => `<p>${esc(x.real ? t : G.plain(t))}</p>`).join('') : ''}<p class="${all ? '' : 'cl'}">${n.includes(':') ? '' : `<b>${lab(n)}</b> `}${esc(x.real ? x.q : G.plain(x.q))} <b>(${x.m})</b></p>${all && x.opts ? `<ul>${x.opts.map((o, i) => `<li><b>${'ABCDE'[i]}</b> ${esc(o)}</li>`).join('')}</ul>` : ''}</div>`; }).join('');
  function doView(jump) {
    if (sit().wr) return inkView(jump); inkOff();
    const s = sit(), L = screens(s.p, s.sec), i = s.at = Math.max(0, Math.min(L.length - 1, s.at)), c = L[i], sec = c.cs || secOf(c.n[0]), hasBook = !c.cs && sec !== 'A' && src(s.p).cs[sec], pgs = !c.cs && c.p.length, prev = i ? L[i - 1] : null, newSec = !prev || (prev.cs || secOf(prev.n[0])) !== sec; G.hush(true); G.unpop();
    app.innerHTML = `<div class="scr xm do"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>${name(s.p)}</b><span>Section ${sec}${s.chk ? ', practice' : ''}</span></div><span class="xtime" role="timer"></span>${hasBook ? '<button type="button" class="xb sm" data-a="book" aria-expanded="false">Case study</button>' : ''}${G.look.btn('xb sm')}<button type="button" class="xb sm" data-a="all">Questions</button></header>`
      + `<main class="xbody ${pgs ? 'pg' : ''}"><div class="xside" ${pgs ? '' : 'hidden'}>${pgs ? `<button type="button" class="xb sm hidep">${S().nopage ? 'Show the real page' : 'Hide the real page'}</button><div class="xps" ${S().nopage ? 'hidden' : ''}></div>` : ''}</div><div class="xbook" hidden></div><div class="xans">${newSec ? `<div class="xsec"><h1>Section ${sec}</h1><p>${c.cs ? `Read this first. Then answer ${sec === 'B' ? 'Questions 4, 5 and 6' : 'Question 7'}. You can open it again at any time.` : 'Answer every question.'}</p><p>${marks(s.p, sec)} marks. Spend about ${hm(mins(marks(s.p, sec)))} on it.</p></div>` : ''}${c.cs ? '<div class="xcs"></div>' : c.n.map((n, k) => question(s, n, !k || c.n[k - 1][0] !== n[0], c.p)).join('')}</div></main>`
      + `<footer class="xfoot"><button type="button" class="xb" data-a="p" ${i ? '' : 'disabled'}>Back</button><span>Page ${i + 1} of ${L.length}</span><button type="button" class="xb main" data-a="n">${i === L.length - 1 ? 'Finish' : 'Next'}</button></footer></div>`;
    const wide = matchMedia('(min-width:900px)').matches; if (pgs && (wide || !S().nopage)) fill($('.xps', app), s.p, c.p, 1); if (c.cs) bookIn($('.xcs', app), s.p, sec); $$('.xq', app).forEach(e => wire(s, e, c.p));
    const hp = $('.hidep', app); if (hp) hp.onclick = () => { S().nopage = S().nopage ? 0 : 1; const b = $('.xps', app); b.hidden = !!S().nopage; if (!b.hidden && !b.children.length) fill(b, s.p, c.p, 1); hp.textContent = b.hidden ? 'Show the real page' : 'Hide the real page'; keep(1); };
    const go = d => { s.at = i + d; keep(1); doView(); };
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=p]', app).onclick = () => go(-1); $('[data-a=n]', app).onclick = () => i === L.length - 1 ? finishAsk() : go(1); $('[data-a=all]', app).onclick = () => map();
    wireBook(s, s.p, sec, c.n, sec);
    if (jump) { const e = $(`.xq[data-n="${jump}"]`, app); if (e) e.scrollIntoView(); }
    paint(); run(); const nx = L[i + 1]; if (nx && nx.p && nx.p.length && (wide || !S().nopage) && !isMock(s.p)) setTimeout(() => page(s.p, nx.p[0]).catch(() => 0), 900);
  }
  /* ---------------- writing on the real pages ---------------- */
  /* the pages of this paper, in order. Each section starts with its case study */
  function sheets(p, sec) {
    const w = src(p), bk = ['B', 'C'].flatMap(s => book(p, s)), first = s => Math.min(...list(p, s).map(n => w.qs[n].q[0][0])), last = s => Math.max(...list(p, s).flatMap(n => [].concat(w.qs[n].q, w.qs[n].o || [], w.qs[n].f || []).map(b => b[0])).filter(x => !bk.includes(x))), out = [], N = (P.files[w.q] || {}).n || 99, stop = w.q === w.a ? Math.min(...Object.values(w.qs).flatMap(x => (x.a || []).map(b => b[0]))) - 1 : N;
    sec.split('').forEach(s => { const nx = { A: 'B', B: 'C' }[s], end = nx && open(p, nx) ? first(nx) - 1 : Math.min(stop, last(s) + (p === 's2' ? 2 : 1)); book(p, s).forEach(x => out.push({ n: x, s })); for (let x = first(s); x <= end; x++) if (!bk.includes(x)) out.push({ n: x, s }); });
    return out;
  }
  /* where each answer goes: from its question down to the next question, even over the page */
  function zones(p, sec) { const w = src(p), L = list(p, sec), pg = sheets(p, sec), at = n => pg.findIndex(x => x.n === w.qs[n].q[0][0]); return L.map((n, i) => { const x = w.qs[n], P0 = x.q[0][0], tops = [].concat(x.s || [], x.q).filter(b => b[0] === P0).map(b => b[1]).concat((x.f || []).filter(b => b[0] === P0).map(b => b[2])), nx = L[i + 1], same = nx && secOf(nx) === secOf(n), nt = same && [].concat(w.qs[nx].s || [], w.qs[nx].q).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0], low = Math.max(...x.q.filter(b => b[0] === P0).map(b => b[2])); return { n, a: at(n), y0: Math.max(0, Math.min(...tops) - 8), w: x.c === 'T' || /shad/i.test(q(n).q) ? Math.min(...tops) - 8 : low - 2, b: same ? pg.findIndex(z => z.n === nt[0]) : pg.map(z => z.s).lastIndexOf(secOf(n)), y1: same ? nt[1] - 6 : 842 }; }).map(z => { if (z.b > z.a && z.y1 < 60) { z.b--; z.y1 = 842; } return z; }); }
  G.exam.sheets = sheets; G.exam.zones = zones;
  const inZone = (z, i, y) => (i > z.a || (i === z.a && y >= z.w)) && (i < z.b || (i === z.b && y < z.y1));
  function inkView(jump) {
    const s = sit(), Z = zones(s.p, s.sec), PGS = sheets(s.p, s.sec); let sec = '', seen = '', now = []; inkOff(); G.hush(true); G.unpop();
    app.innerHTML = `<div class="scr xm do wr"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>${name(s.p)}</b><span class="pgn"></span></div><span class="xtime" role="timer"></span><span class="bkh"></span>${G.look.btn('xb sm')}<button type="button" class="xb sm" data-a="all">Questions</button></header><div class="inkb"></div><main class="xbody wrb"><div class="xbook" hidden></div><div class="wrh"></div></main><footer class="xfoot">${s.chk ? '<div class="xcks" role="group" aria-label="Check now"></div>' : `<span>${s.chk ? '' : 'Write your answers on the pages.'}</span>`}<button type="button" class="xb main" data-a="n">Finish</button></footer></div>`;
    const count = () => { const o = {}; PGS.forEach((pg, i) => ink.pages[i].L.forEach(k => { if (k.t === 'h') return; const z = Z.find(v => inZone(v, i, k.v[1])); if (z) o[z.n] = (o[z.n] || 0) + 1; })); const was = s.ik || {}; Object.keys(Object.assign({}, was, o)).forEach(n => { if ((was[n] || 0) !== (o[n] || 0) && s.ck && s.ck[n]) delete s.ck[n]; }); s.ik = o; seen = ''; keep(); if (ink) look(); };
    const look = () => {
      const V = ink.seen(), at = ink.place(), g = PGS[at.i].s; $('.pgn', app).textContent = `Section ${g}${s.chk ? ', practice' : ''}. Page ${at.i + 1} of ${PGS.length}`;
      now = Z.filter(z => V.some(([n, a, b]) => { const i = PGS.findIndex(x => x.n === n); return i >= z.a && i <= z.b && b > (i === z.a ? z.w : 0) && a < (i === z.b ? z.y1 : 842) - 20; })).map(z => z.n);
      const box = $('.xcks', app), key = now.map(n => n + (s.ck && s.ck[n] ? s.mk[n] : '')).join(); if (box && key !== seen) { seen = key; box.innerHTML = now.length ? '<span>Check now:</span>' + now.map(n => `<button type="button" class="xb sm chk" data-c="${n}">${lab(n)}${s.ck[n] ? ` <small>${s.mk[n]} of ${W(n).m}</small>` : ''}</button>`).join('') + '<button type="button" class="xb sm" data-a="idk">I don’t get it</button>' : '<span>Write your answers on the pages.</span>'; const dk = $('[data-a=idk]', box); if (dk) dk.onclick = () => which(now); $$('[data-c]', box).forEach(b => b.onclick = () => check(b.dataset.c)); }
      if (g !== sec) { sec = g; const o = $('.xbook', app); if (o.hidden) { $('.bkh', app).innerHTML = g !== 'A' && src(s.p).cs[g] ? '<button type="button" class="xb sm" data-a="book" aria-expanded="false">Case study</button>' : ''; const f = h('<div class="xbook" hidden></div>'); o.replaceWith(f); wireBook(s, s.p, g, () => now, g); } else sec = ''; }
    };
    const z = jump && Z.find(k => k.n === jump), at = z ? { n: PGS[z.a].n, y: z.y0 - 6, z: (s.pos || {}).z } : s.pos || { n: PGS[0].n, y: 0 };
    ink = G.ink.view($('.wrh', app), $('.inkb', app), { doc: 'x' + s.id, at, label: 'The pages of the paper. Write on them', pages: PGS.map(g => ({ n: g.n, w: 595, h: 842, draw: async k => P.show(await P.doc(src(s.p).q), g.n, k) })), edit: count, move: v => { s.pos = { n: v.n, y: v.y, z: v.z }; keep(); if (ink) look(); } });
    const me = ink; me.ready.then(() => { if (ink === me) { look(); if (S().wrTip) return; S().wrTip = 1; G.toast('The Pencil writes. Your fingers move and zoom the page.'); } }); G.ink.guard(true);
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=all]', app).onclick = () => map(); $('[data-a=n]', app).onclick = finishAsk; paint(); run();
  }
  /* pictures of what I wrote, for the marking card */
  /* everything written for one question: [page of the PDF, the part of the page, the strokes] */
  async function zoneInk(s, n, D) {
    const z = zones(s.p, s.sec).find(v => v.n === n), pg = sheets(s.p, s.sec), out = []; if (!z) return out; D = D || await G.ink.load('x' + s.id);
    for (let i = z.a; i <= z.b; i++) { const L = (D[pg[i].n] || []).filter(e => { const y = e.v[1]; return (i > z.a || y >= z.y0) && (i < z.b || y < z.y1); }); if (!L.length && i > z.a) continue; const B = L.length ? G.ink.bounds(L) : [0, 0, 0, z.w], top = i === z.a ? z.y0 : Math.max(0, Math.min(40, B[1] - 10)); out.push([pg[i].n, [30, Math.min(top, Math.max(0, B[1] - 8)), 565, Math.min(842, Math.max(B[3] + 14, i === z.a ? z.w + 6 : 0))], L]); }
    return out;
  }
  async function shots(s, n) {
    const add = (box, c) => { const b = h('<button type="button" class="xfg ph" aria-label="Make it bigger"><img alt="What you wrote"></button>'), u = c.toDataURL('image/png'); $('img', b).src = u; b.onclick = () => zoom($('img', b)); box.appendChild(b); };
    const w = $('[data-wk]', app), k = $('[data-ink]', app); if (w) G.ink.shot(wkOf(s, n)).then(c => { if (c && w.isConnected) { w.hidden = false; add(w, c); } }).catch(() => 0);
    if (!k) return; try {
      const doc = await P.doc(src(s.p).q), out = []; for (const [g, box, L] of await zoneInk(s, n)) out.push(G.ink.over(await P.show(doc, g, 2, box), L, 2, box));
      if (!k.isConnected) return; k.innerHTML = ''; out.forEach(c => add(k, c));
    } catch (e) { console.warn(e); k.innerHTML = '<p>Your writing didn’t open. Go back to the page to see it. It’s saved.</p>'; }
  }
  /* keep this try, with a copy of anything I wrote by hand. The copy stays even if I rub the page out or start the paper again */
  async function keepTry(s, n, k, D) {
    /* its id comes from this sitting: by now another paper may be open */
    const id = s.quick ? n : qid(s.p, n), x = G.question(id, seedOf(s, id)); if (!x) return {}; const was = JSON.parse(JSON.stringify({ a: s.a[n] === undefined ? null : s.a[n], w: s.w[n], pap: s.pap[n] ? 1 : undefined, got: k === 'done' ? s.mk[n] || 0 : 0 })), ik = inked(s, n); let Z = [], W = [];
    try { if (ik && !s.quick) Z = await zoneInk(s, n, D); W = (await G.ink.load(wkOf(s, n))).w || []; } catch (e) { /* nothing written by hand */ }
    const t = G.tries.paper(s, n, id, x, k, was, Z.filter(z => z[2].length), W); await t.put; return t;
  }
  /* a clean try: this question's old writing leaves the page, but only once its copy is safely stored */
  async function cleanPage(s, n, t) {
    if (!t.hw) return; try {
      const D = await G.ink.load('t' + t.n), Z = inked(s, n) && !s.quick ? await zoneInk(s, n) : [], W = (await G.ink.load(wkOf(s, n))).w || [], safe = (g, L) => { const ids = new Set((D[g] || []).map(k => k.id)); return L.every(k => ids.has(k.id)); };
      for (const [g, , L] of Z) if (L.length && safe(g, L)) await G.ink.del('x' + s.id, g, L); if (W.length && safe('w', W)) await G.ink.del(wkOf(s, n), 'w', W); if (s.ik && Z.every(z => safe(z[0], z[2]))) delete s.ik[n];
    } catch (e) { /* the old writing stays on the page */ }
  }
  /* pictures of the handwriting kept with an old try */
  G.exam.hand = async t => { const out = [], D = t.hw ? await G.ink.load('t' + t.n) : {}, k = t.id.split(':'); if (t.hw && t.hw.z.length && P.has(k[1])) { const doc = await P.doc(src(k[1]).q); for (const [g, box] of t.hw.z) out.push(G.ink.over(await P.show(doc, g, 2, box), D[g] || [], 2, box)); } if (t.hw && t.hw.w) { const c = await G.ink.shot('t' + t.n); if (c) out.push(c); } return out; };
  function wireBook(s, p, sec, ns, key) {
    const bb = $('[data-a=book]', app);
    if (bb) {
      const box = $('.xbook', app), main = $('.xbody', app); box.innerHTML = '<div class="xkq"><div class="xkt"></div><button type="button" class="xb sm" aria-expanded="false">Show all</button></div><div class="xbin"></div>';
      const all = on => { $('.xkt', box).innerHTML = strip(typeof ns === 'function' ? ns() : ns, on); const b = $('.xkq .xb', box); b.textContent = on ? 'Show less' : 'Show all'; b.setAttribute('aria-expanded', on); b.onclick = () => all(!on); }; all(false);
      /* the same place next time, even on another question or after closing the game */
      const place = () => { box.scrollTop = ((s.bk || {})[key] || 0) * box.scrollHeight; }, mark = () => { if (!box.hidden && box.scrollHeight) { (s.bk = s.bk || {})[key] = +(box.scrollTop / box.scrollHeight).toFixed(4); keep(); } };
      let wait = null, was = 0; box.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(mark, 160); });
      bb.onclick = () => {
        const on = box.hidden; if (!on) { clearTimeout(wait); mark(); } else was = main.scrollTop;
        box.hidden = !on; main.classList.toggle('withbk', on); main.scrollTop = on ? 0 : was; bb.setAttribute('aria-expanded', on); bb.textContent = on ? 'Close case study' : 'Case study';
        if (on) { const inn = $('.xbin', box); if (!inn.children.length) bookIn(inn, p, sec, place); else place(); }
      };
    }
  }
  const over = html => { const v = h(`<div class="xover" role="dialog"><div class="xcard">${html}</div></div>`); $('.xm', app).appendChild(v); return v; };
  function map() {
    const s = sit(), L = screens(s.p, s.sec), v = over(`<div class="xh"><h1>Questions</h1><button type="button" class="xb sm" data-a="c">Close</button></div>${s.sec.split('').map(sec => `<h2>Section ${sec}</h2><div class="xgrid">${list(s.p, sec).map(n => `<button type="button" class="xb sm" data-g="${n}"><b>${s.flag[n] ? '⚑ ' : ''}${lab(n)}</b><small>${s.ck && s.ck[n] ? `${s.mk[n]} of ${W(n).m}` : has(s, n) ? 'Done' : 'Empty'}</small></button>`).join('')}</div>`).join('')}<div class="xrow"><button type="button" class="xb" data-a="t">${s.timer ? 'Hide the timer' : 'Show a timer'}</button>${s.chk ? '' : '<button type="button" class="xb" data-a="sw">Change to Practice</button>'}${isMock(s.p) ? '' : `<button type="button" class="xb" data-a="wr">${s.wr ? 'Type instead' : 'Write on the pages'}</button>`}<button type="button" class="xb main" data-a="f">Finish and mark</button></div>`);
    $('[data-a=c]', v).onclick = () => v.remove(); $('[data-a=t]', v).onclick = () => { s.timer = s.timer ? 0 : 1; keep(1); paint(); v.remove(); }; const wr = $('[data-a=wr]', v); if (wr) wr.onclick = () => { s.wr = s.wr ? 0 : 1; keep(1); doView(); }; const sw = $('[data-a=sw]', v); if (sw) sw.onclick = () => { Object.assign(s, checks()); keep(1); doView(); }; $('[data-a=f]', v).onclick = () => { v.remove(); finishAsk(); };
    $$('[data-g]', v).forEach(b => b.onclick = () => { s.at = L.findIndex(c => c.n && c.n.includes(b.dataset.g)); keep(1); doView(b.dataset.g); }); $('[data-a=c]', v).focus();
  }
  function finishAsk() {
    const s = sit(), Q = all(s), empty = Q.filter(n => !has(s, n)), flag = Q.filter(n => s.flag[n]), todo = Q.filter(n => has(s, n) && !(s.ck && s.ck[n]));
    if (s.chk) {
      const none = empty.length === Q.length, v = over(none ? '<h1>Finish?</h1><p>You haven’t answered any questions yet.</p><div class="xrow"><button type="button" class="xb main" data-a="c">Go back</button></div>' : `<h1>Finish?</h1><p>${empty.length ? `You’ve answered <b>${Q.length - empty.length} of ${Q.length}</b> questions.` : 'You’ve answered every question.'}</p>${flag.length ? `<p><b>Flagged:</b> ${flag.map(lab).join(', ')}.</p>` : ''}<p>${todo.length ? `Next, you mark the ${todo.length === 1 ? 'one' : todo.length} you haven’t checked yet: ${todo.map(lab).join(', ')}.` : 'You’ve checked them all, so next you’ll see your marks.'}</p><div class="xrow"><button type="button" class="xb" data-a="c">Go back</button><button type="button" class="xb main" data-a="f">${todo.length ? 'Finish and mark' : 'See my result'}</button></div>`);
      $('[data-a=c]', v).onclick = () => { v.remove(); if (!none && (empty.length || flag.length)) map(); }; if (!none) $('[data-a=f]', v).onclick = () => { Q.forEach(n => { if (!s.ck[n]) auto(s, n); }); leave(); if (!todo.length) return finish(); s.ph = 'mark'; s.mi = 0; s.todo = todo; keep(1); view(); }; return;
    }
    const v = over(`<h1>Finish?</h1><p>${empty.length ? `<b>Not answered:</b> ${empty.map(lab).join(', ')}. Never leave a blank. One point can get you a mark.` : 'You’ve answered every question.'}</p>${flag.length ? `<p><b>Flagged:</b> ${flag.map(lab).join(', ')}.</p>` : ''}<p>Next, you mark it. You can’t change your answers after that.</p><div class="xrow"><button type="button" class="xb" data-a="c">Go back and check</button><button type="button" class="xb main" data-a="f">Finish and mark</button></div>`);
    $('[data-a=c]', v).onclick = () => { v.remove(); if (empty.length || flag.length) map(); }; $('[data-a=f]', v).onclick = () => { s.ph = 'mark'; s.mi = 0; s.mk = {}; s.tk = {}; s.own = {}; Q.forEach(n => { auto(s, n); }); keep(1); leave(); view(); };
  }

  /* ---------------- marking ---------------- */
  const auto = (s, n) => { const x = q(n), a = s.a[n]; if (byHand(s, n, x)) s.mk[n] = 0; else if (x.kind === 'mc') s.mk[n] = (a || []).filter(l => x.ans.includes(l)).length; else if (x.kind === 'two') s.mk[n] = x.ans.filter((v, i) => G.numRight(G.parseNum((a || [])[i] || ''), v, x)).length; else if (x.kind === 'num') s.mk[n] = G.numRight(G.parseNum((a || [])[0] || ''), x.ans, x) ? x.m : 0; else s.mk[n] = 0; };
  const right = x => { const f = v => (v < 0 ? '−' : '') + (x.pre || '') + (x.dp || (x.pre && !Number.isInteger(v)) ? Math.abs(v).toFixed(2) : G.num(Math.abs(v))) + (x.unit ? (x.unit === '%' ? '%' : ' ' + x.unit) : ''); return x.kind === 'mc' ? x.ans.map(l => `<p><b>${l}</b> ${bold(x.opts['ABCDE'.indexOf(l)])}</p>`).join('') : [].concat(x.ans).map((v, i) => `<p>${x.kind === 'two' ? `<b>${['(i)', '(ii)'][i]}</b> ` : ''}${esc(f(v))}</p>`).join(''); };
  /* written with the Pencil: the game can’t read it, so I look and say if it’s right */
  const byHand = (s, n, x) => x.kind !== 'write' && inked(s, n) && !typed(s, n);
  const mine = (s, n, x) => (inked(s, n) ? '<div class="xink" data-ink="1"><p>Opening your writing…</p></div>' + (typed(s, n) ? mine1(s, n, x) : '') : mine1(s, n, x)) + '<div class="xink" data-wk="1" hidden><p><b>Your working out</b></p></div>';
  const mine1 = (s, n, x) => { const a = s.a[n]; if (s.pap[n]) return `<p>${s.pap[n] === 2 ? 'Your answer is on paper. Look at it now.' : 'You didn’t tick that you’d written this one on paper.'}</p>`; if (!has(s, n)) return '<p>You left this one blank.</p>'; if (x.kind === 'mc') return a.map(l => `<p><b>${l}</b> ${bold(x.opts['ABCDE'.indexOf(l)])}</p>`).join(''); if (Array.isArray(a)) return a.map((v, i) => `<p>${x.kind === 'two' ? `<b>${['(i)', '(ii)'][i]}</b> ` : ''}${(x.pre || '') + esc(v || 'blank')}</p>`).join('') + (s.w[n] ? `<p><b>Working:</b> ${esc(s.w[n])}</p>` : ''); return a.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join(''); };
  /* one question, marked: my answer beside the mark scheme, then the tick-list. Used by "Check now" and by the marking at the end */
  const FULL = { D: 'Discuss', A: 'Analyse', J: 'Justify', E: 'Evaluate' };
  const verdict = (s, n, x) => { if (x.kind === 'write' || byHand(s, n, x)) return ''; const g = s.mk[n], f = g === x.m; return `<p class="xvd ${f ? 'ok' : g ? 'part' : 'no'}"><b>${f ? '✓ Right' : g ? 'Partly right' : has(s, n) ? '✗ Not right' : 'Not answered'}</b> ${g} of ${x.m} mark${x.m === 1 ? '' : 's'}</p>`; };
  function card(s, n) {
    const x = q(n), self = x.kind === 'write', hand = byHand(s, n, x), tk = s.tk[n] = s.tk[n] || [], blank = !has(s, n) && s.pap[n] !== 1;
    const steps = self && x.m <= 3 && (G.STEP[x.c] || G.STEP.X), missW = !hand && missOf(s, n, x), hs = hand && handSteps(x);
    return `<section class="xq"><div class="xqn">${s.quick ? `<b>${s.at + 1}</b>` : `<b>${n[0]}</b><b>(${n.slice(1)})</b>`}</div><div class="xqb">${x.bq ? stemOf(x) : ''}${figs(x)}<p class="xqw">${x.odd ? 'Look at this one in your paper.' : wordsOf(x)} ${mk(x.m)}</p></div></section>`
      + verdict(s, n, x) + `<div class="cmp"><div class="xbox"><h2>Your answer</h2>${mine(s, n, x)}</div><div class="xbox sch"><h2>${self ? (x.real ? 'Mark scheme' : 'What gets the marks') : 'The right answer'}</h2>${self ? G.schemeHTML(x) : right(x) + (x.real && x.kind === 'num' ? (s.mk[n] < x.m && x.start ? `<p><b>How to do it:</b> ${esc(x.start)}</p>` : '') + (x.ms && x.ms.length ? '<h2>The working, from the mark scheme</h2>' + G.schemeHTML(x) : '') : x.work && x.work.length ? x.work.map(w => `<p><b>${T(w[0])}</b><br>${T(w[1])}</p>`).join('') : x.why ? x.opts.map((o, k) => !x.ans.includes('ABCDE'[k]) && (s.a[n] || []).includes('ABCDE'[k]) && x.why[k] ? `<p>Not ${'ABCDE'[k]}: ${T(x.why[k])}</p>` : '').join('') : '')}${x.mks ? `<h2>Where the marks come from</h2>${x.mks.map(m => `<p><b>${T(m[0])}.</b> ${T(m[1])}</p>`).join('')}<h2>The mistake to watch for</h2><p>${T(x.trap)}</p>` : ''}${x.real && P.files[src(pk(n).p).a] ? '<button type="button" class="xb sm" data-a="ms">See the real mark scheme page</button>' : ''}</div></div>`
      + (self && !blank ? x.m > 3 ? `<div class="xbox own"><h2>Find your marks</h2><p class="xsg2"></p><button type="button" class="xb main" data-a="own"></button></div>` : `<div class="xbox"><h2>Tick each mark your answer gets</h2>${x.real && x.m > 1 ? '<p>Your answer only needs to be like <b>one</b> of the answers in the mark scheme.</p>' : ''}<div class="xtk">${steps.map((t, k) => `<button type="button" class="xo" data-k="${k}" aria-pressed="${tk.includes(k)}"><i></i>${steps.length > 1 ? `<b>Mark ${k + 1}</b>` : ''}<span>${T(t)}</span></button>`).join('')}</div></div>` : hand ? `<div class="xbox"><h2>${x.kind === 'num' ? 'Which one is true?' : 'Tick each one you got right'}</h2><div class="xtk">${hs.map((t, k) => `<button type="button" class="xo" data-k="${k}" aria-pressed="${tk.includes(k)}"><i></i><span>${T(t)}</span></button>`).join('')}</div></div>` : missW && !blank ? `<div class="xbox"><h2>Did your working show the right sum?</h2><div class="xtk"><button type="button" class="xo" data-k="0" aria-pressed="${tk.includes(0)}"><i></i><span>Yes, so I get 1 mark</span></button></div></div>` : '')
      + (self ? G.exr.btn(x).replace('<button', '<button hidden') : '')
      + (s.mk[n] < x.m || self ? `<div class="xbox"><h2>How people lose marks on this kind of question</h2><p>${T(G.LOSE[x.c] || (x.kind === 'mc' ? 'Choosing too quickly. Read **every** answer, then cross out the wrong ones.' : ''))}</p></div>` : '');
  }
  const csOf = n => { const { p, k } = pk(n), sec = secOf(k); return sec !== 'A' && src(p).cs[sec] ? story(p, sec) : null; };
  const handSteps = x => x.kind === 'num' ? [`My answer is right, so I get ${x.m} mark${x.m === 1 ? '' : 's'}`, 'My answer is wrong, but my sum is right, so I get 1 mark'] : x.kind === 'two' ? ['My number for (i) is right', 'My number for (ii) is right'] : x.ans.map(l => `I crossed **${l}**`);
  const missOf = (s, n, x) => x.kind === 'num' && G.numRight(G.parseNum((s.a[n] || [])[0] || ''), x.ans, x) === false;
  function wireCard(s, n, more) {
    const x = q(n), tk = s.tk[n], hand = byHand(s, n, x), missW = !hand && missOf(s, n, x); shots(s, n);
    const show = () => { $('.xgot', app).innerHTML = `<b>${s.mk[n]} of ${x.m}</b> mark${x.m === 1 ? '' : 's'}`; const vd = $('.xvd', app); if (vd) vd.outerHTML = verdict(s, n, x); if (more) more(); const v = $('[data-a=own]', app); if (v) { v.textContent = s.own[n] ? 'Mark it again' : 'Mark my answer'; $('.xsg2', app).innerHTML = s.own[n] ? `You gave it <b>${s.mk[n]} out of ${x.m}</b>.` : 'Show where you did each thing. Then you’ll see your mark.'; } const ex = $('[data-a=exr]', app); if (ex) ex.hidden = !s.own[n]; };
    $$('[data-k]', app).forEach(b => b.onclick = () => { const k = +b.dataset.k, at = tk.indexOf(k); if (at < 0) tk.push(k); else tk.splice(at, 1); b.setAttribute('aria-pressed', at < 0); G.snd('tick'); if (hand && x.kind === 'num' && tk.length > 1) { tk.splice(0, tk.length, k); $$('[data-k]', app).forEach(c => c.setAttribute('aria-pressed', +c.dataset.k === k)); } if (hand) s.mk[n] = x.kind === 'num' ? (!tk.length ? 0 : tk[0] ? 1 : x.m) : tk.length; else if (missW) s.mk[n] = tk.length ? 1 : 0; else if (x.m <= 3) s.mk[n] = /[XO]/.test(x.c) && !tk.includes(0) ? 0 : tk.length; keep(1); show(); });
    const ow = $('[data-a=own]', app); if (ow) ow.onclick = () => { s.ow = s.ow || {}; if (!s.ow[n] || s.ow[n].fin) s.ow[n] = {}; const t = s.a[n]; G.exr.own(Object.assign({ cs: csOf(n), hw: inked(s, n) ? () => { const w = $('.xink[data-ink]', app); return w && w.cloneNode(true); } : 0 }, x), inked(s, n) || s.pap[n] || typeof t !== 'string' ? '' : t, s.ow[n], () => keep(1), mk => { s.mk[n] = mk; s.own[n] = 1; keep(1); show(); }); };
    const ex = $('[data-a=exr]', app); if (ex) ex.onclick = () => G.exr.menu(Object.assign({ cs: csOf(n) }, x));
    const ms = $('[data-a=ms]', app); if (ms) ms.onclick = async () => { ms.textContent = 'Opening…'; try { const c = await P.cropScheme(pk(n).p, pk(n).k); c.forEach((k, j) => { const b = h('<button type="button" class="xfg ph" aria-label="Make it bigger"><img alt="This part of the mark scheme"></button>'), u = k.toDataURL('image/png'); $('img', b).src = u; b.onclick = () => zoom($('img', b)); ms.before(b); }); ms.remove(); } catch (e) { ms.textContent = 'That page didn’t open'; } };
    $$('.msch .xfig', app).forEach(b => b.onclick = () => zoom($('img', b))); $$('[data-big]', app).forEach(b => b.onclick = () => zoom($('img', b))); show();
  }
  function markView() {
    const s = sit(), L = s.todo || tried(s), i = s.mi = Math.max(0, Math.min(L.length - 1, s.mi || 0)), n = L[i], A = all(s); G.hush(false);
    app.innerHTML = `<div class="scr xm mkg"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>Marking ${name(s.p)}</b><span>Question ${i + 1} of ${L.length}</span></div><span class="xtot"></span>${G.look.btn('xb sm')}</header><main class="xbody one"><div class="xans">${card(s, n)}</div></main><footer class="xfoot"><button type="button" class="xb" data-a="p" ${i ? '' : 'disabled'}>Back</button><span class="xgot"></span><button type="button" class="xb main" data-a="n">${i === L.length - 1 ? 'See my result' : 'Next'}</button></footer></div>`;
    wireCard(s, n, () => { $('.xtot', app).innerHTML = `<b>${sum(A.map(k => s.mk[k] || 0))}</b>total so far`; });
    const go = d => { s.mi = i + d; keep(1); markView(); };
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=p]', app).onclick = () => go(-1); $('[data-a=n]', app).onclick = () => i === L.length - 1 ? finish() : go(1);
  }

  /* ---------------- "Check now": one answer, checked straight away ---------------- */
  function check(n) {
    const s = sit(); if (s.pap[n] === 1) s.pap[n] = 2; const go = () => { if (!s.ck[n]) { s.tk[n] = []; delete s.own[n]; auto(s, n); } s.now = n; keep(1); leave(); G.snd(q(n).kind === 'write' ? 'tick' : s.mk[n] === q(n).m ? 'ok' : 'no'); checkView(); };
    if (has(s, n)) return go();
    const v = over('<h1>You haven’t answered this yet</h1><p>Write something first. One point can get you a mark.</p><div class="xrow"><button type="button" class="xb" data-a="f">Show me the answer</button><button type="button" class="xb main" data-a="c">Go back and try</button></div>'); $('[data-a=c]', v).onclick = () => v.remove(); $('[data-a=f]', v).onclick = go; $('[data-a=c]', v).focus();
  }
  /* "I don't get it" in Practice and Quick go: a hint or a lesson */
  function stuck(n) { const x = q(n), teach = () => stuckTeach(n); keep(1); G.teach.choose(G.teach.typeOf(x), () => G.teach.hints(x, teach), teach); }
  function stuckTeach(n) {
    const s = sit(), x = q(n), A = all(s), mark = () => { if (hd(s, n)) return; s.hd = s.hd || {}; s.hd[n] = 1; G.prac.helped(idOf(n)); keep(1); keepTry(s, n, 'help'); };
    const open = G.teach.open(x, { seed: x.seed || 1, next: A.indexOf(n) === A.length - 1 ? 'Carry on' : 'Next question', learned: mark, back: seen => { if (seen) mark(); view(); }, done: () => after(n) }); if (open) leave(); else G.teach.hints(x, () => 0);
  }
  /* several questions on one page: ask which one */
  function which(L) { if (L.length === 1) return stuck(L[0]); const v = over(`<h1>Which question?</h1><div class="xrow">${L.map(n => `<button type="button" class="xb" data-c="${n}">${lab(n)}</button>`).join('')}</div><div class="xrow"><button type="button" class="xb" data-a="c">Close</button></div>`); $('[data-a=c]', v).onclick = () => v.remove(); $$('[data-c]', v).forEach(b => b.onclick = () => { v.remove(); stuck(b.dataset.c); }); }
  /* on to the next question */
  function after(n) {
    const s = sit(), Q = all(s), i = Q.indexOf(n), last = i === Q.length - 1; s.now = undefined;
    if (s.quick) return quickOn(i);
    if (last) { keep(1); doView(n); return finishAsk(); }
    const nx = Q[i + 1], L = screens(s.p, s.sec), sec = secOf(nx), news = sec !== secOf(n) && L.findIndex(c => c.cs === sec); s.at = news >= 0 && news !== false ? news : L.findIndex(c => c.n && c.n.includes(nx)); if (s.wr && news >= 0 && news !== false) { const g = sheets(s.p, s.sec).find(x => x.s === sec); s.pos = { n: g.n, y: 0 }; keep(1); return doView(); } keep(1); doView(nx);
  }
  function checkView() {
    const s = sit(), n = s.now, x = q(n), Q = all(s), i = Q.indexOf(n), last = i === Q.length - 1; G.hush(false); G.unpop();
    app.innerHTML = `<div class="scr xm mkg one1"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>${s.quick ? 'Quick go' : name(s.p)}</b><span>${s.quick ? `Question ${i + 1} of ${Q.length}` : `Checking ${lab(n)}`}</span></div><span></span>${G.look.btn('xb sm')}</header><main class="xbody one"><div class="xans">${card(s, n)}</div></main><footer class="xfoot"><button type="button" class="xb" data-a="again">Try again</button><span class="xgot"></span><button type="button" class="xb main" data-a="n">${s.quick && (s.top || 0) > i ? 'Carry on' : last ? (s.quick ? 'See my result' : 'Finish') : 'Next question'}</button></footer></div>`; if (s.quick) quickRow(s);
    /* a second try shows both */
    const T0 = s.ag && s.ag[n] && G.tries.mine(s, n).find(t => t.k === 'done'), both = T0 && h('<p class="xnote xtry"></p>'); if (both) $('.xans', app).insertBefore(both, $('.xans', app).children[1] || null);
    wireCard(s, n, () => { if (has(s, n)) s.ck[n] = 1; if (both) both.innerHTML = `First try: <b>${T0.got} out of ${T0.max}</b>. Now: <b>${s.mk[n]} out of ${x.m}</b>.`; });
    if (hd(s, n)) $('.xans', app).appendChild(h('<p class="xnote"><b>Learned with help.</b> This one isn’t counted in your marks.</p>'));
    else { const k = G.teach.kind(G.teach.typeOf(x)); if (has(s, n) && x.kind !== 'write' && s.mk[n] < x.m * .6 && k.w >= 1 && !k.o && !s.nt[n]) { k.o = 1; const b = h(G.teach.offerHTML); $('.xans', app).appendChild(b); $('.btn', b).onclick = () => stuckTeach(n); keep(1); } }
    $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); };
    /* a written answer stays, so you can make it better. A choice or a number is cleared */
    $('[data-a=again]', app).onclick = async e => { e.currentTarget.disabled = true; const mineToo = has(s, n) && !hd(s, n); if (mineToo) { const t = await keepTry(s, n, 'done'); s.ag = s.ag || {}; s.ag[n] = 1; await cleanPage(s, n, t); G.toast('Your first try is saved.'); } [s.a, s.w, s.tk, s.own, s.ck, s.sk || {}].forEach(o => { delete o[n]; }); delete s.now; if (s.pap[n]) s.pap[n] = 1; keep(1); s.quick ? quickView() : doView(n); };
    const on = () => {
      if (has(s, n) && !hd(s, n)) { G.prac.note(idOf(n), s.mk[n], x.m, !!s.nt[n]); if (!s.nt[n]) G.teach.mark(G.teach.typeOf(x), s.mk[n], x.m); s.nt[n] = 1; keepTry(s, n, 'done'); } after(n);
    };
    $('[data-a=n]', app).onclick = () => {
      if ((x.kind !== 'write' && !byHand(s, n, x)) || s.tk[n].length || s.own[n] || !has(s, n)) return on();
      const big = x.kind === 'write' && x.m > 3, v = over(big ? '<h1>This isn’t marked yet</h1><p>If you go on now, this answer gets <b>0 marks</b>.</p><div class="xrow"><button type="button" class="xb" data-a="f">Go on with 0 marks</button><button type="button" class="xb main" data-a="c">Go back and mark it</button></div>' : '<h1>No ticks yet</h1><p>You haven’t ticked anything, so this answer gets <b>0 marks</b>.</p><div class="xrow"><button type="button" class="xb" data-a="f">Yes, 0 marks</button><button type="button" class="xb main" data-a="c">Go back and tick</button></div>'); $('[data-a=c]', v).onclick = () => { v.remove(); const t = $('.xtk,.own', app); if (t) t.scrollIntoView({ block: 'center' }); }; $('[data-a=f]', v).onclick = on; $('[data-a=c]', v).focus();
    };
  }

  /* ---------------- Quick go: 5, 10 or 15 minutes ---------------- */
  /* marks that fit the time, at the real exam's speed, with a little time to read the case study */
  const FIT = { 5: [[1, 3], [2, 2], [1, 1, 2]], 10: [[1, 2, 2, 3], [1, 6], [1, 1, 3, 3]], 15: [[1, 1, 3, 6], [2, 3, 6], [1, 1, 9], [2, 9], [12]] };
  function pick(m) {
    const real = P.order().some(P.has), ours = new Set(G.BQW), pool = G.prac.pool(null, 'mix', real ? 'all' : 'new').filter(n => /^[rmq]/.test(n) && !(real && n[0] === 'm') || n[0] === 'b' && ours.has(n.slice(2))), seen = G.S.prac.log || {}, mk = n => W(n).m, sec = n => secOf(pk(n).k), last = (S().sits.quick || {}).L || [];
    const make = F => { const out = [], T = new Set(); for (const k of F) { const A = pool.filter(n => mk(n) === k && !out.includes(n) && (k >= 6 || sec(n) === 'A')); if (!A.length) return null; const w = n => (seen[n] ? seen[n].n : 0) * 2 + (last.includes(n) ? 6 : 0) + (G.qMeta(n).t.some(t => T.has(t)) ? 1.5 : 0) + (out.length && (out[out.length - 1][0] === 'r') === (n[0] === 'r') ? .6 : 0) + Math.random(); const n = A.map(a => [w(a), a]).sort((a, b) => a[0] - b[0])[0][1]; out.push(n); G.qMeta(n).t.forEach(t => T.add(t)); } return out; };
    for (const F of FIT[m].slice().sort(() => Math.random() - .5)) { const L = make(F); if (L) return L; } let left = Math.round(m * 90 / 105); return pool.sort((a, b) => mk(a) - mk(b)).filter(n => (left -= mk(n)) >= 0);
  }
  function quick(m) { const L = pick(m); if (!L.length) { G.toast('Turn on a topic in Topics first.'); return; } S().sits.quick = Object.assign({ quick: m, L, id: Date.now(), sd: G.seed(), at: 0, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: S().qt ? 1 : 0, paper: 0, ph: 'do' }, checks()); S().cur = 'quick'; G.save(); view(); }
  G.exam.pick = pick; G.exam.quick = quick;
  /* back to any question in this Quick go. top: how far I've got, so Carry on goes there */
  function quickRow(s) {
    s.top = Math.max(s.top || 0, s.at); const N = s.L.slice(0, s.top + 1).map(n => ({ st: hd(s, n) ? 'help' : s.ck[n] ? (s.mk[n] >= W(n).m ? 'ok' : s.mk[n] ? 'part' : 'no') : s.sk && s.sk[n] ? 'skip' : '' })); if (N.length < 2) return;
    const go = i => { if (i === s.at) return; s.at = i; s.now = s.ck[s.L[i]] ? s.L[i] : undefined; keep(1); leave(); view(); }; $('.xm', app).insertBefore(G.tries.row(N, s.at, go, s.at ? () => go(s.at - 1) : null), $('.xbody', app));
  }
  function quickOn(i) { const s = sit(), far = s.top || 0; s.now = undefined; if (far > i) { s.at = far; s.now = s.ck[s.L[far]] ? s.L[far] : undefined; keep(1); return view(); } if (i === s.L.length - 1) return quickDone(); s.at = i + 1; keep(1); quickView(); }
  function quickView() {
    const s = sit(), n = s.L[s.at], x = q(n), { p, k } = pk(n), sec = secOf(k), hasBook = sec !== 'A' && src(p).cs[sec]; G.hush(true); G.unpop();
    app.innerHTML = `<div class="scr xm do qk"><header class="xbar"><button type="button" class="xb sm" data-a="x">Leave</button><div class="xttl"><b>Quick go</b><span>Question ${s.at + 1} of ${s.L.length}</span></div><span class="xtime" role="timer"></span>${hasBook ? '<button type="button" class="xb sm" data-a="book" aria-expanded="false">Case study</button>' : ''}${G.look.btn('xb sm')}</header><main class="xbody"><div class="xbook" hidden></div><div class="xans"><p class="xsrc">${x.real ? `${name(p)}, question ${lab(n)}` : name(p)}</p>${hasBook ? '<p class="xsrc"><b>Read the case study first.</b> Tap Case study at the top.</p>' : ''}${question(s, n, true)}</div></main><footer class="xfoot"><button type="button" class="xb" data-a="skip">${(s.top || 0) > s.at ? 'Carry on' : 'Skip'}</button><button type="button" class="xb" data-a="idk2">I don’t get it</button><button type="button" class="xb main" data-a="chk2">Check now</button></footer></div>`;
    $$('.xq', app).forEach(e => wire(s, e)); wireBook(s, p, sec, [n], p + sec);
    inkOff(); $('[data-a=x]', app).onclick = () => { keep(1); G.pastPapers(); }; $('[data-a=chk2]', app).onclick = () => check(n); $('[data-a=idk2]', app).onclick = () => stuck(n); $('[data-a=skip]', app).onclick = () => { if (!s.ck[n] && !hd(s, n) && !(s.sk && s.sk[n])) { s.sk = s.sk || {}; s.sk[n] = 1; keepTry(s, n, 'skip'); } quickOn(s.at); }; quickRow(s);
    paint(); run();
  }
  function quickDone() { const s = sit(), T = s.L.filter(n => s.ck[n] && !hd(s, n)), got = sum(T.map(n => s.mk[n])); leave(); s.ph = 'done'; s.pay = T.length ? 1 + Math.ceil(got / 2) : 0; G.plan.did('quick'); keep(1); quickEnd(); if (s.pay) G.earn(s.pay, $('.xbig', app)); }
  function quickEnd() {
    const s = sit(), T = s.L.filter(n => s.ck[n] && !hd(s, n)), got = sum(T.map(n => s.mk[n])), max = sum(T.map(n => W(n).m)), low = T.filter(n => s.mk[n] < W(n).m * .6); G.hush(false);
    app.innerHTML = `<div class="scr xm mkg res"><header class="xbar"><button type="button" class="xb sm" data-a="x">Past papers</button><div class="xttl"><b>Quick go</b><span>${s.quick} minutes</span></div><span></span>${G.look.btn('xb sm')}</header><main class="xbody one"><div class="xans"><div class="xbox xbig"><b>${T.length ? `${got} out of ${max} mark${max === 1 ? '' : 's'}` : s.L.some(n => hd(s, n)) ? 'You learned something new' : 'You skipped every question'}</b>${s.timer ? `<p>You took ${hm(Math.max(1, Math.round(s.used / 60)))}.</p>` : ''}${s.pay ? `<p>+£${s.pay} into your savings.</p>` : ''}</div>`
      + `<div class="xbox"><h2>Your questions</h2><div class="xrs nob">${s.L.map(n => { const { p } = pk(n), t = G.qMeta(n).t[0]; return `<div><span>${G.QNAME[W(n).c]}: <b>${t}</b> ${tname(t)}<br><small>${name(p)}${isBq(n) ? '' : ', ' + lab(n)}</small></span><b>${hd(s, n) ? 'Learned with help' : s.ck[n] ? `${s.mk[n]} of ${W(n).m}` : 'Skipped'}</b></div>`; }).join('')}</div>${low.length ? `<p>${low.length === 1 ? 'The question' : `The ${low.length} questions`} with low marks will come back in Topic Practice, starting tomorrow.</p>` : ''}</div>`
      + `<div class="xrow"><button type="button" class="xb main" data-a="more">Another ${s.quick} minutes</button><button type="button" class="xb" data-a="home">Home</button>${G.plan.next() ? '<button type="button" class="xb" data-a="plan">My mock plan</button>' : ''}</div></div></main></div>`;
    if ($('[data-a=plan]', app)) $('[data-a=plan]', app).onclick = G.plan.page; $('[data-a=x]', app).onclick = G.pastPapers; $('[data-a=home]', app).onclick = G.home; $('[data-a=more]', app).onclick = () => quick(s.quick);
  }

  /* ---------------- the result ---------------- */
  /* in Practice, questions you didn’t try don’t count against you */
  const hd = (s, n) => !!(s.hd && s.hd[n]), tried = s => s.chk ? all(s).filter(n => has(s, n) && !hd(s, n)) : all(s);
  function finish() {
    const s = sit(), L = tried(s), got = sum(L.map(n => s.mk[n] || 0)), max = sum(L.map(n => W(n).m)), old = S().log.find(x => x.id === s.id);
    L.forEach(n => G.prac.note(qid(s.p, n), s.mk[n] || 0, src(s.p).qs[n].m, !!old || !!(s.nt && s.nt[n]))); s.ph = 'done'; delete s.todo;
    if (old) { old.got = got; } else { const first = !S().log.some(x => x.p === s.p && x.sec === s.sec); S().log.push({ id: s.id, p: s.p, sec: s.sec, got, max, day: G.day() }); S().log = S().log.slice(-40); s.pay = first && L.length > 4 ? 5 + Math.ceil(got / 2) : L.length > 4 ? 5 : 1 + Math.ceil(got / 2); }
    keep(1); result(); if (!old) G.earn(s.pay, $('.xbig', app));
    (async () => { let D; try { if (s.ik) D = await G.ink.load('x' + s.id); } catch (e) { /* no handwriting */ } for (const n of L) if (has(s, n)) await keepTry(s, n, 'done', D); })();
  }
  const table = (s, by) => { const o = {}; tried(s).forEach(n => by(n).forEach(k => { o[k] = o[k] || [0, 0]; o[k][0] += s.mk[n] || 0; o[k][1] += src(s.p).qs[n].m; })); return o; };
  const topics = s => table(s, n => G.qMeta(qid(s.p, n)).t), tname = t => (G.TOPICS.find(x => x.id === t) || {}).name || { 2.4: 'Making financial decisions', 2.5: 'Making human resource decisions' }[t] || '';
  G.exam.weak = s => { const o = topics(s), L = Object.keys(o).filter(t => G.topics[t] && o[t][0] < o[t][1]); return L.sort((a, b) => (o[a][0] + .5) / (o[a][1] + 1) - (o[b][0] + .5) / (o[b][1] + 1) || o[b][1] - o[a][1])[0]; };
  function result() {
    const s = sit(), o = topics(s), y = table(s, n => [G.QNAME[src(s.p).qs[n].c]]), L = tried(s), got = sum(L.map(n => s.mk[n] || 0)), max = sum(L.map(n => W(n).m)), w = G.exam.weak(s), low = L.filter(n => (s.mk[n] || 0) < src(s.p).qs[n].m * .6); G.hush(false);
    const rows = (t, o, nm) => `<div class="xbox"><h2>${t}</h2><div class="xrs">${Object.keys(o).sort().map(k => `<div><span>${nm(k)}</span><b>${o[k][0]} of ${o[k][1]}</b><i><em style="width:${o[k][0] / o[k][1] * 100}%"></em></i></div>`).join('')}</div></div>`;
    app.innerHTML = `<div class="scr xm mkg res"><header class="xbar"><button type="button" class="xb sm" data-a="x">Past papers</button><div class="xttl"><b>${name(s.p)}</b><span>${secName(s.sec)}</span></div><span></span>${G.look.btn('xb sm')}</header><main class="xbody one"><div class="xans"><div class="xbox xbig"><b>${got} out of ${max} mark${max === 1 ? '' : 's'}</b><p>${s.chk && L.length < all(s).length ? `${all(s).some(n => hd(s, n)) ? 'Questions you learned with help aren’t counted. ' : ''}This is for the ${L.length === 1 ? 'one question' : `${L.length} questions`} you answered, out of ${all(s).length}. ` : ''}${s.timer ? `You took ${hm(Math.max(1, Math.round(s.used / 60)))}. ` : ''}Grade boundaries change every year, so there’s no grade here.</p>${s.pay ? `<p>+£${s.pay} into your savings.</p>` : ''}</div>`
      + (w ? `<div class="xbox"><h2>What to do next</h2><p>Your weakest topic here is <b>${w} ${tname(w)}</b>.</p><button type="button" class="xb main" data-a="go">Practise ${w} now</button>${low.length ? `<p>${low.length} question${low.length === 1 ? '' : 's'} with low marks will come back in Topic Practice, starting tomorrow.</p>` : ''}</div>` : got === max ? `<div class="xbox"><h2>What to do next</h2><p>Full marks. ${L.length < all(s).length ? 'Next time, try the other questions.' : 'Try another paper.'}</p></div>` : '')
      + rows('Marks by topic', o, k => `<b>${k}</b> ${tname(k)}${G.topics[k] ? '' : ' (not in the game yet)'}`) + '<p class="xnote">Some questions cover two topics, so they count in both.</p>' + rows('Marks by kind of question', y, k => k)
      + `<div class="xrow"><button type="button" class="xb" data-a="re">Look at my marking again</button><button type="button" class="xb" data-a="home">Home</button></div></div></main></div>`;
    $('[data-a=x]', app).onclick = G.pastPapers; $('[data-a=home]', app).onclick = G.home; $('[data-a=re]', app).onclick = () => { s.ph = 'mark'; s.mi = 0; keep(1); markView(); }; if (w) $('[data-a=go]', app).onclick = () => G.practise(w);
  }
})();
