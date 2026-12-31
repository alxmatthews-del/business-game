/* "Teach me how": every lesson is checked.
   node tests/teach.js data [browser folder with papers]   every question: the steps make sense, every sum is done a second way
   node tests/teach.js walk WxH [k/n] [folder] [dark]      every lesson on screen, to the end: right, wrong, Show me, Back, Stop and reopen
   Prints ids and numbers only, never words from a paper. */
const { chromium } = require('playwright'), path = require('path');
const url = 'file://' + path.join(__dirname, '..', 'index.html'), [, , mode = 'data', ...A] = process.argv;
const start = async (dir, size) => { const o = { viewport: size || { width: 390, height: 844 } }; let b = null, x; if (dir) x = await chromium.launchPersistentContext(dir, o); else { b = await chromium.launch(); x = await b.newContext(o); } const p = await x.newPage(), bad = []; p.on('pageerror', e => bad.push('page error: ' + e.message)); await p.goto(url); await p.waitForFunction(() => window.G && G.S && G.teach); return { p, bad, end: async () => { await x.close(); if (b) await b.close(); } }; };

/* runs in the page */
const DATA = async () => {
  G.S.set.j25 = 1; if (G.papers && G.papers.load) await G.papers.load(); const bad = [], n = { q: 0, steps: 0, sums: 0, real: 0, general: 0, turns: 0 }, plain = t => G.plain(String(t || '')).replace(/[\^~_*]/g, '').trim(), long = [];
  /* a second way to do the sum: read what is on screen and work it out from that */
  const num = t => { const s = plain(t).replace(/,/g, '').replace(/−/g, '-'), m = s.match(/-?\d+(\.\d+)?/); return m ? (/^-£|^-/.test(s) ? -Math.abs(+m[0]) : +m[0]) : NaN; };
  const calc = e => { const s = plain(String(e).replace(/\{\w:([^|}]*)[^}]*\}/g, '$1')).replace(/\(i+\)/, '').replace(/([\d.]+)%/g, /×/.test(e) ? '($1/100)' : '$1').replace(/£|,|\$|€/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d)\s+(?:[a-z][a-z ]*)?(?=[-+*/)]|$)/gi, '$1 '); if (!/^[\d\s.()+*/-]+$/.test(s)) return null; try { return Function('return ' + s)(); } catch (x) { return null; } };
  const look = (id, S, w) => {
    S.forEach((s, i) => {
      const at = `${id} ${w} step ${i + 1}`; n.steps++; if (!s.a) bad.push(at + ': nothing asked'); if (!plain(s.y)) bad.push(at + ': does not say why we do it'); else if (plain(s.y).split(/\s+/).length > 16) bad.push(at + ': the why is too long'); if (/÷.*×|×.*÷/.test(plain(s.q || '')) && s.line) bad.push(at + ': two sums on one screen');
      if (s.o) {
        if (s.o.filter(o => o.ok).length !== 1) bad.push(at + ': right answers ' + s.o.filter(o => o.ok).length); if (s.o.length < 2) bad.push(at + ': only one choice'); const T = s.o.slice(0, 3).map(o => plain(o.t).toLowerCase()); if (new Set(T).size !== T.length) bad.push(at + ': same choice twice'); if (T.some(t => !t || /undefined|null|NaN/.test(t))) bad.push(at + ': empty choice');
        if (!s.o[0].ok && !s.keep) bad.push(at + ': right one is not first in the list'); s.o.slice(1, 3).forEach(o => { if (!o.ok && !plain(o.w || s.w)) bad.push(at + ': a wrong choice with no reason'); }); if (!plain(s.w || s.say)) bad.push(at + ': Show me has no reason');
      } else if (!s.tell && !s.sort) bad.push(at + ': nothing to do');
      [s.a, s.q, s.d, s.say, s.w, s.lab, s.tell].concat((s.o || []).flatMap(o => [o.t, o.w])).forEach(t => { if (/undefined|NaN|\[object|null/.test(String(t || ''))) bad.push(at + ': broken words'); if (t && plain(t).split(/\s+/).length > 34) long.push(at + ' ' + plain(t).split(/\s+/).length); });
      const m = s.line && s.o && /=\s*\?$/.test(s.q || '') && s.q.replace(/=\s*\?$/, ''); if (m) { const near = /…/.test(m), v = calc(m.replace(/…|, rounded/g, '')); if (v !== null) { n.sums++; const g = num(s.o.find(o => o.ok).t), dp = (plain(s.o.find(o => o.ok).t).match(/\.(\d+)/) || ['', ''])[1].length; if (Math.abs(v - g) > .5 * 10 ** -dp + (near ? .011 : /…/.test(s.o.find(o => o.ok).t) ? .51 * 10 ** -dp : 1e-6)) bad.push(`${at}: sum gives ${v}, screen says ${g}`); s.o.slice(1, 3).forEach(o => { if (Math.abs(num(o.t) - g) < 1e-9) bad.push(at + ': a wrong choice is the same number'); }); } else (window.NOCALC = window.NOCALC || new Set()).add(m); }
    });
  };
  const one = (id, L, real) => { if (L) L.how.forEach((x, i) => { if (!plain(x[2])) bad.push(`${id}: method line ${i + 1} has no reason`); }); if (!L) { bad.push(id + ': no lesson'); return; } n.q++; if (!L.S.length) return bad.push(id + ': no steps'); if (!plain(L.want)) bad.push(id + ': does not say what it wants'); if (!plain(L.keep)) bad.push(id + ': nothing to remember'); look(id, L.S, 'do'); if (L.gen) n.general++;
    if (!L.noturn) for (const lv of [1, 2, 3]) { let t = null; try { t = G.teach.turnFor(L, lv); } catch (e) { bad.push(`${id} turn ${lv}: ${e.message}`); } if (t) { n.turns++; look(id, t.S, 'turn ' + lv); if (!t.S.length || t.from >= t.S.length) bad.push(id + ' turn ' + lv + ': nothing to do'); } else if (lv === 1 && !real) (window.NOTURN = window.NOTURN || []).push(id); } };
  for (const id of G.prac.allIds()) { const q = G.question(id, 7); if (!q) continue; if (q.real) n.real++; let L = null; try { L = G.teach.lesson(q, 7); } catch (e) { bad.push(id + ': ' + e.message); continue; } one(id, L, q.real); if (L && q.c === 'C' && typeof q.ans === 'number') { n.ends = (n.ends || 0) + 1; const e = L.S.filter(s => s.line && s.o).slice(-1)[0], g = e ? num(e.o.find(o => o.ok).t) : NaN, k = Math.abs(q.ans); if (!(Math.abs(Math.abs(g) - k) < .006 || Math.abs(Math.abs(g) - k * 1e6) < 1 || Math.abs(Math.abs(g) * 1e6 - k) < 1)) bad.push(`${id}: the lesson ends at ${g}, the answer is ${q.ans}`); if (q.real && q.figs.length && q.figs[0].hi && q.figs[0].hi.length) L.S.forEach((s, i) => { if (s.look >= q.figs[0].hi.length) bad.push(`${id} step ${i + 1}: points at a number that isn’t there`); }); } if (q.real && L && L.gen) (window.GEN = window.GEN || []).push(id); }
  /* the formulas, many times over */
  for (const k in G.SUMS) for (let s = 1; s <= 120; s++) { try { const g = G.SUMS[k].gen(G.rng(s * 31)); look('formula ' + k + ' ' + s, G.teach.sumSteps(k, g.v), 'do'); } catch (e) { bad.push('formula ' + k + ': ' + e.message); break; } }
  /* the rounds */
  for (const k in G.skills) for (const sd of [3, 77, 512]) { const s = G.skills[k].make(G.rng(sd), {}); if (!G.teach.can(s.type)) { (window.NOROUND = window.NOROUND || new Set()).add(k + ':' + s.type); continue; } let L = null; try { L = G.teach.round(s, G.skills[k], sd); } catch (e) { bad.push('round ' + k + ': ' + e.message); break; } if (!L) { if (!/charttap|map/.test(s.type)) bad.push('round ' + k + ' ' + s.type + ': no lesson'); continue; } one('round ' + k + ' ' + s.type + ' ' + sd, L); }
  return { bad, n, long, gen: window.GEN || [], noturn: [...new Set((window.NOTURN || []).map(x => x.replace(/ \d+$/, '')))], noround: [...(window.NOROUND || [])], nocalc: [...(window.NOCALC || [])].slice(0, 12) };
};

(async () => {
  if (mode === 'data') {
    const s = await start(A[0]), r = await s.p.evaluate(DATA), bad = s.bad.concat(r.bad); console.log(JSON.stringify(r.n)); console.log('real questions with the general method:', r.gen.length, r.gen.slice(0, 400).join(' ')); console.log('no "Your turn":', r.noturn.join(' ')); console.log('rounds without a lesson:', r.noround.join(' ')); console.log('long lines:', r.long.length, r.long.slice(0, 12).join(' | ')); console.log('sums it couldn’t read:', r.nocalc.join(' | ')); console.log(bad.length ? `${bad.length} problems\n` + bad.slice(0, 60).join('\n') : 'ALL GOOD'); await s.end(); process.exit(bad.length ? 1 : 0);
  }
  const [w, hh] = A[0].split('x').map(Number), [k, n] = (A[1] || '0/1').split('/').map(Number), dir = A[2] && A[2] !== '-' ? A[2] : '', s = await start(dir, { width: w, height: hh }), { p, bad } = s, dark = A[3] === 'dark';
  const ids = await p.evaluate(async d => { if (d) document.documentElement.classList.add('dk'); G.S.set.calm = true; document.body.classList.add('calm'); if (G.papers.load) await G.papers.load(); window.BACK = 0; window.DONE = 0; const R = []; for (const id of G.prac.allIds()) if (G.question(id, 7)) R.push(id); for (const x in G.skills) if (G.teach.can(G.skills[x].make(G.rng(5), {}).type)) R.push('round ' + x); return R; }, dark);
  let count = 0, screens = 0; const mine = ids.filter((_, i) => i % n === k);
  const open = id => p.evaluate(id => { const o = { next: 'Next question', back: () => { window.BACK++; }, done: () => { window.DONE++; } }; if (id.startsWith('round ')) { const z = G.skills[id.slice(6)], L = G.teach.round(z.make(G.rng(5), {}), z, 5); return L ? G.teach.open(L, Object.assign(o, { seed: 5 })) : null; } return G.teach.open(G.question(id, 7), Object.assign(o, { seed: 7 })); }, id);
  for (const id of mine) {
    if (!(await open(id))) { if (!/round/.test(id)) bad.push(id + ': did not open'); continue; } count++; let part = '', turns = 0;
    for (let i = 0; i < 90; i++) {
      const v = await p.evaluate(() => {
        const t = document.querySelector('.tch'); if (!t) return null; const m = t.querySelector('.tmain'), out = [], r = m.getBoundingClientRect(), f = t.querySelector('.tfoot').getBoundingClientRect(); if (f.bottom > innerHeight + 1) out.push('buttons are off the screen'); if (m.scrollWidth > m.clientWidth + 1) out.push('too wide by ' + (m.scrollWidth - m.clientWidth));
        t.querySelectorAll('button').forEach(b => { const q = b.getBoundingClientRect(); if (q.width && !b.hidden && b.scrollWidth > b.clientWidth + 2) out.push('words cut off in a button'); if (!b.matches('.kw,.n') && q.width && q.height && getComputedStyle(b).visibility !== 'hidden' && q.height < 34) out.push('small button ' + Math.round(q.height)); });
        const go = t.querySelector('[data-a=go]'); return { part: t.querySelector('.ttl b').textContent, opts: t.querySelectorAll('.tans .opt:not(:disabled)').length, sort: !!t.querySelector('.tans .card'), go: go && !go.hidden, out, tall: m.scrollHeight - m.clientHeight, task: !!t.querySelector('.task') };
      });
      if (!v) break; screens++; v.out.forEach(o => bad.push(`${id} ${v.part}: ${o}`)); part = v.part;
      if (v.opts) {
        /* right, wrong, Show me, in turn. Then a way on, always */
        const how = (i + count) % 3; if (how === 0) await p.evaluate(() => document.querySelector('.tch .tshow').click()); else await p.evaluate(h => { const o = [...document.querySelectorAll('.tch .tans .opt')]; o[h === 1 ? 0 : o.length - 1].click(); }, how);
        const after = await p.evaluate(() => { const g = document.querySelector('.tch [data-a=go]'), f = document.querySelector('.tch .tfb'); return { go: !!g && !g.hidden && !g.disabled, fb: f.textContent.trim().length, w: document.querySelector('.tch .tmain').scrollWidth - document.querySelector('.tch .tmain').clientWidth }; }); if (!after.go) bad.push(`${id} ${v.part}: stuck`); if (after.fb < 6) bad.push(`${id} ${v.part}: no reason given`); if (after.w > 1) bad.push(`${id} ${v.part}: too wide after`);
        /* every so often: go back, or stop and open it again. It must be the same step */
        if (i === 4 && count % 4 === 0) { const a = await p.evaluate(() => { document.querySelector('.tch [data-a=stop]').click(); return JSON.stringify(Object.values(G.S.teach.at).sort((x, y) => y.n - x.n)[0]); }); await open(id); const b = await p.evaluate(() => JSON.stringify(Object.values(G.S.teach.at).sort((x, y) => y.n - x.n)[0])); if (JSON.parse(a).i !== JSON.parse(b).i || JSON.parse(a).p !== JSON.parse(b).p) bad.push(id + ': reopened somewhere else'); continue; }
        if (i === 5 && count % 5 === 0) { await p.evaluate(() => { document.querySelector('.tch [data-a=back]').click(); }); turns++; }
      } else if (v.sort) await p.evaluate(() => document.querySelector('.tch .tshow').click());
      await p.evaluate(() => { const g = document.querySelector('.tch [data-a=go]'); if (g && !g.hidden) g.click(); });
    }
    const left = await p.evaluate(() => { const t = document.querySelector('.tch'); if (t) t.remove(); return !!t; }); if (left) bad.push(id + ': never ended, last seen: ' + part);
  }
  console.log(`${w}x${hh} ${k}/${n}: ${count} lessons, ${screens} screens`); const U = [...new Set(bad)]; console.log(U.length ? `${U.length} problems\n` + U.slice(0, 50).join('\n') : 'ALL GOOD'); await s.end(); process.exit(U.length ? 1 : 0);
})();
