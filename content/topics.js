/* The ten topics, in order. A topic only appears in the game when its own file has been loaded. */
(function () {
  const G = window.G, { $, $$ } = G;
  G.TOPICS = [
    { id: '1.1', name: 'The idea' }, { id: '1.2', name: 'Finding customers' }, { id: '1.3', name: 'Money' }, { id: '1.4', name: 'Opening properly' }, { id: '1.5', name: 'The outside world' },
    { id: 'theme1', name: 'Theme 1: practice paper' },
    { id: '2.1', name: 'Growing and going global' }, { id: '2.2', name: 'Marketing' }, { id: '2.3', name: 'Making and selling' }, { id: '2.4', name: 'Finance' }, { id: '2.5', name: 'Hiring a team' },
    { id: 'theme2', name: 'Theme 2: the big one' }
  ];
  const NAMES = ['Drip Drop', 'Puddle & Co', 'Big Splash', 'Under Cover'], COL = ['#FF5A45', '#2F7DE1', '#7C4DBB', '#1E9E77'];
  G.W.naming = (s, ctx) => {
    ctx.stage.classList.add('clear'); G.S.name = G.S.name || NAMES[0]; G.world.view('step', $('.stage').getBoundingClientRect().bottom - 20, 0, 0);
    ctx.inn.innerHTML = G.sayHTML('Name your stall. Tap one, or type your own.') + `<div class="tray">${NAMES.map(n => `<button type="button" class="btn nm" style="font-size:18px;padding:10px 15px 12px;min-height:46px">${n}</button>`).join('')}</div><input class="name" maxlength="16" value="${G.esc(G.S.name)}" aria-label="Stall name"><div class="tray">${COL.map(c => `<button type="button" class="co" data-c="${c}" aria-label="awning colour" style="width:54px;height:54px;border-radius:50%;border:5px solid ${G.S.awn === c ? 'var(--ink)' : '#fff'};background:${c};box-shadow:0 4px 0 rgba(16,48,59,.3)"></button>`).join('')}</div>`;
    const inp = $('.name', ctx.inn), put = () => { G.S.name = inp.value.trim() || NAMES[0]; G.save(); G.world.refresh(); };
    inp.oninput = put; $$('.nm', ctx.inn).forEach(b => b.onclick = () => { inp.value = b.textContent; put(); G.snd('drop'); });
    $$('.co', ctx.inn).forEach(b => b.onclick = () => { G.S.awn = b.dataset.c; G.paintAwning(); put(); G.snd('drop'); $$('.co', ctx.inn).forEach(x => x.style.borderColor = x === b ? 'var(--ink)' : '#fff'); });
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
