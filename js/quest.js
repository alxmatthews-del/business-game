/* Side quests: small stories where you fix somebody's business.
   Each quest is a set of scenes (content/quests-*.js). The scene you are on, your choices and your numbers are saved after every step. */
(function () {
  const G = window.G, h = G.h, $ = G.$, $$ = G.$$, T = G.T, gbp = G.gbp, W = G.world, N = G.town, app = document.getElementById('app'), S = () => G.S.town;
  const Q = G.quest = {}; G.QUESTS = [];
  Q.add = q => G.QUESTS.push(q);
  const FIRST = 120, AGAIN = 5; Q.pay = FIRST;
  let c = null;
  const first = q => G.NAMES[q.who].split(',')[0];
  const get = id => G.QUESTS.find(q => q.id === id);
  Q.now = () => c;

  Q.open = function (id) {
    const q = get(id), s = S(); if (!q) return N.map();
    if (!s.q[id] || !q.nodes[s.q[id].n] && !END[s.q[id].n]) { s.q[id] = { n: q.first || 'start', seed: G.seed(), v: {}, slips: 0, again: s.won[id] ? 1 : 0 }; s.clue[id] = []; }
    s.at = q.place; G.save(); show(q);
  };
  const again = q => { const s = S(); s.q[q.id] = { n: q.redo || 'start', seed: G.seed(), v: {}, slips: 0, again: s.won[q.id] ? 1 : 0, t: (s.q[q.id].t || 0) + 1 }; s.clue[q.id] = []; G.save(); show(q); };

  function show(q) {
    const st = S().q[q.id], order = Object.keys(q.nodes), i = END[st.n] ? order.length : order.indexOf(st.n), el = G.ui.shell('', Math.min(1, (i + (END[st.n] ? END[st.n].at : 0)) / (order.length + 1)));
    const scr = $('.scr', app); scr.classList.add('quest'); document.body.classList.toggle('calm', G.calm());
    const hb = $('[data-a=home]', app); hb.innerHTML = G.ICON.map; hb.setAttribute('aria-label', 'Save and go back to town'); hb.onclick = () => { G.save(); G.tune(null); N.open(q.place, { quiet: 1 }); };
    const right = $('.r', el.foot), d = q.make ? q.make(G.rng(st.seed)) : {};
    c = {
      q, st, d, v: st.v, stage: el.stage, inn: el.inn, panel: el.panel, foot: el.foot, r: G.rng(st.seed + 31 * (i + 1)), isQ: false, step: {},
      save: v => { if (v !== undefined) c.sub = st.sub = v; G.save(); }, sub: st.sub, count: t => { const e = $('.ct', app); if (e) e.textContent = t || ''; }, turns: () => 0,
      go: n => { st.n = n; st.sub = null; G.save(); show(q); }, slip: n => { st.slips += n || 1; G.save(); G.snd('no'); },
      main: (t, fn, off) => { if (t === null) { right.innerHTML = ''; return; } let b = $('.btn.main', right); if (!b) { right.innerHTML = '<button type="button" class="btn main"></button>'; b = $('.btn.main', right); } b.textContent = t; b.disabled = !!off; b.onclick = fn; },
      alt: (t, fn) => { $$('.altb', el.inn).forEach(x => x.remove()); if (t) { const b = h(`<button type="button" class="btn altb">${t}</button>`); b.onclick = fn; el.inn.appendChild(b); } },
      flat: () => scr.classList.add('flat'), clue: t => { const L = S().clue[q.id] = S().clue[q.id] || []; if (!L.includes(t)) { L.push(t); G.save(); } }, fit: () => G.ui.refit(el)
    };
    Object.assign(c, make(el));
    const top = el.stage.getBoundingClientRect(); N.backdrop(q.place, q.x, Math.round(top.bottom - 14)); G.ui.observe(el);
    $('[data-a=help]', app).onclick = () => { const t = (q.help || {})[st.n] || q.tip; G.pop(`<h3>Another way to see it</h3><p>${T(t)}</p>`); };
    c.count(`Helping ${first(q)}`); const n = q.nodes[st.n] || END[st.n].show; n(c); G.ui.refit(el); requestAnimationFrame(() => G.ui.refit(el)); N.tick();
  }

  /* ---------------- the scenes ---------------- */
  const spk = (who, m) => who ? `<div class="spk"><span class="fc">${who === 'letter' ? G.art('letter') : G.face(who, m)}</span><b>${G.NAMES[who] ? G.NAMES[who].split(',')[0] : ''}</b></div>` : '';
  Q.spk = spk;
  function make(el) {
    const X = {};
    /* pic is the same as in the rounds. room puts it indoors. */
    X.scene = (pic, room) => { if (typeof pic === 'function') return G.chartOn(el.stage, () => pic(el.stage)); G.pic(el.stage, pic); const who = (Array.isArray(pic) ? pic : [pic || '']).filter(q => q && !q.chip); $$('.sp', el.stage).forEach((e, i) => { if (who[i]) e.dataset.a = who[i].a || who[i]; }); if (room) { const e = h(`<div class="qroom">${G.art(room).replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ')}</div>`); el.stage.prepend(e); } };
    /* everybody on the stage reacts to what you just did */
    X.react = (m, hop) => $$('.sp.who', el.stage).forEach(e => { if (e.dataset.a !== 'you' && e.dataset.a !== 'cat') G.live.mood(e, m); e.classList.remove('hop', 'shk'); void e.offsetWidth; e.classList.add(hop ? 'hop' : 'shk'); });
    const speak = o => { if (!o.who || o.who === 'letter') return; G.voice(o.who, o.say); const e = $(`.sp[data-a="${o.who}"]`, el.stage); if (e) e.classList.add('talks'); };
    X.words = o => spk(o.who, o.m) + (o.kick ? `<p class="kicker">${o.kick}</p>` : '') + G.sayHTML(o.say, o.ask ? 'ques' : '') + (o.html || '');
    X.talk = o => { X.scene(o.pic, o.room); el.inn.innerHTML = X.words(o); speak(o); c.main(o.t || 'Next', typeof o.go === 'string' ? () => c.go(o.go) : o.go); };
    /* opts: [{t, a, s, fn}] each one does something */
    X.choose = o => {
      X.scene(o.pic, o.room); const idx = o.keep ? o.opts.map((_, i) => i) : c.r.shuffle(o.opts.map((_, i) => i)), pics = o.opts.every(x => x.a);
      el.inn.innerHTML = X.words(Object.assign({ ask: 1 }, o)) + `<div class="opts ${pics ? 'pics ' + (idx.length === 3 ? 'three' : 'two') : ''}">${idx.map(i => `<button type="button" class="opt" data-i="${i}">${o.opts[i].a ? G.art(o.opts[i].a, o.opts[i].o) : ''}<span>${G.TF(o.opts[i].t)}${o.opts[i].s ? `<small>${G.TF(o.opts[i].s)}</small>` : ''}</span></button>`).join('')}</div>`; c.main(null); speak(o);
      $$('.opt', el.inn).forEach(b => b.onclick = () => { if (b.disabled) return; const x = o.opts[b.dataset.i]; G.snd('tick'); x.fn(b, x); });
    };
    /* a wrong pick: it says why, and you pick again */
    X.no = (b, t, gag, free) => { b.classList.add('no'); b.disabled = true; if (!free) c.slip(); else G.snd('no'); G.setFb(c, 'no', t); X.react('shock'); G.live.gag(el.stage, gag); };
    X.yes = (b, t, label, next) => { $$('.opt', el.inn).forEach(x => { x.disabled = true; if (x !== b) x.style.display = 'none'; }); b.classList.add('ok'); $$('.fbbox', el.inn).forEach(x => x.remove()); G.snd('ok'); $$('.lvr', el.stage).forEach(x => x.remove()); X.react('happy', 1); G.setFb(c, 'yes', t); c.main(label, typeof next === 'string' ? () => c.go(next) : next); };
    /* tick two, then check */
    X.tick = o => { X.scene(o.pic, o.room); const idx = c.r.shuffle(o.opts.map((_, i) => i)), on = new Set();
      el.inn.innerHTML = X.words(Object.assign({ ask: 1 }, o)) + `<div class="opts ${o.duo ? 'duo' : ''}">${idx.map(i => `<button type="button" class="opt" aria-pressed="false" data-i="${i}"><span>${T(o.opts[i].t)}</span></button>`).join('')}</div>`; const ready = () => c.main('Check', check, on.size !== o.n);
      $$('.opt', el.inn).forEach(b => b.onclick = () => { if (b.disabled) return; const i = +b.dataset.i; if (on.has(i)) on.delete(i); else { if (on.size >= o.n) return G.toast(`Pick only ${o.n}. Tap one again to undo it.`); on.add(i); } b.classList.toggle('sel', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); G.snd('tick'); ready(); });
      const check = () => { const bad = [...on].filter(i => !o.opts[i].ok); if (!bad.length) { $$('.opt', el.inn).forEach(b => { b.disabled = true; if (on.has(+b.dataset.i)) { b.classList.remove('sel'); b.classList.add('ok'); } else b.style.display = 'none'; }); G.snd('ok'); $$('.lvr', el.stage).forEach(x => x.remove()); X.react('happy', 1); G.setFb(c, 'yes', o.yes); return c.main(o.t || 'Next', () => c.go(o.go)); } c.slip(); const i = bad[0], b = $$('.opt', el.inn).find(x => +x.dataset.i === i); on.delete(i); b.classList.remove('sel'); b.classList.add('no'); b.disabled = true; G.setFb(c, 'no', o.opts[i].no); X.react('shock'); G.live.gag(el.stage, o.opts[i].gag); ready(); }; ready(); };
    /* a place to look around. spots: [{id, a, o, name, say, html, clue, need}] */
    X.look = o => {
      const seen = st().seen = st().seen || [], need = o.spots.filter(s => s.need); X.scene([], o.room); el.stage.classList.add('looking');
      const box = h(`<div class="hots n${o.spots.length}"></div>`); el.stage.appendChild(box);
      const say = s => { el.inn.innerHTML = s ? `<div class="found"><p class="kicker">${s.need ? 'Clue: ' : ''}${s.name}</p>${G.sayHTML(s.say)}${s.html || ''}</div>` : X.words(o); const got = need.filter(q => seen.includes(q.id)).length; c.count(`${got} of ${need.length} ${o.thing || 'clues'}`); c.main(got < need.length ? 'Keep looking' : o.t, () => c.go(o.go), got < need.length); G.ui.refit(el); };
      o.spots.forEach(s => { const e = h(`<button type="button" class="hot ${seen.includes(s.id) ? 'got' : ''}" data-id="${s.id}"><span class="im ${G.CAST[s.a] ? 'big' : ''}">${G.art(s.a, s.o).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ')}</span><b>${s.name}</b></button>`); e.onclick = () => { G.snd(s.need ? 'pop' : 'drop'); if (!seen.includes(s.id)) { seen.push(s.id); if (s.clue) c.clue(s.clue); G.save(); } $$('.hot', box).forEach(x => x.classList.remove('on')); e.classList.add('got', 'on'); say(s); }; box.appendChild(e); });
      say(null);
    };
    const st = () => c.st;
    /* type a number. Every wrong try gets a reason */
    X.num = o => { c.want = o.ans; X.scene(o.pic, o.room); if (!o.tall) c.flat(); G.askNumber(c, { unit: o.unit, html: X.words(Object.assign({ ask: 1 }, o)), check: n => { if (Math.abs(Math.abs(n) - o.ans) < .005) return true; c.slip(); return (o.no && o.no(Math.abs(n))) || o.hint; }, done: () => { G.snd('ok'); X.react('happy', 1); G.setFb(c, 'yes', o.yes); c.main(o.t || 'Next', () => c.go(o.go)); } }); };
    /* lines appear one at a time */
    X.lines = (list, done) => { const box = h('<div class="qlines"></div>'); el.inn.appendChild(box); c.main(null); const q = list.slice(), me = c; const f = () => { if (me !== c || !box.isConnected) return; const x = q.shift(); if (x === undefined) { done(); G.ui.refit(el); return; } box.appendChild(h(`<div class="qline ${x.c || ''}">${T(x.t || x)}</div>`)); G.snd(x.s || 'tick'); el.inn.scrollTop = 1e5; setTimeout(f, G.calm() ? 0 : 330); }; f(); };
    X.live = (o, play, then) => G.live.run(c, o, play, then);
    X.solved = k => { c.st.k = k; if (c.st.slips > c.q.limit) return c.go('shaky'); c.go('exam'); };
    return X;
  }

  /* ---------------- how every quest ends ---------------- */
  const END = {
    shaky: { at: .2, show: c => { const q = c.q, w = q.who; c.talk({ pic: [{ a: w, m: 'sad' }, { a: 'cat', m: 'sly' }], who: 'cat', say: `It’s fixed, but we made **${c.st.slips} wrong choices** on the way. Do we really know why it worked?`, html: `<p class="press">Make ${q.limit} or fewer to finish this quest.</p>`, t: 'Try it again', go: () => again(q) }); c.alt('Leave it for now', () => { delete S().q[q.id]; G.save(); N.open(q.place, { quiet: 1 }); }); } },
    exam: { at: .4, show: c => {
      const q = c.q, id = c.st.ex || (c.st.ex = c.r.pick(q.exam)), k = G.skills[id]; if (!k) return c.go('end'); const s = k.make(G.rng(c.st.seed + 5), {}); let set = false; c.isQ = true; c.step = s; c.guided = false; c.night = null; c.cur = {}; G.now = { s, ctx: c, skill: k, e: {} }; c.sub = c.st.sub; c.count('Exam-style question');
      c.next = () => c.go('end'); c.right = msg => { if (set) return; set = true; G.snd('ok'); if (msg) G.setFb(c, 'yes', msg); c.st.exok = 1; const sun = G.mark(id, true); G.earn(6, $('.btn.main', c.foot)); G.save(); c.main('Finish', c.next); if (sun) G.toast('1 Sunlight: you fixed an old mistake'); }; c.wrong = m => { if (set) return; set = true; G.snd('no'); G.mark(id, false); c.inn.innerHTML = `<div class="steps"><div class="s"><em>What you did</em><span>${T(m.did)}</span></div>${m.why ? `<div class="s"><em>Why it’s an easy mistake</em><span>${T(m.why)}</span></div>` : ''}<div class="s"><em>What to change</em><span>${T(m.fix || '')}</span></div></div>`; c.main('Finish', c.next); };
      /* a hint, or be taught how. Taught: it isn't counted as right or wrong */
      const tip = $('[data-a=help]', app), hint = tip.onclick, L = G.teach.can(s.type) ? (() => { try { return G.teach.round(s, k, c.st.seed + 5); } catch (e) { return null; } })() : null;
      if (L) tip.onclick = () => G.teach.choose(L.type, hint, () => G.teach.open(L, { seed: c.st.seed + 5, next: 'Finish', learned: () => { const z = G.S.skills[id] = G.S.skills[id] || { r: 0, w: 0 }, d = G.day(); z.hp = d; z.due = [d + 1, d + 4]; set = true; G.save(); }, back: seen => seen ? c.go('end') : show(q), done: () => c.go('end') }));
      G.W[s.type](s, c); } },
    end: { at: 1, show: c => {
      const q = c.q, s = S(), st = c.st, first = !s.won[q.id]; if (!st.paid) { st.paid = first ? FIRST : AGAIN; G.S.jar += st.paid; const w = s.won[q.id] = s.won[q.id] || { n: 0 }; w.n++; w.day = G.day(); w.k = st.k; q.end(st.k, s.mem, st.v); s.n++; s.last = 'q'; if (first && q.later) s.later.push({ id: q.id, k: st.k, n: s.n + 1 }); G.save(); }
      c.scene([{ a: 'you', arm: 'cheer', m: 'happy' }, { a: q.who, m: 'happy', arm: 'cheer', say: q.bye(st.k) }]); $('[data-a=help]', app).style.visibility = 'hidden';
      c.inn.innerHTML = `<div class="slate factbox"><p class="kicker">What you used: ${q.topic} ${G.topicName(q.topic)}</p>${G.sayHTML(q.line)}</div><p class="center">${T(`{g:+${gbp(st.paid)}|${st.paid === AGAIN ? 'for helping again' : 'for helping'}|You earn money for helping people. Helping again pays a little.}`)}</p>` + (st.paid === FIRST ? `<p class="say center">${G.place(q.place).name}: **${N.helped(q.place)} of ${N.quests(q.place).length}** people helped.</p>`.replace(/\*\*(.+?)\*\*/, '<b>$1</b>') : '');
      c.main('Back to the street', () => { delete s.q[q.id]; G.save(); N.open(q.place, { who: q.id, quiet: 1 }); }); if (!st.cheer) { st.cheer = 1; G.snd('win'); setTimeout(() => W.party(), G.calm() ? 0 : 300); } } }
  };
  Q.relay = () => { const q = c && $('.quest', app) && c.q; if (q && S().q[q.id] && !$('.pad,.fb', app)) show(q); };
})();
