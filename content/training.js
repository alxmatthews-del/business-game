/* Exam training: how each kind of question works, then practice on one kind at a time.
   Opened from the topic map. Play never picks it. Every business here is invented. */
(function () {
  const G = window.G, K = G.K, P = K.P, C = G.C, gbp = G.gbp, one = C.one;
  const cat = (say, o) => [P('cat', Object.assign({ h: 88, say }, o))];

  /* ---------- three invented businesses to practise on ---------- */
  const STORY = {
    paws: 'Paws Up is a mobile dog groomer in Derby. Leon works alone, from a nine-year-old van. He charges £30 a visit. Most of his customers are older people who don’t drive. They wait three weeks for a visit.<br><br>Last month, the van broke down twice. Each time, he had to cancel six visits. He has £5,000 of savings.<br><br>A rival, Clip Joint, charges £22. But people must bring their dogs to its salon.',
    bright: 'Brightside makes mugs in Stoke. Its eight potters make each one by hand. Sana sells them to gift shops for £14 each. A mug costs £5 to make. Brightside sells 1,500 a month, but it could make 2,000.<br><br>Sales have been flat for two years. It has £30,000 of retained profit.<br><br>Last month, 200 orders came from Germany, without any adverts. And a supermarket now sells a similar mug for £4.',
    shoes: 'Squeaky Soles cleans and repairs trainers in Leeds. Amara charges £12 a pair. Products and a bag cost her £4 a pair, so each one leaves £8. Her fixed costs are £640 a month. She cleans 110 pairs a month.<br><br>A big shoe shop in the city centre now cleans trainers for £9 a pair, but it takes 7 days. Amara is done in 1 day. Many of her customers are students without much money.'
  };
  G.STORY = STORY;
  const readPaws = [
    K.read([P('van', { h: 50 }), P('mole', 'Leon', { h: 78 })], 'Paws Up is invented. Find 5 **details**.', ['Paws Up is a mobile dog groomer in Derby. Leon ', ['works alone, from a nine-year-old van', 'Leon works alone, in a nine-year-old van', 'One worker and an old van. What could go wrong?'], '. He charges ', ['£30 a visit', 'He charges £30 a visit', 'A number you can compare.'], '. Most customers are ', ['older people who don’t drive', 'Most customers are older people who don’t drive', 'A **customer type**. So why do they choose him?'], '. They ', ['wait three weeks', 'There’s a three-week waiting list', 'More people want him than he can reach.'], '.', '\n', 'Last month, the van broke down twice. Each time, he had to ', ['cancel six visits', 'Each breakdown means cancelling six visits', 'Six lots of £30 is £180 lost.'], '.'], { paper: 1, title: 'Paws Up' }),
    K.read([P('shop', 'Clip Joint', { h: 58 }), P('mole', { h: 76, m: 'shock' })], 'Now the rest. Find 3 **details**.', ['Leon has ', ['£5,000 of savings', 'He has £5,000 of savings', 'Money he could use to grow.'], '. His ', ['favourite dog is called Biscuit', 0, 'Sweet, but it won’t help an answer.'], '.', '\n', 'A rival, ', ['Clip Joint, charges £22', 'A rival, Clip Joint, charges £22', 'A **competitor**, and £8 cheaper.'], '. But people ', ['must bring their dogs to its salon', 'At Clip Joint, people must bring their dogs to the salon', 'So who couldn’t use it?'], '.'], { paper: 1, title: 'A rival' })];
  const readBright = [
    K.read([P('cup', { h: 48 }), P('hedge', 'Sana', { h: 78 })], 'Brightside is invented. Find 5 **details**.', ['Brightside makes mugs in Stoke. Its ', ['eight potters make each one by hand', 'Eight potters make each mug by hand', 'Not every rival can say that.'], '. Sana sells them to ', ['gift shops for £14 each', 'Gift shops pay £14 for each mug', 'A customer type **and** a price.'], '. A mug ', ['costs £5 to make', 'Each mug costs £5 to make', 'So each one leaves £9.'], '. Brightside ', ['sells 1,500 a month, but it could make 2,000', 'It sells 1,500 a month, but could make 2,000', 'Room for 500 more.'], '. Sales have been ', ['flat for two years', 'Sales have been flat for two years', 'Which part of the life cycle is that?'], '.'], { paper: 1, title: 'Brightside' }),
    K.read([P('globe', { h: 58 }), P('hedge', { h: 76, m: 'shock' })], 'Now the rest. Find 3 **details**.', ['It has ', ['£30,000 of retained profit', 'It has £30,000 of retained profit', 'Money it could use to grow.'], '. Last month, ', ['200 orders came from Germany, without any adverts', '200 orders came from Germany, with no adverts', 'People there already like the mugs.'], '. ', ['Sana drinks only hot milk', 0, 'Nice, but it won’t help an answer.'], '.', '\n', 'And ', ['a supermarket now sells a similar mug for £4', 'A supermarket sells a similar mug for £4', 'A **competitor**, and £10 cheaper.'], '.'], { paper: 1, title: 'A cheaper rival' })];
  const readShoes = K.read([P('shoe', { h: 42 }), P('rabbit', 'Amara', { h: 78 })], 'Squeaky Soles is invented. Find 4 **details**.', ['Squeaky Soles cleans trainers in Leeds. Amara charges ', ['£12 a pair, and each one leaves £8', 'She charges £12 a pair. Each one leaves £8', 'That £8 helps to pay her fixed costs.'], '. She cleans ', ['110 pairs a month', 'She cleans 110 pairs a month', 'You can say if this goes up or down.'], '.', '\n', 'A big shoe shop now charges ', ['£9 a pair, but it takes 7 days. Amara is done in 1 day', 'The big shop charges £9 and takes 7 days. Amara takes 1 day', 'Cheaper, but slower.'], '. Many of her customers are ', ['students without much money', 'Many customers are students without much money', 'What matters most to **them**?'], '.'], { paper: 1, title: 'Squeaky Soles' });

  /* ---------- small games ---------- */
  const COUNTS = {
    'Paws Up': ['The question says: “…the impact on Paws Up of its **van breaking down**.”', [['£30 a visit', 'y', 'A **number** from the text.'], ['Clip Joint charges £22', 'y', 'A **competitor**, with a number.'], ['older people who don’t drive', 'y', 'A **customer type**.'], ['a three-week waiting list', 'y', 'A **detail** only this business has.'], ['“Paws Up”', 'n', 'That’s just the business’s **name**.'], ['“Leon”', 'n', 'That’s just the owner’s **name**.'], ['“the van breaking down”', 'n', 'Those words are already in the **question**.'], ['“customers”', 'n', 'Every business has those. **Which** customers?']]],
    Brightside: ['The question says: “…the impact on Brightside of a new **cheaper mug**.”', [['each one made by hand', 'y', 'A **product detail**.'], ['gift shops', 'y', 'A **customer type**.'], ['the supermarket’s £4 price', 'y', 'A **competitor**, with a number.'], ['flat sales for two years', 'y', 'A **problem** from the text.'], ['“Brightside”', 'n', 'That’s just the business’s **name**.'], ['“Sana”', 'n', 'That’s just the owner’s **name**.'], ['“a cheaper mug”', 'n', 'Those words are already in the **question**.'], ['“a good product”', 'n', 'That could be anyone’s. **What** is good about it?']]]
  };
  const USED = [
    ['Paws Up charges £30 a visit. Clip Joint charges £22.', 'Clip Joint is £8 cheaper. **As a result**, some of Leon’s customers may switch.', 'paws', 'van'],
    ['There’s a three-week waiting list.', 'People wait three weeks. **Therefore**, a second van would be busy from its first day.', 'paws', 'van'],
    ['Eight potters make each mug by hand.', 'Each mug is made by hand. **As a result**, people buying a gift will pay £14 for it.', 'bright', 'cup'],
    ['Last month, 200 orders came from Germany.', '200 orders came from Germany. **Therefore**, Brightside already knows people there like its mugs.', 'bright', 'cup']];
  const CONN = [
    ['The rent goes up. ___, the business has less cash.', 'As a result', 'This is because', 'It says what happens **next**.', 'The rent rise is the cause. What comes after it is a **result**.'],
    ['Customers trust the brand. ___ they’ve bought from it before.', 'This is because', 'As a result', 'It says **why** they trust it.', 'Buying before came **first**. So it’s the reason, not the result.'],
    ['It has no cash for stock. ___, it has nothing to sell.', 'Consequently', 'This is because', 'It says what happens **next**.', 'Having nothing to sell is what it **causes**.'],
    ['The advert was seen by thousands. ___ it was shared online.', 'This is because', 'Therefore', 'It says **why** so many saw it.', 'The sharing came **first**. So it’s the reason.'],
    ['It cuts its price. ___ more people buying from it.', 'This leads to', 'This is because', 'It says what happens **next**.', 'More buyers are the **result** of the lower price.'],
    ['Good workers leave. ___, service gets slower.', 'Thus', 'This is because', 'It says what happens **next**.', 'Slower service is what it **causes**.']];
  const WAY = [
    ['one way a business could promote a product', 'how', '“Way” means say **how** it’s done.'], ['one method of market research', 'how', '“Method” means say **how** it works.'], ['one way to extend a product’s life cycle', 'how', '“Way” means say **how** it’s done.'], ['one method a business could use to grow', 'how', '“Method” means say **how** it works.'],
    ['one benefit of a bank loan', 'does', '“Benefit” means say what good it **causes**.'], ['one drawback of a franchise', 'does', '“Drawback” means say what harm it **causes**.'], ['one impact of inflation on a business', 'does', '“Impact” means say what it **causes**.'], ['one benefit of selling online', 'does', '“Benefit” means say what good it **causes**.']];
  const WORDS = [['Explain', 'a', 'Usually Section A, with no story.'], ['Discuss', 'a', 'Usually Section A, with no story.'], ['State', 'bc', 'It needs the case study: B or C.'], ['Outline', 'bc', 'It needs the case study: B or C.'], ['Analyse', 'bc', 'It needs the case study: B or C.'], ['Justify', 'bc', 'It needs the case study: B or C.'], ['Evaluate', 'c', 'It only ever comes in Section C.']];
  const OPEN = [
    ['Explain one benefit to a business of low prices.', 'More people can afford its products.', 'One benefit to a business of low prices is that…', 'Low prices are good, and also bad.'],
    ['Explain one drawback of being a sole trader.', 'The owner has unlimited liability.', 'One drawback of being a sole trader is…', 'There are lots of drawbacks.'],
    ['Explain one impact of a new rival.', 'The business may lose some customers.', 'One impact of a new rival on a business is…', 'Rivals are other businesses.']];
  /* only topics that are switched on */
  const on = id => { const k = G.skills[id.replace(/-[bc]$/, '')]; return !k || !G.S || G.S.mock[k.topic] !== false; };
  const pool = cmd => Object.keys(G.bank).filter(id => G.bank[id].cmd === cmd && !/^x/.test(id) && on(id));
  const any = (cmd, half) => (r, cur) => { const all = G.rng((cur && cur.q && cur.q[0].seed) || 5).shuffle(pool(cmd)); return K.answer(all[half ? 1 : 0] || all[0] || 'needs-' + cmd.toLowerCase(), cat(null)); };
  const twoDp = r => { let a, b, x; do { a = r.int(23, 97) * 10; b = a + r.int(2, 21) * 10; x = (b - a) / a * 100; } while (Math.abs(x * 100 - Math.round(x * 100)) < .02 || Math.floor(x * 1000) % 10 > 4 || Math.floor(x * 1000) % 10 < 1); return { a, b, x, two: Math.floor(x * 100 + 1e-7) / 100 }; };

  const ask = (id, pic, story, o) => ({ name: G.bank[id].cmd + ' practice', make: () => K.answer(id, pic, Object.assign({ story: STORY[story] }, o)) });
  const van = [P('van', { h: 48 }), P('mole', { h: 76 })], mug = [P('cup', { h: 46 }), P('hedge', { h: 76 })];
  const done = line => ({ at: () => 0, up: 'One more exam skill, ready for the real thing.', line });
  const T = (id, title, menu, steps, ways, line) => ({ id, label: 'Exam training', title, menu, training: 1, invented: 1, steps, ways, pay: done(line) });
  const intro = (pic, say) => K.talk(pic, say, { ph: 'problem' });
  const longWay = (ids, cmd) => cmd === 'Analyse'
    ? K.way(ids, [[P('dice', { h: 48 }), P('note', { h: 54 })], 'Line up some dominoes. Write a **detail** from the story on each one.'], [[P('dice', { h: 48 })], 'Push the first. **As a result**, the next one falls. Three falls make one paragraph. Then line up a second row.'])
    : K.way(ids, [[P('scales', { h: 60 }), P('you')], 'Should a friend get a puppy? You’d say: “Yes, get one. It’s good company.” That’s paragraph 1.'], [[P('scales', { h: 60 }), P('cat')], '“**However**, it needs walking.” That’s 2. “Overall, yes. **This depends on** you being home.” That’s 3.']);

  G.topic({
    id: 'exam', name: 'Exam training', hidden: 1,
    words: { 'case study': 'A short story about a business that your answers must use.', 'answer space': 'The line on the exam paper where your final answer goes.', 'working': 'The steps of your sum, written down.' },
    skills: {
      'x-section': { name: 'Which section is it in?', make: r => K.sort('Where does each command word come?', [['a', 'Section A', 'usually no story', 'note'], ['bc', 'B and C', 'uses the story', 'shop'], ['c', 'Only C', 'uses the story', 'scales']], r.shuffle([WORDS[r.int(0, 1)], WORDS[6]].concat(r.sample(WORDS.slice(2, 6), 3))), 'Evaluate is the only one that never comes in Section B.', 'They all sound alike at first.') },
      'x-conn': { name: 'Pick the connective', make: r => { const q = r.pick(CONN); return K.mc([P('dice', { h: 50 })], q[0].replace('___', '**…**'), q[1], [[q[2], 'Both are good connectives.', q[4]], ['Also', 'It joins sentences together.', '“Also” starts a **new** point. It doesn’t link to the last one.']], q[3]); } },
      'x-counts': { name: 'Counts or doesn’t count', make: r => { const k = r.pick(Object.keys(COUNTS)), q = COUNTS[k]; return K.sort(q[0] + ' Would these count?', [['y', 'Counts', 'a real detail', 'heart'], ['n', 'Doesn’t count', 'anyone could say it', 'cloud']], r.shuffle(r.sample(q[1].slice(0, 4), 3).concat(r.sample(q[1].slice(4), 3))), 'Numbers, rivals, products, places, customer types and problems count. Names don’t.', 'Names feel like details, because they come from the story.'); } },
      'x-used': { name: 'Copied or used?', make: r => { const q = r.pick(USED); return K.mc([P(q[3], { h: 50 })], 'Which one **uses** the case study to make a point?', q[1], [[q[0], 'Every word of it is true.', 'It only **copies** the story. Say what it leads to.'], ['Having a rival is bad for any business.', 'It is a real point.', 'It doesn’t have a detail from the story at all.']], 'It takes a detail, then says what it **leads to**.'); } },
      'x-dp': { name: 'Write it to 2 decimal places', make: r => { const q = twoDp(r), full = String(q.x).slice(0, 8), d1 = Math.floor(q.x * 10) / 10; return K.mc([P('note', { h: 56 })], `Give your answer to **2 decimal places**. The calculator says ${full}. What goes in the [[answer space]]?`, `${q.two.toFixed(2)}%`, [[`${Math.round(q.x)}%`, 'Whole numbers look neat.', 'It asked for **two** numbers after the point.'], [`${d1.toFixed(1)}%`, 'You kept a decimal.', 'That’s only **one** number after the point. Keep two.'], [`£${q.two.toFixed(2)}`, 'Most answers are in pounds.', 'This is a percentage. The unit is **%**.']], 'Two numbers after the point, and the right unit.', { two: 1, kick: 'Percentage change' }); } },
      'x-dpcalc': { name: 'Calculate to 2 decimal places', make: r => { const q = twoDp(r), d = [{ k: 'r', v: gbp(q.a), n: q.a, t: 'sales last year' }, { k: 'r', v: gbp(q.b), n: q.b, t: 'sales this year' }].map(z => Object.assign(z, { why: 'From the question.' })), up = q.b - q.a, U = `{c:${gbp(up)}|change}`;
        return { type: 'calc', kick: 'Exam style. [[Calculate]] (2 marks)', pic: [P('chart', { h: 50 })], why: 'Sales went up. By what **percentage**? Give your answer to 2 decimal places.', data: d, ask: 'Find the **percentage change**, to 2 decimal places.', unit: '%', ans: q.two, tol: .0051, first: `Start with the change: ${gbp(q.b)} − ${gbp(q.a)}.`, end: `${q.two.toFixed(2)}%. For every £100 of sales last year, there’s about ${gbp(q.two)} more this year.`,
          help: [{ ask: 'First, how much did sales **change**?', sum: `${one(d[1])} − ${one(d[0])}`, unit: '£', ans: up, hint: `${gbp(q.b)} take away ${gbp(q.a)}.`, done: `${one(d[1])} − ${one(d[0])} = ${U}`, say: 'That’s how much more came in.' }, { ask: 'Compare it with **last year**, then × 100. Keep 2 decimal places.', sum: `${U} ÷ ${one(d[0])} × 100`, unit: '%', ans: q.two, tol: .0051, hint: `The calculator says ${String(q.x).slice(0, 7)}. Keep two numbers after the point.`, done: `${U} ÷ ${one(d[0])} × 100 = {i:${q.two.toFixed(2)}%|percentage change}`, say: 'Show both lines on your paper. Your working can earn a mark by itself.' }],
          mistakes: [{ v: up / q.b * 100, did: `You divided by ${gbp(q.b)}, this year’s sales.`, why: 'It’s the newest number.', fix: `Always compare with the **old** number: ${gbp(q.a)}.` }, { v: up, did: `You found the change: ${gbp(up)}. Good first step.`, why: 'It feels like the answer.', fix: `Turn it into a percentage: ${gbp(up)} ÷ ${gbp(q.a)} × 100.` }, { v: up / q.a, did: `You did ${gbp(up)} ÷ ${gbp(q.a)}. Nearly there!`, why: 'The calculator shows a small decimal.', fix: 'Multiply by 100 to make it a percentage.' }, { v: q.b / q.a * 100, did: `You did ${gbp(q.b)} ÷ ${gbp(q.a)}.`, why: 'Both numbers are in the question.', fix: `First find the change: ${gbp(q.b)} − ${gbp(q.a)}.` }] }; } },
      'x-unit': { name: 'Pick the unit', make: r => { const q = r.pick([['**break-even** for a stall that sells umbrellas', 'umbrellas', ['£', '%'], 'Break-even units counts **how many** to sell.'], ['the **interest** on a loan, as a percentage', '%', ['£', 'umbrellas'], 'It asks for a **percentage**.'], ['the **profit** for one day', '£', ['%', 'umbrellas'], 'Profit is an amount of **money**.'], ['**break-even revenue**', '£', ['%', 'umbrellas'], 'Revenue is an amount of **money**.'], ['the **margin of safety** for a stall that sells umbrellas', 'umbrellas', ['£', '%'], 'It counts **spare sales**.']]); return K.mc([P('note', { h: 56 })], `You worked out ${q[0]}. Which **unit** goes with your answer?`, q[1], q[2].map(u => [u, 'It’s a unit you use a lot.', q[3]]), q[3], { two: 1 }); } },
      'x-way': { name: 'Way or benefit?', make: r => K.sort('“Explain…” What does each question want?', [['how', 'HOW it works', 'way, method', 'wheel'], ['does', 'What it CAUSES', 'benefit, drawback, impact', 'dice']], r.shuffle(r.sample(WAY.slice(0, 4), 3).concat(r.sample(WAY.slice(4), 3))), 'Way or method: how it works. Benefit, drawback or impact: what it causes.', 'They all start with “Explain one…”.') },
      'x-open': { name: 'Start with the point', make: r => { const q = r.pick(OPEN); return K.mc([P('clock', { h: 74 })], `“${q[0]}” Which is the best **first line**?`, q[1], [[q[2], 'It feels polite to start that way.', 'That copies out the **question**. It takes time and earns nothing.'], [q[3], 'It is about the topic.', 'It doesn’t answer the question yet. Start with **one clear point**.']], 'Straight to the point. That’s your first mark.'); } },
      'x-also': { name: 'One point or two?', make: r => { const q = r.pick(['needs-explain', 'cash-explain', 'loc-explain', 'grow-explain'].map(i => G.bank[i])), pl = G.plainAnswer; return K.mc([P('duck', { h: 80 })], `Pip wrote: “${pl(q.paras[0][0])}” What should come **next**?`, pl(q.paras[0][1]), [[q.trap[0], 'It’s true, and it answers the question.', '“Also” starts a **second** point. Explain wants one point, linked twice.'], ['In conclusion, that is one reason.', 'It sounds like an ending.', 'A 3-mark answer doesn’t need a conclusion. Add a **linked step**.']], 'It links straight to the point. That’s one linked step.'); } },
      'x1-state': ask('x1-state', van, 'paws'), 'x1-outline': ask('x1-outline', van, 'paws'), 'x1-analyse': ask('x1-analyse', van, 'paws'), 'x1-justify': ask('x1-justify', van, 'paws'), 'x1-evaluate': ask('x1-evaluate', van, 'paws'),
      'x2-state': ask('x2-state', mug, 'bright'), 'x2-outline': ask('x2-outline', mug, 'bright'), 'x2-analyse': ask('x2-analyse', mug, 'bright'), 'x2-justify': ask('x2-justify', mug, 'bright'), 'x2-evaluate': ask('x2-evaluate', mug, 'bright'),
      'x3-justify': ask('t1-justify-b', [P('shoe', { h: 42 }), P('rabbit', { h: 78 })], 'shoes'),
      'x-discuss': { name: 'Discuss: two ideas joined', make: () => K.answer('x-discuss', [P('gamp', { h: 66, o: { badge: 1 } }), P('tag', { h: 40 })]) }
    },
    rounds: [],
    caseStudy: { id: 'exam', name: 'Exam training', nights: [
      T('x-papers', 'How the papers work', 'How the papers work', [
        intro(cat('Know the map first.'), 'There are two papers. Each has **90 marks** and lasts **105 minutes**. They’re built the same way.'),
        K.tap([P('note', { h: 62 })], 'Tap each section.', [['Section A', 'note', 'Usually no [[case study]]. [[Explain]], [[Calculate]] and [[Discuss]]. You can use your own examples.'], ['Section B', 'shop', 'One case study. [[State]], [[Outline]], [[Analyse]] and [[Justify]]. Use the story in **every** answer.'], ['Section C', 'scales', 'A **different** case study. The same types as B, plus [[Evaluate]], which only comes here.']]),
        { type: 'slide', say: '105 minutes for 90 marks. So spend about **1 minute a mark**. Drag to see.', label: 'This question is worth', min: 0, max: 5, start: 0, need: v => v >= 5, val: v => `{q:${[1, 2, 3, 6, 9, 12][v]} mark${v ? 's' : ''}|one question}`, show: v => ({ pic: [P('clock', { h: 84 })], sum: `{q:${[1, 2, 3, 6, 9, 12][v]} minute${v ? 's' : ''}|to spend on it}`, say: v >= 5 ? 'That leaves 15 minutes to read, and to check your answers.' : '' }) },
        K.talk([P('note', { h: 56 }), P('coins')], '[[Calculate]] questions can come in **any** section. There are **4** on every paper, worth 2 marks each.'),
        ...K.ask('x-section', 't1-time')],
        [K.way('x-section', [[P('note', { h: 58 })], 'A is like a quiz. No story, just what you know.'], [[P('shop', { h: 58 }), P('scales', { h: 56 })], 'B and C are like solving a case. Each has a new story. Only C ends with the giant one: **Evaluate**.'])],
        '90 marks in 105 minutes: about **1 minute a mark**, then check.'),

      T('x-links', 'Linked steps', 'Linked steps: because, as a result', [
        intro([P('dice', { h: 52 }), P('cat', { h: 84 })], 'Your most useful exam tool is a **[[connective]]**. Each one adds a **[[linked step]]**, and steps earn marks.'),
        K.tap([P('chat', { h: 54 })], 'There are two kinds. Tap them.', [['Says WHY', 'lens', '**Because**. It gives the reason. “Sales fell **because** a rival opened.”'], ['Says WHAT NEXT', 'dice', '**As a result, therefore, consequently, thus, leading to**. Each one says what happens next.']]),
        K.try('x-conn'),
        Object.assign(K.chain('Explain', 3, 'what happens when a shop runs out of stock.', [P('crate', { h: 54 }), P('shop', { h: 56 })], [
          ['Point', 'start here', 'Point made.', 'The shop has empty shelves.', 'Clear and short.', 'Shops sell all sorts of things.', 'True, but it isn’t about running out of stock.'],
          ['As a result', 'step 1', '1 linked step.', 'customers leave without buying.', 'It follows straight on.', 'the shop has a blue door.', 'Do empty shelves **cause** that?'],
          ['This leads to', 'step 2', '2 linked steps.', 'less money coming in.', 'No sales, no money.', 'more people reading books.', 'What happens when nobody **buys**?'],
          ['Therefore', 'step 3', '3 linked steps!', 'the shop can’t pay its rent.', 'That’s a whole paragraph.', 'the shop is near a park.', 'Less money came in. So what can’t it do?']], null, { ph: 'play', yes: 'One point, three linked steps. That’s how a 6-mark paragraph is built.' })),
        ...K.ask('x-also'), { ph: 'prove', make: any('Explain') }],
        [K.way('x-conn x-also', [[P('dice', { h: 50 })], 'Think of dominoes. “**As a result**” is the next one falling. “**Because**” is the finger that pushed it.'], [[P('dice', { h: 50 }), P('cat', { m: 'sly' })], '“Also” is a new set of dominoes on another table. It doesn’t knock anything over.'])],
        'Because, therefore, consequently, thus, as a result, leading to: **one connective, one linked step**.'),

      T('x-story', 'Using the case study', 'Using the case study: what counts', [
        intro([P('note', { h: 58 }), P('cat', { h: 84 })], 'In Sections B and C, **every** answer must use the case study. But only some words from it count.'),
        readPaws[0],
        K.tap([P('lens', { h: 58 })], 'Good evidence is a **detail**. Tap each kind.', [['A number', 'tag', '“£30 a visit.”'], ['A rival', 'fox', '“Clip Joint charges £22.”'], ['A customer', 'crowd', '“Older people who don’t drive.”'], ['A problem', 'van', '“He had to cancel six visits.”']]),
        ...K.ask('x-counts'),
        K.versus([P('van', { h: 48 })], 'Copied, or used?', 'Leon works alone. He charges £30 a visit. The van broke down.', 'Leon works alone. As a result, when the van breaks down, nobody else can do his six visits.', 'Leon **works alone**. As a result, when the van breaks down, nobody else can do his **six visits**.', 'The first only **copies** the story. The second uses the details to prove a point.'),
        ...K.ask('x-used')],
        [K.way('x-counts x-used', [[P('chat', { h: 54 })], 'A friend says: “I’ve met Leon.” So what? You’ve learned nothing about his business.'], [[P('van', { h: 48 }), P('chat', { h: 54 })], '“He works alone, so if he’s ill, nobody earns.” **Now** the detail is doing a job.'])],
        'A name doesn’t count. A **detail** does, if you say what it leads to.'),

      T('x-calc', 'Calculate', 'Working, units and 2 decimal places', [
        intro([P('coins'), P('cat', { h: 84 })], '[[Calculate]] is worth **2 marks**. There are 4 on every paper: about 1 mark in every 10.'),
        K.tap([P('note', { h: 58 })], 'What earns the marks? Tap each one.', [['The formula', 'cloud', '**No marks** for writing it out. Just know it by heart.'], ['Your working', 'note', 'Always show your [[working]]. It can earn **1 mark**, even if your answer is wrong.'], ['The final answer', 'flag', 'Write it clearly in the **[[answer space]]**. If it isn’t clear, it can score nothing.']]),
        K.talk([P('note', { h: 58 })], 'Not a whole number? The question will ask for **2 decimal places**. Write the first two numbers after the point.'),
        K.try('x-dp'), K.try('x-dpcalc', { guided: 1 }),
        ...K.ask('x-unit', 'x-dpcalc'), { ph: 'prove', q: 'x-dp' }, { ph: 'prove', q: 'be-exam', or: ['profit-exam', 'interest-exam'] }],
        [K.way('x-dp x-dpcalc x-unit', [[P('receipt', { h: 56 })], 'Think of a price: £3.47. Two numbers after the point. Never £3.4, and never £3.4712.'], [[P('note', { h: 56 })], 'Do the same with every answer: **14.23%**. Two numbers, then the unit.'])],
        'Show your **working**. Write the answer in the answer space, with its **unit**.'),

      T('x-short', 'State and Outline', 'State and Outline: Paws Up', [
        intro([P('tag', { h: 44 }), P('cat', { h: 84 })], '**[[State]]** is worth 1 mark. **[[Outline]]** is worth 2. Both need a detail from the case study.'),
        ...readPaws,
        Object.assign({ type: 'weak' }, G.bank['x1-state'], { got: '0 out of 1', now: '1 out of 1', weak: 'It’s convenient.', pic: van, opts: [['Add who it suits, from the story'], ['Write a longer sentence', 'State only needs **one** short line. It’s missing something else.'], ['Add the name “Paws Up”', 'A **name** doesn’t count as a case study detail.']], fixed: G.bank['x1-state'].paras[0][0], yes: 'Still one short line. But now it’s about **these** customers.' }),
        ...K.ask('x1-state'),
        Object.assign({ type: 'model', pic: van }, G.bank['x1-outline']),
        ...K.ask('x1-outline')],
        [K.way('x1-state x1-outline', [[P('note', { h: 56 })], 'State is a label on a box: short, and it says exactly what’s inside.'], [[P('note', { h: 56 }), P('dice', { h: 46 })], 'Outline is a label plus **one** domino: “As a result…”. Three jobs: point, connective, detail.'])],
        '**State**: a point with a detail. **Outline**: a point, a connective and a detail.'),
      T('x-short2', 'State and Outline again', 'State and Outline: Brightside', [
        intro(mug, 'A new business: **Brightside**. It’s like Paper 2. Remember: every answer needs a **detail**.'), ...readBright, ...K.ask('x2-state', 'x-used', 'x2-outline')],
        [K.way('x2-state x2-outline', [[P('lens', { h: 58 })], 'Read the question. Then hunt through the story for the one detail that proves it.'], [[P('cup', { h: 46 }), P('dice', { h: 46 })], 'State: stop there. Outline: add “**As a result…**” and say what it leads to.'])],
        'Ask yourself: could this be about **any** business? If so, add a detail.'),

      T('x-explain', 'Explain', 'How to do it', [
        intro(cat('Section A’s favourite.'), '**[[Explain]]** is worth **3 marks**. About 3 sentences. One point, then two linked steps. That’s all.'),
        Object.assign({ type: 'model', pic: [P('bank', { h: 56 })] }, { cmd: 'Explain', marks: 3, q: 'one benefit to an owner of using a bank loan.', paras: [['The owner keeps full control.', '^This is because^ the bank doesn’t own any part of the business.', '^As a result^, once the interest is paid, all the profit belongs to the owner.']] }),
        Object.assign({ type: 'weak', pic: [P('duck', 'Pip', { h: 80 })] }, G.bank['place-explain'], { got: '1 out of 3', now: '3 out of 3', weak: 'It can sell to people all over the country. It also saves money on rent. Or it could stay open all night.', opts: [['Keep one point, and link it twice'], ['Add a fourth benefit', 'It has too many already. Explain wants **one**.'], ['Copy the question first', 'That takes time and earns **nothing**.']], fixed: G.bank['place-explain'].paras[0].join(' '), yes: 'One point, two linked steps, three marks.' }),
        ...K.ask('x-also'), { ph: 'prove', make: any('Explain') }, ...K.ask('x-open')],
        [K.way('x-also x-open x-way', [[P('duck', 'Pip', { h: 80 })], 'Pip tells you three pieces of news, all at once. You remember none of them.'], [[P('duck', { h: 80 }), P('dice', { h: 46 })], 'Tell me **one** thing. Say why. Say what happened next. That’s Explain.'])],
        '**Explain**: one point, two linked steps, about 3 sentences.'),
      T('x-explain2', 'Explain practice', 'Two Explain questions', [
        intro(cat('Two for you.'), 'Two **[[Explain]]** questions, from topics on your mock. They change each time you play.'), { ph: 'prove', make: any('Explain') }, K.tipFor('Explain', '', 1), { ph: 'prove', make: any('Explain', 1) }, ...K.ask('x-way')],
        [K.way('x-way', [[P('wheel', { h: 54 })], '“How does a bike work?” You push the pedals, and the wheel turns. That’s a **way** answer.'], [[P('wheel', { h: 54 }), P('you')], '“What good is a bike?” You get to school faster. That’s a **benefit** answer. Same bike, different question.'])],
        'Point first. No “also”. No “or”. Then **because**, then **as a result**.'),

      T('x-discuss1', 'Discuss', 'How to do it', [
        intro(cat('A 6-marker.'), '**[[Discuss]]** is worth **6 marks**. Two paragraphs, with a line between them. **Three linked steps in each.**'),
        K.tap([P('note', { h: 56 })], 'Three more things to know.', [['Links', 'dice', 'With no linked steps, the most you can get is **3 marks**.'], ['Key term', 'lens', 'Make about **three** points that show you know the key term. Keep using it.'], ['Impact', 'scales', '“Discuss the impact”: one good and one bad is best. Two good or two bad is allowed.']]),
        Object.assign({ type: 'model', pic: [P('tag', { h: 40 }), P('crowd', { h: 46 })] }, G.bank['price-discuss']),
        Object.assign({ type: 'weak', pic: [P('duck', 'Pip', { h: 78 })] }, G.bank['web-discuss'], { got: '2 out of 6', now: 'a full paragraph', weak: 'Social media is cheap. It’s popular. Lots of people use it. It’s quick.', say: 'Four points, but only 2 marks. **Why?**', opts: [['There are no linked steps'], ['It needs more points', 'It has four already. Two is enough, if they’re **linked**.'], ['It needs a conclusion', 'Discuss doesn’t need a final decision. Look at how the sentences **join up**.']], fixed: G.bank['web-discuss'].paras[0].join(' '), yes: 'One point with three linked steps. Do that twice for the top marks.' }),
        { ph: 'prove', make: any('Discuss') }],
        [K.way('x-discuss', [[P('dice', { h: 48 })], 'Discuss is two rows of dominoes, with a gap between. Four dominoes in each row: a point, then three steps.'], [[P('dice', { h: 48 }), P('cat')], 'Lots of dominoes scattered on the floor knock nothing over. That’s a list of points with no **links**.'])],
        '**Discuss**: two paragraphs, three linked steps in each, and keep using the key term.'),
      T('x-discuss2', 'Discuss: two ideas joined', 'When it joins two ideas', [
        intro([P('gamp', { h: 66, o: { badge: 1 } }), P('tag', { h: 40 })], 'Some questions join **two** ideas, like branding **and** adding value. Show you know both, and how they **connect**.'),
        K.tap([P('chat', { h: 54 })], 'Say what each one is. Then join them.', [['Branding', 'gamp', 'A name, logo or look that people know.'], ['Added value', 'tag', 'When customers pay more than it cost to make.'], ['The join', 'dice', 'People trust the brand. **As a result**, they’ll pay more. That’s added value.']]),
        ...K.ask('x-discuss'), K.talk(cat('Try another?'), 'Next, a **[[Discuss]]** from any topic that’s on your mock. Two paragraphs. Three linked steps each.', { ph: 'prove' }), { ph: 'prove', make: any('Discuss', 1) }],
        [K.way('x-discuss', [[P('gamp', { h: 66, o: { badge: 1 } })], 'Two plain umbrellas, both the same. One has a badge that everybody loves.'], [[P('gamp', { h: 66, o: { badge: 1 } }), P('tag', { h: 40 })], 'People pay more for the badge. The badge is **branding**. The extra money is **added value**.'])],
        'Two ideas in one question? Explain **both**, then show how one leads to the other.'),

      T('x-analyse1', 'Analyse', 'How to do it: Paws Up', [
        intro(cat('Story time.'), '**[[Analyse]]** is worth **6 marks**. Two points about the business, one paragraph each. **Never** more than two.'),
        ...readPaws,
        K.talk([P('note', { h: 56 }), P('dice', { h: 46 })], 'About 3 linked steps in each, and **at least 4 details** from the story. Without any details, the most you can get is 3.'),
        Object.assign({ type: 'weak', pic: van }, G.bank['x1-analyse'], { got: '2 out of 6', now: 'a full paragraph', weak: 'Competitors are bad for a business. Customers might leave. Sales might go down.', opts: [['Add details from the story'], ['Add a third point', 'Never more than **two**. Make each one deeper.'], ['Add a final decision', 'Analyse doesn’t need one. That’s for Justify and Evaluate.']], fixed: G.bank['x1-analyse'].paras[0].join(' '), yes: 'The same idea, but now it’s full of **details**, and every step links to the last.' }),
        ...K.ask('x1-analyse')],
        [longWay('x1-analyse', 'Analyse')], '**Analyse**: two points, at least 5 linked steps, at least 4 case study details.'),
      T('x-analyse2', 'Analyse practice', 'Practice: Brightside', [intro(mug, 'An **[[Analyse]]** question about **Brightside**. First, collect your details.'), ...readBright, ...K.ask('x2-analyse')],
        [longWay('x2-analyse', 'Analyse')], 'Two points. In each one: a detail, then **as a result**, then **therefore**, then **consequently**.'),

      T('x-justify1', 'Justify', 'How to do it: Paws Up', [
        intro(cat('Pick a side.'), '**[[Justify]]** is worth **9 marks**. Take about 10 minutes, and roughly one side of paper. You get two options. **Choose one.**'),
        ...readPaws,
        K.tap([P('scales', { h: 58 })], 'Three paragraphs, all about the option you **chose**.', [['1. Advantages', 'heart', 'Say which option you’d pick. Then give its advantages.'], ['2. However', 'cloud', 'Start with “**However**”. Then give the drawbacks of the **same** option.'], ['3. Decide', 'flag', 'The most important reason, and why it matters to **this** business. Then “**This depends on**…”.']]),
        Object.assign({ type: 'weak', pic: van }, G.bank['x1-justify'], { say: 'This is the **ending** of an answer. What would fix it?', got: 'it only repeats', now: 'something new', weak: 'In conclusion, Leon should choose the second van because it has good advantages, as I said above.', opts: [['Give one new, key reason'], ['Write about the other option', 'All three paragraphs are about the option you **chose**.'], ['List every advantage again', 'Repeating earns **nothing**. Bring in something new.']], fixed: G.bank['x1-justify'].paras[2].join(' '), yes: 'One key reason, tied to **his** customers, and what it depends on.' }),
        ...K.ask('x1-justify')],
        [longWay('x1-justify')], '**Justify**: one option. Advantages. “However”, drawbacks. Then decide: “this depends on”.'),
      T('x-justify2', 'Justify practice', 'Practice: Brightside', [intro(mug, 'A **[[Justify]]** question about **Brightside**. First, collect your details.'), ...readBright, ...K.ask('x2-justify')],
        [longWay('x2-justify')], 'At least **5 linked steps** and **3 details**, and a conclusion that says something new.'),
      T('x-justify3', 'Justify practice', 'Practice: Squeaky Soles', [intro([P('shoe', { h: 42 }), P('rabbit', 'Amara', { h: 78 })], 'A **[[Justify]]** question about **Squeaky Soles**. A big rival has moved in.'), readShoes, ...K.ask('x3-justify')],
        [longWay('x3-justify')], 'Stick to **one** option, all the way through.'),

      T('x-evaluate1', 'Evaluate', 'How to do it: Paws Up', [
        intro(cat('The big one!'), '**[[Evaluate]]** is worth **12 marks**. It only comes in Section C. It has the same three paragraphs as Justify.'),
        ...readPaws,
        K.tap([P('scales', { h: 58 })], 'So what’s different?', [['More links', 'dice', '**Three linked steps** in every paragraph, even the last one.'], ['More story', 'note', 'Lots of case study details, all the way through.'], ['Ideas', 'lens', 'It marks your **understanding** too. So use business words, and say what they mean here.']]),
        Object.assign({ type: 'model', pic: van }, G.bank['x2-evaluate'], { q: 'whether Brightside, a mug maker, should cut its price to £10.' }),
        ...K.ask('x1-evaluate')],
        [longWay('x1-evaluate')], '**Evaluate**: one side, “However”, then decide. Three linked steps in **every** paragraph.'),
      T('x-evaluate2', 'Evaluate practice', 'Practice: Brightside', [intro(mug, 'An **[[Evaluate]]** question about **Brightside**. First, collect your details.'), ...readBright, ...K.ask('x2-evaluate')],
        [longWay('x2-evaluate')], 'One key reason in your conclusion. **Don’t** repeat yourself.'),

      T('x-tricks', 'Exam tricks', 'Exam tricks: way or benefit, and getting unstuck', [
        intro(cat('Easy marks!', { m: 'sly' }), 'Three tricks that save time and win marks. None of them needs any more revision.'),
        K.tap([P('chat', { h: 54 })], '“Explain one **way**” and “Explain one **benefit**” want different answers.', [['Way or method', 'wheel', 'Say **how it works**. “A focus group is where a few people talk about a product…”'], ['Benefit, drawback, impact', 'dice', 'Say what it **causes**. “The business learns what to change, so…”']]),
        ...K.ask('x-way'),
        K.talk([P('note', { h: 56 }), P('clock', { h: 70 })], 'Never copy out the question. It uses up time and earns **nothing**. Start with your point.'),
        ...K.ask('x-open'),
        K.talk([P('note', { h: 56 }), P('duck', { h: 78, m: 'sad' })], 'Stuck? **Never leave a blank.** One point and one linked step can still win marks. Two out of nine beats zero.'),
        Object.assign({ ph: 'prove' }, K.gap([P('duck', { h: 80 })], 'Pip is stuck on a Justify question. He writes: “The barn has cheaper rent. **As a result**, ___.”', ['its costs are lower', 'the end', 'I ran out of time'], 'One point and one linked step. That’s already worth marks.', ['Nearly! Say what cheaper rent **leads to**.', 'The examiner can’t give marks for that. What does cheaper rent **lead to**?']))],
        [K.way('x-way x-open', [[P('wheel', { h: 54 })], '“How does a bike work?” You push the pedals, and the wheel turns. That’s a **way** answer.'], [[P('wheel', { h: 54 }), P('you')], '“What good is a bike?” You get to school faster. That’s a **benefit** answer.'])],
        'Read the word after “one”: **way** means how, **benefit** means what it causes.')
    ] }
  });
  G.TRAIN = [
    { name: 'Start here', ids: ['x-papers', 'x-links', 'x-story', 'x-tricks'] }, { name: 'Calculate', cmd: 'Calculate', ids: ['x-calc'] }, { name: 'State and Outline', ids: ['x-short', 'x-short2'] },
    { name: 'Explain', cmd: 'Explain', ids: ['x-explain', 'x-explain2'] }, { name: 'Discuss', cmd: 'Discuss', ids: ['x-discuss1', 'x-discuss2'] }, { name: 'Analyse', cmd: 'Analyse', ids: ['x-analyse1', 'x-analyse2'] },
    { name: 'Justify', cmd: 'Justify', ids: ['x-justify1', 'x-justify2', 'x-justify3'] }, { name: 'Evaluate', cmd: 'Evaluate', ids: ['x-evaluate1', 'x-evaluate2'] }];
})();
