/* Market Square: three quests about topic 1.2. All the businesses are invented. Customers follow rules, so every result comes from your choices. */
(function () {
  const G = window.G, Q = G.quest, M = G.M, gbp = G.gbp, $ = G.$, $$ = G.$$, h = G.h, T = G.T;

  /* ================= Pip's lemonade war =================
     You can't win a price war against somebody with lower costs. Be better at something people want. */
  const UP = {
    fresh: { t: 'Fresh lemons', s: 'Better taste. 25p more a cup.', a: 'orange' }, tap: { t: 'A second tap', s: 'Less waiting.', a: 'cup' },
    range: { t: 'New flavours', s: 'More choice.', a: 'jelly' }, gate: { t: 'Move to the gate', s: 'More people pass.', a: 'arrow' }, sign: { t: 'Giant “BEST!” sign', s: '', a: 'placard' }
  }, UPC = 6, RENT = 10, FLOOR = .5;
  const cup = up => up.fresh ? .75 : .5;
  /* who buys from whom: each group has one rule */
  const lemonDay = (d, up, p, f) => {
    const cheap = p <= f, g = [
      ['Children', d.kids, cheap || (up.range && p - f <= .5), cheap ? 'Cheapest!' : up.range && p - f <= .5 ? 'New flavours!' : up.range ? 'Nice, but too expensive.' : 'He’s cheaper.'],
      ['Parents', d.mums, up.fresh ? p <= 2.5 : cheap, up.fresh ? p <= 2.5 ? 'Real lemons!' : 'Lovely, but too expensive.' : cheap ? 'Cheapest!' : 'Same taste, but cheaper.'],
      ['Workers', d.work, up.tap ? p <= 2 : cheap, up.tap ? p <= 2 ? 'No waiting!' : 'Quick, but too expensive.' : cheap ? 'Cheapest!' : 'Same wait, but cheaper.']];
    if (up.gate) g.push(['Walkers', d.walk, p <= 2.25, p <= 2.25 ? 'Right on their way!' : 'Too expensive.']);
    const n = g.reduce((a, x) => a + (x[2] ? x[1] : 0), 0); return { g, n, rev: M.r2(n * p), cost: M.r2(n * cup(up)) };
  };
  const lemonNext = (f, p) => Math.max(FLOOR, Math.min(f, M.r2(p - .25)));
  G.lemon = { day: lemonDay, next: lemonNext, up: UP, upc: UPC, rent: RENT };
  /* the best result from four upgrades and one steady price: the goal is a bit less than half of it. Choosing what to change is the hard part: you have to say who it's for */
  const best = d => { let b = -1e9; const ids = ['fresh', 'tap', 'range', 'gate']; const go = (left, up, day, f, tin, p) => { if (day === 4) { b = Math.max(b, tin); return; } left.forEach(x => { const u = Object.assign({}, up, { [x]: 1 }), r = lemonDay(d, u, p, f); go(left.filter(y => y !== x), u, day + 1, lemonNext(f, p), M.r2(tin + r.rev - r.cost - RENT - UPC), p); }); }; [1.25, 1.5, 1.75, 2, 2.25, 2.5].forEach(p => go(ids, {}, 0, d.fenn, d.tin, p)); return b; };
  G.lemon.best = best;
  const PF = (a, b) => [{ a: 'duck', x: 22, m: a || 'ok' }, { a: 'fox', x: 78, m: b || 'happy' }];
  /* everything Pip has bought stands by his stall */
  const stall = c => { const up = Object.keys(c.v.up || {}); if (!up.length || c.stage.clientHeight < 90) return; const box = h('<div class="lv under" aria-hidden="true"></div>'); up.forEach((k, i) => box.appendChild(h(`<div class="lvi" style="height:15%;left:${[39, 6, 49, 58][i % 4]}%">${G.art(UP[k].a, k === 'sign' ? { t: 'BEST!' } : undefined)}</div>`))); c.stage.appendChild(box); };
  Q.add({
    id: 'lemon', place: 'market', who: 'duck', x: -640, name: 'Pip’s lemonade war', topic: '1.2.4', idea: 'competing with a rival', mins: 5, limit: 3, exam: ['comp-table'], redo: 'fix',
    hook: 'Fenn copied my lemonade stall! And he’s cheaper. What do I do?', back: 'Fenn just waved at me. In a mean way. Shall we carry on?',
    tip: 'Think about what each group of people wants. Being cheapest is only one way to win customers.',
    help: { fix: 'Look at who went to Fenn yesterday, and why. Pick something that group wants.', who: 'Read what each group wants. Which group does this change help?', price: 'The price must be more than the cost of a cup. If you go very low, Fenn just goes lower.', look: 'Tap Fenn’s sign, his lemons, his queue and his helper. Find out what he’s good at and bad at.' },
    make: r => { const d = { kids: r.int(10, 14), mums: r.int(9, 13), work: r.int(9, 13), walk: r.int(6, 9), fenn: r.pick([1.25, 1.5]), tin: r.int(20, 30, 5) }; d.goal = Math.round((d.tin + (best(d) - d.tin) * .42) / 5) * 5; return d; },
    nodes: {
      start: c => c.talk({ pic: PF('sad', 'happy'), who: 'duck', m: 'sad', say: `I sell lemonade for £2. Fenn opened next to me. His is **${gbp(c.d.fenn)}**! Everyone has gone to him.`, t: 'Check his stall', go: 'look' }),
      look: c => { const d = c.d; c.look({ say: 'What is Fenn good at? What is he bad at? Tap things on his stall.', t: 'I’ve seen enough', go: 'fix', spots: [
        { id: 'fs', a: 'placard', o: { t: gbp(d.fenn) }, need: 1, name: 'His price', say: `One cup is **${gbp(d.fenn)}**. He says he can go as low as 50p.`, clue: `Fenn sells for ${gbp(d.fenn)}, and can go down to 50p.` },
        { id: 'le', a: 'orange', need: 1, name: 'His lemons', say: 'You squeeze one. It squeaks. These lemons are **plastic**!', clue: 'Fenn’s lemons are plastic. His quality is poor.' },
        { id: 'qu', a: 'crowd', need: 1, name: 'His queue', say: '“I’ve waited 20 minutes. I’m late for work.” He has one very **slow** tap.', clue: 'Fenn’s service is slow. Workers don’t like waiting.' },
        { id: 'me', a: 'menu', o: { t: 'LEMON', n: 1 }, need: 1, name: 'His menu', say: '“Flavours: Lemon.” That’s the whole menu.', clue: 'Fenn has only one flavour.' },
        { id: 'fo', a: 'fox', name: 'Fenn', say: '“Copying is a kind of love,” says Fenn. He’s wearing your old hat.' }] }); },
      fix: c => { const d = c.d, v = c.v; if (!v.up) Object.assign(v, { up: {}, day: 1, tin: d.tin, f: d.fenn, sold: [], low: 0 }); const left = Object.keys(UP).filter(k => !v.up[k]); c.scene(PF()); stall(c); c.count(`Day ${v.day} of 4`);
        c.inn.innerHTML = G.sayHTML(v.day === 1 ? `Reach the goal in 4 days. What should Pip change first?` : 'What should Pip change today?', 'ques') + `<div class="data">${T(`{c:${gbp(v.tin)}|in the tin} {t:${gbp(d.goal)}|goal} {v:${gbp(UPC)}|for each change}`)}</div><div class="opts duo">${left.map(k => `<button type="button" class="opt" data-k="${k}"><span>${UP[k].t}<small>${UP[k].s}</small></span></button>`).join('')}<button type="button" class="opt" data-k="none"><span>Nothing today<small>Free.</small></span></button></div>`; c.main(null);
        $$('[data-k]', c.inn).forEach(b => b.onclick = () => { const k = b.dataset.k; G.snd('tick'); if (k !== 'none') { v.pick = k; return c.go('who'); } v.paid = 0; c.go('price'); }); },
      /* you have to know who a change is for. Guessing costs you */
      who: c => { const v = c.v, k = v.pick, buy = () => { v.up[k] = 1; v.tin = M.r2(v.tin - UPC); v.paid = UPC; delete v.pick; c.go('price'); }; if (!UP[k]) return c.go('fix'); c.count(`Day ${v.day} of 4`);
        const W = { fresh: ['Parents', 'Yes. Parents want **real food**. Plastic lemons won’t do.'], tap: ['Workers', 'Yes. Workers are **in a hurry**. Now they won’t have to wait.'], range: ['Children', 'Yes. Children love **choice**. But keep the price close to Fenn’s.'], gate: ['Walkers', 'Yes. Walkers don’t come to the market. Now Pip is **on their way**.'], sign: ['Nobody new', 'Yes. The sign gives **nobody** a reason to choose Pip.'] }[k];
        const L = [['Children', 'They like choice and low prices.', 'Children look for choice and low prices.'], ['Parents', 'They want real food.', 'Parents care about what’s **in** the cup.'], ['Workers', 'They’re in a hurry.', 'Workers care about **time**.'], ['Walkers', 'They only pass the gate.', 'Walkers never come this far. They only pass the gate.'], ['Nobody new', '', 'This would make somebody choose Pip. Who cares about it most?']];
        c.choose({ pic: PF(), say: `${UP[k].t}: who will this bring to Pip?`, opts: L.map(x => ({ t: x[0], s: x[1], fn: b => x[0] === W[0] ? (c.yes(b, W[1], k === 'sign' ? 'Choose something else' : `Pay ${gbp(UPC)} for it`, k === 'sign' ? () => { delete v.pick; c.go('fix'); } : buy), k !== 'sign' && c.alt('Choose something else', () => { delete v.pick; c.go('fix'); })) : c.no(b, k === 'sign' ? 'The stall wouldn’t be any better. So why would they come?' : x[2]) })) }); $('.opts', c.inn).classList.add('duo'); },
      price: c => { const v = c.v, cc = cup(v.up); v.p = v.p || v.f; c.scene(PF()); stall(c); c.count(`Day ${v.day} of 4`); c.inn.innerHTML = G.sayHTML('What price for one cup today?', 'ques') + `<div class="data">${T(`{v:${gbp(cc)}|to make one cup} {p:${gbp(v.f)}|Fenn’s price today}`)}</div><div class="sl"><div class="top"><span>Pip’s price</span><span class="pv"></span></div><input type="range" min="0.5" max="3" step="0.25" value="${v.p}" aria-label="Pip’s price for one cup" style="--c:var(--price)"></div>`;
        const i = $('input', c.inn), f = () => { v.p = +i.value; $('.pv', c.inn).innerHTML = T(`{p:${gbp(v.p)}|for one cup}`); c.save(); }; i.oninput = f; f(); c.main('Open the stall', () => c.go('open')); },
      open: c => { const d = c.d, v = c.v, r = lemonDay(d, v.up, v.p, v.f), made = M.r2(r.rev - r.cost - RENT); c.scene(PF('ok', 'ok')); stall(c); c.count(`Day ${v.day} of 4`); c.inn.innerHTML = G.sayHTML('Here they come. Who will they choose?');
        const ART = { Children: i => ['critter', { sp: ['duck', 'mouse', 'rabbit'][i % 3], coat: ['#FFC928', '#FF5A45', '#3CC495'][i % 3], mood: 'happy' }], Parents: i => ['critter', { sp: ['goose', 'otter', 'hedgehog'][i % 3], coat: ['#7C4DBB', '#D8486A', '#3A6EA5'][i % 3], scarf: '#FFE1B8', mood: 'ok' }], Workers: i => ['critter', { sp: ['badger', 'mole', 'frog'][i % 3], coat: '#2F4858', hat: 'cap', scarf: '#E0701F', mood: 'ok' }], Walkers: i => ['critter', { sp: ['rabbit', 'otter', 'mouse'][i % 3], coat: '#3CA07A', mood: 'ok', umb: [['coral', 'sun', 'sky'][i % 3], ''] }] };
        c.live({ start: v.tin, goal: d.goal, label: 'In the tin', fast: v.day > 2 ? 1.9 : v.day > 1 ? 1.6 : 1.25 }, async w => {
          for (const [name, n, yes, why] of r.g) {
            const kid = name === 'Children', tall = kid ? 30 : 41, pack = Array.from({ length: n }, (_, i) => w.add(...ART[name](i), { x: 50 + ((i * 37) % 31) - 15, y: -60, tall, z: 3 + i % 2 }));
            await Promise.all(pack.map((e, i) => w.wait(i * 22).then(() => w.move(e, { y: ((i * 53) % 9) }, 480, 'cubic-bezier(.3,1.3,.6,1)')))); const lead = pack[0]; w.say(lead, `${n} ${name.toLowerCase()}…`); await w.wait(850);
            w.say(lead, `“${why}”`); if (yes) w.mood('duck', 'happy'); else if (name !== 'Walkers') w.mood('fox', 'happy'); G.snd(yes ? 'pop' : 'tick'); await w.wait(850); w.say(lead);
            const side = yes ? 30 : name === 'Walkers' ? 118 : 70; await Promise.all(pack.map(async (e, i) => { await w.wait(i * 62); await w.walk(e, side, 420); if (yes) { w.money(v.p, null, '', i % 3); w.coin({ x: 28, y: 34 }); } await w.move(e, { x: yes ? -14 : 114, o: 1 }, 520, 'ease-in'); w.gone(e); }));
            if (!yes) w.mood('duck', 'sad'); else if (name !== 'Walkers') w.mood('fox', 'sad');
          }
          await w.wait(200); if (r.cost) { w.money(-r.cost, { x: 50, y: 40 }, `to make ${r.n} cups`); await w.wait(900); } w.money(-RENT, { x: 50, y: 40 }, 'rent'); await w.wait(900);
        }, () => {
          G.live.mood(c.stage.querySelector('[data-a="duck"]'), made > 0 ? 'happy' : 'sad'); G.live.mood(c.stage.querySelector('[data-a="fox"]'), made > 0 ? 'ok' : 'happy');
          c.inn.innerHTML = `<div class="crw">${r.g.map(x => `<div>${x[1]} ${x[0].toLowerCase()}: <b class="${x[2] ? 'pp' : 'ff'}">${x[2] ? 'chose Pip' : x[0] === 'Walkers' ? 'didn’t stop' : 'chose Fenn'}</b> <span>“${x[3]}”</span></div>`).join('')}</div><p class="center">${T(made >= 0 ? `{g:${gbp(made)}|profit today}` : `{l:−${gbp(-made)}|loss today}`)}</p>`; G.snd(made >= 0 ? 'win' : 'no');
          const nf = lemonNext(v.f, v.p), cut = nf < v.f; if (v.p <= v.f) G.setFb(c, 'no', cut ? `You beat Fenn’s price. So tomorrow he’ll sell for **${gbp(nf)}**. This is a **price war**.` : 'Fenn is at 50p. He won’t go lower, but nobody makes money at this price.'); else if (cut) G.setFb(c, 'yes', `Fenn drops to **${gbp(nf)}** tomorrow. He doesn’t want to lose the cheapest spot.`);
          c.main(v.day < 4 ? 'Next day' : 'Count the money', () => { v.tin = M.r2(v.tin + made); v.sold.push(r.n); if (v.p <= v.f) v.low++; v.f = nf; v.day++; c.go(v.day > 4 ? 'count' : 'fix'); }); }); },
      count: c => { const d = c.d, v = c.v, ok = v.tin >= d.goal; c.scene(ok ? PF('happy', 'sad') : PF('sad', 'happy')); stall(c); c.inn.innerHTML = G.sayHTML(ok ? 'Pip did it! He didn’t need to be the cheapest.' : 'Four days are over. Pip didn’t reach the goal.') + `<div class="data">${T(`{c:${gbp(v.tin)}|in the tin} {t:${gbp(d.goal)}|the goal}`)}</div>`;
        if (ok) { G.setFb(c, 'yes', v.low ? 'A low price worked for a day. The **better stall** kept people coming.' : 'You found things people want that Fenn doesn’t have. That’s how to **compete**.'); return c.main('Talk to Fenn', () => c.go('fenn')); }
        c.slip(2); G.setFb(c, 'no', v.low >= 2 ? 'You had a price war. Fenn’s costs are lower, so he can always go lower. Be **better**, not cheaper.' : v.up.sign ? 'The giant sign cost money. But it gave nobody a reason to choose Pip.' : v.p > 2.25 ? 'The price was too high for most people.' : 'Look at who went to Fenn each day. Change what **they** care about, as early as you can.');
        c.main('Try again', () => { ['up', 'day', 'tin', 'f', 'sold', 'low', 'p', 'paid', 'pick'].forEach(k => delete v[k]); if (c.st.slips > 3) return c.go('shaky'); c.go('fix'); }); },
      fenn: c => c.choose({ pic: [{ a: 'fox', x: 26, m: 'sad' }, { a: 'orange', x: 52, h: 46, cap: 'plastic lemons' }, { a: 'you', x: 80 }], who: 'fox', m: 'sad', say: 'Fine, my lemons are plastic. What will you do?', keep: 1, opts: [
        { t: 'Tell everyone about the lemons', s: 'People should know.', fn: b => { c.v.f = 'enemy'; c.yes(b, 'The whole market gasps. Fenn packs up. “You’ll **regret** this,” he says. He forgets his hat.', 'Finish', () => c.solved(kind(c.v))); } },
        { t: 'Help him sell something else', s: 'Nobody sells hot soup here.', fn: b => { c.v.f = 'friend'; c.yes(b, 'Fenn tries his soup. His eyes go wide. “This is **real food**!” Now you don’t fight for the same customers.', 'Finish', () => c.solved(kind(c.v))); } },
        { t: 'Say nothing', s: 'It’s his problem.', fn: b => { c.v.f = 'rival'; c.yes(b, 'Fenn looks confused. “Why are you being nice? What’s your plan?” He watches you all day.', 'Finish', () => c.solved(kind(c.v))); } }] })
    },
    line: 'Businesses **compete** on price, quality, service, location and choice. If a rival can always be cheaper, be better at something else.',
    bye: k => 'Best lemonade in Mizzle!',
    end: (k, m, v) => { m.lemon = k; m.fenn = v.f || 'rival'; G.S.town.fenn = { friend: 1, enemy: -1, rival: 0 }[m.fenn]; },
    after: m => m.fenn === 'friend' ? 'Fenn brings me soup now. I bring him lemonade. Don’t tell anyone we’re friends.' : m.fenn === 'enemy' ? 'No more Fenn next to me! He’s planning something, though. I saw a map.' : 'Fenn still sells lemonade. Badly. But I’m not worried about it now.'
  });
  const kind = v => v.up.fresh ? 'quality' : v.up.tap ? 'fast' : 'choice';

  /* ================= Everyone says yes! =================
     Bad research gives you the answer you want. Good research gives you the truth. */
  const OL = m => [{ a: 'olive', x: 26, m: m || 'ok' }, { a: 'you', x: 76 }];
  const ITEM = { cape: 'cape', big: 'brolly', hat: 'umbhat' };
  const PRO = { cape: 'Rain capes', big: 'Big umbrellas for two', hat: 'Umbrella hats' };
  Q.add({
    id: 'survey', place: 'market', who: 'olive', x: 300, mood: 'happy', name: 'Everyone says yes!', topic: '1.2.2', idea: 'asking the right people', mins: 4, limit: 3, exam: ['ps-mcq', 'qq-mcq'], redo: 'why',
    hook: 'I’m making 300 umbrella hats! I asked people, and everyone said yes!', back: 'I’ve already bought the glue for 300 hats. Is that bad?',
    tip: 'Good research asks enough people, asks the right people, and doesn’t push them to say yes.',
    help: { why: 'Who did she ask? How many? And does the question make it hard to say no?', words: 'A fair question lets people pick any answer. It doesn’t tell them what to think.', where: 'Ask people who might really buy it. Different ages. Not just friends, and not just people who love hats.', many: 'First find out how many out of 100 said yes. Then do the same for everyone who shops here.' },
    make: r => { const cape = r.int(35, 45, 5), big = r.int(20, 30, 5), hat = r.pick([3, 4, 5]); return { cape, big, hat, none: 100 - cape - big - hat, shop: r.pick([200, 300, 400]), said: r.pick([5, 6]) }; },
    nodes: {
      start: c => c.talk({ pic: [{ a: 'olive', x: 28, m: 'happy', arm: 'cheer' }, { a: 'umbhat', x: 56, h: 40, cap: 'an umbrella hat' }, { a: 'you', x: 82 }], who: 'olive', m: 'happy', say: `Hats with umbrellas on top! I asked ${c.d.said} people. All ${c.d.said} said **yes**! So I’m making 300. Can you check my research first?`, t: 'Check it', go: 'look' }),
      look: c => { const d = c.d; c.look({ say: 'Is Olive’s research any good? Tap her notes.', t: 'I’ve seen enough', go: 'why', spots: [
        { id: 'who', a: 'crowd', need: 1, name: 'Who', say: '“I asked Mum, Dad, my best friend, my other best friend, and **Grandma**.”', clue: 'Olive asked only her family and friends.' },
        { id: 'num', a: 'notice', o: { t: `YES × ${d.said}` }, need: 1, name: 'How many', say: `**${d.said} people** in total. About ${d.shop} people shop here every week.`, clue: `Olive asked ${d.said} people. About ${d.shop} shop here each week.` },
        { id: 'q', a: 'notice', o: { t: 'YOU LOVE IT?', n: 8 }, need: 1, name: 'The question', say: '“You **love** my amazing umbrella hat, don’t you?”', clue: 'Her question: “You love my amazing umbrella hat, don’t you?”' },
        { id: 'hat', a: 'umbhat', name: 'Test hat', say: 'You try it on. You can’t see anything. You walk into Fenn.' }] }); },
      why: c => c.tick({ pic: OL(), n: 3, say: 'What’s wrong with her research? Pick **three** things.', opts: [
        { t: 'Friends and family want to be kind', ok: 1 }, { t: 'She asked too few people', ok: 1 }, { t: 'The question pushes them to say yes', ok: 1 }, { t: 'She wrote it on paper', no: 'Paper is fine. A bad question is just as bad on a computer.' }, { t: 'She talked to people herself', no: 'That’s a good thing to do. It’s called **primary research**. She just asked the wrong people.' }], yes: 'Yes. “Everyone said yes” sounded great. But it told her nothing.', t: 'Ask again, properly', go: 'words' }),
      words: c => c.choose({ pic: OL(), who: 'olive', say: 'Oh. Then which question should I ask?', opts: [
        { t: '“Which of these would you buy, if any?”', fn: b => { c.clue('A fair question: “Which of these would you buy, if any?”'); c.yes(b, 'Good. They can pick anything, or nothing at all.', 'Where to ask', 'where'); } },
        { t: '“Aren’t umbrella hats clever?”', fn: b => c.no(b, 'Forty people say “…yes?” and walk away faster. The question still **pushes** them.') },
        { t: '“What colour should your umbrella hat be?”', fn: b => c.no(b, 'They pick a colour. But nobody said they **want** one!') },
        { t: '“Do you like rain?”', fn: b => c.no(b, 'Everybody shouts “NO”. That’s true, but it doesn’t help Olive choose what to make.') }] }),
      where: c => c.tick({ pic: [{ a: 'olive', x: 22 }, { a: 'crowd', x: 74, h: 66 }], n: 3, duo: 1, say: 'You have time to ask in **three** places. Where will you find people who might buy?', opts: [
        { t: 'The market gate', ok: 1 }, { t: 'The bus stop', ok: 1 }, { t: 'The school gate', ok: 1 },
        { t: 'Olive’s birthday party', no: 'They all say yes. They’re also holding cake. Friends aren’t a fair test.', gag: ['balloon', 12] }, { t: 'The Hat Lovers’ Club', no: 'All 60 of them say yes to every hat. They’re not like most shoppers.', gag: ['umbhat', 18] }, { t: 'A town with no rain', no: 'You get a lovely postcard, and no useful answers. They don’t need rain things.', gag: ['sun', 7] }], yes: 'You asked **100 people**. Different ages, and all of them get wet.', t: 'See the answers', go: 'data' }),
      data: c => { const d = c.d, rows = [['Rain capes', d.cape], ['Big umbrellas', d.big], ['Umbrella hats', d.hat], ['None of these', d.none]], bars = `<div class="bars3">${rows.map(x => `<div class="b3"><span>${x[0]}</span><i><em style="width:${x[1]}%"></em></i><span>${x[1]} people</span></div>`).join('')}</div>`;
        c.clue(`100 people answered: ${d.cape} want capes, ${d.big} want big umbrellas, ${d.hat} want hats.`); c.choose({ pic: OL('shock'), say: '100 people answered. What should Olive make?', html: bars, keep: 1, opts: [
          { t: 'Rain capes', s: '“Good on my bike.”', fn: b => { c.v.pro = 'cape'; c.yes(b, 'The most people want these. But there are capes in other shops too.', 'How many people?', 'many'); } },
          { t: 'Big umbrellas for two', s: '“Room for my friend.”', fn: b => { c.v.pro = 'big'; c.yes(b, 'Fewer people want these. But Olive already knows how to make umbrellas.', 'How many people?', 'many'); } },
          { t: 'Umbrella hats', s: '“It fell over my eyes.”', fn: b => c.no(b, `Only **${d.hat} people out of 100** want one. Olive makes 300. Pigeons move into the rest.`, ['umbhat', 30]) }] }); },
      many: c => { const d = c.d, n = d[c.v.pro], a = n * d.shop / 100; c.v.a = a; c.num({ pic: OL(), unit: '', say: `About how many of the ${d.shop} shoppers might buy ${PRO[c.v.pro].toLowerCase()}?`, html: `<div class="data">${T(`{q:${n} out of 100|said they’d buy it} {q:${d.shop}|people shop here each week}`)}</div>`, ans: a, hint: `Not quite. ${n} out of every 100 said yes. How many hundreds are there in ${d.shop}?`, no: x => x === n ? `That’s how many said yes out of 100. But ${d.shop} people shop here.` : '', yes: `There are ${d.shop / 100} hundreds in ${d.shop}. ${n} × ${d.shop / 100} = **${a} people**.`, t: 'Decide how many to make', go: 'stock' }); },
      stock: c => { const d = c.d, a = c.v.a, half = Math.max(30, Math.round(a / 20) * 10), n = PRO[c.v.pro].toLowerCase(); c.choose({ pic: OL(), who: 'olive', say: `${a} people **might** buy one! So how many ${n} do I make first?`, keep: 1, opts: [
        { t: 'Make 20, and see what happens', s: 'Small risk. She might run out.', fn: () => { c.v.k = 'test'; c.v.make = 20; c.go('sell'); } },
        { t: `Make ${half}`, s: 'Bigger risk. More to sell.', fn: () => { c.v.k = 'batch'; c.v.make = half; c.go('sell'); } },
        { t: 'Make 1,000', s: 'Why not?', fn: b => c.no(b, `Only ${d.shop} people shop here! Olive now sleeps on a pile of ${n}.`, [ITEM[c.v.pro], 34]) }] }); },
      sell: c => { const v = c.v, test = v.k === 'test', n = v.make || 20, sold = test ? n : Math.round(n * .8), name = PRO[v.pro].toLowerCase(); c.scene([{ a: 'olive', x: 18 }]); c.inn.innerHTML = G.sayHTML(`Olive made **${n}** ${name}. Will they sell?`);
        c.live({ label: 'Left to sell' }, async w => {
          const pile = Array.from({ length: Math.min(n, 30) }, (_, i) => w.add(ITEM[v.pro], null, { x: 40 + (i * 29) % 21, y: Math.floor(i / 6) * 7, tall: 17, z: 2 })), all = []; w.count(n); await w.wait(900); let left = n;
          const parts = G.live.share(sold, Math.min(sold, 20)); for (let i = 0; i < parts.length; i++) { all.push((async () => { const e = w.add(...G.live.folk(i), { x: 114, tall: 42, z: 4 }); await w.walk(e, 62, 560); left -= parts[i]; w.count(left); G.snd('pop'); while (pile.length > Math.ceil(left / n * Math.min(n, 30))) w.gone(pile.pop()); w.look(e, ...G.live.folk(i, { mood: 'happy', arm: 'cheer' })); w.hop(e); await w.wait(160); await w.walk(e, 116, 560); w.gone(e); })()); await w.wait(230); } await Promise.all(all);
          if (test) for (const t of ['None left?', '']) { const e = w.add(...G.live.folk(3, { mood: 'sad' }), { x: 114, tall: 42, z: 4 }); await w.walk(e, 66, 500); w.say(e, t); await w.wait(t ? 800 : 200); w.walk(e, 116, 600).then(() => w.gone(e)); } else { const e = w.add('cloud', null, { x: 80, y: 60, tall: 14 }); await w.wait(700); w.gone(e); }
        }, () => { G.live.mood(c.stage.querySelector('[data-a="olive"]'), 'happy'); G.snd('ok'); G.setFb(c, 'yes', test ? 'They sold out by lunch! Some people got nothing. But now Olive **knows** they sell.' : `${sold} sold this week. ${n - sold} sit in a box. People don’t always do what they **say** they’ll do.`); c.main('Finish', () => c.solved(v.k)); }); }
    },
    line: '**Primary research** is asking people yourself. Ask enough people, ask the right people, and don’t push them to say yes.',
    bye: k => 'No more asking Grandma!',
    end: (k, m, v) => { m.hats = k; m.olive = v.pro; },
    after: m => `${PRO[m.olive || 'cape']} are selling! And I found a use for the test hat. It’s a bird bath.`,
    later: (k, m) => k === 'test' ? { pay: 25, say: 'From Olive: “I made 20 more, then 40 more. I never had too many. I’m still not sleeping, but it’s happy not sleeping.”' } : { pay: 25, say: 'From Olive: “I sold the last one today! It took longer than I hoped. Next time I’ll start smaller.”' }
  });

  /* ================= The empty corner =================
     A gap in the market is only useful if somebody wants to buy there, and it makes a profit. */
  const COL = ['Under £10', '£10 to £20', 'Over £20'], ROW = ['Simple', 'Good', 'Special'], TOY = { bargain: { n: 'Bargain Bears', at: [0, 0], q: 'An ear comes off in your hand. The seller puts it back with tape.', w: 'simple' }, crate: { n: 'The Toy Crate', at: [1, 0], q: 'The box is lovely. The teddy inside is thin and scratchy.', w: 'simple' }, cuddle: { n: 'Cuddle & Co', at: [1, 1], q: 'Soft, and the eyes don’t come off. A good teddy.', w: 'good' }, royal: { n: 'Royal Bears', at: [2, 1], q: 'A good teddy, wearing a very small crown.', w: 'good' }, palace: { n: 'Plush Palace', at: [2, 2], q: 'Made by hand. It has your name sewn on its foot.', w: 'special' } };
  const HA = (m, m2) => [{ a: 'hedge', x: 26, m: m || 'ok' }, { a: 'you', x: 76, m: m2 }];
  const grid = (at, o) => { o = o || {}; const cell = (x, y) => { const inn = Object.keys(at).filter(k => at[k] && at[k][0] === x && at[k][1] === y); return `<button type="button" class="cellm ${o.hot && o.hot(x, y) ? 'hot1' : ''}" data-x="${x}" data-y="${y}" aria-label="${ROW[y]}, ${COL[x]}">${inn.map(k => `<span class="pinm" data-p="${k}">${TOY[k] ? TOY[k].n : 'Hattie'}</span>`).join('') || (o.empty || '')}</button>`; };
    return `<div class="mapq">${[2, 1, 0].map(y => `<span class="ax">${ROW[y]}</span>${[0, 1, 2].map(x => cell(x, y)).join('')}`).join('')}<span class="ax">Price:</span>${COL.map(x => `<span class="ax">${x}</span>`).join('')}</div>`; };
  Q.add({
    id: 'gap', place: 'market', who: 'hedge', x: 900, name: 'The empty corner', topic: '1.2.3', idea: 'market maps and finding a gap', mins: 5, limit: 3, exam: ['map-gap', 'seg-mcq'], redo: 'map',
    hook: 'I want to sell teddies here. But there are five toy stalls already!', back: 'I’m still in my corner. It’s very empty. Shall we carry on?',
    tip: 'First see where everyone else is. Then look for an empty space that has customers in it.',
    help: { map: 'Look at your clues in the notebook, or on the card. The price tells you which column. How well it’s made tells you which row.', gap: 'An empty space is only good if people want it, and the price is more than the cost to make it.', who: 'Look at your space on the map. Who wants that price and that quality?', things: 'Think only about the people you chose. What do they care about most?', price: 'It has to stay in your space on the map. And it has to be more than the cost to make one.' },
    make: r => { const good = r.int(4, 6), spec = r.int(11, 13); return { price: { bargain: r.int(3, 5), crate: r.int(12, 15), cuddle: r.int(13, 18), royal: r.int(24, 30), palace: r.int(40, 60, 5) }, good, spec, fam: r.int(20, 26), gran: r.int(12, 16) }; },
    nodes: {
      start: c => c.talk({ pic: [{ a: 'hedge', x: 24, m: 'sad' }, { a: 'teddy', x: 52, h: 44, cap: 'one of her teddies' }, { a: 'you', x: 80 }], who: 'hedge', m: 'sad', say: 'Five stalls sell toys here. If I sell the same thing, why would anyone come to **me**?', t: 'See the stalls', go: 'look' }),
      look: c => { const d = c.d; c.look({ thing: 'stalls', say: 'Find out what each stall sells. Tap all five.', t: 'Make a map', go: 'map', spots: Object.keys(TOY).map((k, i) => ({ id: k, a: 'stall', o: { icon: ['tag', 'bag', 'heart', 'star', 'trophy'][i], a: ['#FF5A45', '#8A5A3C', '#3CA07A', '#7A5B8A', '#FFC928'][i], b: '#FFF6DE' }, need: 1, name: TOY[k].n, say: TOY[k].q, html: `<div class="data">${T(`{p:${gbp(d.price[k])}|for one teddy}`)}</div>`, clue: `${TOY[k].n}: ${gbp(d.price[k])}, ${TOY[k].w}.` })) }); },
      map: c => { const d = c.d, at = c.v.at = c.v.at || {}; c.scene([]); c.flat(); let bad = [];
        const draw = fb => { const k = Object.keys(TOY).find(x => !at[x]); c.count(`${Object.keys(at).filter(x => at[x]).length} of 5 on the map`);
          c.inn.innerHTML = (k ? `<p class="say small">Where does <b>${TOY[k].n}</b> go? Tap a square.</p><div class="riv">${TOY[k].q} <b>${gbp(d.price[k])}</b> for one.</div>` : '<p class="say small">All five are on the map. Tap one to move it, or check it.</p>') + grid(at) + (Object.keys(at).filter(x => at[x]).length ? '' : '<p class="press center">Higher up: better made. Further right: a higher price.</p>');
          $$('.cellm', c.inn).forEach(b => b.onclick = e => { const p = e.target.closest('.pinm'); if (p) { delete at[p.dataset.p]; G.snd('tick'); c.save(); return draw(); } if (!k) return; at[k] = [+b.dataset.x, +b.dataset.y]; G.snd('drop'); c.save(); draw(); });
          c.main('Check my map', () => { bad = Object.keys(TOY).filter(x => at[x][0] !== TOY[x].at[0] || at[x][1] !== TOY[x].at[1]); if (!bad.length) { G.snd('ok'); G.setFb(c, 'yes', 'That’s a **market map**. It shows where everyone is, and where nobody is.'); $$('.cellm', c.inn).forEach(b => b.onclick = null); return c.main('Find a gap', () => c.go('gap')); } c.slip(); const w = bad[0], col = at[w][0] !== TOY[w].at[0]; bad.forEach(x => delete at[x]); c.save(); draw(); G.setFb(c, 'no', `${bad.length === 1 ? 'One stall is' : bad.length + ' stalls are'} in the wrong place. ${TOY[w].n} ${col ? `costs ${gbp(d.price[w])}. Look at the prices along the bottom.` : `is ${TOY[w].w}. Look at the words on the left.`}`); }, !!k); c.fit(); };
        draw(); },
      gap: c => { const d = c.d, full = Object.fromEntries(Object.keys(TOY).map(k => [k, TOY[k].at])), tried = {}; c.scene([]); c.flat(); c.inn.innerHTML = `<p class="say small ques">Which empty square should Hattie choose?</p><div class="data">${T(`{v:${gbp(d.good)}|to make a good teddy} {v:${gbp(d.spec)}|to make a special one}`)}</div>` + grid(full, { empty: '?', hot: (x, y) => !Object.values(TOY).some(t => t.at[0] === x && t.at[1] === y) }); c.main(null);
        $$('.cellm', c.inn).forEach(b => b.onclick = () => { const x = +b.dataset.x, y = +b.dataset.y, id = `${x}${y}`; if (tried[id]) return; const pick = k => { c.v.g = k; $$('.cellm', c.inn).forEach(q => { q.onclick = null; if (q !== b) q.classList.remove('hot1'); }); b.innerHTML = '<span class="pinm">Hattie</span>'; $$('.fbbox', c.inn).forEach(q => q.remove()); G.snd('ok'); };
          if (Object.values(TOY).some(t => t.at[0] === x && t.at[1] === y)) { tried[id] = 1; c.slip(); return G.setFb(c, 'no', 'Somebody is already there. They glare at Hattie. Pick an **empty** square.'); }
          if (id === '01') { pick('home'); G.setFb(c, 'yes', `Good teddies for less than £10. They cost ${gbp(d.good)} to make, so there’s room for profit.`); return c.main('Who wants that?', () => c.go('who')); }
          if (id === '12') { pick('gift'); G.setFb(c, 'yes', `Special teddies for less than £20. They cost ${gbp(d.spec)} to make, so there’s room for profit.`); return c.main('Who wants that?', () => c.go('who')); }
          tried[id] = 1; b.classList.remove('hot1'); b.innerHTML = '✕'; c.slip(); G.setFb(c, 'no', id === '02' ? `Special teddies for under £10? They cost **${gbp(d.spec)}** to make. She’d lose money on every one!` : 'A simple teddy for over £20? It’s empty because **nobody wants that**. Not every gap is a good one.'); }); },
      who: c => { const home = c.v.g === 'home', d = c.d, yes = b => c.yes(b, home ? `**${d.fam} families** came past today looking for exactly that.` : `**${d.gran} people** came past today looking for exactly that.`, 'Plan the teddy', 'things'), no = t => b => c.no(b, t);
        c.choose({ pic: [{ a: 'hedge', x: 22 }, { a: 'crowd', x: 74, h: 66 }], say: `Hattie sells **${home ? 'good teddies for under £10' : 'special teddies for £10 to £20'}**. Which group should she sell to?`, opts: [
          { t: 'Parents of toddlers', s: '“Easy to wash. Not too expensive.”', fn: home ? yes : no('“Lovely! But he’ll put it in the bath by Tuesday.” They want something cheaper.') },
          { t: 'Grandparents buying a present', s: '“Something she’ll keep for ever.”', fn: home ? no('“It’s nice, but I want something special.” They’d happily pay more for that.') : yes },
          { t: 'Collectors', s: '“Only bears that cost £500.”', fn: no('He looks at the price and laughs so hard his glasses fall off. He wants something else.', { who: 'magpie', say: 'Ha ha ha! No.' }) },
          { t: 'Everybody', fn: no('Hattie tries to please everyone. The teddy has wheels, a crown and a horn. Nobody buys it. Pick **one group**.', ['wheel', 9]) }] }); },
      things: c => { const home = c.v.g === 'home'; c.tick({ pic: HA(), n: 2, say: `Pick **two** things that ${home ? 'parents of toddlers' : 'grandparents buying a present'} want.`, opts: [
        { t: 'Safe to put in the washing machine', ok: home, no: 'It’s a present to keep on a shelf. Washing isn’t what they care about.' }, { t: 'Extra strong seams', ok: home, no: 'Useful, but it’s not why they buy a present. What would make it feel special?' }, { t: 'A name sewn on its foot', ok: !home, no: 'Pretty, but it costs more. These parents need it to be cheap and tough.' }, { t: 'A gift box with a ribbon', ok: !home, no: 'The toddler eats the ribbon. The parents aren’t happy.' }, { t: 'A teddy that shouts “RAIN!”', no: 'It shouts all night. Four people bring theirs back.', gag: ['teddy', 4] }], yes: `That’s made for **one group of people**. This group is called a **target market**.`, t: 'Choose a price', go: 'price' }); },
      price: c => { const home = c.v.g === 'home', cost = home ? c.d.good : c.d.spec, L = home ? [cost - 2, 9, 25] : [cost - 3, 18, 45]; c.choose({ pic: HA(), say: 'What price should one teddy be?', keep: 1, html: `<div class="data">${T(`{v:${gbp(cost)}|to make one teddy}`)}</div>`, opts: [
        { t: gbp(L[0]), s: 'Nobody will say no!', fn: b => c.no(b, `They sell fast. But each one costs ${gbp(cost)} to make. She loses **${gbp(cost - L[0])}** every time.`) },
        { t: gbp(L[1]), s: home ? 'Just under £10.' : 'Just under £20.', fn: b => { c.v.p = L[1]; c.yes(b, `It fits her gap, and she makes **${gbp(L[1] - cost)}** on each one.`, 'Open the stall', 'open'); } },
        { t: gbp(L[2]), s: 'It must be good if it’s expensive.', fn: b => c.no(b, home ? 'The parents say “How much?!” and leave. That price is right next to **Royal Bears** on the map.' : 'That price is right next to **Plush Palace**, and people know them already.') }] }); },
      open: c => { const home = c.v.g === 'home', d = c.d, cost = home ? d.good : d.spec, n = home ? d.fam : d.gran, p = c.v.p, prof = n * (p - cost); c.scene([{ a: 'hedge', x: 20 }]); c.inn.innerHTML = G.sayHTML('The first day! Will anyone stop at Hattie’s corner?');
        c.live({ label: 'Money today' }, async w => {
          const all = []; await w.wait(500); for (let i = 0; i < n; i++) { all.push((async () => { const o = home ? {} : { hat: 'cap', scarf: '#7A5B8A' }, e = w.add(...G.live.folk(i + 1, o), { x: 114, tall: 42, z: 3 }); await w.walk(e, 40, 800); w.money(p, { x: 46, y: 44 }, '', i % 2); w.look(e, ...G.live.folk(i + 1, Object.assign({ mood: 'happy', arm: 'cheer' }, o))); w.hop(e); if (i % 4 === 0) w.hop(w.big('hedge')); if (!w.calm) e.appendChild(G.h(`<div class="lvc">${G.art('teddy')}</div>`)); await w.wait(180); await w.walk(e, -16, 620); w.gone(e); })()); if (i === 0) { await w.wait(1100); w.mood('hedge', 'shock'); await w.wait(300); w.mood('hedge', 'happy'); } else await w.wait(home ? 210 : 300); } await Promise.all(all); w.money(-n * cost, { x: 50, y: 40 }, `to make ${n} teddies`); await w.wait(1000);
        }, () => { G.live.mood(c.stage.querySelector('[data-a="hedge"]'), 'happy');
          c.lines([{ t: `{q:${n}|teddies sold}` }, { t: `{r:${gbp(n * p)}|money from customers}` }, { t: `{v:−${gbp(n * cost)}|cost to make them}` }, { t: `{g:${gbp(prof)}|left to pay her other costs}`, c: 'good', s: 'coin' }], () => { G.setFb(c, 'yes', home ? 'Lots of customers, and a **small** amount from each.' : 'Fewer customers, but a **bigger** amount from each.'); c.main('Finish', () => c.solved(c.v.g)); }); }); }
    },
    line: 'A **market map** shows where rivals are. A gap is only useful if **customers want it** and it can make a **profit**.',
    bye: k => 'It isn’t empty any more!',
    end: (k, m) => { m.gap = k; },
    after: m => m.gap === 'gift' ? 'A grandad bought one for himself. He says it’s for “a friend”.' : 'A toddler threw my teddy in a puddle. It washed perfectly. I cried a little.'
  });
})();
