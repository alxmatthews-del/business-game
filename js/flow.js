/* The flow of the game: home, rounds, wrong answers, regular customers, map and settings. */
(function () {
  const G = window.G, h = G.h, $ = G.$, $$ = G.$$, T = G.T, gbp = G.gbp;
  const app = document.getElementById('app');
  const REG = ['dot', 'stilt', 'mole', 'hedge', 'fox', 'goose', 'rabbit', 'duck'];
  let ctx = null, tick = null;

  /* ---------------- what is built, what is on ---------------- */
  const built = () => G.TOPICS.filter(t => G.topics[t.id]);
  const nightsOf = id => { const t = G.topics[id]; const a = []; t.rounds.forEach(r => (r.nights || [r]).forEach(n => a.push(n))); if (t.caseStudy) (t.caseStudy.nights || [t.caseStudy]).forEach(n => a.push(n)); return a; };
  G.nightsOf = nightsOf;
  const skillsLearned = () => Object.keys(G.S.skills).filter(k => G.skills[k]);
  const on = id => { const t = G.skills[id] && G.skills[id].topic; return G.S.mock[t] !== false; };
  const due = () => skillsLearned().filter(k => on(k) && (G.S.skills[k].due || []).some(d => d <= G.day()));
  G.due = due;
  G.pick = function () {
    if (G.S.cur && valid(G.S.cur)) return { go: 'resume' };
    if (!G.S.started) return { go: 'intro' };
    const d = due(); if (d.length && G.S.lastWasVisit !== true) return { go: 'visit', skills: d.slice(0, 4) };
    for (const t of built()) if (G.S.mock[t.id]) for (const n of nightsOf(t.id)) if (!G.S.done[n.id]) return { go: 'night', id: n.id };
    if (d.length) return { go: 'visit', skills: d.slice(0, 4) };
    return { go: 'mix' };
  };
  const label = n => n.label ? n.label : n.isCase ? 'Case study' : n.round + (n.parts > 1 ? `, part ${n.part} of ${n.parts}` : '');
  G.nightLabel = label;

  /* ---------------- starting things ---------------- */
  const valid = c => c.n === 'visit' || c.n === 'mix' ? c.q.every(e => !e.q || G.skills[e.q]) : !!G.nights[c.n];
  function park() { unlook(); const c = G.S.cur; if (c && c.n !== 'visit' && c.n !== 'mix' && !c.paid) { G.S.parked = G.S.parked || {}; G.S.parked[c.n] = c; } G.S.cur = null; }
  /* looking at a finished round never changes the round I was in */
  const unlook = () => { const c = G.S.cur; if (c && c.old) G.S.cur = c.held || null; };
  G.start = function (id) {
    park(); const n = G.nights[id], old = G.S.parked && G.S.parked[id];
    if (old && !old.paid) { G.S.cur = old; delete G.S.parked[id]; }
    else G.S.cur = { n: id, at: 0, sub: null, earned: 0, again: !!G.S.done[id], q: n.steps.map(s => ({ k: s.key, seed: G.seed() })).concat([{ v: 'pay' }]) };
    G.save(); G.run();
  };
  G.visit = function (skills, mix) {
    park(); const who = REG[(G.S.plays || 0) % REG.length]; G.S.plays = (G.S.plays || 0) + 1;
    G.S.cur = { n: mix ? 'mix' : 'visit', who, at: 0, sub: null, earned: 0, q: [{ v: 'hi' }].concat(skills.map(q => ({ q, seed: G.seed(), why: mix ? 'mix' : 'visit' })), [{ v: 'bye' }]) };
    G.save(); G.run();
  };
  G.mixSkills = () => { const s = skillsLearned().filter(on), day = G.day(); return s.map(k => [k, (G.S.skills[k].w || 0) * 2 - (G.S.skills[k].r || 0) + (day - (G.S.skills[k].last || day)) * .7 + Math.random()]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]); };
  G.play = function () {
    const p = G.pick();
    if (p.go === 'resume') { fixCur(); return G.run(); }
    if (p.go === 'intro') return G.start('intro');
    if (p.go === 'night') { G.S.lastWasVisit = false; return G.start(p.id); }
    if (p.go === 'visit') { G.S.lastWasVisit = true; return G.visit(p.skills); }
    const m = G.mixSkills(); if (m.length) return G.visit(m, true);
    const any = built()[0]; G.start(nightsOf(any.id)[0].id);
  };
  /* If an update changed a round while you were halfway, keep everything that still exists. */
  function fixCur() {
    const c = G.S.cur, n = G.nights[c.n]; if (!n || c.old) return;
    const ok = e => e.v || (e.w !== undefined ? waysAll(n)[e.w] : e.q ? G.skills[e.q] : n.steps.some(s => s.key === e.k));
    const before = c.q.slice(0, c.at).filter(e => !ok(e)).length; const cur = c.q[c.at]; if (cur && !ok(cur)) c.sub = null;
    c.q = c.q.filter(ok); c.at = Math.max(0, Math.min(c.at - before, c.q.length - 1));
  }

  /* ---------------- one step on screen ---------------- */
  const hud = (left, frac) => `<header class="hud"><button type="button" class="ib" data-a="home" aria-label="Save and go home">${G.ICON.home}</button><div class="prog"><div class="t"><span class="lt">${left}</span><span class="ct"></span></div><div class="bar" role="progressbar" aria-valuenow="${Math.round(frac * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(4, frac * 100)}%"></i></div></div><button type="button" class="ib" data-a="snd" aria-label="Sound ${G.S.set.sound ? 'on' : 'off'}">${G.S.set.sound ? G.ICON.on : G.ICON.off}</button><div class="purse" aria-label="Your savings"><b>${gbp(G.S.jar)}</b>saved</div></header>`;
  function shell(leftText, frac) {
    G.unpop(); app.innerHTML = `<div class="scr play">${hud(leftText, frac)}<section class="stage"></section><section class="panel"><div class="in"></div><div class="foot"><button type="button" class="btn quiet" data-a="help">I don’t get it</button><div class="r"></div></div></section></div>`;
    $('[data-a=home]', app).onclick = () => { G.save(); G.home(); };
    $('[data-a=snd]', app).onclick = e => { G.setSound(!G.S.set.sound); const b = $('[data-a=snd]', app); b.innerHTML = G.S.set.sound ? G.ICON.on : G.ICON.off; b.setAttribute('aria-label', 'Sound ' + (G.S.set.sound ? 'on' : 'off')); };
    /* two labels at the top: if both don't fit, only the one about this screen stays */
    const t = $('.prog .t', app), lt = $('.lt', t), ct = $('.ct', t), fit2 = () => { t.classList.remove('tight'); t.classList.toggle('tight', !!ct.textContent && lt.scrollWidth + ct.scrollWidth + 8 > t.clientWidth); };
    new MutationObserver(fit2).observe(ct, { childList: true, characterData: true, subtree: true });
    return { stage: $('.stage', app), inn: $('.in', app), foot: $('.foot', app), panel: $('.panel', app) };
  }
  const waysAll = n => n.ways || [];
  const waysFor = (skill, n) => { const all = []; const seen = new Set(); (n && n.ways ? [n] : []).concat(Object.values(G.nights).filter(x => x !== n && x.topic === (G.skills[skill] || {}).topic)).forEach(x => (x.ways || []).forEach((w, i) => { if (w.for && w.for.includes(skill) && !seen.has(x.id + i)) { seen.add(x.id + i); all.push([x.id, i]); } })); return all; };
  const pickWay = (skill, n) => { let c = skill ? waysFor(skill, n) : []; if (!c.length && n && n.ways) c = n.ways.map((w, i) => [n.id, i]); if (!c.length) return null; const used = G.S.ways; c.sort((a, b) => (used[a.join('#')] || 0) - (used[b.join('#')] || 0)); return c[0]; };

  let watch = null;
  const observe = el => { if (watch) watch.disconnect(); if (!window.ResizeObserver) { place(el); return; } watch = new ResizeObserver(() => { place(el); refit(el); }); watch.observe(el.panel); watch.observe(el.stage); if (el.inn) { const m = () => more(el); el.inn.addEventListener('scroll', m); new MutationObserver(m).observe(el.inn, { childList: true, subtree: true }); setTimeout(m, 60); } place(el); };
  /* when the words need more room the picture shrinks, so fit it again */
  const refit = el => { if (!el.stage.isConnected) return; if (el.stage._draw) el.stage._draw(); else G.fitPic(el.stage); if (el.inn) more(el); };
  /* a small sign whenever there is more to read below */
  const more = el => el.panel.classList.toggle('more', el.inn.scrollHeight - el.inn.scrollTop - el.inn.clientHeight > 14);
  const place = el => { if (!el.stage.isConnected) return; const r = el.stage.getBoundingClientRect(); if (r.height > 20) G.world.floorTo(Math.round(r.bottom - Math.min(26, r.height * .1))); };

  G.run = function () {
    const c = G.S.cur; if (!c) return G.home();
    if (c.look !== undefined && c.look !== null) return lookRound(c); if (c.re && c.re.end) return bothTries(c);
    const n = G.nights[c.n], e = c.re ? c.re.e : c.q[c.at]; if (!e) { G.S.cur = null; G.save(); return G.home(); }
    if (e.v) return special(e, c, n);
    let s, skill = null, r = G.rng(e.seed || 1);
    if (e.w) { return showWay(e.w, () => advance(), c); }
    if (e.q) { skill = G.skills[e.q]; s = skill.make(r, { guided: e.g }); s.ph = s.ph || (c.n === 'visit' || c.n === 'mix' ? 'visit' : 'prove'); }
    else { const raw = n.steps.find(x => x.key === e.k); if (!raw) { c.at++; return G.run(); } if (raw.q && !raw.type) { skill = G.skills[raw.or ? G.rng((e.seed || 1) * 3 + 1).pick([raw.q].concat(raw.or)) : raw.q]; s = Object.assign({}, skill.make(r, { guided: raw.guided }), { ph: raw.ph || 'prove' }); if (raw.guided) s.guided = true; } else s = raw.make ? Object.assign({ ph: raw.ph }, raw.make(r, c)) : raw; }
    const left = c.q.length - c.at - 1, el = shell(c.old ? 'Another try' : `${left} step${left === 1 ? '' : 's'} left`, c.at / (c.q.length - 1));
    G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, s.cam === undefined ? -900 : s.cam, s.ph === 'problem' ? .28 : .42);
    observe(el);
    const isQ = !!skill && !raw0(e, n).guided && s.ph !== 'learn'; if (isQ) rowOf(c, el);
    const W = G.W[s.type]; if (!W) { console.error('No activity called ' + s.type); return; }
    ctx = make(el, s, r, e, c, n, skill, isQ); G.now = { s, ctx, skill, e };
    document.body.classList.toggle('calm', G.calm());
    W(s, ctx); ctx.fit = () => refit(el); G.book.step(ctx, skill); refit(el); requestAnimationFrame(() => refit(el));
    $('[data-a=help]', app).onclick = () => help(skill, n, c, s); if (c.re) { const b = h(`<button type="button" class="btn quiet gbk" style="align-self:center;margin:-6px 0">${c.old ? OUT : 'Go back to where I was'}</button>`); b.onclick = () => carryOn(c); el.inn.appendChild(b); refit(el); }
    clearInterval(tick); if (G.S.set.timer && s.ph === 'prove') { const t0 = Date.now(); tick = setInterval(() => { const ct = $('.ct', app); if (!ct || !el.inn.isConnected) return clearInterval(tick); const q = Math.floor((Date.now() - t0) / 1000); ct.textContent = `Time ${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`; }, 1000); }
  };
  /* ---------------- going back to a question in this round ----------------
     c.hist: one entry for each question I've done: { i: which step, e: the question, t: [{ ok: 1 right, 0 wrong, 2 learned with help, -1 skipped; hh: what the screen looked like }] } */
  const STATE = ['no', 'ok', 'help'], WORD = { 1: 'right', 0: 'not right', 2: 'learned with help', '-1': 'skipped' }, lastOf = H => H.t[H.t.length - 1], stateOf = H => lastOf(H).ok < 0 ? 'skip' : STATE[lastOf(H).ok];
  const hist = c => c.hist = c.hist || [], looking = c => c.look !== undefined && c.look !== null;
  /* what the screen says now: my answer, what was right and why */
  const snap = x => { const d = x.inn.cloneNode(true), a = $$('textarea,input', x.inn); $$('textarea,input', d).forEach((q, i) => { if (q.tagName === 'TEXTAREA') q.textContent = a[i].value; else { q.setAttribute('value', a[i].value); if (a[i].checked) q.setAttribute('checked', ''); } }); $$('.altb,.gbk,.press,.toffer', d).forEach(q => q.replaceWith('')); return d.innerHTML; };
  function noteQ(c, e, ok, hh) {
    const L = hist(c), H = c.re ? L[c.re.i] : L.find(q => q.i === c.at), t = { ok, hh: hh && hh.length < 40000 ? hh : '' };
    if (H) H.t.push(t); else { const k = { seed: e.seed, g: e.g, why: 'fixed' }; if (e.q) k.q = e.q; else k.k = e.k; L.push({ i: c.at, e: k, t: [t] }); }
    if (c.old) G.tries.roundTry(c);
  }
  function rowOf(c, el) {
    const L = hist(c); if (!L.length) return; const N = L.map(H => ({ st: stateOf(H) })), at = looking(c) ? c.look : c.re ? c.re.i : N.length; if (!c.old) N.push({ st: '' });
    const go = i => { if (i === at && !c.re) return; if (i >= L.length) return carryOn(c); if (c.re) { c.re = null; c.sub = null; } else if (!looking(c)) { c.hold = { sub: c.sub, slips: c.slips }; c.sub = null; } c.look = i; c.lt = null; G.save(); G.run(); };
    el.panel.insertBefore(G.tries.row(N, at, go, at > 0 ? () => go(at - 1) : null), el.inn);
  }
  /* back to where I was, with what I had put in */
  function carryOn(c) { if (c.old) { const f = c.from; unlook(); G.save(); G.snd('tick'); return f === 'pay' && G.S.cur ? G.run() : G.tries.rounds(f); } const b = c.hold || {}; c.look = c.lt = c.re = c.hold = null; c.sub = b.sub === undefined ? null : b.sub; c.slips = b.slips || 0; G.save(); G.snd('tick'); G.run(); }
  function again(c, i) { c.look = c.lt = null; c.sub = null; c.slips = 0; c.re = { i, e: Object.assign({}, hist(c)[i].e) }; G.save(); G.snd('tick'); G.run(); }
  const OUT = 'Back to my answers', outOf = c => c.old ? c.from === 'pay' ? 'Done' : OUT : 'Carry on';
  /* open a question from a round that has finished. rec: the round (js/again.js)   from: 'pay' the end screen, a round's name, or nothing */
  G.lookOld = (rec, i, from) => { unlook(); G.S.cur = { old: 1, rid: rec.id, n: rec.n, who: rec.who, from, held: G.S.cur, at: 0, sub: null, earned: 0, q: [{}, {}], hist: rec.h, look: i, lt: null }; G.save(); G.snd('tick'); G.run(); };
  const triesLine = H => H.t.length < 2 ? '' : `<p class="tries"><span>First try: <b>${WORD[H.t[0].ok]}</b>.</span> <span>Now: <b>${WORD[lastOf(H).ok]}</b>.</span></p>`;
  function stepOf(e, n) { const r = G.rng(e.seed || 1); if (e.q) return G.skills[e.q] && G.skills[e.q].make(r, { guided: e.g }); const raw = n && n.steps.find(x => x.key === e.k); if (!raw) return null; return raw.q && !raw.type ? G.skills[raw.or ? G.rng((e.seed || 1) * 3 + 1).pick([raw.q].concat(raw.or)) : raw.q].make(r, { guided: raw.guided }) : raw.make ? raw.make(r, {}) : raw; }
  function lookRound(c) {
    const H = hist(c)[c.look], s = H && stepOf(H.e, G.nights[c.n]); if (!s) return carryOn(c); const n = H.t.length, j = c.lt === undefined || c.lt === null ? n - 1 : c.lt, t = H.t[j], good = lastOf(H).ok === 1;
    const el = shell('Looking back', c.at / (c.q.length - 1)); clearInterval(tick); G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, -900, .42); observe(el); G.scene({ stage: el.stage, inn: el.inn }, s); rowOf(c, el);
    const from = n - Math.min(3, n), tabs = n > 1 ? `<div class="seg s${Math.min(3, n)}" role="group" aria-label="Which try">${H.t.slice(from).map((q, k) => { const m = from + k; return `<button type="button" data-j="${m}" class="${m === j ? 'on' : ''}">${m ? m === n - 1 ? 'Newest try' : `Try ${m + 1}` : 'First try'}</button>`; }).join('')}</div>` : '';
    el.inn.innerHTML = triesLine(H) + tabs + (t.ok === 1 ? '' : `<p class="say center">${{ 0: 'You got this one wrong.', 2: 'You learned this one with help.', '-1': 'You skipped this one.' }[t.ok]}</p>`) + `<div class="olds">${t.hh || G.sayHTML(s.say || s.q || '')}</div>`;
    $$('.olds button,.olds input,.olds textarea', el.inn).forEach(b => { b.tabIndex = -1; b.disabled = true; }); $$('[data-j]', el.inn).forEach(b => b.onclick = () => { c.lt = +b.dataset.j; G.save(); G.snd('tick'); G.run(); });
    const A = ['Answer it again', () => again(c, c.look)], C = [outOf(c), () => carryOn(c)]; if (good) foot(A, C); else foot(C, A); refit(el); requestAnimationFrame(() => refit(el));
  }
  const foot = (a, b) => { const q = $('[data-a=help]', app), r = $('.foot .r', app); q.textContent = a[0]; q.dataset.a = 'on2'; q.onclick = a[1]; r.innerHTML = '<button type="button" class="btn main"></button>'; $('.btn', r).textContent = b[0]; $('.btn', r).onclick = b[1]; };
  /* after a second try: both, then back to my place */
  function bothTries(c) {
    const i = c.re.i, H = hist(c)[i]; if (!H) return carryOn(c); const l = lastOf(H).ok, up = l === 1 && H.t[0].ok !== 1;
    const el = shell('Done', c.at / (c.q.length - 1)); clearInterval(tick); G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, -900, .42); observe(el); G.pic(el.stage, [{ a: G.NAMES[c.who] ? c.who : 'hedge', m: l === 1 ? 'happy' : 'ok', umb: ['sky', 'dot'], say: up ? 'That’s better than last time!' : l === 1 ? 'Right again!' : 'Good. You tried again.', h: 94 }]);
    rowOf(c, el); el.inn.innerHTML = triesLine(H) + G.sayHTML('Your old answer is still saved.', 'center'); foot(['See both tries', () => { c.re = null; c.look = i; c.lt = null; G.save(); G.run(); }], [outOf(c), () => carryOn(c)]); requestAnimationFrame(() => refit(el));
  }

  const raw0 = (e, n) => (n && e.k && n.steps.find(x => x.key === e.k)) || {};

  function make(el, s, r, e, c, n, skill, isQ) {
    const right = $('.r', el.foot); let settled = false, turns = 0, won = 0, was = '';
    const x = {
      stage: el.stage, inn: el.inn, panel: el.panel, r, isQ, sub: c.sub, guided: !!e.g, cur: c, night: n, step: s,
      save: v => { x.sub = v; c.sub = v; G.save(); },
      count: t => { const q = $('.ct', app); if (q && !(G.S.set.timer && s.ph === 'prove')) q.textContent = t || ''; },
      main: (t, fn, off) => { if (t === null) { right.innerHTML = ''; return; } let b = $('.btn.main', right); if (!b) { right.innerHTML = '<button type="button" class="btn main"></button>'; b = $('.btn.main', right); } const on = fn === x.next; if (on) b.dataset.next = 1; else delete b.dataset.next; b.textContent = on && t === 'Next' ? comingUp(c, n) : t; b.disabled = !!off; b.onclick = fn; },
      /* games: how many choices there are, and each wrong one */
      turns: t => { turns = t; }, slip: () => { c.slips = (c.slips || 0) + 1; },
      alt: (t, fn) => { $$('.altb', el.inn).forEach(q => q.remove()); if (t) { const b = h(`<button type="button" class="btn quiet altb" style="align-self:center;margin:-6px 0">${t}</button>`); b.onclick = fn; el.inn.appendChild(b); } },
      flat: () => el.panel.parentNode.classList.add('flat'),
      next: () => { if (isQ && settled && !e.hd) noteQ(c, e, won, won ? snap(x) : was + `<div class="olds2">${snap(x)}</div>`); advance(); },
      right: (msg, from, miss) => {
        if (settled) return; settled = true;
        /* a game is not won by tapping at random: too many wrong choices means play it again, or skip it */
        if (s.ph === 'play' && !isQ && turns && (c.slips || 0) > Math.max(1, Math.floor(turns / 4))) { const k = c.slips; G.snd('no'); x.count(''); x.inn.innerHTML = G.sayHTML(`You got to the end, but you made **${k} wrong choices**. You need **${Math.max(1, Math.floor(turns / 4))} or fewer** to win.`); x.main('Play it again', () => { c.sub = null; c.slips = 0; G.save(); G.run(); }); x.alt('Skip this game', () => advance()); return; }
        G.snd('ok'); won = 1;
        if (msg) G.setFb(x, 'yes', msg);
        if (isQ) score(skill, true, e, c, from);
        else if (s.ph === 'play') { const m = c.again ? 2 : 10; c.earned += m; G.earn(m, from); }
        x.main('Next', x.next); x.count('');
      },
      wrong: m => {
        if (settled) return; settled = true; G.snd('no'); if (isQ) { if (s.opts) $$('.opt[data-i]', x.inn).forEach(b => { const o = s.opts[b.dataset.i]; if (o && o.ok) { b.classList.remove('dim'); b.classList.add('ok'); } }); was = snap(x); } if (isQ) score(skill, false, e, c); miss3(x, m, e, c, n, skill);
      }
    };
    return x;
  }

  function advance() { const c = G.S.cur; if (!c) return G.home(); if (c.re) { c.re.end = 1; c.sub = null; c.slips = 0; G.save(); return G.run(); } c.at++; c.sub = null; c.slips = 0; G.save(); G.run(); }
  /* the button says what is coming */
  const ASKS = /^(mcq|gap|sort|give|order|spot|build|answer|chain|write|charttap|bartap|table|calc|versus|weak)$/;
  function comingUp(c, n) {
    const e = c.q[c.at + 1]; if (!e) return 'Finish'; if (e.v) return 'Finish the round'; if (e.w) return 'Next'; if (e.q) return 'Next question';
    const raw = n && n.steps.find(q => q.key === e.k); if (!raw) return 'Next'; if (raw.q && !raw.type) return raw.guided ? 'Try one' : 'Next question';
    return raw.ph === 'play' ? 'Play the game' : raw.type === 'worked' ? 'See an example' : ASKS.test(raw.type) ? 'Next question' : 'Next';
  }

  /* ---------------- getting it wrong ---------------- */
  function miss3(x, m, e, c, n, skill) {
    const old = x.inn.innerHTML; x.count('');
    x.inn.innerHTML = `<div class="steps"><div class="s"><em>What you did</em><span>${T(m.did)}</span></div>${m.why ? `<div class="s"><em>Why it’s an easy mistake</em><span>${T(m.why)}</span></div>` : ''}<div class="s"><em>What to change</em><span>${T(m.fix || '')}</span></div></div>`;
    const id = skill && (skill.as || skill.id), ins = [], add = (o) => ins.push(o);
    const third = e.why === 'fixed' || e.g || !!c.re;
    if (skill && !third) {
      const w = pickWay(id, n || skillNight(id)); if (w) add({ w });
      add({ q: id, seed: G.seed(), why: e.why === 'retry' ? 'fixed' : 'retry', g: e.why === 'retry' ? 1 : 0 });
      const later = c.q.slice(c.at + 1).some(q => q.q === id && q.why === 'later');
      c.q.splice(c.at + 1, 0, ...ins); e.ins = ins.length;
      if (!later && !(x.step.marks >= 6) && c.n !== 'visit' && c.n !== 'mix') { const end = c.q.length - 1; const spot = Math.max(c.at + 1 + ins.length, lastProve(c, n, end)); c.q.splice(spot, 0, { q: id, seed: G.seed(), why: 'later' }); }
      G.save();
    }
    const L = skill && lesson(x.step, skill, e, n); if (L && !e.hd) { if (G.teach.offer(L.type)) e.of = 1; if (e.of) { const b = h(G.teach.offerHTML); x.inn.appendChild(b); $('.btn', b).onclick = () => teachMe(L, skill, e, c); } }
    x.main(skill && !third ? (ins[0].w ? 'Explain it again' : 'Try another one') : 'Next', x.next);
  }
  /* the comeback question goes just before the final exam-style one, if there is still room */
  const lastProve = (c, n, end) => { for (let i = end - 1; i > c.at; i--) { const q = c.q[i]; if (q.k && n && n.steps[n.steps.length - 1].key === q.k) return i; } return end; };
  const skillNight = id => Object.values(G.nights).find(n => (n.ways || []).some(w => w.for && w.for.includes(id)));

  function score(skill, good, e, c, from) {
    const d = G.day(), id = skill.as || skill.id, k = G.S.skills[id] = G.S.skills[id] || { r: 0, w: 0 };
    /* a second try at an old question earns very little, and changes nothing else */
    if (c.re && !e.hd) { if (good) { c.earned += 1; G.earn(1, from); } G.save(); return; }
    /* taught first: it doesn't count as right or wrong */
    if (e.hd) { if (good) { c.earned += 1; G.earn(1, from); } G.save(); return; }
    const L = lesson(G.now.s, skill, e, null); if (L) G.teach.mark(L.type, good ? 1 : 0, 1);
    k.last = d; k.ok = good ? 1 : 0; let sun = 0;
    if (good) {
      const easy = c.again || c.n === 'mix';
      const pay = easy ? 1 : e.why === 'visit' ? 8 : e.why === 'retry' || e.why === 'fixed' ? 4 : e.why === 'later' ? 5 : 6;
      k.r++; sun = G.town.fixed(id, e.why); if (sun) setTimeout(() => G.toast('1 Sunlight: you fixed an old mistake'), 700); if (c.n === 'visit' || c.n === 'mix') c.good = (c.good || 0) + 1; if (k.due) k.due = k.due.filter(x => x > d); c.earned += pay; G.earn(pay, from);
    } else { k.w++; k.due = [d + 1, d + 3, d + 7]; }
    G.save();
  }
  /* the exam-style question at the end of a quest counts in the same way */
  G.mark = (id, good) => { const d = G.day(), k = G.S.skills[id] = G.S.skills[id] || { r: 0, w: 0 }; k.last = d; k.ok = good ? 1 : 0; let sun = 0; if (good) { k.r++; if (k.due) k.due = k.due.filter(x => x > d); sun = G.town.fixed(id, 'quest'); } else { k.w++; k.due = [d + 1, d + 3, d + 7]; } G.save(); return sun; };

  /* ---------------- another explanation ---------------- */
  function showWay(w, done, c, teach) {
    const n = G.nights[w[0]], way = n && n.ways[w[1]]; if (!way) return done();
    let i = 0; const key = w.join('#');
    const draw = () => {
      const s = way.s[i], left = c ? c.q.length - c.at - 1 : 0, el = shell(c ? `${left} step${left === 1 ? '' : 's'} left` : 'Another way', c ? c.at / (c.q.length - 1) : 1);
      G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, 900, .42); observe(el);
      $('.ct', app).textContent = `Another way: ${i + 1} of ${way.s.length}`; G.pic(el.stage, s.pic);
      el.inn.innerHTML = (s.sum ? `<div class="slate sum">${T(s.sum)}</div>` : '') + G.sayHTML(s.say);
      $('[data-a=help]', app).onclick = () => { G.S.ways[key] = (G.S.ways[key] || 0) + 1; const o = pickWay(way.for && way.for[0], n); if (o && o.join('#') !== key) showWay(o, done, c); else { i = 0; draw(); } }; if (teach) $('[data-a=help]', app).outerHTML = '<span></span>';
      const r = $('.r', el.foot); r.innerHTML = '<button type="button" class="btn main"></button>'; const b = $('.btn', r); b.textContent = i < way.s.length - 1 ? 'Next' : c ? comingUp(c, G.nights[c.n]) : 'Back to the question'; b.onclick = () => { if (++i >= way.s.length) { G.S.ways[key] = (G.S.ways[key] || 0) + 1; G.save(); done(); } else draw(); };
      if (teach && i === way.s.length - 1) { const t = h('<button type="button" class="btn xtr" data-a="tch">Teach me how<small>We do it together, one step at a time</small></button>'); t.onclick = teach; el.inn.appendChild(t); }
      requestAnimationFrame(() => G.fitPic(el.stage));
    };
    draw();
  }
  /* "I don't get it": on a question, choose a hint or a lesson. On anything else, the other explanation */
  const lesson = (s, skill, e, n) => { try { return G.teach.round(s, skill || { id: 'x:' + (e.k || ''), topic: n && n.topic }, e.seed || 1); } catch (x) { return null; } };
  function teachMe(L, skill, e, c) {
    const id = skill && (skill.as || skill.id), learned = () => { e.hd = 1; if (id) { const d = G.day(), k = G.S.skills[id] = G.S.skills[id] || { r: 0, w: 0 }; k.hp = d; k.due = [...new Set((k.due || []).filter(x => x > d).concat(d + 1, d + 4))].sort((a, b) => a - b); } if (e.ins) { c.q.splice(c.at + 1, e.ins); delete e.ins; } G.save(); };
    return G.teach.open(L, { seed: e.seed || 1, next: 'Carry on', learned, day: id ? undefined : false, back: () => G.run(), done: () => { if (skill && !raw0(e, G.nights[c.n]).guided) noteQ(c, e, e.hd ? 2 : -1, ''); advance(); } });
  }
  function help(skill, n, c, s) {
    const e = c && c.q && (c.re ? c.re.e : c.q[c.at]), L = e && G.teach.can(s.type) ? lesson(s, skill, e, n) : null; if (!L) return hint(skill, n, c, s);
    G.teach.choose(L.type, () => hint(skill, n, c, s, L), () => teachMe(L, skill, e, c));
  }
  function hint(skill, n, c, s, L) { const w = pickWay(skill ? (skill.as || skill.id) : s.idea, n || (skill && skillNight(skill.id))); if (!w) return G.toast('Tap any underlined word to see what it means.'); showWay(w, () => G.run(), null, L && (() => teachMe(L, skill, c.re ? c.re.e : c.q[c.at], c))); }

  /* ---------------- hello, goodbye, payday ---------------- */
  function special(e, c, n) {
    const left = c.q.length - c.at - 1;
    if (e.v === 'hi') {
      const el = shell(`${left} steps left`, .04); G.world.view('step', $('.stage', app).getBoundingClientRect().bottom - 20, -420, .3); observe(el);
      const who = G.NAMES[c.who]; G.pic(el.stage, [{ a: c.who, m: 'happy', umb: ['sky', 'dot'], say: c.n === 'mix' ? 'Can you help me?' : 'Hello again!', h: 94, fx: 'walk' }]);
      el.inn.innerHTML = G.sayHTML(c.n === 'mix' ? `**${who}** has a few questions from different topics.` : `**${who}** has questions about things you learned before. Right answers earn **extra money**.`);
      $('[data-a=help]', app).style.visibility = 'hidden'; $('.r', el.foot).innerHTML = '<button type="button" class="btn main">First question</button>'; $('.r .btn', app).onclick = advance; requestAnimationFrame(() => G.fitPic(el.stage)); return;
    }
    if (e.v === 'bye') return payday(c, null, { line: 'Answering again a few days later helps you remember it in the exam.', up: `All done. ${G.NAMES[c.who]} says thank you.` });
    if (e.v === 'pay') return payday(c, n, n.pay);
  }
  /* the new thing on the street, with as much of the stall as will fit */
  const camTo = n => { const x = !n ? 0 : n.pay.at ? n.pay.at() : G.world.itemX(n.id); return x - Math.sign(x) * Math.min(Math.abs(x) * .45, 150); };
  function payday(c, n, pay) {
    const first = n && !G.S.done[n.id];
    if (!c.paid) {
      c.paid = true; G.S.town.n++; const bonus = !n ? 2 : first ? 20 : 2; c.earned += bonus; G.S.jar += bonus;
      if (n) { const d = G.S.done[n.id] = G.S.done[n.id] || { n: 0 }; d.n++; d.day = G.day(); if (first) (n.recall || []).forEach(k => { const s = G.S.skills[k] = G.S.skills[k] || { r: 0, w: 0 }; if (!s.due || !s.due.length) s.due = [G.day() + 1, G.day() + 3, G.day() + 7]; }); if (n.id === 'intro') G.S.started = true; }
      else { G.S.lastVisit = G.day(); const t = c.q.filter(x => x.q).length; if (t >= 3 && (c.good || 0) >= t * .75) c.sun = G.town.checked(((G.skills[(c.q.find(x => x.q) || {}).q]) || {}).topic); }
      if (n && !n.training) c.sun = G.town.topicWon(n.topic);
      if (c.hist && c.hist.length) G.tries.keepRound(c);
      G.save();
    }
    const mine = c.hist && c.hist.length && G.tries.roundOf(c);
    app.innerHTML = `<div class="scr play">${hud('Payday', 1)}<section class="stage clear"></section><section class="panel"><div class="in">${G.sayHTML(typeof pay.up === 'function' ? pay.up() : pay.up)}<div class="slate" style="background:var(--fact);box-shadow:inset 0 0 0 3px var(--l-gold2)"><p class="kicker">Remember this</p>${G.sayHTML(pay.line, 'big')}</div>${G.sayHTML(`{g:+${gbp(c.earned)}|added to your savings|You earn game money for right answers. New questions, and old ones you still remember, pay the most.}${c.sun ? ` {s:+${c.sun}|Sunlight|You showed you understand, so the lighthouse gets brighter.}` : ''}`, 'center')}${mine ? '<button type="button" class="btn" data-a="ans" style="align-self:center">See my answers</button>' : ''}</div><div class="foot"><button type="button" class="btn" data-a="stop">${c.town && !G.S.set.rev ? 'Back to town' : 'Stop here'}</button><div class="r"><button type="button" class="btn main" data-a="more">${n && n.training ? 'More training' : 'Next round'}</button></div></div></section></div>`;
    $('[data-a=home]', app).onclick = () => { G.S.cur = null; G.save(); G.home(); }; $('[data-a=stop]', app).onclick = () => { const t = c.town && !G.S.set.rev; G.S.cur = null; G.save(); if (t) { G.S.town.at = c.town; G.town.last(); } else G.home(); };
    if (mine) $('[data-a=ans]', app).onclick = () => G.tries.openRound(mine, 0, 'pay');
    $('[data-a=more]', app).onclick = () => { G.S.cur = null; G.save(); if (n && n.training) G.examMenu(); else G.play(); };
    $('[data-a=snd]', app).onclick = () => { G.setSound(!G.S.set.sound); $('[data-a=snd]', app).innerHTML = G.S.set.sound ? G.ICON.on : G.ICON.off; };
    G.world.refresh(); const st = $('.stage', app); G.world.view('step', st.getBoundingClientRect().bottom - 24, camTo(n), 0); observe({ stage: st, panel: $('.panel', app) }); G.snd('win'); setTimeout(() => G.world.party(), G.calm() ? 0 : 350);
  }

  /* ---------------- home ---------------- */
  /* the stall stands just above the words, so nothing is written on top of it */
  const homeFloor = () => { const b = $('.bot', app), l = $('.logo', app); return b && l ? Math.min(innerHeight * .74, Math.max(b.getBoundingClientRect().top + 4, l.getBoundingClientRect().bottom + 225)) : innerHeight * .74; };
  G.home = function () {
    unlook();
    clearInterval(tick); document.body.classList.toggle('calm', G.calm()); document.body.classList.toggle('bigtext', !!G.S.set.big);
    const p = G.pick(); let t = '';
    if (p.go === 'intro') t = 'Learn GCSE Business by running your own shop.';
    else if (p.go === 'resume') { const c = G.S.cur, n = G.nights[c.n], left = c.q.length - c.at - 1; t = `Carry on: ${n ? n.title : 'a regular customer'}<br>${left} step${left === 1 ? '' : 's'} left`; }
    else if (p.go === 'visit') t = 'Next: quick questions on things you learned before';
    else if (p.go === 'night') { const n = G.nights[p.id]; t = `Next: ${n.title}<br>${label(n)}`; }
    else t = 'You’ve finished every round!<br>Next: 4 mixed questions';
    app.innerHTML = `<div class="scr home"><div class="top"><div class="minis">${G.S.started ? `<button type="button" class="mini" data-a="map">${G.ICON.map}Topics</button>` : ''}<button type="button" class="mini" data-a="set">${G.ICON.cog}Settings</button></div><div class="minis"><button type="button" class="mini" data-a="snd" aria-label="Sound ${G.S.set.sound ? 'on' : 'off'}">${G.S.set.sound ? G.ICON.on : G.ICON.off}</button>${G.S.started ? `<div class="purse"><b>${gbp(G.S.jar)}</b>saved</div>` : ''}</div></div><h1 class="logo" style="pointer-events:none">Biz<span>Quest</span></h1><div style="flex:1;pointer-events:none"></div><div class="bot" style="pointer-events:none"><p class="nextup">${t}</p><button type="button" class="playbtn pulse" data-a="play" style="pointer-events:auto">Play</button>${G.S.started && !G.S.set.rev ? '<div class="minis" style="pointer-events:auto"><button type="button" class="mini big tgo" data-a="town">' + G.town.SUN + 'Explore the town</button></div>' : ''}${G.S.started && G.practice ? `<div class="minis two" style="pointer-events:auto"><button type="button" class="mini big" data-a="prac">Topic practice</button>${G.pastPapers ? '<button type="button" class="mini big" data-a="past">Past papers</button>' : ''}</div>` : ''}</div></div>`;
    $('[data-a=play]', app).onclick = () => { G.snd('ok'); G.play(); };
    if ($('[data-a=map]', app)) $('[data-a=map]', app).onclick = G.map; $('[data-a=set]', app).onclick = G.settings;
    if ($('[data-a=prac]', app)) $('[data-a=prac]', app).onclick = () => { G.snd('tick'); G.practice(); }; if ($('[data-a=past]', app)) $('[data-a=past]', app).onclick = () => { G.snd('tick'); G.pastPapers(); };
    if ($('[data-a=town]', app)) $('[data-a=town]', app).onclick = () => { G.snd('ok'); G.town.map(); };
    $('[data-a=snd]', app).onclick = () => { G.setSound(!G.S.set.sound); G.home(); };
    if (watch) watch.disconnect(); G.world.view('home', homeFloor(), 0, 0);
    if (!G.canStore) G.toast('This browser is blocking saves. Use a save code in Settings.');
  };
  G.relayout = () => { if ($('.roomv', app)) return G.room.relay(); if ($('.town', app)) return G.town.relay(); if ($('.quest', app)) return G.quest.relay(); if ($('.home', app)) G.world.view('home', homeFloor(), 0, 0); else if (G.S.cur && $('.play', app) && !$('.prac', app) && !$('textarea', app)) G.run(); };

  /* ---------------- topic map ---------------- */
  G.open = id => { unlook(); const c = G.S.cur; if (c && c.n === id && !c.paid) { fixCur(); G.run(); } else G.start(id); };
  const sheet = (title, body, back) => { app.innerHTML = `<div class="scr"><div class="sheet"><header><h2>${title}</h2><button type="button" class="btn" data-a="x" style="padding:9px 18px 11px;min-height:46px">Back</button></header><div class="body">${body}</div></div></div>`; $('[data-a=x]', app).onclick = back || G.home; };
  const sw = (id, isOn, name) => `<button type="button" class="sw" role="switch" aria-checked="${!!isOn}" data-sw="${id}" aria-label="${name}"><span>${name}</span><i></i></button>`;
  const flip = (b, fn) => b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); G.snd('tick'); fn(v); G.save(); };
  G.map = function () {
    sheet('Topics', `<button type="button" class="btn main xtr" data-a="exam">Exam training</button>` + built().map(t => { const ns = nightsOf(t.id); return `<div class="tcard"><div class="h"><b>${t.id.length > 3 ? '' : t.id + ' '}${t.name}</b>${sw(t.id, G.S.mock[t.id], 'On my mock')}</div>${ns.map(n => `<button type="button" class="nbtn" data-n="${n.id}"><span>${label(n)}: ${n.title}</span>${G.S.done[n.id] ? '<span class="d">Done</span>' : (G.S.cur && G.S.cur.n === n.id) || (G.S.parked && G.S.parked[n.id]) ? '<span class="d" style="background:var(--amber)">Halfway</span>' : ''}</button>${G.tries.roundsOf(n.id).length ? `<button type="button" class="btn quiet rans" data-r="${n.id}">See my answers</button>` : ''}`).join('')}</div>`; }).join(''));
    $$('[data-r]', app).forEach(b => b.onclick = () => { G.snd('tick'); G.tries.rounds(b.dataset.r); });
    $('[data-a=exam]', app).onclick = G.examMenu;
    $$('[data-sw]', app).forEach(b => flip(b, v => { G.S.mock[b.dataset.sw] = v; }));
    $$('[data-n]', app).forEach(b => b.onclick = () => G.open(b.dataset.n));
  };

  /* ---------------- settings ---------------- */
  G.settings = function () {
    const s = G.S.set, row = (id, name, about) => `<div class="setrow"><div><b>${name}</b><p>${about}</p></div>${sw(id, s[id], '')}</div>`;
    sheet('Settings', G.look.pick() + row('sound', 'Sound', 'Rain and small sounds.') + row('calm', 'Reduce motion', 'Stops things moving.') + row('big', 'Bigger text', 'Makes the words larger.') + row('rev', 'Revision only', 'Hides the town. You see only rounds, practice and papers.') + row('timer', 'Show a clock', 'Shows how long you take on each question. There’s no time limit.') +
      (G.app ? G.app.how() : '') + `<div class="setcol"><b>Move your progress</b><p>Copy this code. Paste it in Settings on your other device or app.</p><p>It moves everything except your exam papers and your handwriting. Those stay on this device. Add your papers again on the other one.</p><textarea class="code" readonly aria-label="Your save code">${G.exportCode()}</textarea><button type="button" class="btn main" data-a="copy">Copy my code</button></div>
       <div class="setcol"><b>Do you have a code from another device?</b><textarea class="code" data-a="in" aria-label="Paste a save code" placeholder="Paste it here"></textarea><button type="button" class="btn" data-a="load">Load this code</button><p class="msg"></p></div>
       <div class="setcol"><b>Start again</b><p>This deletes your progress on this device.</p><button type="button" class="btn" data-a="wipe">Delete my progress</button></div>`);
    $$('[data-sw]', app).forEach(b => flip(b, v => { s[b.dataset.sw] = v; if (b.dataset.sw === 'sound') G.setSound(v); document.body.classList.toggle('calm', G.calm()); document.body.classList.toggle('bigtext', !!s.big); G.world.refresh(); }));
    G.look.bind();
    $('[data-a=copy]', app).onclick = () => { const t = $('.code', app); t.select(); t.setSelectionRange(0, 1e6); const ok = () => G.toast('Copied!'), byHand = () => { let y = false; t.focus(); t.select(); t.setSelectionRange(0, 1e6); try { y = document.execCommand('copy'); } catch (e) { y = false; } if (y) ok(); else G.toast('Hold on the code, then tap Copy'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, byHand); else byHand(); };
    if (G.app) G.app.bind();
    $('[data-a=load]', app).onclick = () => { const v = $('[data-a=in]', app).value; if (G.importCode(v)) { G.look.start(); G.toast('Loaded. Welcome back!'); G.home(); } else $('.msg', app).innerHTML = '<b>That code isn’t complete.</b> Copy the whole thing and try again.'; };
    let sure = false; $('[data-a=wipe]', app).onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to delete everything'; return; } G.wipe(); paintAwning(); G.home(); };
  };

  /* the same screens, for Topic Practice and Past Papers */
  G.ui = { shell, sheet, observe, refit, sw, flip, stop: () => { clearInterval(tick); if (watch) watch.disconnect(); } };

  /* ---------------- start ---------------- */
  const paintAwning = () => { const a = G.S.awn, n = parseInt(a.slice(1), 16), m = v => Math.round(v + (255 - v) * .8); document.documentElement.style.setProperty('--awn1', a); document.documentElement.style.setProperty('--awn2', `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`); };
  G.paintAwning = paintAwning;
  G.load(); G.look.start(); paintAwning(); G.world.start(); G.home();
  window.addEventListener('pagehide', G.save);
})();
