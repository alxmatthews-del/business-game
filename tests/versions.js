/* Makes 250 versions of every question and looks for anything unfair or unclear. No screenshots.
   node tests/versions.js [topic ids that start with...]
   Sums: sensible numbers, an answer that can be typed in, every number needed is on the screen, no "mistake" that equals the answer.
   Choices: exactly one right answer (or the number it says), no two the same. All: ends with a question or says what to press, no banned words. */
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const want = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage(), crash = []; p.on('pageerror', e => crash.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..') + '/index.html');
  const r = await p.evaluate(want => {
    const bad = {}, add = (id, m, eg) => { const k = id + '|' + m; bad[k] = bad[k] || { id, m, n: 0, eg }; bad[k].n++; }, dup = a => a.length !== new Set(a.map(x => G.plain(String(x)).toLowerCase().trim())).size;
    const BAN = /\b(dear|dearer|dearest|cheerio|thrift\w*|tuppence worth|ought|shan’t|bounced|crikey|blimey|bargain|a slice of the|chips? in|in the tin|on paper you|penn(?:y|ies) for|shillings?|hither|merry|quid|swap)\b/i;
    const words = s => { const L = [], walk = (o, k) => { if (typeof o === 'string') { if (!/^(a|k|type|id|bin|who|col|c|ok|f|m|umb|idea|ph|q0|book|key)$/.test(k) && /[a-z] /i.test(o)) L.push(o); } else if (o && typeof o === 'object') Object.keys(o).forEach(x => walk(o[x], isNaN(x) ? x : k)); }; walk(s, ''); return L; };
    let made = 0, ids = 0;
    Object.keys(G.skills).forEach(id => {
      const k = G.skills[id]; if (want.length && !want.some(w => String(k.topic || '').startsWith(w))) return; ids++;
      for (let i = 1; i <= 250; i++) {
        let s; try { s = k.make(G.rng(i * 104729), {}); } catch (e) { add(id, 'crash ' + e.message, i); continue; } made++;
        const all = words(s).join(' ¦ '), j = all.match(/undefined|NaN|\[object|Infinity|null/); if (j) add(id, 'junk ' + j[0], all.slice(Math.max(0, all.indexOf(j[0]) - 60), all.indexOf(j[0]) + 40));
        const w = all.match(BAN); if (w) add(id, 'hard word: ' + w[0], all.slice(Math.max(0, w.index - 50), w.index + 40));
        const ask = G.plain(s.type === 'calc' ? s.ask : s.type === 'table' ? s.gaps[0].ask : s.say || s.q || s.ask || ''); if (s.type === 'calc' ? !/\?$/.test(ask.trim()) : !/\?|Tap|Drag|Choose|Pick|Sort|Build|Put/.test(ask) && !s.f && !s.cmd) add(id, 'no direct question', ask);
        if (s.type === 'calc') {
          const a = s.ans, t = String(G.M.r2(a)); if (!isFinite(a)) add(id, 'no answer', ask); if (t.replace('-', '').replace('.', '').length > 9) add(id, 'answer too long to type', t);
          if (Math.abs(a - G.M.r2(a)) > .0051) add(id, 'more than 2 decimal places', a); if (s.unit !== '%' && Math.abs(a * 100 % 1) > 1e-6 && Math.abs(a * 100 % 1) < 1 - 1e-6) add(id, 'not whole pennies', a);
          if (s.unit === '%' && !/2 decimal places/.test(s.ask) && Math.abs(a - Math.round(a)) > 1e-9) add(id, 'the % is not a whole number', a); if (s.unit && !/[£%]/.test(s.unit) && !Number.isInteger(a)) add(id, 'part of a thing', a + ' ' + s.unit);
          s.data.forEach(d => { if (!isFinite(d.n)) add(id, 'chip with no number', d.t); if (d.n < 0 && !/net|change|flow/.test(d.t)) add(id, 'minus number on a chip', d.v + ' ' + d.t); if (!d.t) add(id, 'chip with no label', d.v); });
          const say = G.plain(s.why + ' ' + s.ask); if (!s.chart && !s.info && !/\d/.test(say)) add(id, 'story has no numbers', say); (s.data || []).forEach(d => { const n = String(d.v).replace(/[^\d.,]/g, ''); if (n && !say.replace(/[£%]/g, '').includes(n) && !s.chart && !s.info) add(id, 'a chip number is not in the story', d.v + ' ' + d.t + ' :: ' + say); });
          (s.mistakes || []).forEach(m => { if (m && isFinite(m.v) && Math.abs(m.v - a) < .005) add(id, 'a "mistake" equals the right answer', m.did); });
          if (dup(s.data.map(d => d.t))) add(id, 'two chips with the same label', s.data.map(d => d.t).join());
        }
        if (s.type === 'mcq') { const n = s.opts.filter(o => o.ok).length, need = (String(s.kick || '').match(/Pick (\d)/) || [0, 1])[1]; if (n !== +need) add(id, `${n} right answers, asks for ${need}`, s.say); if (dup(s.opts.map(o => o.t))) add(id, 'two choices the same', s.opts.map(o => o.t).join(' / ')); if (s.opts.length < 2) add(id, 'only one choice', s.say); }
        if (s.type === 'sort') { if (dup(s.cards.map(c => c.t))) add(id, 'same card twice', ''); s.cards.forEach(c => { if (!s.bins.some(x => x.id === c.bin)) add(id, 'card with no box', c.t); }); }
        if (s.type === 'give') { s.rounds.forEach(q => { if (!s.things.some(t => t.id === q.ok) || (q.only && !q.only.includes(q.ok))) add(id, 'right card is missing', q.ask); }); if (dup(s.things.map(t => t.t || t.id))) add(id, 'two cards the same', ''); }
        if (s.type === 'spot' && !(s.bad >= 0 && s.bad < s.rows.length)) add(id, 'no wrong line', '');
        if (s.type === 'table') s.gaps.forEach(g => { const v = s.rows[g.r].v[g.c]; if (!Number.isInteger(v)) add(id, 'table answer is not whole', v); });
      }
    });
    return { bad: Object.values(bad), made, ids };
  }, want);
  console.log(`${r.ids} kinds of question, ${r.made} versions made, ${r.bad.length} problems`); r.bad.forEach(x => console.log(`  ${x.id}: ${x.m} (${x.n} of 250)  ${String(x.eg).slice(0, 260)}`)); crash.forEach(x => console.log('CRASH ' + x));
  await b.close(); process.exit(r.bad.length || crash.length ? 1 : 0);
})();
