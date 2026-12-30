/* The invented case studies, whole. One entry for each business: its picture, headings, tables and extra facts.
   The words come from the "read" steps in the topic files, so each story is only written once.
   Loaded after every topic file and exam training. The page that shows them is js/book.js. */
(function () {
  const G = window.G, info = (skill, t) => ({ t, get: () => G.skills[skill].make(G.rng(3), {}).info });
  /* t: name   say: what it is, for under the picture   n: rounds the words come from   h: a heading for each part
     x: extra facts [heading, words]   table: from a question   art: [drawing, middle across (0-400), height, options, how far up] */
  const B = G.BOOKS = {
    c11: { t: 'Knee Patch', say: 'Knee Patch turns old jeans into school bags', n: ['case-1.1'], h: ['The idea', 'Starting up', 'The money', 'A big order'], art: ['#DCEBF7', '#C9A77A', ['jeans', 62, 104], ['jeans', 128, 96, { }, 6], ['bag', 208, 92, { jean: 1 }], ['bag', 286, 78, { col: '#6B3FA0' }], ['rabbit', 356, 118]] },
    c12: { t: 'Silver Steps', say: 'Silver Steps runs dance classes for over-60s', n: ['case-1.2'], h: ['The idea', 'Checking the idea', 'A new rival'], x: [['Prices', 'Each class costs £6. There’s free tea after class.']], table: info('c12-outline', 'Silver Steps and its rivals'), art: ['#F4E3EC', '#B98A5E', ['hall', 92, 138], ['mole', 196, 112, { m: 'happy' }], ['stilt', 256, 122], ['goose', 312, 112, { m: 'happy' }], ['cup', 368, 46]] },
    c13: { t: 'Toast Office', say: 'Toast Office is a van that sells hot toasties', n: ['case-1.3'], h: ['The van', 'The money', 'Waiting to be paid', 'A second van', 'A second way to pay'], art: ['#D6ECF5', '#9DB7AE', ['tree', 40, 118], ['van', 158, 116, { col: '#2F7DE1' }], ['cat', 272, 110, { m: 'happy' }], ['oven', 348, 74]] },
    c14: { t: 'Cat’s Cradle', say: 'Cat’s Cradle is a hotel for cats', n: ['case-1.4'], h: ['The business', 'An expensive escape', 'Two places to move to'], x: [['The price', 'Each stay costs the cat’s owner £15.']], table: info('c14-outline', 'The two places'), art: ['#F7E9D2', '#C08A56', ['bed', 64, 66], ['bed', 160, 66], ['house', 246, 116], ['goose', 312, 110], ['duck', 358, 104]] },
    c15: { t: 'Wobbly Board', say: 'Wobbly Board is a surf school by the sea', n: ['case-1.5'], h: ['The school', 'Buying the boards', 'A new law, and fewer bookings', 'Taking bookings'], art: ['#CFEAF6', '#EBD3A0', ['sun', 48, 60, 0, 92], ['boat', 118, 70, 0, 26], ['surf', 200, 138], ['surf', 246, 130], ['hedge', 306, 112], ['duck', 358, 104]] },
    t1: { t: 'Squeaky Soles', say: 'Squeaky Soles cleans and repairs trainers', n: ['t1b'], h: ['How it started', 'A new rival'], x: [['The money', 'Amara charges £12 a pair. Products cost her £4 a pair. Her fixed costs are £640 a month. Last month, she cleaned 110 pairs.']], table: info('t1-identify', 'Squeaky Soles and its rival'), art: ['#E6E0F3', '#A9B7B2', ['kiosk', 82, 138], ['rabbit', 180, 114, { m: 'happy' }], ['shoe', 258, 62], ['shoe', 338, 62, { col: '#6FC2E8' }]] },
    t2: { t: 'Squeaky Soles', say: 'Squeaky Soles cleans and repairs trainers', n: ['t1b', 't1c'], h: ['How it started', 'A new rival', 'Two ways to grow', 'Finding £3,000'], from: 2, x: [['The price', 'Amara still charges £12 a pair.']], table: info('t1-identify', 'Squeaky Soles and its rival'), art: ['#E6E0F3', '#A9B7B2', ['shop', 76, 128], ['rabbit', 172, 114], ['laptop', 254, 74], ['shoe', 342, 62]] },
    c21: { t: 'Big Crunch', say: 'Big Crunch makes crisps', n: ['case-2.1'], h: ['The business', 'A protest', 'Two ways to grow'], art: ['#F6E8C8', '#A79A8B', ['crisps', 54, 112], ['crisps', 124, 112, { col: '#1463B8' }], ['magpie', 202, 114], ['dot', 282, 108], ['placard', 346, 126, { t: 'Clean Coast' }]] },
    c22: { t: 'Wibble', say: 'Wibble makes pots of jelly', n: ['case-2.2'], h: ['The business', 'Why sales are falling', 'Amir’s plan'], art: ['#FBE1E6', '#BFA58A', ['jelly', 80, 96], ['jelly', 196, 78, { col: '#E8425F' }], ['banker', 284, 114], ['basket', 354, 74]] },
    c23: { t: 'Snug', say: 'Snug makes woolly slippers', n: ['case-2.3'], h: ['The business', 'Slippers that go wrong', 'Wool, snow and a rival', 'Two options'], x: [['Money saved', 'Snug has £20,000 in the bank.']], art: ['#DDEBE4', '#8FB08A', ['sheep', 68, 84], ['slipper', 174, 66], ['slipper', 268, 66, { col: '#1F5A62' }], ['hedge', 352, 114, { m: 'happy' }]] },
    x1: { t: 'Paws Up', say: 'Paws Up is a mobile dog groomer', n: ['x-analyse1'], h: ['The business', 'Money, and a rival'], art: ['#D9EDE3', '#A8B5AE', ['house', 60, 112], ['van', 190, 110], ['mole', 302, 112], ['tree', 366, 118]] },
    x2: { t: 'Brightside', say: 'Brightside makes mugs by hand', n: ['x-analyse2'], h: ['The business', 'New orders, and a rival'], art: ['#FBE9D7', '#B98A5E', ['shelf', 70, 124], ['cup', 164, 72], ['cup', 236, 72, { col: '#2F7DE1' }], ['hedge', 304, 112], ['globe', 366, 78]] },
    x3: { t: 'Squeaky Soles', say: 'Squeaky Soles cleans and repairs trainers', n: ['x-justify3'], h: ['The business', 'A rival'], x: [['The costs', 'Products and a bag cost her £4 a pair. Her fixed costs are £640 a month.']], art: ['#E6E0F3', '#A9B7B2', ['kiosk', 82, 138], ['rabbit', 180, 114], ['shoe', 258, 62], ['shoe', 338, 62, { col: '#6FC2E8' }]] }
  };
  /* the practice paper's two case studies: their words are in mock-paper-1.js */
  const M = { B: { say: 'A shop on a canal boat', art: ['#D5ECEF', '#7FB7BE', ['tree', 44, 118], ['boat', 164, 122], ['box', 268, 64], ['stilt', 346, 116]] }, C: { say: 'Minigolf that glows in the dark', art: ['#24405F', '#2F6B57', ['star', 46, 34, 0, 118], ['star', 226, 26, 0, 126], ['flag', 84, 112], ['coin', 124, 24], ['flag', 194, 112], ['coin', 240, 24], ['fox', 306, 114], ['rabbit', 358, 114]] } };
  Object.keys(M).forEach(s => { B['m1' + s] = Object.assign({ m: ['m1', s], t: G.MOCKP.m1.cs[s].title }, M[s]); });

  /* which case study each round uses */
  const R = G.BOOKOF = { 'case-1.1': 'c11', 'case-1.2': 'c12', 'case-1.3': 'c13', 'case-1.4': 'c14', 'case-1.5': 'c15', t1b: 't1', t1c: 't2', 'case-2.1': 'c21', 'case-2.2': 'c22', 'case-2.3': 'c23', 'x-story': 'x1', 'x-short': 'x1', 'x-analyse1': 'x1', 'x-justify1': 'x1', 'x-evaluate1': 'x1', 'x-short2': 'x2', 'x-analyse2': 'x2', 'x-justify2': 'x2', 'x-evaluate2': 'x2', 'x-justify3': 'x3' };
  /* collect the words, then leave one reading step in each round: the whole case study on one page.
     Every other step keeps its name, so a round saved halfway still opens in the right place. */
  Object.values(B).filter(b => b.n).forEach(b => { b.text = b.n.map(n => G.nights[n].steps.filter(s => s.type === 'read').map(s => s.text)).flat(); });
  Object.keys(R).forEach(n => { const N = G.nights[n]; let first = 1; N.steps = N.steps.filter(s => s.type !== 'read' || (first && (first = 0, 1))).map(s => s.type === 'read' ? { type: 'read', book: R[n], key: s.key, ph: s.ph, pic: s.pic } : s); });
  /* with the reading in one place, a few steps change places so the same kind of activity never comes twice in a row.
     Done here, after the steps have their keys, so a round saved halfway still opens. */
  [['case-1.3', 'c13-topic', 'c13-be'], ['case-1.5', 'c15-outline', 'versus'], ['case-2.1', 'c21-outline', 'c21-cost'], ['case-2.3', 'c23-waste', 'c23-outline']].forEach(([n, a, b]) => {
    const L = G.nights[n].steps, i = L.findIndex(s => s.q === a), j = L.findIndex(s => s.q === b || s.type === b); [L[i], L[j]] = [L[j], L[i]];
  });
})();
