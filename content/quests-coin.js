/* Coin Street: three quests about topic 1.3. All the businesses are invented. Every number is worked out here, never typed in twice. */
(function () {
  const G = window.G, Q = G.quest, M = G.M, gbp = G.gbp, $ = G.$, $$ = G.$$, h = G.h, T = G.T;

  /* ================= The café that's always full =================
     Cake costs more to make than its price. A full café can still make a loss. */
  const day = (d, o) => { o = o || {}; const p = o.p === undefined ? d.cake.p : o.p, cost = o.c === undefined ? d.cake.c : o.c, cakes = o.q === undefined ? d.cake.q : o.q, other = o.other === undefined ? 1 : o.other, tq = Math.round(d.tea.q * other), sq = Math.round(d.soup.q * other);
    const rev = M.r2(p * cakes + d.tea.p * tq + d.soup.p * sq), vari = M.r2(cost * cakes + d.tea.c * tq + d.soup.c * sq); return { cakes, tq, sq, rev, vari, fixed: d.rent + d.wages, profit: M.r2(rev - vari - d.rent - d.wages) }; };
  G.cafeDay = day;
  const made = r => [{ t: `{r:${gbp(r.rev)}|money from customers}` }, { t: `{v:−${gbp(r.vari)}|cost of the food}` }, { t: `{f:−${gbp(r.fixed)}|rent and wages}` }, r.profit >= 0 ? { t: `{g:${gbp(r.profit)}|profit for the day}`, c: 'good', s: 'coin' } : { t: `{l:−${gbp(-r.profit)}|loss for the day}`, c: 'bad', s: 'no' }];
  const IN = [{ a: 'goose', x: 24, m: 'sad' }, { a: 'you', x: 76 }];
  Q.add({
    id: 'cafe', place: 'coin', who: 'goose', x: -470, name: 'The café that’s always full', topic: '1.3.2', idea: 'prices, costs and profit', mins: 4, limit: 2, exam: ['profit-exam'], redo: 'think',
    hook: 'Full all day, every day! So why is my money jar nearly empty?', back: 'You’re back! The queue is even longer now.',
    tip: 'Look at one thing at a time. What does the customer pay? What does it cost Gladys to make? Is there anything left?',
    help: { look: 'Tap everything in the room. You need four clues: the menu, the recipe book, the till and the bills.', lost: 'Take the price away from the cost to make it. That’s how much is lost on each cake.', total: 'She loses that much on one cake. She does it again for every cake she sells. So multiply.', price: 'The price has to be higher than the cost to make one. But if the price is too high, people stop buying.' },
    make: r => { const p = r.pick([3, 3.5, 4]), tc = r.pick([.4, .5, .6]), sp = r.pick([4.5, 5]), sc = r.pick([1.5, 2]), d = { cake: { p, c: p + r.pick([1, 1.5]), q: r.int(40, 60, 5) }, tea: { p: 2, c: tc, q: r.int(30, 50, 10) }, soup: { p: sp, c: sc, q: r.int(20, 30, 5) } };
      const rest = (d.tea.p - d.tea.c) * d.tea.q + (d.soup.p - d.soup.c) * d.soup.q, fixed = Math.round(rest * .78 / 5) * 5; d.wages = Math.round(fixed * .45 / 5) * 5; d.rent = fixed - d.wages; d.lose = M.r2(d.cake.c - d.cake.p); d.lost = M.r2(d.lose * d.cake.q); return d; },
    nodes: {
      start: c => c.talk({ room: 'roomcafe', pic: IN, who: 'goose', m: 'sad', say: 'Look at it! Every table is full. But at the end of the day, there’s **less** money than in the morning.', t: 'Look around', go: 'look' }),
      look: c => { const d = c.d; c.look({ room: 'roomcafe', say: 'Find out where the money goes. Tap things in the café.', t: 'I’ve seen enough', go: 'think', spots: [
        { id: 'menu', a: 'menu', need: 1, name: 'The menu', say: 'The menu shows what customers **pay**.', html: `<div class="data">${T(`{p:${gbp(d.cake.p)}|a giant cake} {p:${gbp(d.tea.p)}|a tea} {p:${gbp(d.soup.p)}|a soup}`)}</div>`, clue: `Prices: giant cake ${gbp(d.cake.p)}, tea ${gbp(d.tea.p)}, soup ${gbp(d.soup.p)}.` },
        { id: 'book', a: 'ledger', need: 1, name: 'Recipes', say: 'The recipe book shows what each one costs to **make**.', html: `<div class="data">${T(`{v:${gbp(d.cake.c)}|to make a cake} {v:${gbp(d.tea.c)}|to make a tea} {v:${gbp(d.soup.c)}|to make a soup}`)}</div>`, clue: `Cost to make one: giant cake ${gbp(d.cake.c)}, tea ${gbp(d.tea.c)}, soup ${gbp(d.soup.c)}.` },
        { id: 'till', a: 'receipt', need: 1, name: 'The till', say: 'The till shows how many she **sold** today. Cake is the favourite!', html: `<div class="data">${T(`{q:${d.cake.q}|cakes} {q:${d.tea.q}|teas} {q:${d.soup.q}|soups}`)}</div>`, clue: `Sold each day: ${d.cake.q} cakes, ${d.tea.q} teas, ${d.soup.q} soups.` },
        { id: 'bills', a: 'letter', need: 1, name: 'Bills', say: 'She pays these every day, whether she’s busy or not.', html: `<div class="data">${T(`{f:${gbp(d.rent)}|rent} {f:${gbp(d.wages)}|wages}`)}</div>`, clue: `Every day: ${gbp(d.rent)} rent and ${gbp(d.wages)} wages.` },
        { id: 'queue', a: 'crowd', name: 'The queue', say: '“We come every day! You won’t find a giant cake this cheap anywhere else!”' },
        { id: 'photo', a: 'poster', name: 'Old photo', say: 'An old photo of a very smart shop. The owner is smiling. Wait… is that **Grimble**?' }] }); },
      think: c => c.choose({ room: 'roomcafe', pic: IN, who: 'cat', m: 'sly', say: 'Well, detective? Why does a full café lose money?', opts: [
        { t: 'Something costs more to make than its price', fn: b => c.yes(b, 'That fits the clues. So which one is it?', 'Find it', 'which') },
        { t: 'She needs even more customers', fn: b => c.no(b, 'Gladys rings a bell. Ten more people come in. They all buy cake. The jar gets **emptier**!', ['crowd', 6]) },
        { t: 'The rent is too high', fn: b => c.no(b, 'Grimble laughs. “Everyone on this street pays the same. Most of them don’t lose money.” Look for something else.', { who: 'grimble', say: 'Ha! Good one.' }) },
        { t: 'The till is broken', fn: b => c.no(b, 'You shake it. A button falls out. The till still works perfectly.', ['clip', 1]) }] }),
      which: c => { const d = c.d, row = (n, x) => `<tr><td>${n}</td><td>${gbp(x.p)}</td><td>${gbp(x.c)}</td></tr>`, ok = (n, x) => b => c.no(b, `${n} sells for ${gbp(x.p)} and costs ${gbp(x.c)} to make. That one leaves **${gbp(M.r2(x.p - x.c))}** each time.`);
        c.choose({ room: 'roomcafe', pic: IN, say: 'Which one loses money every time she sells it?', keep: 1, html: `<table class="cf info"><tr><th></th><th>Price</th><th>Cost to make one</th></tr>${row('Tea', d.tea)}${row('Giant cake', d.cake)}${row('Soup', d.soup)}</table>`, opts: [{ t: 'Tea', fn: ok('Tea', d.tea) }, { t: 'Giant cake', fn: b => { c.clue('The giant cake costs more to make than its price.'); c.yes(b, 'Yes! Customers love it because it’s too cheap.', 'Work out the loss', 'lost'); } }, { t: 'Soup', fn: ok('Soup', d.soup) }] }); },
      lost: c => { const d = c.d; c.num({ room: 'roomcafe', pic: IN, unit: '£', say: 'How much does Gladys lose each time she sells **one** cake?', html: `<div class="data">${T(`{v:${gbp(d.cake.c)}|to make one cake} {p:${gbp(d.cake.p)}|price of one cake}`)}</div>`, ans: d.lose, hint: 'Not quite. Take the price away from the cost to make it.', no: n => Math.abs(n - (d.cake.c + d.cake.p)) < .01 ? 'You added them. You need the **difference** between them, so take away.' : '', yes: `${gbp(d.cake.c)} − ${gbp(d.cake.p)} = **${gbp(d.lose)} lost** on every cake.`, t: 'And in one day?', go: 'total' }); },
      total: c => { const d = c.d; c.num({ room: 'roomcafe', pic: IN, unit: '£', say: 'How much does she lose on cake in **one day**?', html: `<div class="data">${T(`{l:${gbp(d.lose)}|lost on each cake} {q:${d.cake.q}|cakes sold in a day}`)}</div>`, ans: d.lost, hint: 'Not quite. She loses that much again and again, once for every cake. So multiply.', no: n => Math.abs(n - (d.cake.q + d.lose)) < .01 ? 'You added them. Each cake loses the same amount, so **multiply**.' : '', yes: `${gbp(d.lose)} × ${d.cake.q} cakes = **${gbp(d.lost)} lost** every day.`, t: 'Tell Gladys', go: 'tell' }); },
      tell: c => { const d = c.d, r = day(d); c.clue(`Cake loses ${gbp(d.lost)} a day.`); c.talk({ room: 'roomcafe', pic: [{ a: 'goose', x: 24, m: 'shock' }, { a: 'you', x: 76 }], who: 'goose', m: 'shock', say: 'So the more cake I sell, the **more** I lose? Oh no. I tell everyone to have two!', html: `<p class="center">${T(`{l:−${gbp(-r.profit)}|loss each day, with everything added up}`)}</p>`, t: 'Let’s fix it', go: 'fix' }); },
      fix: c => { const tried = c.v.tried = c.v.tried || {}; c.choose({ room: 'roomcafe', pic: IN, who: 'goose', m: 'ok', say: 'What should I change? We’ll try it for a day.', keep: 1, opts: [
        { t: 'Sell twice as many cakes', s: tried.more ? 'You tried this one.' : '', fn: () => go('more') }, { t: 'Raise the cake price', fn: () => { c.v.plan = 'price'; c.go('price'); } }, { t: 'Cut smaller slices', fn: () => go('slice') }, { t: 'Stop selling cake', fn: () => go('stop') }] });
        function go(p) { c.v.plan = p; tried[p] = 1; c.go('day'); } },
      price: c => { const d = c.d, S = c.v; S.np = S.np || d.cake.p; c.scene([{ a: 'goose', x: 24 }, { a: 'you', x: 76 }], 'roomcafe');
        c.inn.innerHTML = Q.spk('goose') + G.sayHTML('What should a giant cake cost now?', 'ques') + `<div class="data">${T(`{v:${gbp(d.cake.c)}|to make one cake}`)}</div><div class="sl"><div class="top"><span>New price</span><span class="pv"></span></div><input type="range" min="${d.cake.p}" max="${d.cake.p + 4}" step="0.5" value="${S.np}" aria-label="New price of a cake" style="--c:var(--price)"></div>`;
        const i = $('input', c.inn), f = () => { S.np = +i.value; $('.pv', c.inn).innerHTML = T(`{p:${gbp(S.np)}|for one cake}`); c.save(); c.main('Open the café', () => c.go('day'), S.np === d.cake.p); }; i.oninput = f; f(); },
      day: c => { const d = c.d, v = c.v, R = G.cafePlan(d, v), r = R.r, p = v.plan === 'price' ? v.np : d.cake.p, cost = r.cakes ? M.r2(p - (r.vari - d.tea.c * r.tq - d.soup.c * r.sq) / r.cakes) : 0;
        c.scene([{ a: 'goose', x: 22 }], 'roomcafe'); c.inn.innerHTML = G.sayHTML({ more: 'Two cakes for everyone! Will her money go up?', slice: 'The slices are smaller now. Will people still buy them?', stop: 'No more giant cake. Will people still come?', price: `The cake costs **${gbp(v.np)}** now. Will people still buy it?` }[v.plan]);
        /* each animal buys for its whole family. The money moves by what that sale really leaves: price take away the cost to make it */
        c.live({ label: 'Money today' }, async w => {
          let i = 0; const all = []; w.money(-r.fixed, { x: 50, y: 46 }, 'rent and wages'); await w.wait(1000);
          const buy = async (q, name, each) => { const n = i++, e = w.add(...G.live.folk(n), { x: 114, tall: 45 }); await w.walk(e, 54, 620); w.money(M.r2(q * each), { x: 62, y: 44 }, `${each < 0 ? 'lost on' : 'made on'} ${q} ${name}`); w.look(e, ...G.live.folk(n, { mood: 'happy', arm: 'cheer' })); w.hop(e); await w.wait(260); await w.walk(e, -16, 780); w.gone(e); };
          const wave = async (n, k, name, each) => { for (const q of G.live.share(n, k)) { all.push(buy(q, name, each)); await w.wait(k > 9 ? 330 : 430); } };
          await wave(r.tq, 3, 'teas', M.r2(d.tea.p - d.tea.c)); await wave(r.sq, 3, 'soups', M.r2(d.soup.p - d.soup.c));
          if (r.cakes < d.cake.q) for (const t of [v.plan === 'stop' ? 'No cake?!' : v.plan === 'slice' ? 'So small!' : 'How much?!', '']) all.push((async () => { const n = i++, e = w.add(...G.live.folk(n, { mood: 'sad' }), { x: 114, tall: 45 }); await w.walk(e, 70, 520); w.say(e, t); await w.wait(700); w.say(e); await w.walk(e, 116, 560); w.gone(e); })()), await w.wait(500);
          await wave(r.cakes, v.plan === 'more' ? 14 : 8, 'cakes', cost); await Promise.all(all);
        }, () => { c.inn.innerHTML = ''; G.live.mood(c.stage.querySelector('[data-a="goose"]'), r.profit > 0 ? 'happy' : 'sad');
          c.lines(made(r), () => { if (R.ok) { G.setFb(c, 'yes', R.end); c.main('Keep this plan', () => { c.v.kept = v.plan; c.save(); c.solved(v.plan); }); c.alt('Try a different plan', () => c.go('fix')); } else { c.slip(); G.setFb(c, 'no', R.end); c.main('Try another plan', () => c.go('fix')); } }); }); }
    },
    line: '**Revenue** is not **profit**. Selling more only helps if each sale leaves some money.',
    bye: k => ({ price: 'It costs more, and it’s worth it!', slice: 'Smaller slices. Bigger smile!', stop: 'I’ll miss the cake. I won’t miss the bills.' }[k] || 'Thank you!'),
    end: (k, m) => { m.cafe = k; },
    after: m => ({ price: 'I raised the price, like you said. A few people moaned. Then they had another cake.', slice: 'Nobody minds the smaller slices. A mouse even said “finally, my size”.', stop: 'I stopped the cake, and some people left. But I make a little profit now. Maybe biscuits next?' }[m.cafe])
  });
  /* what one day looks like with each plan. Customers follow the same rules every time */
  G.cafePlan = (d, v) => {
    if (v.plan === 'more') { const r = day(d, { q: d.cake.q * 2 }); return { r, ok: false, say: `She sells **${r.cakes}** cakes. The busiest day ever!`, end: 'More money came in. But every cake lost money, so the loss got **bigger**.' }; }
    if (v.plan === 'slice') { const r = day(d, { c: M.r2(Math.round(d.cake.c * 6) / 10), q: Math.round(d.cake.q * .8) }); return { r, ok: r.profit > 0, say: `Each slice now costs **${gbp(M.r2(Math.round(d.cake.c * 6) / 10))}** to make. A few people grumble. She sells ${r.cakes}.`, end: 'Now every cake leaves some money. Smaller slices, but a real profit.' }; }
    if (v.plan === 'stop') { const r = day(d, { q: 0, other: .85 }); return { r, ok: r.profit > 0, say: 'No cake. Some people only came for the cake, so they leave. Fewer teas and soups too.', end: r.profit > 0 ? 'The loss has gone. But the profit is small, because some customers left.' : 'Too many customers left with the cake. Try something else.' }; }
    const p = v.np, up = p - d.cake.p, q = Math.max(0, Math.round(d.cake.q * (1 - .24 * up))), none = q <= d.cake.q * .1, r = day(d, { p, q: none ? 0 : q, other: none ? .85 : 1 });
    if (p < d.cake.c) return { r, ok: false, say: `The cake is **${gbp(p)}** now. She sells ${r.cakes}.`, end: `Better. But one cake costs ${gbp(d.cake.c)} to make, so each one **still loses money**. Go higher.` };
    if (none) return { r, few: 1, ok: false, say: `**${gbp(p)}** for one cake? Everybody walks out.`, end: 'Too high. Nobody bought a cake. A price must be more than the cost, but not more than people will pay.' };
    if (p === d.cake.c) return { r, ok: r.profit > 0, say: `The cake is **${gbp(p)}** now. She sells ${r.cakes}.`, end: 'Each cake pays for itself now, with nothing left over. The tea and soup make the profit.' };
    return { r, ok: r.profit > 0, say: `The cake is **${gbp(p)}** now. A few people leave. She sells ${r.cakes}.`, end: `She sells fewer cakes, but each one now leaves **${gbp(M.r2(p - d.cake.c))}**.` };
  };

  /* ================= The vanishing cash =================
     Dot makes a profit, but the money comes in after the bills. */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Next<br>week'], FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'next week'];
  /* where each thing can go, and what moving it costs */
  const movers = d => ({ tyres: { n: 'New tyres', v: -d.tyres, at: 1, can: [1, 4, 5], fee: () => 0 }, rent: { n: 'Rent', v: -d.rent, at: 2, can: [2, 3, 4], fee: k => k > 2 ? 5 : 0 }, parts: { n: 'Bike parts', v: -d.parts, at: 4, can: [4, 5], fee: () => 0 }, hotel: { n: 'Hotel pays', v: d.hotel, at: 5, can: [3, 4, 5], fee: k => k < 5 ? d.cut : 0 } });
  const run = (d, at) => { const m = movers(d), out = []; let cash = d.cash, fee = 0; DAYS.forEach((_, k) => { cash += k === 5 ? d.sales * 5 : k ? d.sales : 0; if (k === 3) cash -= d.wages; if (k === 5) cash -= d.wages + d.rent; Object.keys(m).forEach(id => { if (at[id] === k) { cash += m[id].v - m[id].fee(k); fee += m[id].fee(k); } }); out.push(M.r2(cash)); }); return { out, fee, ok: out.every(x => x >= 0), red: out.findIndex(x => x < 0) }; };
  const every = d => { const m = movers(d), L = []; m.tyres.can.forEach(a => m.rent.can.forEach(b => m.parts.can.forEach(p => m.hotel.can.forEach(z => { const at = { tyres: a, rent: b, parts: p, hotel: z }, r = run(d, at); if (r.ok) L.push([at, r]); })))); return L; };
  /* the week: one row for each day, with the cash left at the end of it */
  const ORDER = ['tyres', 'parts', 'hotel', 'rent'];
  const week = (r, mid, lit) => `<div class="calq ${mid ? '' : 'plainq'}"><div class="calh">Cash left</div>${DAYS.map((n, k) => !k ? '' : `<div role="button" tabindex="0" class="calr ${mid && r.out[k] < 0 ? 'red' : ''} ${lit && lit(k) ? 'can' : ''}" data-d="${k}"><span>${n}</span><span class="ev">${mid ? mid(k) : ''}</span><span class="end">${gbp(r.out[k])}</span></div>`).join('')}</div>`;
  /* every number can be traced: tap to see what goes in and out each day */
  const parts = (d, at) => { const m = movers(d); let was = d.cash; const r = run(d, at); return [1, 2, 3, 4, 5].map(k => { const L = [[k === 5 ? d.sales * 5 : d.sales, 'shop']]; if (k === 3 || k === 5) L.push([-d.wages, 'wages']); if (k === 5) L.push([-d.rent, 'rent']); Object.keys(m).forEach(id => { if (at[id] === k) L.push([m[id].v - m[id].fee(k), m[id].n.toLowerCase()]); }); const t = `<p class="wk"><b>${['', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Next week'][k]}</b><br>${gbp(was)} ${L.map(x => `${x[0] < 0 ? '−' : '+'} ${gbp(Math.abs(x[0]))} ${x[1]}`).join(' ')} = <b>${gbp(r.out[k])}</b></p>`; was = r.out[k]; return t; }).join(''); };
  const nums = (c, d, at) => { const b = G.h('<button type="button" class="btn quiet numq">Where do these numbers come from?</button>'); b.onclick = () => G.pop(`<h3>Cash each day</h3><p>She starts with ${gbp(d.cash)}.</p>${parts(d, at)}`); c.inn.appendChild(b); };
  const key = (e, f) => { e.onclick = f; e.onkeydown = v => { if (v.target === e && (v.key === 'Enter' || v.key === ' ')) { v.preventDefault(); f(); } }; };
  G.cashRun = run; G.cashWays = every; const START = { tyres: 1, rent: 2, parts: 4, hotel: 5 };
  const SHOP = [{ a: 'dot', x: 24, m: 'sad' }, { a: 'you', x: 76 }];
  Q.add({
    id: 'cash', place: 'coin', who: 'dot', x: 590, name: 'The vanishing cash', topic: '1.3.3', idea: 'cash and cash flow', mins: 4, limit: 2, exam: ['cash-profit', 'insolvent'], redo: 'why',
    hook: 'My shop makes a profit. So why can’t I pay my bill on Friday?', back: 'Friday is still coming! Can we look at my week again?',
    tip: 'Profit is what’s left after all the costs. Cash is the money she has **today**. Money that comes next week can’t pay a bill this week.',
    help: { plan: 'A minus sign means she’s short of money. Read down from Tuesday. Stop at the first minus.', move: 'Bills that wait until next week leave more cash this week. Money that comes sooner helps too. Watch the red days.', fix: 'Look at the day her cash runs out. Can a bill before it wait? Can the hotel pay sooner?' },
    /* only weeks that go wrong at first, have a free answer and a paid one, and can't be solved by moving things at random */
    make: r => { for (;;) { const d = { cash: r.int(80, 140, 10), sales: r.pick([30, 40]), wages: r.int(80, 120, 10), rent: r.int(60, 90, 10), tyres: r.int(80, 130, 10), parts: r.int(220, 400, 20), hotel: r.int(260, 440, 20) }; d.cut = Math.round(d.hotel / 100) * 10; d.profit = r.int(18, 32) * 10; const s = run(d, START); if (s.ok || s.red < 2) continue; const L = every(d); if (L.length >= 4 && L.length <= 12 && L.some(x => x[0].hotel < 5) && L.some(x => x[1].fee === 0)) return d; } },
    nodes: {
      start: c => c.talk({ room: 'roombikes', pic: SHOP, who: 'dot', m: 'sad', say: `I fix bikes. I made **${gbp(c.d.profit)}** profit this month! But I owe ${gbp(c.d.parts)} on Friday, and my tin is nearly empty.`, t: 'Look for the cash', go: 'look' }),
      look: c => { const d = c.d; c.look({ room: 'roombikes', say: 'She made a profit, so where is the money? Tap things in the shop.', t: 'I’ve seen enough', go: 'why', spots: [
        { id: 'tin', a: 'jar', o: { l: .12 }, need: 1, name: 'Cash tin', say: 'This is all the cash Dot has today.', html: `<div class="data">${T(`{c:${gbp(d.cash)}|cash in the tin}`)}</div>`, clue: `Dot has ${gbp(d.cash)} in cash today.` },
        { id: 'hotel', a: 'letter', need: 1, name: 'Hotel letter', say: '“Thank you for fixing our 11 bikes. We’ll pay you **next week**.”', html: `<div class="data">${T(`{r:${gbp(d.hotel)}|the hotel will pay}`)}</div>`, clue: `The hotel owes her ${gbp(d.hotel)}, but it pays next week.` },
        { id: 'tyres', a: 'tyres', need: 1, name: 'Tyres', say: 'The shelf is full of tyres. She has ordered **even more** for Tuesday.', html: `<div class="data">${T(`{v:${gbp(d.tyres)}|for more tyres}`)}</div>`, clue: `She ordered ${gbp(d.tyres)} of tyres. She already has plenty.` },
        { id: 'bell', a: 'bell', name: 'Old bell', say: 'It rings by itself. Dot says it does that when the lighthouse is thinking.' },
        { id: 'bike', a: 'bike', name: 'Hotel’s bikes', say: 'Eleven shiny bikes, all fixed. The hotel already has the keys.' }] }); },
      why: c => c.choose({ room: 'roombikes', pic: SHOP, who: 'cat', m: 'sly', say: 'She makes a profit, but she has no cash. Why?', opts: [
        { t: 'She did the work, but the money hasn’t come in yet', fn: b => c.yes(b, 'Yes. The profit is real. But the hotel hasn’t paid, so it isn’t **cash** yet.', 'Fix the week', 'plan') },
        { t: 'She must really be making a loss', fn: b => c.no(b, 'Her sums are right. She earned more than her costs. The problem is **when** the money comes.') },
        { t: 'Somebody stole it', fn: b => c.no(b, 'Fenn looks hurt. “I was busy all day! Copying someone else’s shop!” Nobody stole anything.', { who: 'fox', say: 'Me?!' }) },
        { t: 'Her prices are too low', fn: b => c.no(b, 'Her prices are fine. She made a profit. So look at **when** people pay her.') }] }),
      /* one small job on each screen: find the first red day, then move one thing at a time */
      plan: c => { const d = c.d, r = run(d, START); c.v.at = Object.assign({}, START); c.v.k = 0; c.v.fix = 0; c.scene([], 'roombikes'); c.flat(); c.count('Step 1 of 2'); c.inn.innerHTML = G.sayHTML('This is the cash Dot has left each day. Tap the **first** day she doesn’t have enough.', 'ques') + week(r); nums(c, d, START); c.main(null);
        $$('.calr', c.inn).forEach(e => key(e, () => { const k = +e.dataset.d; if (e.classList.contains('no')) return; if (k === r.red) { $$('.calr', c.inn).forEach(q => { q.onclick = q.onkeydown = null; }); e.classList.add('red'); G.snd('ok'); G.setFb(c, 'yes', `Yes. She’s **${gbp(-r.out[k])} short**. Let’s move her bills, one at a time.`); return c.main('Move the first bill', () => c.go('move')); }
          e.classList.add('no'); c.slip(); G.setFb(c, 'no', k > r.red ? 'She’s short that day too. But it goes wrong **before** that.' : `She still has ${gbp(r.out[k])} that day. Look for a number below £0.`); })); },
      move: c => { const d = c.d, m = movers(d), at = c.v.at = c.v.at || Object.assign({}, START), id = ORDER[c.v.k = Math.min(c.v.k || 0, 3)]; let tapped = null, touched = false; c.scene([], 'roombikes'); c.flat(); c.count(c.v.fix ? 'Change one thing' : `Step 2 of 2: ${c.v.k + 1} of 4`);
        const TELL = { tyres: `She ordered **${gbp(d.tyres)}** of tyres. She has plenty already. When should they come?`, parts: `She owes **${gbp(d.parts)}** for bike parts. The shop will wait until next week. When should she pay?`, hotel: `The hotel owes her **${gbp(d.hotel)}**. It’ll pay sooner, but **${gbp(d.cut)}** less. When should it pay?`, rent: `The rent is **${gbp(d.rent)}**. It’s **£5** more if she pays late. When should she pay?` };
        const draw = () => { const r = run(d, at), k0 = at[id];
          c.inn.innerHTML = G.sayHTML(TELL[id], 'ques') + week(r, k => k === k0 ? `<span role="button" tabindex="0" class="evc mv ${m[id].v > 0 ? 'in' : ''}" data-m="${id}">${m[id].n} ${m[id].v > 0 ? '+' + gbp(m[id].v - m[id].fee(k)) : '−' + gbp(-m[id].v + m[id].fee(k))}</span>` : m[id].can.includes(k) ? '<span class="put">Here?</span>' : '', k => k !== k0 && m[id].can.includes(k)) + `<p class="press center">${touched ? 'See how her cash changed?' : 'Tap a yellow day, or drag it.'}</p>`;
          nums(c, d, at);
          /* drag: the thing follows your finger, and the days it can go to light up */
          $$('[data-m]', c.inn).forEach(e => { let x0, y0, g = null, over = null, ly = 0, roll = 0; const id = e.dataset.m, days = $$('.calr', c.inn);
            const find = () => { over = days.find(q => { const b = q.getBoundingClientRect(); return ly >= b.top && ly <= b.bottom; }); days.forEach(q => q.classList.toggle('over', q === over && q.classList.contains('can'))); };
            /* near the top or bottom edge the list moves by itself, so every day can be reached on a small screen */
            const slide = () => { if (!g || !e.isConnected) { if (g) { g.remove(); g = null; } return; } const b = c.inn.getBoundingClientRect(), d = ly < b.top + 44 ? -7 : ly > Math.min(b.bottom, innerHeight) - 44 ? 7 : 0; if (d) { c.inn.scrollTop += d; find(); } roll = requestAnimationFrame(slide); };
            e.onpointerdown = v => { if (v.button) return; x0 = v.clientX; y0 = v.clientY; try { e.setPointerCapture(v.pointerId); } catch (z) { /* fine without */ } };
            e.onpointermove = v => { if (x0 === undefined) return; const dx = v.clientX - x0, dy = v.clientY - y0;
              if (!g) { if (Math.hypot(dx, dy) < 8) return; g = e.cloneNode(true); const b = e.getBoundingClientRect(); Object.assign(g.style, { position: 'fixed', left: b.left + 'px', top: b.top + 'px', zIndex: 90, pointerEvents: 'none' }); g.classList.add('drag'); document.body.appendChild(g); e.style.opacity = .25; days.forEach(q => q.classList.toggle('can', m[id].can.includes(+q.dataset.d) && at[id] !== +q.dataset.d)); G.snd('tick'); roll = requestAnimationFrame(slide); }
              g.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`; ly = v.clientY; find(); };
            const up = ok => { const tx = x0, ty = y0; x0 = undefined; if (!g) { /* a tap: react as the finger lifts, because some browsers drop the click after a quick swipe */ if (ok && tx !== undefined) { tapped = [tx, ty, performance.now()]; pick(); } return; } cancelAnimationFrame(roll); g.remove(); g = null; e.dataset.dragged = 1; const keep = c.inn.scrollTop; const k = over ? +over.dataset.d : -1; if (ok && over && at[id] !== k) { if (m[id].can.includes(k)) { at[id] = k; c.save(); G.snd('drop'); } else { G.snd('no'); G.toast('It can’t go on that day. Try a yellow one.'); } } draw(); c.inn.scrollTop = keep; };
            e.onpointerup = () => up(true); e.onpointercancel = () => up(false); });
          $$('[data-m]', c.inn).forEach(e => { const f = v => { v.stopPropagation(); if (e.dataset.dragged) return; pick(); }; e.onclick = f; e.onkeydown = v => { if (v.key === 'Enter' || v.key === ' ') f(v); }; });
          function pick() { G.snd('tick'); G.toast('Now tap a yellow day'); }
          $$('.calr', c.inn).forEach(e => key(e, () => { const k = +e.dataset.d; if (k === at[id]) return; if (!m[id].can.includes(k)) { G.snd('no'); return G.toast('It can’t go on that day. Try a yellow one.'); } at[id] = k; touched = true; c.save(); G.snd('drop'); draw(); }));
          const last = c.v.fix || c.v.k === 3; c.main(last ? 'Start the week' : 'Next one', () => { if (last) return c.go('week'); c.v.k++; c.go('move'); }); if (c.v.fix) c.alt('Change something else', () => c.go('fix')); else if (c.v.k) c.alt('Back', () => { c.v.k--; c.go('move'); }); G.ui.refit && c.fit(); };
        c.inn.addEventListener('click', v => { if (tapped && v.detail && Math.hypot(v.clientX - tapped[0], v.clientY - tapped[1]) < 14 && performance.now() - tapped[2] < 400) v.stopPropagation(); tapped = null; }, true);
        draw(); },
      /* the week went wrong, or she wants a cheaper plan: choose one thing to change */
      fix: c => { const d = c.d, m = movers(d), at = c.v.at = c.v.at || Object.assign({}, START), r = run(d, at), DAY = ['', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'next week']; c.v.fix = 1; c.scene([], 'roombikes'); c.flat(); c.count('Change one thing');
        c.inn.innerHTML = G.sayHTML(r.ok ? 'It works. What could cost her **less**?' : `Her cash runs out ${r.red === 5 ? '**next week**' : `on **${DAY[r.red]}**`}. What do you want to change?`, 'ques') + `<div class="opts">${ORDER.map((id, i) => `<button type="button" class="opt" data-i="${i}"><span>${m[id].n}: ${DAY[at[id]]}<small>${m[id].v > 0 ? `+${gbp(m[id].v - m[id].fee(at[id]))} comes in` : `${gbp(-m[id].v + m[id].fee(at[id]))} goes out`}${m[id].fee(at[id]) ? `. This costs her ${gbp(m[id].fee(at[id]))}` : ''}</small></span></button>`).join('')}</div>`; c.main(null);
        $$('[data-i]', c.inn).forEach(b => b.onclick = () => { G.snd('tick'); c.v.k = +b.dataset.i; c.go('move'); }); },
      week: c => { const d = c.d, at = c.v.at || START, r = run(d, at), m = movers(d), top = Math.max(...r.out, d.cash, 100); c.scene([{ a: 'dot', x: 20 }], 'roombikes'); c.inn.innerHTML = G.sayHTML(r.ok ? 'Will the jar last all week?' : 'The jar must never go below £0…');
        c.live({ start: d.cash, label: 'Cash on Monday' }, async w => {
          const jar = w.add('jar', { l: w.total / top }, { x: 66, tall: 50 }), lev = () => w.look(jar, 'jar', { l: Math.max(.02, w.total / top * .9) }); jar.classList.add('stay'); lev(); await w.wait(600);
          for (let k = 1; k < 6; k++) {
            w.sign(FULL[k][0].toUpperCase() + FULL[k].slice(1)); await w.wait(260);
            const L = [[k === 5 ? d.sales * 5 : d.sales, 'shop']]; Object.keys(m).forEach(id => { if (at[id] === k) L.push([m[id].v - m[id].fee(k), m[id].n.toLowerCase()]); }); if (k === 3 || k === 5) L.push([-d.wages, 'wages']); if (k === 5) L.push([-d.rent, 'rent']); L.sort((a, b) => (b[0] > 0) - (a[0] > 0));
            for (const [n, t] of L) { w.money(n, { x: 66, y: 54 }, t); lev(); w.hop(jar); if (w.total < 0) { w.mood('dot', 'shock'); w.say(jar, 'Empty!'); } await w.wait(k === 5 ? 420 : 520); }
            if (r.out[k] < 0) { await w.wait(500); return; } await w.wait(120);
          }
        }, w => { G.live.mood(c.stage.querySelector('[data-a="dot"]'), r.ok ? 'happy' : 'sad');
          if (r.ok) { G.snd('ok'); G.setFb(c, 'yes', r.fee ? `She paid everyone on time! It cost her **${gbp(r.fee)}**, but the shop stays open.` : 'She paid everyone on time, and it cost her **nothing**. That’s the best plan there is.'); c.main('Stop it happening again', () => c.go('next')); if (r.fee) c.alt('Look for a cheaper plan', () => c.go('fix')); }
          else { c.slip(); G.setFb(c, 'no', { 2: 'Grimble takes a garden gnome as payment. Dot liked that gnome.', 3: 'Dot’s helper goes home. “No pay, no spanner.”', 4: 'The supplier drives past without stopping. No bike parts!', 5: 'She made it to Friday. But next week’s bills are bigger than her cash.' }[r.red] || 'The tin is empty already!'); c.main('Change something', () => c.go('fix')); } }); },
      next: c => c.choose({ room: 'roombikes', pic: [{ a: 'dot', x: 24, m: 'happy' }, { a: 'you', x: 76 }], who: 'dot', m: 'happy', say: 'Never again! What should I do from now on?', opts: [
        { t: 'Ask customers to pay when they collect', s: 'The cash comes in sooner.', fn: b => c.yes(b, 'Good plan. The hotel moans a bit. But now the cash comes in **before** the bills.', 'Finish', () => c.solved('collect')) },
        { t: 'Write a cash-flow forecast every month', s: 'A plan of money in and money out.', fn: b => c.yes(b, 'Good plan. Now she can see a bad week coming, and **fix it early**.', 'Finish', () => c.solved('forecast')) },
        { t: 'Buy lots more tyres', s: '', fn: b => c.no(b, 'Dot buys 200 tyres. The tin is empty again, and she can’t get to the door.', ['tyres', 26]) }] })
    },
    line: '**Profit** and **cash** are different. A business can make a profit and still run out of cash, if the money comes in too late.',
    bye: k => 'I paid everyone. On time!',
    end: (k, m) => { m.cash = k; },
    after: m => m.cash === 'collect' ? 'Everyone pays when they collect now. The bell hasn’t rung since. Well, not much.' : 'I made a forecast for the whole month. It has colours. I love it.'
  });

  /* ================= Who gets the loan? =================
     The right kind of finance depends on what it's for, how long for, and whether it can be paid back. */
  const IND = ['stilt', 'rabbit', 'mole'], NM = { stilt: 'Stilt', rabbit: 'Rory', mole: 'Morris' };
  const BK = m => [{ a: 'stilt', x: 18, h: 84 }, { a: 'rabbit', x: 50, h: 80 }, { a: 'mole', x: 82, h: 80 }];
  const facts = d => ({
    stilt: { want: 'A printing machine for his posters.', money: d.stilt.want, left: d.stilt.s - d.stilt.c, how: 'He has sold posters for 2 years.', long: 'About 3 years', shop: 'Stilt’s Posters' },
    rabbit: { want: 'Rocket skates! Nobody has ever made them.', money: d.rabbit.want, left: 0, how: 'He hasn’t sold any yet.', long: 'Years, maybe', shop: 'Rory’s Rocket Skates' },
    mole: { want: 'Paper for his maps. A school pays him in 2 weeks.', money: d.mole.want, left: d.mole.s - d.mole.c, how: 'He has sold maps for 5 years.', long: 'Only 2 weeks', shop: 'Morris’s Maps' }
  });
  /* every month: money left after costs comes in, then the loan payment goes to the bank */
  const months = (c, who, left, bill, n, oh, then) => c.live({ label: 'Month 1', fast: n > 3 ? 1.35 : 1 }, async w => {
    for (let k = 1; k <= n; k++) { w.sign(`${NM[who]}, month ${k}`); await w.wait(180); if (left) { w.money(left, { x: 22, y: 60 }, 'left after costs'); await w.wait(520); } w.money(-bill, { x: 50, y: 40 }, 'to the bank'); w.coin({ x: 24, y: 40 }, { x: 80, y: 40 }); if (w.total < 0) { w.mood(who, 'shock'); w.mood('banker', 'sad'); } else w.hop(w.big('banker')); await w.wait(620); }
    if (oh) await w.wait(300);
  }, then);
  const FACE = (w, t) => `<tr><td>${NM[w]}</td><td>${t}</td></tr>`;
  Q.add({
    id: 'loan', place: 'coin', who: 'banker', x: 850, mood: 'ok', name: 'Who gets the loan?', topic: '1.3.4', idea: 'loans and other ways to get money', mins: 5, limit: 3, exam: ['short-define', 'finance-best'], redo: 'ask',
    hook: 'Three people want money. I can give one loan. And I really want my lunch. Could you choose?', back: 'You’re back. My sandwich is getting nervous.',
    tip: 'A bank wants its money back, with interest, every month. So ask: does this person already have money left each month?',
    help: { ask: 'A good question tells you if they can pay the bank back. Friends and colours don’t.', sum: 'Work out each one: sales take away costs. Does it match what they wrote?', pick: 'A loan is paid back every month for years. Who has enough left each month? Who needs money for a long time?', short: 'He only needs a little money, for two weeks. A loan for years would be too big and too long.', risky: 'He has no sales yet, so he can’t pay anyone back each month. Who gives money and doesn’t need it back each month?' },
    make: r => { const st = { s: r.int(800, 1000, 50), c: r.int(450, 550, 50), want: r.pick([1500, 1800, 2100]) }, mo = { s: r.int(500, 600, 20), c: r.int(420, 460, 20), want: r.pick([120, 150, 180]) }, ra = { s: r.int(1800, 2400, 100), c: r.int(1300, 1700, 100), want: 5000 }; const bad = r.pick(['rabbit', 'mole']), g = { rabbit: ra, mole: mo }[bad]; return { stilt: st, mole: mo, rabbit: ra, pay: st.want * 1.2 / 36, own: st.want / 3, bad, wrong: g.s - g.c + r.pick([300, 400, 500]) * (bad === 'mole' ? .2 : 1) }; },
    nodes: {
      start: c => c.talk({ room: 'roombank', pic: [{ a: 'banker', x: 30 }, { a: 'you', x: 72 }], who: 'banker', say: 'The rules say I can’t leave until the loan is given. I’ve followed every rule for 31 years. **Please** choose someone.', t: 'Meet them', go: 'meet' }),
      meet: c => { const f = facts(c.d), sp = w => ({ id: w, a: w, need: 1, name: NM[w], say: `**${f[w].shop}.** ${f[w].want}`, html: `<div class="data">${T(`{c:${gbp(f[w].money)}|${NM[w]} wants}`)}</div>`, clue: `${NM[w]} wants ${gbp(f[w].money)}. ${f[w].want}` }); c.look({ room: 'roombank', thing: 'people', say: 'Three people are waiting. Tap each one to see what they want.', t: 'Ask them questions', go: 'ask', spots: [sp('stilt'), sp('rabbit'), sp('mole')] }); },
      ask: c => { const d = c.d, f = facts(d), done = c.v.ask = c.v.ask || [], A = [
        { id: 'left', q: 'How much money is left each month, after costs?', rows: [`${gbp(f.stilt.left)} a month`, 'Nothing. No sales yet', `${gbp(f.mole.left)} a month`], clue: `Left each month: Stilt ${gbp(f.stilt.left)}, Rory nothing yet, Morris ${gbp(f.mole.left)}.` },
        { id: 'long', q: 'How long do you need the money for?', rows: [f.stilt.long, f.rabbit.long, f.mole.long], clue: 'Stilt needs it for 3 years. Rory needs it for years. Morris needs it for 2 weeks.' },
        { id: 'pals', q: 'Do your friends like your idea?', rows: ['Yes!', 'YES!', 'Yes, both of them.'] }, { id: 'col', q: 'What’s your favourite colour?', rows: ['Sky blue', 'Fire', 'Dark. Is dark a colour?'] }], need = ['left', 'long'].every(x => done.includes(x)), last = A.find(x => x.id === c.v.lastq);
        c.scene(BK(), 'roombank'); if (need) c.count('You know enough'); c.inn.innerHTML = (last ? `<p class="kicker">You asked: ${last.q}</p><table class="cf info ansr">${IND.map((w, i) => FACE(w, last.rows[i])).join('')}</table>${last.clue ? '' : G.sayHTML('Nice to know. But it doesn’t tell the bank anything.', 'small')}` : G.sayHTML('What would a bank want to know? Ask until you know enough.', 'ques')) + `<div class="opts">${A.filter(x => !done.includes(x.id)).map(x => `<button type="button" class="opt" data-q="${x.id}"><span>${x.q}</span></button>`).join('')}</div>`;
        $$('[data-q]', c.inn).forEach(b => b.onclick = () => { const x = A.find(y => y.id === b.dataset.q); done.push(x.id); c.v.lastq = x.id; if (x.clue) { c.clue(x.clue); G.snd('ok'); } else c.slip(); c.save(); c.go('ask'); }); c.main('Check their forms', () => c.go('sum'), !need); },
      sum: c => { const d = c.d, line = w => { const q = d[w], v = d.bad === w ? d.wrong : q.s - q.c; return `<span class="fl"><b>${NM[w]}${w === 'rabbit' ? ' (a guess)' : ''}</b><small>Sales ${gbp(q.s)} − costs ${gbp(q.c)} = ${gbp(v)} left</small></span>`; };
        c.choose({ room: 'roombank', pic: BK(), say: 'One form has a **wrong sum**. Which one? Check each sum.', keep: 1, opts: IND.map(w => ({ t: line(w), fn: b => { const q = d[w]; if (w !== d.bad) return c.no(b, `${gbp(q.s)} − ${gbp(q.c)} is ${gbp(q.s - q.c)}. That one is right.`); c.clue(`${NM[w]}’s form had a wrong sum.`); c.yes(b, `Well spotted. ${gbp(q.s)} − ${gbp(q.c)} isn’t ${gbp(d.wrong)}. ${w === 'rabbit' ? 'And they’re only **guesses**.' : 'Morris says: “Sorry! It’s dark down there.”'}`, 'Put it right', 'right'); } })) });
        $$('.opt .fl', c.inn).forEach(e => { e.style.display = 'block'; }); },
      right: c => { const q = c.d[c.d.bad]; c.num({ room: 'roombank', pic: BK(), unit: '£', say: `How much should ${NM[c.d.bad]}’s form say is **left**?`, html: `<div class="data">${T(`{r:${gbp(q.s)}|sales each month} {t:${gbp(q.c)}|costs each month}`)}</div>`, ans: q.s - q.c, hint: 'Not quite. Take the costs away from the sales.', yes: `${gbp(q.s)} − ${gbp(q.c)} = **${gbp(q.s - q.c)}** left each month.`, t: 'Choose who gets it', go: 'pick' }); },
      pick: c => { const d = c.d, f = facts(d); c.choose({ room: 'roombank', pic: BK(), who: 'banker', say: `A loan is paid back every month, with interest, for 3 years. Who should get it?`, keep: 1, opts: [
        { t: 'Stilt', s: `Wants ${gbp(d.stilt.want)}. Has ${gbp(f.stilt.left)} left each month.`, fn: b => { c.v.who = 'stilt'; c.yes(b, `The loan costs about ${gbp(d.pay)} a month. He has ${gbp(f.stilt.left)} left. **He can pay it back.**`, 'How much?', 'much'); } },
        { t: 'Rory', s: `Wants ${gbp(5000)}. Has no sales yet.`, fn: b => { c.slip(); c.v.who = 'rabbit'; c.go('later'); } },
        { t: 'Morris', s: `Wants ${gbp(d.mole.want)}, for 2 weeks.`, fn: b => { c.slip(); c.v.who = 'mole'; c.go('later'); } }] }); },
      later: c => { const w = c.v.who, d = c.d, bad = w === 'rabbit', bill = M.r2((bad ? 5000 : d.mole.want) * 1.2 / 36); c.scene([{ a: w, x: 20 }, { a: 'banker', x: 82 }], 'roombank'); c.inn.innerHTML = G.sayHTML(`${NM[w]} gets the loan. Six months go by…`);
        months(c, w, bad ? 0 : d.mole.s - d.mole.c, bill, bad ? 3 : 6, bad ? 'No sales!' : '', () => { c.react('sad'); c.inn.innerHTML = G.sayHTML(bad ? 'Rory sold **no** skates. One is still going round the harbour.' : 'The school paid Morris after 2 weeks. He’s **still paying interest** on a loan he doesn’t need.'); G.setFb(c, 'no', bad ? 'A loan needs paying back every month. That needs money coming in **now**.' : 'A 3-year loan is too long for a 2-week problem.'); c.main('Choose again', () => c.go('pick')); }); },
      much: c => { const d = c.d, w = d.stilt.want, p = w - d.own, i = x => M.r2(x * .2); c.choose({ room: 'roombank', pic: [{ a: 'stilt', x: 28, m: 'happy' }, { a: 'you', x: 72 }], who: 'stilt', m: 'happy', say: `Thank you! I also have ${gbp(d.own)} saved. Should I borrow it all, or use my savings too?`, keep: 1, opts: [
        { t: `Borrow all ${gbp(w)}`, s: `Interest: ${gbp(i(w))}. He keeps his savings for a bad month.`, fn: b => { c.v.k = 'full'; c.yes(b, `He pays ${gbp(i(w) - i(p))} more interest. But he has **savings** if something goes wrong. That’s sensible.`, 'Help the others', 'short'); } },
        { t: `Borrow ${gbp(p)} and use his savings`, s: `Interest: ${gbp(i(p))}. His savings are gone.`, fn: b => { c.v.k = 'part'; c.yes(b, `He pays ${gbp(i(w) - i(p))} **less interest**. But he has nothing saved for a bad month. Both ways can work.`, 'Help the others', 'short'); } }] }); },
      short: c => c.choose({ room: 'roombank', pic: [{ a: 'mole', x: 28 }, { a: 'you', x: 72 }], who: 'mole', say: `I only need ${gbp(c.d.mole.want)} for two weeks. What should I use?`, opts: [
        { t: 'An overdraft', s: 'Spend more than you have, for a short time.', fn: b => c.yes(b, 'Yes. An overdraft is **short-term** finance. He pays it off when the school pays him.', 'And Rory?', 'risky') },
        { t: 'A 5-year loan', s: 'Pay it back every month.', fn: b => c.no(b, 'He’d still be paying in five years, for paper he used in one afternoon.', ['calendar', 14]) },
        { t: 'Sell half his business', s: 'Someone else gets half the profit.', fn: b => c.no(b, 'Half of Morris’s Maps, for some paper? Morris goes pale. That’s hard to see on a mole.', { who: 'magpie', say: 'Half? Lovely!' }) }] }),
      risky: c => c.choose({ room: 'roombank', pic: [{ a: 'rabbit', x: 28 }, { a: 'you', x: 72 }], who: 'rabbit', say: 'So the bank says no. But my skates could be **huge**! How do I get £5,000?', opts: [
        { t: 'Sell a share of it to Madam Pye', fn: b => { c.v.r = 'pye'; c.yes(b, 'That’s **venture capital**. Nothing to pay each month. But Madam Pye owns part of the skates now.', 'Tell Mr Croke', 'done'); } },
        { t: 'Ask lots of people online for a little', fn: b => { c.v.r = 'crowd'; c.yes(b, 'That’s **crowdfunding**. It also shows if people really want rocket skates.', 'Tell Mr Croke', 'done'); } },
        { t: 'Use an overdraft', fn: b => c.no(b, 'An overdraft is for small amounts and a short time. £5,000 for years is neither.', { who: 'banker', say: 'Oh dear, no.' }) },
        { t: 'Use last year’s profit', fn: b => c.no(b, 'There wasn’t any last year. The business started this morning.') }] }),
      done: c => { const d = c.d, w = d.stilt.want - (c.v.k === 'part' ? d.own : 0); c.scene([{ a: 'stilt', x: 20, m: 'happy' }, { a: 'banker', x: 82 }], 'roombank'); c.inn.innerHTML = G.sayHTML('Were we right about Stilt? Six months go by…');
        months(c, 'stilt', d.stilt.s - d.stilt.c, M.r2(w * 1.2 / 36), 6, '', () => { c.react('happy', 1); c.inn.innerHTML = Q.spk('banker', 'happy') + G.sayHTML('He paid **every month**! You asked who could pay it back. That’s better than my rules.'); c.main('Finish', () => { G.S.town.mem.rory = c.v.r; c.solved(c.v.k || 'full'); }); }); }
    },
    line: 'A **loan** suits a business that can pay it back every month. Small, short needs suit an **overdraft**. Big risks suit **investors** or **crowdfunding**.',
    bye: k => 'I had pudding. Twice.',
    end: (k, m) => { m.loan = 'stilt'; m.much = k; },
    after: m => m.loanNews ? 'Stilt pays me on time every month. I’ve started taking a **long** lunch.' : 'The loan has gone to Stilt. Now we wait and see. Banks do a lot of waiting.',
    later: (k, m) => { m.loanNews = 1; return { pay: 30, say: k === 'part' ? 'From Stilt: “The machine works! The loan is smaller, so I pay less each month. My savings are gone, so I’m being careful.”' : 'From Stilt: “The machine broke on day one! My savings paid to fix it. Good thing I kept them.”' }; }
  });
})();
