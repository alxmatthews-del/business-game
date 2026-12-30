/* General answer, or one that uses the case study? The case study page itself is js/book.js. */
(function () {
  const G = window.G, W = G.W, T = G.T, h = G.h, $ = G.$, $$ = G.$$, say = G.sayHTML;
  /* general answer or one that uses the case study? */
  W.versus = (s, ctx) => {
    ctx.flat(); G.scene(ctx, s); const order = ctx.r.shuffle([0, 1]), a = [s.general, s.specific];
    ctx.inn.innerHTML = `<p class="kicker">${T(s.q)}</p>` + say('Which answer gets **more marks**?') + `<div class="opts">${order.map(i => `<button type="button" class="opt" data-i="${i}" style="font-weight:550;font-size:18px"><span>${T(a[i])}</span></button>`).join('')}</div>`;
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const right = +b.dataset.i === 1; $$('.opt', ctx.inn).forEach(x => { x.disabled = true; x.classList.add(+x.dataset.i === 1 ? 'ok' : 'dim'); if (+x.dataset.i === 1) x.innerHTML = `<span>${T(s.marked)}</span>`; }); G.snd(right ? 'ok' : 'no'); G.setFb(ctx, right ? 'yes' : 'hint', s.why); ctx.main('Next', ctx.next); });
  };
})();
