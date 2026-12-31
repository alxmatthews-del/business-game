/* The ten topics, in order. A topic only appears in the game when its own file has been loaded. */
(function () {
  const G = window.G, { $, $$ } = G;
  G.TOPICS = [
    { id: '1.1', name: 'Enterprise and entrepreneurship', about: 'New ideas, risk and reward', subs: { '1.1.1': 'New business ideas', '1.1.2': 'Risk and reward', '1.1.3': 'What businesses and entrepreneurs do' } },
    { id: '1.2', name: 'Spotting a business opportunity', about: 'Customers, research and competitors', subs: { '1.2.1': 'Customer needs', '1.2.2': 'Market research', '1.2.3': 'Market segments and market maps', '1.2.4': 'Competitors' } },
    { id: '1.3', name: 'Putting a business idea into practice', about: 'Money, break-even and cash flow', subs: { '1.3.1': 'Aims and objectives', '1.3.2': 'Revenue, costs and profit', '1.3.3': 'Cash and cash flow', '1.3.4': 'Sources of finance' } },
    { id: '1.4', name: 'Making the business effective', about: 'Ownership, location, marketing mix and plans', subs: { '1.4.1': 'Types of ownership and franchises', '1.4.2': 'Business location', '1.4.3': 'The marketing mix', '1.4.4': 'Business plans' } },
    { id: '1.5', name: 'Understanding external influences', about: 'Stakeholders, technology, law and the economy', subs: { '1.5.1': 'Stakeholders', '1.5.2': 'Technology and business', '1.5.3': 'The law and business', '1.5.4': 'The economy and business', '1.5.5': 'Dealing with outside changes' } },
    { id: 'theme1', name: 'Theme 1: practice paper' },
    { id: '2.1', name: 'Growing the business', about: 'Growth, globalisation and ethics', subs: { '2.1.1': 'Business growth', '2.1.2': 'Changing aims and objectives', '2.1.3': 'Globalisation', '2.1.4': 'Ethics and the environment' } },
    { id: '2.2', name: 'Making marketing decisions', about: 'Product, price, promotion and place', subs: { '2.2.1': 'Product', '2.2.2': 'Price', '2.2.3': 'Promotion', '2.2.4': 'Place', '2.2.5': 'Using the whole marketing mix' } },
    { id: '2.3', name: 'Making operational decisions', about: 'Production, suppliers, quality and sales', subs: { '2.3.1': 'Production', '2.3.2': 'Stock and suppliers', '2.3.3': 'Quality', '2.3.4': 'The sales process' } },
    { id: '2.4', name: 'Making financial decisions', about: 'Profit, margins and using data', subs: { '2.4.1': 'Business calculations', '2.4.2': 'Understanding business performance' } },
    { id: '2.5', name: 'Making human resource decisions', about: 'Structure, hiring, training and motivation', subs: { '2.5.1': 'Organisational structures', '2.5.2': 'Recruitment', '2.5.3': 'Training and development', '2.5.4': 'Motivation' } },
    { id: 'theme2', name: 'Theme 2: practice paper' }
  ];
  /* '1.3' or '1.3.2' to its name */
  G.topicName = t => { const x = G.TOPICS.find(y => y.id === String(t).slice(0, 3)); return !x ? '' : t.length > 3 ? (x.subs || {})[t] || '' : x.name; };
  const NAMES = ['Drip Drop', 'Puddle & Co', 'Big Splash', 'Under Cover'], COL = ['#FF5A45', '#2F7DE1', '#7C4DBB', '#1E9E77'];
  G.W.naming = (s, ctx) => {
    ctx.stage.classList.add('clear'); G.S.name = G.S.name || NAMES[0]; G.world.view('step', $('.stage').getBoundingClientRect().bottom - 20, 0, 0);
    ctx.inn.innerHTML = G.sayHTML('Name your stall. Tap one, or type your own.') + `<div class="tray">${NAMES.map(n => `<button type="button" class="btn nm" style="font-size:18px;padding:10px 15px 12px;min-height:46px">${n}</button>`).join('')}</div><input class="name" maxlength="16" value="${G.esc(G.S.name)}" aria-label="Stall name"><div class="tray">${COL.map(c => `<button type="button" class="co" data-c="${c}" aria-label="awning colour" style="width:54px;height:54px;border-radius:50%;border:5px solid ${G.S.awn === c ? 'var(--ink)' : 'var(--card)'};background:${c};box-shadow:0 4px 0 rgba(16,48,59,.3)"></button>`).join('')}</div>`;
    const inp = $('.name', ctx.inn), put = () => { G.S.name = inp.value.trim() || NAMES[0]; G.save(); G.world.refresh(); };
    inp.oninput = put; $$('.nm', ctx.inn).forEach(b => b.onclick = () => { inp.value = b.textContent; put(); G.snd('drop'); });
    $$('.co', ctx.inn).forEach(b => b.onclick = () => { G.S.awn = b.dataset.c; G.paintAwning(); put(); G.snd('drop'); $$('.co', ctx.inn).forEach(x => x.style.borderColor = x === b ? 'var(--ink)' : 'var(--card)'); });
    ctx.main('That’s my stall', () => { put(); ctx.next(); });
  };
  /* a short hello, played once */
  const intro = { id: 'intro', title: 'Say hello', topic: 'intro', part: 1, parts: 1, round: 'Welcome',
    steps: [
      { ph: 'learn', type: 'talk', pic: ['cloud', { a: 'lighthouse', h: 78 }, 'cloud'], say: 'This is **Mizzle**, a made-up town where it rains nearly every day.' },
      { ph: 'learn', type: 'talk', pic: [{ a: 'you', arm: 'wave', cap: 'You' }, { a: 'crate', cap: 'Umbrellas to sell' }], say: 'You sell umbrellas from one small stall. You want it to grow into a big business.' },
      { ph: 'learn', type: 'naming' },
      { ph: 'learn', type: 'talk', pic: [{ a: 'cat', m: 'sly', say: 'Hello! I’ll help you.', h: 94 }], say: 'This is **Tuppence**. If you don’t understand something, tap **I don’t get it**. She’ll explain it another way.' },
      { ph: 'learn', type: 'talk', pic: [{ a: 'grimble', cap: 'Grimble', x: 27 }, { a: 'olive', cap: 'Olive', x: 73 }], say: 'You’ll pay two people. **Grimble** owns the place where your stall is, so you pay him **rent**. **Olive** makes your umbrellas.' },
      { ph: 'learn', type: 'talk', pic: [{ chip: '{f:£30|rent for tonight|You pay Grimble £30 to use his land, even if nobody buys an umbrella.}', x: 50, y: 42 }], say: 'Every number has a label. Tap a number, or a **[[key word]]**, to see what it means. Try it!' }
    ],
    ways: [{ s: [{ pic: [{ a: 'cat', m: 'happy' }], say: 'You run a stall that sells umbrellas. In each round, you learn one idea. Then you use it.' }] }],
    pay: { up: 'Your stall is open. You’re ready for your first round.', line: 'In each round, you learn **one idea** and use it.' } };
  const count = {}; intro.steps.forEach(s => { count[s.ph] = (count[s.ph] || 0) + 1; s.key = s.ph + count[s.ph]; });
  G.nights.intro = intro; G.words['key word'] = 'An important word for the exam. You can tap it whenever you see it.';
})();
