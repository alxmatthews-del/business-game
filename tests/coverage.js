/* Checks that every place named in coverage-map.js really exists in the game, then writes COVERAGE.md.
   node tests/coverage.js */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), MAP = require('./coverage-map.js');
/* formula name in the game -> what the exam asks for */
const FORMULAS = [
  ['Revenue = price × quantity', 'revenue', ['revenue', 'f-revenue']], ['Total cost = fixed costs + variable costs', 'total', ['total-cost', 'f-total']], ['Profit = revenue − total costs', 'profit', ['profit', 'profit-exam', 'f-profit']],
  ['Break-even units = fixed costs ÷ (price − variable cost per unit)', 'be', ['be-units', 'be-exam', 'be-round', 'f-be']], ['Break-even revenue = break-even units × price', 'berev', ['be-rev', 'f-berev']], ['Margin of safety = actual or budgeted sales − break-even sales', 'mos', ['mos', 'f-mos']],
  ['Interest % = (total repayment − amount borrowed) ÷ amount borrowed × 100', 'interest', ['interest', 'interest-exam', 'f-interest']], ['Net cash flow = cash in − cash out', 'net', ['net-cash', 'f-net']], ['Closing balance = opening balance + net cash flow', 'closing', ['closing', 'cf-table', 'f-closing']],
  ['Gross profit = sales revenue − cost of sales', 'gross', ['gross', 'f-gross']], ['Net profit = gross profit − other operating expenses and interest', 'netp', ['netp', 'f-netp']], ['Gross profit margin % = gross profit ÷ sales revenue × 100', 'gpm', ['gpm', 'f-gpm']], ['Net profit margin % = net profit ÷ sales revenue × 100', 'npm', ['npm', 'f-npm']],
  ['Average rate of return % = average annual profit ÷ cost of investment × 100', 'arr', ['arr', 'arr-trap', 'f-arr']], ['Percentage change = change ÷ original × 100', 'pct', ['pct', 'f-pct']], ['Average = total ÷ how many', 'avg', ['avg']], ['Market share % = your sales ÷ total market sales × 100', 'share', ['mshare', 'f-share']]
];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  const g = await p.evaluate(() => {
    const steps = {}, asked = {}, types = {}, nights = {}; const put = (t, w) => { (types[t] = types[t] || []); if (!types[t].includes(w)) types[t].push(w); };
    Object.keys(G.topics).forEach(t => G.nightsOf(t).forEach(n => { const ph = {}; nights[n.id] = { title: n.title, round: n.round, part: n.part, parts: n.parts, isCase: n.isCase, menu: n.menu, topic: n.topic };
      n.steps.forEach((s, i) => { steps[n.id + '/' + s.key] = i + 1; let o = s; if (s.q && !s.type) { (asked[s.q] = asked[s.q] || []).push([n.id, i + 1]); o = G.skills[s.q].make(G.rng(5), {}); } const at = [n.id, i + 1];
        if (o.cmd) put(o.cmd, at.join('|')); if (o.type === 'mcq' && /Multiple choice/.test(o.kick || '')) put('Multiple choice', at.join('|')); if (o.type === 'table') put('Complete the table', at.join('|')); const m = (o.kick || '').match(/\[\[(Calculate|Define|State|Give|Identify|Outline)\]\]/); if (m) put(m[1], at.join('|')); }); }));
    const sk = {}; Object.keys(G.skills).forEach(k => { sk[k] = { name: G.skills[k].name, asked: asked[k] || [] }; });
    const later = {}; Object.values(G.nights).forEach(n => (n.recall || []).forEach(k => { later[k] = 1; }));
    const forms = {}; Object.keys(G.formulas).forEach(f => { forms[f] = Object.values(G.nights).filter(n => n.steps.some(s => s.type === 'build' && s.f === f)).map(n => n.id); });
    return { steps, sk, types, nights, later, forms, topics: Object.keys(G.topics) };
  });
  await b.close();
  const bad = []; let empty = 0, items = 0;
  const where = id => { const n = g.nights[id]; return `“${n.title}” (${n.isCase ? 'case study' : n.round + (n.parts > 1 ? ' part ' + n.part : '')})`; };
  const steps = l => { const by = {}; l.forEach(r => { const [n] = r.split('/'), s = g.steps[r]; if (!s) { bad.push('no step ' + r); return; } (by[n] = by[n] || []).push(s); }); return Object.keys(by).map(n => `${where(n)} step ${by[n].join(', ')}`).join('; '); };
  const quest = l => l.map(k => { const s = g.sk[k]; if (!s) { bad.push('no question ' + k); return ''; } if (!s.asked.length && !g.later[k]) bad.push('never asked: ' + k); const n = s.asked[0]; return `${s.name}${n ? ` (${g.nights[n[0]].isCase ? 'case study' : n[0]} step ${n[1]})` : ' (regular customers)'}`; }).join('; ');
  let md = '# What the game covers\n\nThis list is made by `node tests/coverage.js`. It checks that every place below really exists in the game.\nQuestions also come back later as “regular customers”, after 1, 3 and 7 days.\n\nThe topics and formulas below were checked against Pearson’s 1BS0 specification, Issue 2 (July 2022), on 30 December 2026.\nOne maths skill on that list, averages, has no practice yet. It belongs with 2.4.\n\n';
  const todo = MAP.filter(t => !g.topics.includes(t.id)); md += todo.length ? `**Not built yet:** ${todo.map(t => t.id + ' ' + t.name).join(', ')}.\n\n` : '**Every topic is built.**\n\n';
  MAP.forEach(t => { const built = g.topics.includes(t.id); md += `## ${t.id} ${t.name}${built ? '' : ' (not built yet)'}\n\n`; t.rounds.forEach(([r, list]) => { md += `### ${r}\n\n| What you need to know | Where it’s taught | Where it’s tested |\n|---|---|---|\n`; list.forEach(([what, a, q]) => { items++; if (!a.length || !q.length) { empty++; if (built) bad.push(`${t.id}: “${what}” has no ${a.length ? 'question' : 'teaching'}`); } md += `| ${what} | ${a.length ? steps(a) : '–'} | ${q.length ? quest(q) : '–'} |\n`; }); md += '\n'; }); });
  md += '## Formulas\n\nEach one is built from pieces, watched line by line, done with help, then done alone.\n\n| Formula | Built and practised in | Questions |\n|---|---|---|\n';
  FORMULAS.forEach(([t, f, q]) => { const n = g.forms[f] || [], have = q.filter(k => g.sk[k]); if (!n.length && !have.length) empty++; items++; md += `| ${t} | ${n.map(where).join('; ') || '–'} | ${have.length ? quest(have) : '–'} |\n`; });
  md += '\n## Exam question types\n\n| Type | Where you practise it |\n|---|---|\n';
  ['Multiple choice', 'Define', 'State', 'Complete the table', 'Calculate', 'Outline', 'Explain', 'Discuss', 'Analyse', 'Justify', 'Evaluate'].forEach(k => { const l = g.types[k] || []; items++; if (!l.length) empty++; const by = [...new Set(l.map(x => x.split('|')[0]))]; md += `| ${k} | ${by.length ? by.slice(0, 6).map(where).join('; ') + (by.length > 6 ? ` and ${by.length - 6} more` : '') : '–'} |\n`; });
  md += '\n## Exam training\n\nOpened from the button on the topic map. Every model answer is counted against its own tick-list by `node tests/answers.js`.\n\n| Lesson | What it trains | Questions |\n|---|---|---|\n';
  Object.keys(g.nights).filter(i => g.nights[i].topic === 'exam').forEach(i => { items++; const q = Object.keys(g.sk).filter(k => g.sk[k].asked.some(a => a[0] === i)); md += `| ${g.nights[i].menu} | ${g.nights[i].title} | ${q.map(k => g.sk[k].name).join('; ') || 'Picked from every topic on your mock'} |\n`; });
  md += '\n## Case studies\n\nAll the businesses in them are invented.\n\n| Topic | Case study |\n|---|---|\n';
  ['1.1', '1.2', '1.3', '1.4', '1.5', 'theme1', '2.1', '2.2', '2.3', '2.4', '2.5', 'theme2'].forEach(t => { const n = Object.keys(g.nights).filter(i => g.nights[i].topic === t && g.nights[i].isCase); items++; if (!n.length) empty++; md += `| ${t === 'theme1' ? 'All of Theme 1' : t === 'theme2' ? 'All of Theme 2' : t} | ${n.map(i => g.nights[i].title).join('; ') || '–'} |\n`; });
  fs.writeFileSync(path.join(__dirname, '..', 'COVERAGE.md'), md);
  console.log(`${items - empty} of ${items} lines filled in. ${todo.length} topics still to build.`); bad.forEach(x => console.log('PROBLEM ' + x)); process.exit(bad.length ? 1 : 0);
})();
