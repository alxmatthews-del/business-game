/* Case studies: read a little, tap the useful evidence, keep it as cards, then use the cards. */
(function () {
  const G = window.G, W = G.W, T = G.T, h = G.h, $ = G.$, $$ = G.$$, say = G.sayHTML;
  /* text: ['plain ', {t:'pays £480 a month', card:'£480 a month: fixed cost', why:'…', ok:1}, …] */
  W.read = (s, ctx) => {
    const st = ctx.sub || { got: [] }, bits = s.text.filter(x => typeof x === 'object'), good = bits.filter(b => b.ok), c = ctx.cur;
    ctx.flat(); G.scene(ctx, s);
    const paras = [[]]; s.text.forEach(x => { if (x === '\n') paras.push([]); else paras[paras.length - 1].push(x); });
    ctx.inn.innerHTML = say(s.say || 'Tap the **evidence** worth using.', 'small') + `<div class="read ${s.paper ? 'paper' : ''}">${s.title ? `<h4>${s.title}</h4>` : ''}${paras.map(p => `<p style="margin:0 0 .55em">${p.map(x => typeof x === 'string' ? T(x) : `<span role="button" tabindex="0" class="ev" data-i="${bits.indexOf(x)}">${x.t}</span>`).join('')}</p>`).join('')}${s.info ? G.infoHTML(s) : ''}</div>`;
    const left = () => good.filter(b => !st.got.includes(bits.indexOf(b))).length;
    const show = () => { $$('.ev', ctx.inn).forEach(b => { const i = +b.dataset.i; if (st.got.includes(i)) b.classList.add(bits[i].ok ? 'got' : 'meh'); }); ctx.count(left() ? `${left()} to find` : 'All found'); if (!left()) { G.snd('ok'); ctx.main('Next', ctx.next); } else ctx.main('Next', null, true); };
    $$('.ev', ctx.inn).forEach(b => { b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; });
    $$('.ev', ctx.inn).forEach(b => b.onclick = () => { const i = +b.dataset.i, q = bits[i]; if (!st.got.includes(i)) { st.got.push(i); ctx.save(st); if (q.ok) { c.ev = c.ev || []; if (!c.ev.includes(q.card)) c.ev.push(q.card); G.save(); G.snd('coin'); } else G.snd('tick'); } G.setFb(ctx, q.ok ? 'yes' : 'hint', (q.ok ? `**Card saved:** ${q.card}. ` : '') + (q.why || '')); show(); });
    $('.read', ctx.inn).addEventListener('click', e => { if (!e.target.closest('.ev,.kw')) G.toast('That part sets the scene. Look for numbers, problems and aims.'); });
    show();
  };
  G.evidence = function (ctx) { /* a small button that opens your saved cards */
    const ev = (ctx.cur.ev || []); if (!ev.length || ctx.step.type === 'read') return; const tab = ctx.step.info && ctx.step.type === 'chain';
    const b = h(`<button type="button" class="btn quiet evb" style="align-self:flex-start;margin:-8px 0 -8px -8px;min-height:40px;padding:6px 10px">My evidence: ${ev.length} cards${tab ? ' and a table' : ''}</button>`);
    b.onclick = () => G.pop(`<h3>My evidence</h3>${tab ? G.infoHTML(ctx.step) : ''}<div style="display:grid;gap:10px;max-height:46vh;overflow:auto;padding:4px">${ev.map(x => `<div class="evcard">${T(x)}</div>`).join('')}</div>`);
    const put = () => { if (ctx.inn.isConnected && !$('.evb', ctx.panel)) ctx.panel.insertBefore(b, ctx.inn); }; put();
  };
  /* a whole answer in your own words: sort the facts, write one part at a time, tick what yours does */
  W.essay = (s, ctx) => {
    const st = ctx.sub || { p: -1, txt: [], got: [] }, N = s.parts.length, keep = () => ctx.save(st); ctx.flat(); G.scene(ctx, s);
    const row = i => `<div class="links">${s.parts.map((p, k) => `<span class="link ${k < i ? '' : k === i ? 'now' : 'todo'}">${k < i ? G.ICON.tick : ''}${p.role}</span>`).join('')}</div>`;
    const mine = i => G.esc((st.txt[i] || '').trim()), go = () => st.p < 0 ? plan() : st.p >= N ? all() : st.chk ? check(st.p) : write(st.p), to = (p, chk) => { st.p = p; st.chk = chk; keep(); G.setFb(ctx); go(); };
    const plan = () => {
      const sub = Object.create(ctx); Object.assign(sub, { isQ: false, sub: st.sort || null, save: v => { sub.sub = v; st.sort = v; keep(); }, right: yes => { G.snd('ok'); G.setFb(ctx, 'yes', yes); ctx.count('Plan done'); ctx.main('Start writing', () => to(0)); } });
      W.sort(Object.assign({ pic: s.pic }, s.plan), sub); $('.say', ctx.inn).insertAdjacentHTML('beforebegin', G.qLine(s));
    };
    const quiet = (t, fn) => { const b = h(`<button type="button" class="btn quiet" style="align-self:center;margin:-6px 0">${t}</button>`); b.onclick = fn; ctx.inn.appendChild(b); return b; };
    const write = i => {
      const p = s.parts[i], facts = s.plan.cards.filter(c => c.bin === p.side); ctx.count(`Part ${i + 1} of ${N}`);
      ctx.inn.innerHTML = G.qLine(s) + row(i) + say(p.prompt) + (facts.length ? `<div class="facts">${facts.map(c => `<span>${T(c.t)}</span>`).join('')}</div>` : '') + (st.paper ? say('Write this part on your paper. Then check it here.', 'small') : `<textarea class="tall" aria-label="Your answer" placeholder="${p.start}"></textarea>`);
      const ta = $('textarea', ctx.inn), upd = () => ctx.main('Check it myself', () => to(i, 1), !!ta && ta.value.trim().length < 20);
      if (ta) { ta.value = st.txt[i] || ''; ta.oninput = () => { st.txt[i] = ta.value; keep(); upd(); }; } upd();
      quiet('Show me one', () => G.pop(`<h3>${p.role}</h3><p>${p.check.map(c => T(c[1])).join(' ')}</p>`)).classList.add('altb');
      if (!i) quiet(st.paper ? 'I’ll type it here' : 'I’ll write on paper', () => { st.paper = !st.paper; keep(); write(i); }).classList.add('paperb');
    };
    const check = i => {
      const p = s.parts[i], got = st.got[i] = st.got[i] || []; ctx.count(`Part ${i + 1} of ${N}`);
      ctx.inn.innerHTML = row(i) + (st.paper ? '' : `<div class="slate" style="font-size:18px;line-height:1.45"><b>Yours:</b> ${mine(i)}</div>`) + say('Tick each job yours does.', 'small') + `<div class="opts">${p.check.map((c, k) => `<button type="button" class="check" role="checkbox" aria-checked="${got.includes(k)}"><span class="bx">${G.ICON.tick}</span><span>${T(c[0])}<small>${T(c[1])}</small></span></button>`).join('')}</div>`;
      $$('.check', ctx.inn).forEach((b, k) => b.onclick = () => { const at = got.indexOf(k); if (at < 0) got.push(k); else got.splice(at, 1); b.setAttribute('aria-checked', at < 0); G.snd('tick'); keep(); });
      ctx.main(i < N - 1 ? 'Next part' : 'See it all', () => to(i + 1)); quiet('Go back and add to it', () => to(i)).classList.add('altb');
    };
    const all = () => {
      const tot = s.parts.reduce((a, p) => a + p.check.length, 0), n = st.got.reduce((a, g) => a + g.length, 0), miss = []; s.parts.forEach((p, i) => p.check.forEach((c, k) => { if (!st.got[i].includes(k)) miss.push(c[0]); })); ctx.count('');
      ctx.inn.innerHTML = G.qLine(s) + `<div class="read paper">${s.parts.map((p, i) => `<p style="margin:0 0 .6em">${st.paper ? `<b>${p.role}:</b> on your paper` : mine(i)}</p>`).join('')}</div>`;
      quiet('Read a full-mark answer', () => G.pop(`<h3>One good answer</h3><div style="max-height:56vh;overflow:auto">${s.parts.map(p => `<p><b>${p.role}.</b> ${p.check.map(c => T(c[1])).join(' ')}</p>`).join('')}</div>`)).classList.add('altb');
      if (!n && ctx.isQ) return ctx.wrong({ did: 'You marked your own answer, and it needs more work.', why: 'Long answers take a few goes to stick.', fix: `Try to get this in: **${s.parts[0].check[0][0]}**.` });
      ctx.right(`That’s a whole **${s.marks}-mark** answer! Yours does **${n} of ${tot}** jobs.${miss.length ? ` Next time, add this: **${miss[0]}**.` : ' Every single one!'}`, ctx.inn.firstElementChild);
    };
    go();
  };
  /* general answer or one that uses the case study? */
  W.versus = (s, ctx) => {
    ctx.flat(); G.scene(ctx, s); const order = ctx.r.shuffle([0, 1]), a = [s.general, s.specific];
    ctx.inn.innerHTML = `<p class="kicker">${T(s.q)}</p>` + say('Which answer gets **more marks**?') + `<div class="opts">${order.map(i => `<button type="button" class="opt" data-i="${i}" style="font-weight:550;font-size:18px"><span>${T(a[i])}</span></button>`).join('')}</div>`;
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const right = +b.dataset.i === 1; $$('.opt', ctx.inn).forEach(x => { x.disabled = true; x.classList.add(+x.dataset.i === 1 ? 'ok' : 'dim'); if (+x.dataset.i === 1) x.innerHTML = `<span>${T(s.marked)}</span>`; }); G.snd(right ? 'ok' : 'no'); G.setFb(ctx, right ? 'yes' : 'hint', s.why); ctx.main('Next', ctx.next); });
  };
})();
