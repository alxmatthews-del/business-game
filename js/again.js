/* Going back to any question. Every try is kept: what I wrote, my marks, and which question it was.
   A try: { id, seed, k: 'done' | 'skip' | 'help', got, max, d: day, n: time, a, w, pap: my answer, tn: number of the working-out page,
            src: 'q' Quick go or 'p' past paper, hw: copies of my handwriting }
   Real questions are kept as a number only, never their words. */
(function () {
  const G = window.G, { h, $, $$, esc } = G, app = document.getElementById('app'), S = () => G.S.prac;
  const A = G.tries = {}, all = () => S().tries = S().tries || [];
  /* questions with new numbers each time are different questions */
  A.key = (id, seed) => /^[sg]:/.test(id) ? `${id}#${seed || 0}` : id;
  const keyOf = t => A.key(t.id, t.seed);
  A.of = key => all().filter(t => keyOf(t) === key);
  A.last = key => { const L = A.of(key); return L[L.length - 1]; };
  let clock = 0; const stamp = () => (clock = Math.max(clock + 1, Date.now()));
  A.add = t => { t.n = stamp(); t.d = G.day(); all().push(t); if (!t.src) A.seen(t.id, t.seed); return t; };
  /* one small number for each question I've done today */
  A.today = () => { const s = S(); if (!s.ses || s.ses.d !== G.day()) s.ses = { d: G.day(), L: [] }; return s.ses.L; };
  A.seen = (id, seed) => { const k = A.key(id, seed), L = A.today(); if (!L.includes(k)) L.push(k); };
  const SAY = { ok: ['✓', 'right'], part: ['½', 'some marks'], no: ['✗', 'wrong'], skip: ['–', 'skipped'], help: ['?', 'learned with help'], '': ['', 'now'] };
  A.state = t => !t ? '' : t.k !== 'done' ? t.k : t.got >= t.max ? 'ok' : t.got ? 'part' : 'no';
  A.word = t => { const s = A.state(t); return s === 'skip' ? 'Skipped' : s === 'help' ? 'Learned with help' : t ? `${t.got} out of ${t.max}` : ''; };
  /* "First try: 1 out of 3. Now: 3 out of 3." */
  A.line = L => L.length < 2 ? '' : `<p class="tries"><span>First try: <b>${low(A.word(L[0]))}</b>.</span> <span>Now: <b>${low(A.word(L[L.length - 1]))}</b>.</span></p>`;
  const low = s => s.charAt(0).toLowerCase() + s.slice(1);
  A.star = (key, on) => { const s = S().star = S().star || {}; if (on !== undefined) { if (on) s[key] = 1; else delete s[key]; G.save(); } return !!s[key]; };

  /* the Back button and the row of small numbers. L: [{ st, n }]   at: which one is open   go(i)   back() */
  A.row = function (L, at, go, back) {
    const v = h(`<nav class="nums" aria-label="Questions you’ve done"><button type="button" class="btn quiet nback" ${back ? '' : 'disabled'}>Back</button><div class="nrow">${L.map((x, i) => `<button type="button" class="nq ${x.st || ''} ${i === at ? 'now' : ''}" data-i="${i}" aria-label="Question ${i + 1}, ${SAY[x.st || ''][1]}" ${i === at ? 'aria-current="true"' : ''}><b>${i + 1}</b><i>${SAY[x.st || ''][0]}</i></button>`).join('')}</div></nav>`);
    $$('.nq', v).forEach(b => b.onclick = () => { G.snd('tick'); go(+b.dataset.i); }); $('.nback', v).onclick = () => { G.snd('tick'); back(); };
    requestAnimationFrame(() => { const r = $('.nrow', v), n = $('.now', v) || r.lastElementChild; if (n) r.scrollLeft = n.offsetLeft - r.clientWidth + n.offsetWidth + 60; }); return v;
  };

  /* ---------------- My questions ---------------- */
  const FIL = [['all', 'All'], ['no', 'Got wrong'], ['help', 'Learned with help'], ['skip', 'Skipped'], ['star', 'Want to redo']];
  A.list = () => {
    const by = new Map(); all().forEach(t => { const k = keyOf(t); by.delete(k); by.set(k, t); });
    /* questions from before tries were kept */
    const old = Object.keys(S().log || {}).filter(id => G.prac.meta(id) && !by.has(id) && !all().some(t => t.id === id)).map(id => { const l = S().log[id]; return { id, seed: 0, k: l.n ? 'done' : 'help', got: l.got, max: l.max || G.prac.meta(id).m, d: l.day || l.hp || 0, n: 0, old: 1 }; });
    return old.concat(Array.from(by.values())).reverse().filter(t => G.prac.meta(t.id));
  };
  A.count = () => A.list().length;
  const fits = (t, f) => f === 'all' || (f === 'star' ? A.star(keyOf(t)) : f === 'no' ? t.k === 'done' && t.got < t.max * .6 : t.k === f);
  A.page = function () {
    const s = S(), f = s.mf = FIL.some(x => x[0] === s.mf) ? s.mf : 'all', L = A.list(), M = L.filter(t => fits(t, f)), show = s.mn = Math.max(20, s.mn || 20);
    const about = t => { const m = G.prac.meta(t.id), ok = G.prac.ready(t.id), q = ok ? G.question(t.id, t.seed) : null, w = q ? (q.real || q.gg ? q.q : G.plain(q.q)) : 'Add this paper again to see it.', u = (m.u || []).find(x => G.topicName(x)) || m.t[0]; return `<small>${u} ${G.topicName(u) || ''}</small><span class="mqq">${esc(w.length > 110 ? w.slice(0, 105).replace(/\s\S*$/, '') + '…' : w)}</span>`; };
    G.ui.sheet('My questions', (A.roundsOf().length ? '<button type="button" class="btn xtr" data-a="rnd">Questions from topic rounds</button>' : '') + `<div class="mfil" role="group" aria-label="Which questions">${FIL.map(([k, n]) => `<button type="button" class="btn ${k === f ? 'on' : ''}" data-f="${k}" aria-pressed="${k === f}">${n}: ${L.filter(t => fits(t, k)).length}</button>`).join('')}</div>`
      + (M.length ? `<div class="mql">${M.slice(0, show).map((t, i) => `<div class="mq"><button type="button" class="mqb" data-i="${i}">${about(t)}<span class="mqr ${A.state(t)}">${SAY[A.state(t)][0]} ${A.word(t)}${A.of(keyOf(t)).length > 1 ? `. ${A.of(keyOf(t)).length} tries` : ''}</span></button><button type="button" class="mstar" data-s="${i}" aria-pressed="${A.star(keyOf(t))}" aria-label="Want to redo"><i>${A.star(keyOf(t)) ? '★' : '☆'}</i><small>Redo</small></button></div>`).join('')}</div>` + (M.length > show ? '<button type="button" class="btn xtr" data-a="more">Show more</button>' : '')
        : `<p class="say">${{ all: 'You haven’t done any questions yet.', no: 'Nothing here. You haven’t got any wrong.', help: 'Nothing here yet. Tap <b>I don’t get it</b>, then <b>Teach me how</b>.', skip: 'Nothing here. You haven’t skipped any.', star: 'Tap the star next to a question. Then you’ll find it here.' }[f]}</p>`), G.practice);
    const body = $('.sheet .body', app); body.scrollTop = s.my || 0; body.addEventListener('scroll', () => { s.my = Math.round(body.scrollTop); });
    $$('[data-f]', app).forEach(b => b.onclick = () => { s.mf = b.dataset.f; s.my = 0; s.mn = 20; G.save(); G.snd('tick'); A.page(); });
    $$('[data-i]', app).forEach(b => b.onclick = () => { const t = M[b.dataset.i]; if (!G.prac.ready(t.id)) return G.toast('Add this paper again to see the question.'); G.save(); G.snd('tick'); G.prac.look(keyOf(t), 'mine'); });
    $$('[data-s]', app).forEach(b => b.onclick = () => { const k = keyOf(M[b.dataset.s]), on = !A.star(k); A.star(k, on); G.snd('tick'); b.setAttribute('aria-pressed', on); $('i', b).textContent = on ? '★' : '☆'; const c = $('[data-f=star]', app); c.textContent = `Want to redo: ${L.filter(t => fits(t, 'star')).length}`; });
    const r = $('[data-a=rnd]', app); if (r) r.onclick = () => { G.snd('tick'); A.rounds('mine'); };
    const m = $('[data-a=more]', app); if (m) m.onclick = () => { s.mn = show + 20; A.page(); };
  };

  /* ---------------- topic rounds that have finished ----------------
     G.S.rq: [{ id, n: the round, who, d: day, h: each question, with every try (right, wrong, skipped, learned with help) }]
     What the old screens looked like is big, so it is kept beside the save, on this device only */
  let dbp = null; const mem = new Map();
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open('rainy-day-rounds', 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'k' }); r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null); } catch (e) { res(null); } }));
  const tx = (mode, fn) => open().then(db => db ? new Promise(res => { try { const t = db.transaction('s', mode), q = fn(t.objectStore('s')); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => res(null); } catch (e) { res(null); } }) : null);
  const RQ = () => G.S.rq = G.S.rq || [], bare = h => h.map(H => ({ i: H.i, e: H.e, t: H.t.map(t => ({ ok: t.ok })) })), pics2 = (id, h) => { const v = { k: id, h: h.map(H => H.t.map(t => t.hh || '')) }; mem.set(id, v); return tx('readwrite', s => s.put(v)); };
  A.keepRound = c => {
    const L = RQ(), r = { id: c.rid = stamp(), n: c.n, who: c.who, d: G.day(), h: bare(c.hist) }; L.push(r); pics2(r.id, c.hist);
    /* the newest three goes at each round are plenty */
    const same = L.filter(x => x.n === c.n); if (same.length > 3) { L.splice(L.indexOf(same[0]), 1); mem.delete(same[0].id); tx('readwrite', s => s.delete(same[0].id)); }
  };
  A.roundTry = c => { const r = RQ().find(x => x.id === c.rid); if (r) { r.h = bare(c.hist); pics2(r.id, c.hist); } };
  A.roundOf = c => RQ().find(x => x.id === c.rid);
  const there = r => r.h && r.h.length && (r.n === 'visit' || r.n === 'mix' || G.nights[r.n]);
  A.roundsOf = n => RQ().filter(r => there(r) && (!n || r.n === n));
  A.openRound = async (r, i, from) => { const v = mem.get(r.id) || await tx('readonly', s => s.get(r.id)); G.lookOld(Object.assign({}, r, { h: r.h.map((H, k) => Object.assign({}, H, { t: H.t.map((t, j) => ({ ok: t.ok, hh: v && v.h[k] && v.h[k][j] || '' })) })) }), i, from); };
  const RS = { 1: 'ok', 0: 'no', 2: 'help', '-1': 'skip' }, ago = d => { const n = G.day() - d; return n < 1 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`; };
  /* n: one round, 'mine' when I came from My questions, or nothing for all of them */
  A.rounds = function (n) {
    const one = n && G.nights[n], L = A.roundsOf(one ? n : '').slice().reverse(); if (!L.length) return G.map();
    const name = r => r.n === 'visit' ? 'Questions from before' : r.n === 'mix' ? 'Mixed questions' : G.nights[r.n].title, top = r => { const N = G.nights[r.n]; if (!N) return ''; const l = G.nightLabel(N); return `${/^\d/.test(l) || !N.topic || N.topic.length > 3 ? '' : N.topic + ' '}${l}. `; };
    G.ui.sheet('My answers', `<p class="job">Tap a number to see the question and your answer.</p>${L.map((r, k) => { const last = r.h.map(H => H.t[H.t.length - 1].ok), ok = last.filter(x => x === 1).length; return `<div class="setcol rcard"><small>${top(r)}${ago(r.d)}</small><b>${name(r)}</b><p>${ok} of ${last.length} right</p><div class="rnums">${last.map((o, i) => `<button type="button" class="nq ${RS[o]}" data-r="${k}" data-i="${i}" aria-label="Question ${i + 1}, ${SAY[RS[o]][1]}"><b>${i + 1}</b><i>${SAY[RS[o]][0]}</i></button>`).join('')}</div></div>`; }).join('')}`, n === 'mine' ? A.page : G.map);
    $$('[data-i]', app).forEach(b => b.onclick = () => A.openRound(L[+b.dataset.r], +b.dataset.i, n));
  };

  /* ---------------- questions from Quick go and past papers ---------------- */
  /* s: the sitting   n: the question   was: my answer   Z, W: what I wrote by hand. The same answer is one try, not two */
  A.paper = function (s, n, id, x, k, was, Z, W) {
    const sig = [k, JSON.stringify(was.a), was.w || '', was.pap || 0, Z.concat([[0, 0, W]]).map(z => z[2].map(e => e.id).join()).join('/')].join('|').slice(0, 9000), tr = s.tr = s.tr || {}, old = tr[n] && all().find(z => z.n === tr[n][0]);
    if (old && tr[n][1] === hash(sig)) { old.got = was.got; G.save(); return old; }
    const t = A.add({ id, seed: x.seed || 0, k, got: was.got, max: x.m, a: was.a === null ? undefined : was.a, w: was.w, pap: was.pap, src: s.quick ? 'q' : 'p' }); tr[n] = [t.n, hash(sig)];
    if (Z.length || W.length) { t.hw = { z: Z.map(z => [z[0], z[1].map(Math.round)]), w: W.length ? 1 : 0 }; const put = Promise.all(Z.flatMap(z => z[2].map(e => G.ink.put('t' + t.n, z[0], e))).concat(W.map(e => G.ink.put('t' + t.n, 'w', e)))); Object.defineProperty(t, 'put', { value: put, configurable: true }); }
    G.save(); return t;
  };
  const hash = t => { let v = 5381; for (let i = 0; i < t.length; i++) v = (v * 33 ^ t.charCodeAt(i)) >>> 0; return v; };
  A.mine = (s, n) => { const t = s.tr && s.tr[n] && all().find(z => z.n === s.tr[n][0]); return t ? A.of(keyOf(t)).filter(z => z.n >= s.id) : []; };
})();
