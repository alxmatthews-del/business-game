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
    const ev = (ctx.cur.ev || []); if (!ev.length || ctx.step.type === 'read') return; const tab = ctx.step.info && ctx.step.type === 'answer';
    const b = h(`<button type="button" class="btn quiet evb" style="align-self:flex-start;margin:-8px 0 -8px -8px;min-height:40px;padding:6px 10px">My evidence: ${ev.length} cards${tab ? ' and a table' : ''}</button>`);
    b.onclick = () => G.pop(`<h3>My evidence</h3>${tab ? G.infoHTML(ctx.step) : ''}<div style="display:grid;gap:10px;max-height:46vh;overflow:auto;padding:4px">${ev.map(x => `<div class="evcard">${T(x)}</div>`).join('')}</div>`);
    const put = () => { if (ctx.inn.isConnected && !$('.evb', ctx.panel)) ctx.panel.insertBefore(b, ctx.inn); }; put();
  };
  /* general answer or one that uses the case study? */
  W.versus = (s, ctx) => {
    ctx.flat(); G.scene(ctx, s); const order = ctx.r.shuffle([0, 1]), a = [s.general, s.specific];
    ctx.inn.innerHTML = `<p class="kicker">${T(s.q)}</p>` + say('Which answer gets **more marks**?') + `<div class="opts">${order.map(i => `<button type="button" class="opt" data-i="${i}" style="font-weight:550;font-size:18px"><span>${T(a[i])}</span></button>`).join('')}</div>`;
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const right = +b.dataset.i === 1; $$('.opt', ctx.inn).forEach(x => { x.disabled = true; x.classList.add(+x.dataset.i === 1 ? 'ok' : 'dim'); if (+x.dataset.i === 1) x.innerHTML = `<span>${T(s.marked)}</span>`; }); G.snd(right ? 'ok' : 'no'); G.setFb(ctx, right ? 'yes' : 'hint', s.why); ctx.main('Next', ctx.next); });
  };
})();
