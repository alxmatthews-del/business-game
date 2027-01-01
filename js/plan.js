/* My mock plan: you put in your own mock dates, and it gives you three short jobs for today.
   The dates are only in your own save. The jobs fit the next paper: Theme 1 for Paper 1, Theme 2 for Paper 2. */
(function () {
  const G = window.G, { $, $$ } = G, app = document.getElementById('app'), P = G.plan = {}, S = () => G.S.prac.plan = G.S.prac.plan || {};
  const dayOf = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? Math.floor(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8)) / 864e5) : null, left = s => { const d = dayOf(s); return d === null ? null : d - G.day(); };
  const inDays = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
  /* the next paper that hasn't happened yet */
  P.next = () => [['1', left(S().p1)], ['2', left(S().p2)]].filter(x => x[1] !== null && x[1] >= 0).sort((a, b) => a[1] - b[1])[0] || null;
  P.line = () => { const n = P.next(); return n ? `Paper ${n[0]} is ${inDays(n[1])}` : 'Put in your dates and get a short list for today'; };
  /* today's jobs stay the same all day, even if your weakest topic changes */
  const today = () => { const s = S(), n = P.next(), th = n ? n[0] : ''; if (s.d !== G.day() || s.th !== th) { s.d = G.day(); s.th = th; s.n = {}; s.wk = G.weakTopic(th); } return s; };
  P.did = k => { const s = today(); s.n[k] = (s.n[k] || 0) + 1; G.save(); };
  P.page = function () {
    const s = today(), n = P.next(), d1 = left(s.p1), d2 = left(s.p2), over = (d1 !== null || d2 !== null) && !n, x = G.TOPICS.find(t => t.id === s.wk), lv = G.S.prac.gl || 0;
    const jobs = n && n[1] === 0 ? [['fc', 'Look at the formulas', 'Just once. You know these', 1]] : [['gc', '5 graphs and calculations', s.th ? `From Theme ${s.th}` : 'From both themes', 5], ['weak', `5 questions on ${s.wk}`, `${x ? x.name : ''}. This is your weakest topic so far`, 5], ['quick', 'Quick go, 10 minutes', 'Mixed exam questions', 1]].filter(j => G.formula || j[0] !== 'fc');
    const done = j => (s.n[j[0]] || 0) >= j[3], first = jobs.find(j => !done(j)), all = !first;
    const when = (t, v) => v === null ? '' : `<p class="say"><b>${t}</b> ${v < 0 ? 'is finished.' : `is <b>${inDays(v)}</b>.`}</p>`;
    const dates = `<div class="tcard"><div class="h"><b>My mock dates</b></div><label class="numrow dt"><span>Paper 1 (Theme 1)</span><input type="date" data-d="p1" value="${s.p1 || ''}"></label><label class="numrow dt"><span>Paper 2 (Theme 2)</span><input type="date" data-d="p2" value="${s.p2 || ''}"></label><p class="job">Your dates stay on this device.</p></div>`;
    G.ui.sheet('My mock plan', (d1 === null && d2 === null ? '<p class="say">When are your mocks? Put in the dates, and you’ll get a short list for each day.</p>' + dates : when('Paper 1', d1) + when('Paper 2', d2))
      + (over ? '<p class="say">Both mocks are finished. Well done! You can still use this list to practise.</p>' : '')
      + `<div class="tcard"><div class="h"><b>Today</b></div>${all ? `<p class="say">${n && n[1] === 0 ? 'You’re ready. Good luck!' : 'You’ve done everything for today. Take a break!'}</p>` : ''}${jobs.map(j => `<button type="button" class="nbtn" data-j="${j[0]}"><span><b>${j[1]}</b><br><small>${j[2]}</small></span><span class="d" style="background:var(--${done(j) ? 'profit' : j === first ? 'amber' : 'sub'})">${done(j) ? '✓ Done' : j[3] > 1 && s.n[j[0]] ? `${s.n[j[0]]} of ${j[3]}` : j === first ? 'Start here' : 'To do'}</span></button>`).join('')}</div>`
      + (d1 === null && d2 === null ? '' : dates), G.practice);
    $$('[data-d]', app).forEach(i => i.onchange = () => { s[i.dataset.d] = i.value; G.save(); P.page(); });
    const go = { gc: () => G.prac.begin(s.th || null, 'gc' + lv, 'gc'), weak: () => G.prac.begin(s.wk, 'mix', 'weak'), quick: () => G.exam.quick(10), fc: () => { P.did('fc'); G.formula.page(); } };
    $$('[data-j]', app).forEach(b => b.onclick = () => { G.snd('tick'); go[b.dataset.j](); });
  };
})();
