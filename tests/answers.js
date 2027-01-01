/* Marks every model answer against its own tick-list. Run: node tests/answers.js
   Linked steps are counted from the connectives, and case study details from the words marked ~like this~.
   Every detail is then looked up in the story it belongs to. LIST=1 prints the details worked out from the story, to check by eye. */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0; const say = (id, t) => { bad++; console.log(`FAIL ${id}: ${t}`); };
  p.on('pageerror', e => say('page', e.message)); await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  const got = await p.evaluate(() => {
    /* anything else said in the round: tables or numbers in its questions */
    const strip = x => String(x).replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').replace(/[*]/g, ''), words = {};
    const eat = (o, d) => { if (d > 8 || o === null || o === undefined) return ''; if (typeof o === 'string') return strip(o) + ' '; if (typeof o !== 'object') return typeof o === 'number' ? o + ' ' : ''; return Object.keys(o).filter(k => k !== 'paras').map(k => eat(o[k], d + 1)).join(''); };
    Object.keys(G.topics).forEach(t => G.nightsOf(t).filter(n => n.isCase && !n.training).forEach(n => { const tx = n.steps.filter(s => ['read', 'talk', 'slide'].includes(s.type)).map(s => eat(s, 0)).join(' '); words[t] = (words[t] || '') + tx; n.steps.forEach(s => { if (s.q && !s.type) { const k = G.skills[s.q].make(G.rng(3), {}); if (k.data || k.info || k.cols) words[t] += ' ' + eat({ d: k.data, i: k.info, c: k.cols, r: k.rows }, 0); } }); }));
    /* the whole case study page, as the player sees it */
    const page = k => { const b = k && G.book.story(k); return b ? b.paras.join(' ') + ' ' + b.l.filter(x => x.get).map(x => x.get().replace(/<[^>]+>/g, ' ')).join(' ') + ' ' : ''; };
    const paper = id => { const [p, n] = id.split('-'), c = G.MOCKP[p].cs[+n[0] >= 7 ? 'C' : 'B']; return n[0] < '4' ? '' : (c.paras.join(' ') + ' ' + G.plain(c.html().replace(/<[^>]+>/g, ' ')) + ' 100 kits 70 kits only 20 people'); };
    const home = id => /^m\d/.test(id) ? paper(id) : /^x1/.test(id) ? page('x1') : /^x2/.test(id) ? page('x2') : id === 't1-justify-b' ? page('x3') : page(G.book.keyOf(id)) + (/^t1/.test(id) ? words.theme1 : /^p2/.test(id) ? words.theme2 : words[id[1] + '.' + id[2]]);
    const names = ['paws up', 'leon', 'brightside', 'sana', 'squeaky soles', 'amara', 'knee patch', 'priya', 'silver steps', 'marcus', 'toast office', 'maya', 'cat’s cradle', 'nadia', 'joe', 'wobbly board', 'tamsin', 'big crunch', 'wibble', 'amir', 'snug', 'button barge', 'imogen', 'stitchworld', 'moonlight minigolf', 'farah', 'lathercap', 'idris', 'puddinghood', 'halima', 'femi', 'flapdoodle', 'ines', 'gusty', 'zoe', 'malik', 'ruby', 'owen', 'aisha'].concat((G.BQW || []).map(i => G.book.keyOf(i)).filter(Boolean).map(k => G.BOOKS[k].t.toLowerCase()));
    return Object.keys(G.bank).map(id => { const s = G.bank[id]; return { id, cmd: s.cmd, q: s.q, marks: s.marks, paras: s.paras, trap: s.trap, weak: s.weak, c: G.countAnswer(s), plain: s.paras.map(p => p.map(G.plainAnswer)), spot: G.spotted(s.paras.map(p => p.map(G.plainAnswer).join(' ')).join(' ')), story: /State|Outline|Analyse|Justify|Evaluate/.test(s.cmd) ? home(id) || '' : '', names, used: !!Object.keys(G.skills).length }; });
  });
  const list = [], RULE = { State: [1, 1], Outline: [1, 2], Explain: [1, 3], Discuss: [2, 8], Analyse: [2, 8], Justify: [3, 11], Evaluate: [3, 12] };
  got.forEach(s => {
    const f = t => say(s.id, t), all = s.plain.map(x => x.join(' ')).join(' '), low = all.toLowerCase(), [paras] = RULE[s.cmd], ev = (s.paras.map(x => x.join(' ')).join(' ').match(/~[^~]+~/g) || []).map(x => x.slice(1, -1));
    if (s.paras.length !== paras) f(`${s.paras.length} paragraphs, wants ${paras}`);
    if (s.spot !== s.c.all) f(`says ${s.c.all} linked steps, but ${s.spot} connectives are in the words`);
    s.plain.forEach((x, i) => x.forEach(q => { if (!/[.!?]$/.test(q)) f('no full stop: ' + q); if (q.split(' ').length > 26) f(`a long sentence (${q.split(' ').length} words): ${q}`); }));
    if (s.cmd === 'Explain') { if (s.c.all !== 2) f(`${s.c.all} linked steps, wants 2`); if (s.plain[0].length !== 3) f('not 3 sentences'); if (/\b(also|or)\b/i.test(all)) f('uses “also” or “or”'); if (!s.trap || !/\balso\b/i.test(s.trap[0])) f('needs an “also” card'); }
    if (s.cmd === 'Discuss') { s.c.steps.forEach((n, i) => { if (n !== 3) f(`paragraph ${i + 1} has ${n} linked steps, wants 3`); }); if (s.c.key < 3) f(`key term used ${s.c.key} times, wants 3`); if (/impact/.test(s.q) && s.id !== 't1-discuss' && !/^However/.test(s.plain[1][0])) f('an impact question should show a good side and a bad side'); }
    if (s.cmd === 'Analyse') { if (s.c.all < 5) f(`${s.c.all} linked steps, wants 5`); s.c.steps.forEach((n, i) => { if (n !== 3) f(`paragraph ${i + 1} has ${n} linked steps, wants 3`); }); if (s.c.ev < 4) f(`${s.c.ev} case details, wants 4`); }
    if (/Justify|Evaluate/.test(s.cmd)) { if (!/^However/.test(s.plain[1][0])) f('paragraph 2 does not start with However'); if (!/This depends on/.test(s.plain[2].join(' '))) f('no “this depends on”'); if (!/^Overall/.test(s.plain[2][0])) f('no clear decision'); if (s.c.ev < (s.cmd === 'Justify' ? 3 : 5)) f(`only ${s.c.ev} case details`); if (s.c.all < (s.cmd === 'Justify' ? 5 : 9)) f(`only ${s.c.all} linked steps`); if (s.cmd === 'Evaluate') { s.c.steps.forEach((n, i) => { if (n < 3) f(`paragraph ${i + 1} has ${n} linked steps, wants 3`); }); if (s.c.key < 3) f('business ideas are not shown'); } }
    if (s.cmd === 'Outline') { if (s.c.all !== 1) f('wants one connective'); if (s.c.ev < 1) f('no case detail'); }
    if (s.cmd === 'State') { if (s.c.ev < 1) f('no case detail'); if (!s.weak) f('no weak answer to compare'); }
    /* the evidence must be real: in the story, not a name, not a word from the question */
    const story = s.story.toLowerCase().replace(/<br>/g, ' ').replace(/,(?=\d)/g, ''), num = x => (x.replace(/,(?=\d)/g, '').match(/[£$]?\d+(\.\d+)?/g) || []);
    if (s.story !== '' || ev.length) ev.forEach(e => {
      const el = e.toLowerCase(); if (s.names.includes(el)) f(`“${e}” is only a name`); if (s.q.toLowerCase().includes(el)) f(`“${e}” is already in the question`);
      const w = el.replace(/[^a-z ]/g, ' ').split(/\s+/).filter(x => x.length > 3), miss = w.filter(x => !story.includes(x.slice(0, 5))), mn = num(e).filter(x => !story.includes(x.toLowerCase()));
      if (mn.length || (w.length && miss.length > w.length / 2)) list.push(`${s.id}: “${e}”${mn.length ? ' number ' + mn.join(' ') : ''}${miss.length ? ' words ' + miss.join(' ') : ''}`);
    });
    if (/the business(’s)? name/.test(low)) f('talks about the exam, not the business');
  });
  const n = c => got.filter(s => s.cmd === c).length;
  console.log(`${bad ? '' : 'ok   '}${got.length} model answers marked: ${Object.keys(RULE).map(c => `${n(c)} ${c}`).join(', ')}`);
  console.log(`note ${list.length} details are not word for word in the story${process.env.LIST ? '' : ' (LIST=1 shows them)'}`); if (process.env.LIST) list.forEach(x => console.log('     ' + x));
  await b.close(); process.exit(bad ? 1 : 0);
})();
