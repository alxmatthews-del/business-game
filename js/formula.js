/* Formula check: 3 minutes. Build (or type) a formula from memory, then use it once.
   The ones I miss come back first next time.
   Saved in G.S.fc: { p: which paper, clock, k: { id: { s: 'y' or 'n', d: day, n: times } }, cur: the game I'm in the middle of } */
(function () {
  const G = window.G, { $, $$, esc, gbp } = G, app = $('#app'), TIME = 180, N = G.num, T = G.T;
  const S = () => { const f = G.S.fc = G.S.fc || {}; f.k = f.k || {}; f.p = ['1', '2', 'all'].includes(f.p) ? f.p : '1'; if (f.clock === undefined) f.clock = 1; return f; };

  /* the words on the tiles, and other ways to type them */
  const W = {
    price: ['price', 'selling price', 'price per unit', 'price of one', 'price each', 'cost to buy'], sold: ['number sold', 'quantity sold', 'quantity', 'amount sold', 'units sold', 'sales volume', 'number of sales', 'how many sold', 'how many were sold', 'number of units sold', 'sold', 'sales'],
    fixed: ['fixed costs', 'fixed cost', 'total fixed costs', 'total fixed cost', 'fc', 'tfc'], vars: ['total variable costs', 'total variable cost', 'variable costs', 'variable cost', 'tvc', 'vc'],
    one: ['variable cost of one', 'variable cost per unit', 'variable costs per unit', 'variable cost of making one', 'cost of making one', 'cost of one', 'cost to make one', 'cost per unit', 'unit cost', 'variable cost', 'variable costs', 'vc'], made: ['number made', 'quantity', 'quantity made', 'output', 'units made', 'number of units', 'how many made', 'number sold', 'quantity sold', 'made'],
    rev: ['revenue', 'total revenue', 'sales revenue', 'tr', 'rev'], tc: ['total costs', 'total cost', 'costs', 'all costs', 'tc'], sales: ['sales', 'actual sales', 'number sold', 'budgeted sales', 'expected sales', 'quantity sold', 'output', 'actual output'], be: ['break-even output', 'break even output', 'break even sales', 'break-even', 'break even', 'breakeven', 'breakeven output', 'break even point', 'break-even point', 'break even level of output', 'break-even level of output', 'be'],
    paid: ['total paid back', 'total repayment', 'total repaid', 'total amount repaid', 'paid back', 'total repayments', 'repayment', 'repayments', 'amount paid back', 'amount repaid', 'total payback'], loan: ['amount borrowed', 'borrowed amount', 'loan', 'borrowed', 'loan amount', 'amount of loan', 'money borrowed', 'original loan'],
    cin: ['cash in', 'cash inflow', 'cash inflows', 'inflow', 'inflows', 'total inflows', 'money in', 'receipts', 'total receipts'], cout: ['cash out', 'cash outflow', 'cash outflows', 'outflow', 'outflows', 'total outflows', 'money out', 'payments', 'total payments'], open: ['opening balance', 'opening cash balance', 'opening'], ncf: ['net cash flow', 'net cashflow', 'net cash-flow', 'ncf', 'net flow'],
    srev: ['sales revenue', 'revenue', 'total revenue', 'sales', 'rev'], cos: ['cost of sales', 'costs of sales', 'cos', 'cost of goods sold'], gp: ['gross profit', 'gp', 'gross'], opx: ['other operating expenses and interest', 'other costs and interest', 'operating expenses and interest', 'other expenses and interest', 'expenses and interest', 'other operating expenses', 'operating expenses', 'other costs', 'other expenses', 'expenses', 'overheads', 'all other costs'],
    np: ['net profit', 'net', 'np'], avg: ['average yearly profit', 'average annual profit', 'average profit per year', 'yearly profit', 'annual profit', 'average profit', 'profit per year', 'average profit each year'], inv: ['cost of investment', 'cost of the investment', 'investment cost', 'initial investment', 'initial cost', 'investment', 'amount invested', 'cost'], pro: ['profit']
  };
  const OP = { '+': '+', '-': '−', '*': '×', '/': '÷', '(': '(', ')': ')', '%': '×\u00a0100' }, SAY = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '(': 'open bracket', ')': 'close bracket', '%': 'times 100' };

  /* id, paper, name, what it means, the formula, wrong words to mix in, and one sum: { q, v (answer), pre, unit, how, no: [[wrong answer, why]] } */
  const F = [
    { id: 'rev', p: 1, n: 'revenue', say: 'All the money customers paid.', a: ['price', '*', 'sold'], x: ['one', 'fixed', 'tc'], why: 'Every customer pays the price. So you multiply.', use: r => { const p = r.int(3, 12), q = r.int(3, 20) * 10; return { q: `A shop sells ${q} mugs for ${gbp(p)} each. Calculate its revenue.`, v: p * q, pre: '£', how: `${gbp(p)} × ${q}`, no: [[p + q, 'Every customer pays. So multiply, don’t add.']] }; } },
    { id: 'vars', p: 1, n: 'total variable costs', say: 'What it costs to make all of them.', a: ['one', '*', 'made'], x: ['price', 'fixed', 'rev'], why: 'Each one costs the same to make. So you multiply.', use: r => { const c = r.int(2, 9), q = r.int(3, 20) * 10; return { q: `Each candle costs ${gbp(c)} to make. A shop makes ${q}. Calculate its total variable costs.`, v: c * q, pre: '£', how: `${gbp(c)} × ${q}`, no: [[c + q, 'Each one costs money. So multiply, don’t add.']] }; } },
    { id: 'tc', p: 1, n: 'total costs', say: 'Everything the business has to pay.', a: ['fixed', '+', 'vars'], x: ['rev', 'price', 'pro'], why: 'It pays both kinds of cost. So you add them together.', use: r => { const f = r.int(3, 12) * 100, v = r.int(2, 9) * 100 + 50; return { q: `Fixed costs are ${gbp(f)}. Total variable costs are ${gbp(v)}. Calculate the total costs.`, v: f + v, pre: '£', how: `${gbp(f)} + ${gbp(v)}`, no: [[Math.abs(f - v), 'It pays both. So add them.'], [f * v, 'Both are already in pounds. So add them.']] }; } },
    { id: 'pro', p: 1, n: 'profit', say: 'What’s left after paying every cost.', a: ['rev', '-', 'tc'], x: ['fixed', 'price', 'sold'], why: 'Money comes in first. Then the costs come out of it.', use: r => { const c = r.int(4, 15) * 100, k = r.int(2, 9) * 100 + 50; return { q: `Revenue is ${gbp(c + k)}. Total costs are ${gbp(c)}. Calculate the profit.`, v: k, pre: '£', how: `${gbp(c + k)} − ${gbp(c)}`, no: [[c * 2 + k, 'Costs come out of revenue. So take them away.'], [-k, 'Start with revenue.']] }; } },
    { id: 'be', p: 1, n: 'break-even output', say: 'How many it must sell to pay every cost.', a: ['fixed', '/', '(', 'price', '-', 'one', ')'], x: ['rev', 'sold', 'tc'], why: 'Price − cost of one is what each sale leaves. Then you count how many of those pay the fixed costs.', use: r => { const v = r.int(2, 6), g0 = r.int(2, 8), g = g0 === v ? g0 + 1 : g0, n = r.int(4, 20) * 10; return { q: `Fixed costs are ${gbp(g * n)}. The price is ${gbp(v + g)}. Each one costs ${gbp(v)} to make. Calculate the break-even output.`, v: n, unit: 'sales', how: `${gbp(g * n)} ÷ (${gbp(v + g)} − ${gbp(v)})`, no: [[g * n / (v + g), 'First take the cost of one away from the price.'], [g * n / v, 'First find price − cost of one. Then divide by that.']] }; } },
    { id: 'mos', p: 1, n: 'margin of safety', say: 'How many sales it can lose before it makes a loss.', a: ['sales', '-', 'be'], x: ['fixed', 'rev', 'price'], why: 'It’s the gap between what it really sells and what it needs to sell.', use: r => { const b = r.int(5, 20) * 10, k = r.int(3, 12) * 5; return { q: `A shop sells ${b + k} lamps. Its break-even output is ${b}. Calculate the margin of safety.`, v: k, unit: 'sales', how: `${b + k} − ${b}`, no: [[2 * b + k, 'It’s a gap. So take away.'], [-k, 'Start with the sales.']] }; } },
    { id: 'int', p: 1, n: 'interest (%)', say: 'The extra money paid on a loan, as a percentage.', a: ['(', 'paid', '-', 'loan', ')', '/', 'loan', '%'], x: ['open', 'rev', 'cout'], why: 'First find the extra. Then compare it with what was borrowed.', use: r => { const b = r.pick([1000, 2000, 4000, 5000]), p = r.pick([5, 10, 15, 20, 25]), t = b * (100 + p) / 100; return { q: `A shop borrows ${gbp(b)}. It pays back ${gbp(t)} in total. Calculate the interest, as a percentage.`, v: p, unit: '%', how: `(${gbp(t)} − ${gbp(b)}) ÷ ${gbp(b)} × 100`, no: [[t - b, 'That’s the interest in pounds. Now ÷ the amount borrowed, then × 100.'], [Math.round((t - b) / t * 1e4) / 100, 'Divide by what it borrowed, not what it paid back.'], [100 + p, 'Take away the amount borrowed first.']] }; } },
    { id: 'ncf', p: 1, n: 'net cash flow', say: 'Did more cash come in or go out?', a: ['cin', '-', 'cout'], x: ['open', 'rev', 'fixed'], why: 'Cash out leaves the business. So you take it away.', use: r => { const o = r.int(5, 20) * 100, k = r.int(1, 8) * 50 * r.pick([1, 1, -1]); return { q: `Cash in is ${gbp(o + k)}. Cash out is ${gbp(o)}. Calculate the net cash flow.${k < 0 ? ' Put − in front if it’s below zero.' : ''}`, v: k, pre: '£', how: `${gbp(o + k)} − ${gbp(o)}`, no: [[-k, 'Start with cash in.'], [2 * o + k, 'Cash out leaves the business. So take it away.']] }; } },
    { id: 'cb', p: 1, n: 'closing balance', say: 'The cash left at the end of the month.', a: ['open', '+', 'ncf'], x: ['cout', 'rev', 'tc'], why: 'Start with the cash it had. Then add what changed.', use: r => { const o = r.int(4, 20) * 100, k = r.int(1, 7) * 50 * r.pick([1, 1, -1]); return { q: `The opening balance is ${gbp(o)}. Net cash flow is ${gbp(k)}. Calculate the closing balance.`, v: o + k, pre: '£', how: k < 0 ? `${gbp(o)} − ${gbp(-k)}` : `${gbp(o)} + ${gbp(k)}`, no: [[o - k, k < 0 ? 'Net cash flow is below zero. So the balance goes down.' : 'More cash came in. So the balance goes up.']] }; } },
    { id: 'gp', p: 2, n: 'gross profit', say: 'What’s left after paying for the goods it sold.', a: ['srev', '-', 'cos'], x: ['opx', 'np', 'fixed'], why: 'Only the cost of the goods comes out here. Other costs come later.', use: r => { const c = r.int(8, 40) * 1000, k = r.int(5, 30) * 1000; return { q: `Sales revenue is ${gbp(c + k)}. Cost of sales is ${gbp(c)}. Calculate the gross profit.`, v: k, pre: '£', how: `${gbp(c + k)} − ${gbp(c)}`, no: [[2 * c + k, 'The cost comes out of the revenue. So take it away.']] }; } },
    { id: 'gm', p: 2, n: 'gross profit margin (%)', say: 'How much of every £100 of sales is gross profit.', a: ['gp', '/', 'srev', '%'], x: ['np', 'cos', 'opx'], why: 'Gross profit is a part of the revenue. So the part goes first.', use: r => { const R = r.pick([200, 400, 500, 800]) * 100, p = r.pick([20, 25, 30, 40, 60]); return { q: `Sales revenue is ${gbp(R)}. Gross profit is ${gbp(R * p / 100)}. Calculate the gross profit margin.`, v: p, unit: '%', how: `${gbp(R * p / 100)} ÷ ${gbp(R)} × 100`, no: [[Math.round(1e4 / p) , 'Gross profit goes first. Then ÷ sales revenue.'], [p / 100, 'Now × 100, to make it a percentage.'], [100 - p, 'That’s the part that paid for the goods.']] }; } },
    { id: 'np', p: 2, n: 'net profit', say: 'What’s left after paying every cost.', a: ['gp', '-', 'opx'], x: ['cos', 'srev', 'fixed'], why: 'The goods are already paid for. Now the other costs come out.', use: r => { const c = r.int(5, 20) * 1000, k = r.int(3, 20) * 1000; return { q: `Gross profit is ${gbp(c + k)}. Other operating expenses and interest are ${gbp(c)}. Calculate the net profit.`, v: k, pre: '£', how: `${gbp(c + k)} − ${gbp(c)}`, no: [[2 * c + k, 'The other costs come out. So take them away.']] }; } },
    { id: 'nm', p: 2, n: 'net profit margin (%)', say: 'How much of every £100 of sales is net profit.', a: ['np', '/', 'srev', '%'], x: ['gp', 'cos', 'opx'], why: 'Net profit is a part of the revenue. So the part goes first.', use: r => { const R = r.pick([200, 400, 500, 800]) * 100, p = r.pick([4, 5, 8, 10, 15]); return { q: `Sales revenue is ${gbp(R)}. Net profit is ${gbp(R * p / 100)}. Calculate the net profit margin.`, v: p, unit: '%', how: `${gbp(R * p / 100)} ÷ ${gbp(R)} × 100`, no: [[p / 100, 'Now × 100, to make it a percentage.'], [Math.round(1e4 / p), 'Net profit goes first. Then ÷ sales revenue.']] }; } },
    { id: 'arr', p: 2, n: 'average rate of return (%)', say: 'How much of the money spent comes back as profit each year.', a: ['avg', '/', 'inv', '%'], x: ['np', 'srev', 'loan'], why: 'Use the profit for one year. Then compare it with what was spent.', use: r => { const c = r.pick([1000, 2000, 5000, 10000]), p = r.pick([10, 20, 25, 30]), y = r.pick([2, 4, 5]); return { q: `A van costs ${gbp(c)}. It makes ${gbp(c * p / 100 * y)} profit in total over ${y} years. Calculate the average rate of return.`, v: p, unit: '%', how: `${gbp(c * p / 100 * y)} ÷ ${y} = ${gbp(c * p / 100)}. Then ${gbp(c * p / 100)} ÷ ${gbp(c)} × 100`, no: [[p * y, `That’s all ${y} years. Use the profit for one year.`], [p / 100, 'Now × 100, to make it a percentage.']] }; } }
  ];
  const by = Object.fromEntries(F.map(f => [f.id, f])), words = k => OP[k] || W[k][0], text = a => a.map(words).join(' ').replace('( ', '(').replace(' )', ')'), full = f => `${G.cap(f.n.replace(' (%)', ''))} = ${text(f.a)}`;

  /* ---------------- checking ---------------- */
  /* every order that is just as right: a × b is b × a, and × 100 can come before ÷ */
  const strip = a => a.filter(x => x !== '(' && x !== ')'), key = a => a.join(' ');
  const same = f => { const a = strip(f.a), L = [a]; if (a.length === 3 && /[+*]/.test(a[1])) L.push([a[2], a[1], a[0]]); if (a.length === 4 && a[3] === '%') L.push([a[0], '%', a[1], a[2]], ['%', a[0], a[1], a[2]]); if (f.id === 'int') L.push(['paid', '-', 'loan', '%', '/', 'loan']); return L.map(key); };
  /* are the right two things kept together? */
  const NEED = { be: ['price', 'one'], int: ['paid', 'loan'] };
  function check(f, a) {
    if (!a.length) return { r: 'none' }; let d = 0; for (const x of a) { if (x === '(') d++; if (x === ')') d--; if (d < 0) return { r: 'br' }; } if (d) return { r: 'br' };
    const b = strip(a);
    if (same(f).includes(key(b))) { const nd = NEED[f.id]; if (nd) { const i = a.indexOf(nd[0]); if (a[i - 1] !== '(' || a[i + 3] !== ')') return { r: 'nobr' }; } return { r: 'ok' }; }
    const w = strip(f.a), mine = b.slice().sort().join(), all = w.slice().sort().join(), t = L => L.filter(x => !OP[x]).sort().join();
    if (w.includes('%') && !b.includes('%') && same(f).includes(key(b.concat('%')))) return { r: 'no', say: 'You left out **× 100**. A percentage always ends with it.' };
    if (mine === all) return { r: 'no', say: 'You had the right parts, but in the wrong order.' };
    if (t(b) === t(w)) return { r: 'no', say: 'You had the right words, but the wrong sign.' };
    const miss = w.find(x => !OP[x] && !b.includes(x)); return { r: 'no', say: miss ? `You needed **${words(miss)}**.` : 'One part doesn’t belong.' };
  }
  /* typed words into the same list of parts. bad: the bit I can't read */
  function read(f, t) {
    let s = ' ' + t.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^=]*=/, '').replace(/£/g, '').replace(/[–—−]/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/[[{]/g, '(').replace(/[\]}]/g, ')') + ' ';
    s = s.replace(/multiplied by|times by|\btimes\b/g, '*').replace(/divided by|\bover\b/g, '/').replace(/take away|\bminus\b|subtract|\bless\b/g, '-').replace(/\bplus\b|\badd\b/g, '+').replace(/[*x]\s*100(?!\d)\s*%?/g, ' % ');
    const L = []; Object.keys(W).forEach(k => { const own = f.a.includes(k); W[k].forEach(w => L.push([w, k, own])); }); L.sort((a, b) => b[0].length - a[0].length || b[2] - a[2]); const out = [], hits = [];
    L.forEach(([w, k]) => { const re = new RegExp('(^|[^a-z0-9])' + w.replace(/[-]/g, '[- ]?').replace(/ /g, '\\s+') + '(?![a-z0-9])', 'g'); s = s.replace(re, (m, a) => { hits.push(k); return `${a}«${hits.length - 1}»`; }); });
    s = s.replace(/(^|[^a-z])x(?![a-z])/g, '$1*').replace(/\b(the|of|a|an|per|unit|total|all|your|its|by|then|in|pounds)\b/g, ' ');
    const re = /«(\d+)»|([-+*/()%])|([^\s]+)/g; let m; while ((m = re.exec(s))) { if (m[1]) out.push(hits[m[1]]); else if (m[2]) out.push(m[2]); else return { bad: m[3].replace(/[«»\d]+$/, '') || m[3] }; }
    return { a: out };
  }
  G.formula = { F, check, read, full, by };

  /* ---------------- choosing: the ones I missed, then new ones, then the oldest ---------------- */
  const mine = p => F.filter(f => p === 'all' || String(f.p) === p), st = id => (S().k[id] || {}).s;
  const order = (p, r) => { const g = f => st(f.id) === 'n' ? 0 : st(f.id) ? 2 : 1, L = r.shuffle(mine(p)); return L.sort((a, b) => g(a) - g(b) || (g(a) === 2 ? S().k[a.id].d - S().k[b.id].d : 0)).map(f => f.id); };
  G.formula.order = p => order(p, G.rng(1));

  /* ---------------- the first page ---------------- */
  let iv = null, last = 0; const off = () => { clearInterval(iv); iv = null; };
  const tally = L => { const y = L.filter(f => st(f.id) === 'y').length, n = L.filter(f => st(f.id) === 'n').length; return { y, n, o: L.length - y - n }; };
  const row = (f, open) => { const s = st(f.id); return `<li class="fcr ${s ? 'is' + s : ''}"><span class="fcm" aria-hidden="true">${s === 'y' ? '✓' : s === 'n' ? '✗' : '–'}</span><span><b>${G.cap(f.n)}</b>${open ? `<br><span class="fcf">= ${text(f.a)}</span>` : ''}</span><small>${s === 'y' ? 'You know it' : s === 'n' ? 'Learn this' : 'Not tried yet'}</small></li>`; };
  const list = (L, open) => [1, 2].filter(p => L.some(f => f.p === p)).map(p => `<p class="kicker">Paper ${p}${p === 2 ? ' (topic 2.4)' : ''}</p><ul class="fcl">${L.filter(f => f.p === p).map(f => row(f, open)).join('')}</ul>`).join('');
  let open = false;
  G.formula.page = function () {
    off(); G.ui.stop(); const s = S(), L = mine(s.p), t = tally(L), c = s.cur;
    G.ui.sheet('Formula check', `<p class="say">You have <b>3 minutes</b>. Build each formula from memory. Then use it once.</p>` + (c ? `<button type="button" class="btn main xtr" data-a="on">Carry on<small>Formula ${c.i + 1} of ${c.q.length}</small></button>` : '')
      + `<p class="kicker">Which paper?</p><div class="fcp" role="group" aria-label="Which paper">${[['1', 'Paper 1'], ['2', 'Paper 2'], ['all', 'Both']].map(([v, n]) => `<button type="button" class="dif ${s.p === v ? 'on' : ''}" data-p="${v}" aria-pressed="${s.p === v}"><b>${n}</b><span>${mine(v).length} formulas</span></button>`).join('')}</div>`
      + (s.p === '2' ? '<p class="job">These 5 come from topic 2.4. Paper 2 can use the Paper 1 formulas too.</p>' : '')
      + `<button type="button" class="btn ${c ? '' : 'main'} xtr" data-a="go">${c ? 'Start a new one' : 'Start'}<small>${t.n ? `The ${t.n === 1 ? 'one' : t.n} you missed come${t.n === 1 ? 's' : ''} first` : `${L.length} formulas`}</small></button><div class="setrow"><div><b>3-minute clock</b><p>Turn it off if you want more time.</p></div>${G.ui.sw('clock', s.clock, '')}</div>`
      + `<div class="tcard"><div class="h"><b>You know ${t.y} of ${L.length}</b><button type="button" class="btn quiet" data-a="see">${open ? 'Hide the formulas' : 'Show the formulas'}</button></div>${list(L, open)}</div>`, () => { open = false; G.practice(); });
    $$('[data-p]', app).forEach(b => b.onclick = () => { s.p = b.dataset.p; G.save(); G.snd('tick'); G.formula.page(); const e = $(`[data-p="${s.p}"]`, app); if (e) e.focus({ preventScroll: true }); });
    G.ui.flip($('[data-sw]', app), v => { s.clock = v ? 1 : 0; }); $('[data-a=see]', app).onclick = () => { open = !open; const y = $('.body', app).scrollTop; G.formula.page(); $('.body', app).scrollTop = y; };
    $('[data-a=go]', app).onclick = () => start(s.p); if (c) $('[data-a=on]', app).onclick = () => play();
  };
  function start(p, only) { const s = S(), seed = Math.floor(Math.random() * 1e9) + 1; open = false; s.cur = { p, q: only || order(p, G.rng(seed)), i: 0, ph: 'b', seed, left: TIME, a: [], r: {}, clock: s.clock }; G.save(); G.snd('ok'); play(); }
  G.formula.start = start;

  /* ---------------- playing ---------------- */
  const cur = () => S().cur, rng = (c, k) => G.rng(c.seed + c.i * 97 + k), mm = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  const sum = c => { const f = by[c.q[c.i]]; return f.use(rng(c, 7)); }; G.formula.sum = sum;
  /* the clock only runs while there is something to do. It stops while I read an answer */
  function clock() {
    off(); const c = cur(), e = $('.fct', app); if (!c || !c.clock) { if (e) e.textContent = ''; return; }
    const paint = () => { const x = $('.fct', app); if (!x) return off(); x.textContent = c.left > 0 ? mm(c.left) : 'Time’s up'; const b = $('.fcb i', app); if (b) b.style.width = `${c.left / TIME * 100}%`; }; paint(); if (c.fb || c.left <= 0) return;
    last = Date.now(); iv = setInterval(() => { if (!$('.fcg', app)) return off(); const n = Date.now(), d = Math.min(2, (n - last) / 1000); last = n; if (document.hidden) return; c.left = Math.max(0, c.left - d); paint(); if (Math.floor(n / 1000) % 5 === 0) G.save(); if (c.left <= 0) { off(); G.save(); const h = $('.fcn', app); if (h) h.textContent = 'Time’s up. Finish this one. Then you’ll see how you did.'; } }, 500);
  }
  function mark(id, ok) { const c = cur(), k = S().k, was = k[id] || {}; c.r[id] = ok ? 'y' : 'n'; k[id] = { s: ok ? 'y' : 'n', d: G.day(), n: (was.n || 0) + 1 }; if (ok && was.s !== 'y') c.won = (c.won || 0) + 1; }
  function play() {
    const c = cur(); if (!c || !by[c.q[c.i]]) { S().cur = null; return G.formula.page(); } G.unpop && G.unpop(); G.ui.stop();
    const f = by[c.q[c.i]], u = c.ph === 'u', x = u ? sum(c) : null; let body = '', foot = '';
    if (!u) {
      const r = rng(c, 1), tiles = r.shuffle([...new Set(f.a.concat(f.x).filter(k => !OP[k]))]), ty = c.type && !c.fb;
      body = `<p class="kicker">Paper ${f.p} · Build it</p><h2 class="fcq">How do you work out <b>${f.n}</b>?</h2><p class="job">${f.say}</p>`;
      if (c.fb) body += told(f, c); else body += ty ? `<label class="fcw"><span>${G.cap(f.n.replace(' (%)', ''))} =</span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the formula" placeholder="Type the formula" value="${esc(c.t || '')}"></label><p class="job">You can type * for × and / for ÷.</p>`
        : `<div class="fca" aria-live="polite"><span class="fce">${G.cap(f.n.replace(' (%)', ''))} =</span>${c.a.map((k, i) => `<button type="button" class="fcx ${OP[k] ? 'op' : ''}" data-r="${i}" aria-label="Take out ${SAY[k] || words(k)}">${words(k)}</button>`).join('') || '<span class="fc0">Tap the parts in order</span>'}</div><div class="fcs">${tiles.map(k => `<button type="button" class="fcx" data-k="${k}">${words(k)}</button>`).join('')}</div><div class="fcs ops">${Object.keys(OP).map(k => `<button type="button" class="fcx op" data-k="${k}" aria-label="${SAY[k]}">${OP[k]}</button>`).join('')}</div>`;
      body += `<p class="fcn" role="status">${c.nb ? T(c.nb) : ''}</p>`;
      foot = c.fb ? `<div class="r"><button type="button" class="btn main" data-a="n">Now use it</button></div>` : `<button type="button" class="btn quiet" data-a="idk">I don’t know</button><button type="button" class="btn quiet" data-a="ty">${ty ? 'Use tiles' : 'Type it'}</button><div class="r"><button type="button" class="btn main" data-a="c">Check</button></div>`;
    } else {
      body = `<p class="kicker">Paper ${f.p} · Use it</p><p class="fcq">${T(x.q)}</p>`;
      if (c.fb) body += `<div class="fcv ${c.fb.ok ? 'ok' : 'no'}"><b>${c.fb.ok ? 'Right!' : 'Not this time.'}</b>${c.fb.say ? `<p>${T(c.fb.say)}</p>` : ''}<p>${x.how} = <b>${show(x)}</b></p></div>${c.fb.ok ? '' : `<p class="fcl1">${full(f)}</p>`}`;
      else body += (c.pk ? `<p class="fcl1">${full(f)}</p>` : '') + `<label class="fcw num">${x.pre ? `<b>${x.pre}</b>` : ''}<input type="text" inputmode="${x.v < 0 ? 'text' : 'decimal'}" autocomplete="off" aria-label="Your answer" value="${esc(c.t || '')}">${x.unit ? `<b>${x.unit}</b>` : ''}</label><p class="fcn" role="status">${c.nb ? T(c.nb) : ''}</p>`;
      const end = c.i === c.q.length - 1 || (c.clock && c.left <= 0); foot = c.fb ? `<div class="r"><button type="button" class="btn main" data-a="n">${end ? 'See how you did' : 'Next formula'}</button></div>` : `<button type="button" class="btn quiet" data-a="pk" ${c.pk ? 'disabled' : ''}>Show the formula</button><div class="r"><button type="button" class="btn main" data-a="c">Check</button></div>`;
    }
    app.innerHTML = `<div class="scr fcg"><div class="sheet"><header><button type="button" class="btn" data-a="x">Leave</button><b class="fcc">${c.i + 1} of ${c.q.length}</b><b class="fct" role="timer"></b></header>${c.clock ? '<div class="fcb" aria-hidden="true"><i></i></div>' : ''}<div class="body">${body}</div><footer class="fcf0">${foot}</footer></div></div>`;
    $('[data-a=x]', app).onclick = () => { off(); keepT(c); G.save(); G.formula.page(); }; const inp = $('input', app);
    $$('[data-k]', app).forEach(b => b.onclick = () => { if (c.a.length > 11) return; c.a.push(b.dataset.k); c.nb = ''; G.snd('tick'); G.save(); play(); const e = $(`[data-k="${b.dataset.k}"]`, app); if (e) e.focus({ preventScroll: true }); });
    $$('[data-r]', app).forEach(b => b.onclick = () => { c.a.splice(+b.dataset.r, 1); c.nb = ''; G.snd('tick'); G.save(); play(); });
    const ty = $('[data-a=ty]', app); if (ty) ty.onclick = () => { c.type = !c.type; c.t = ''; c.nb = ''; G.save(); play(); const i = $('input', app); if (i) i.focus(); };
    const idk = $('[data-a=idk]', app); if (idk) idk.onclick = () => { c.miss = 1; c.fb = { ok: 0, say: 'That’s fine. Read it, then use it.', idk: 1 }; c.t = ''; G.save(); play(); };
    const pk = $('[data-a=pk]', app); if (pk) pk.onclick = () => { keepT(c); c.pk = 1; c.miss = 1; G.save(); play(); };
    const go = $('[data-a=c]', app); if (go) go.onclick = () => (u ? useIt : buildIt)(c, f, inp ? inp.value : ''); if (inp) { inp.oninput = () => { c.t = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter' && go) { e.preventDefault(); go.click(); } }; if (matchMedia('(pointer:fine)').matches) inp.focus({ preventScroll: true }); }
    const n = $('[data-a=n]', app); if (n) { n.onclick = () => next(c, f); n.focus({ preventScroll: true }); } clock();
  }
  const keepT = c => { const i = $('.fcw input', app); if (i) c.t = i.value; };
  const show = x => x.pre ? gbp(x.v) : `${N(x.v)}${x.unit === '%' ? '%' : ' ' + x.unit}`;
  const told = (f, c) => `<div class="fcv ${c.fb.ok ? 'ok' : 'no'}"><b>${c.fb.ok ? 'Right!' : c.fb.idk ? 'Here it is.' : 'Not this time.'}</b>${c.fb.say ? `<p>${T(c.fb.say)}</p>` : ''}</div><p class="fcl1">${full(f)}</p><p class="job"><b>Why?</b> ${f.why}</p>`;
  function nudge(c, t) { c.nb = t; G.snd('no'); G.save(); play(); }
  function buildIt(c, f, t) {
    let a = c.a; if (c.type) { if (!t.trim()) return nudge(c, 'Type the formula first. Or tap **I don’t know**.'); const z = read(f, t); if (z.bad) return nudge(c, `The game can’t read “${esc(z.bad.slice(0, 20))}”. Try other words, or tap **Use tiles**.`); a = z.a; }
    const k = check(f, a); if (k.r === 'none') return nudge(c, 'Tap the parts in order first. Or tap **I don’t know**.'); if (k.r === 'br') return nudge(c, 'Every bracket needs a partner. Use ( and ).');
    if (k.r === 'nobr') return nudge(c, 'Right parts! Which bit do you work out **first**? Put it in brackets.');
    c.nb = ''; c.t = ''; const ok = k.r === 'ok'; if (!ok) c.miss = 1; c.fb = { ok: ok ? 1 : 0, say: k.say || '' }; G.snd(ok ? 'ok' : 'no'); G.save(); play();
  }
  function useIt(c, f, t) {
    const x = sum(c), v = parseFloat(String(t).replace(/[−–]/g, '-').replace(/[£,%\s]/g, '')); if (!isFinite(v)) return nudge(c, 'Type a number first.');
    const ok = Math.abs(v - x.v) < .006, w = !ok && x.no.find(n => Math.abs(n[0] - v) < .006); if (!ok) c.miss = 1; c.nb = ''; c.fb = { ok: ok ? 1 : 0, say: ok ? '' : w ? w[1] : 'Compare your working with this.' }; mark(f.id, !c.miss); G.snd(ok ? 'ok' : 'no'); G.save(); play();
  }
  function next(c) {
    c.fb = null; c.t = ''; c.nb = ''; if (c.ph === 'b') { c.ph = 'u'; G.save(); return play(); }
    const stop = c.i === c.q.length - 1 || (c.clock && c.left <= 0); c.ph = 'b'; c.a = []; c.miss = 0; c.pk = 0; c.i++; if (stop) return done(c); G.save(); play();
  }

  /* ---------------- how I did ---------------- */
  function done(c) {
    off(); const s = S(), L = c.q.map(id => by[id]), y = L.filter(f => c.r[f.id] === 'y'), n = L.filter(f => c.r[f.id] === 'n'), o = L.filter(f => !c.r[f.id]), pay = Math.min(5, c.won || 0); s.cur = null; if (pay) G.earn(pay); G.save();
    const part = (t, A, cls, op) => A.length ? `<div class="tcard"><div class="h"><b>${t}</b></div><ul class="fcl">${A.map(f => `<li class="fcr ${cls ? 'is' + cls : ''}"><span class="fcm" aria-hidden="true">${cls === 'y' ? '✓' : cls === 'n' ? '✗' : '–'}</span><span><b>${G.cap(f.n)}</b>${op ? `<br><span class="fcf">= ${text(f.a)}</span>` : ''}</span></li>`).join('')}</ul></div>` : '';
    G.ui.sheet('How you did', `<p class="say">You know <b>${y.length}</b> of the ${y.length + n.length} you tried.${n.length ? ` Next time, the ${n.length === 1 ? 'one' : n.length} you missed come${n.length === 1 ? 's' : ''} first.` : ''}${pay ? ` +£${pay} into your savings.` : ''}</p>` + (o.length ? `<button type="button" class="btn main xtr" data-a="rest">Do the other ${o.length}<small>No clock</small></button>` : n.length ? `<button type="button" class="btn main xtr" data-a="again">Try the ${n.length === 1 ? 'one' : n.length} you missed</button>` : `<button type="button" class="btn main xtr" data-a="back">Done</button>`)
      + part('Learn these', n, 'n', 1) + part('You know these', y, 'y', 0) + part('Not reached yet', o, '', 0) + (o.length && n.length ? `<button type="button" class="btn xtr" data-a="again">Try the ${n.length === 1 ? 'one' : n.length} you missed</button>` : '') + (o.length || n.length ? '<button type="button" class="btn xtr" data-a="back">Done for now</button>' : ''), G.formula.page);
    const on = (a, fn) => { const b = $(`[data-a=${a}]`, app); if (b) b.onclick = fn; }; on('rest', () => { start(c.p, o.map(f => f.id)); cur().clock = 0; G.save(); play(); }); on('again', () => start(c.p, n.map(f => f.id))); on('back', G.formula.page); G.snd('win');
  }
})();
