/* Opens every case study, everywhere one can be opened, and checks the promises made about it:
   all of it on one page, pictures showing, nothing cut off, the question in sight, the same place kept, my answer safe.
   Usage: node tests/stories.js [phone|small|ipad|laptop|side] [practice|rounds|exam] [part/parts] [folder of PDFs, or a browser profile that has them]
   Without a folder, only the invented case studies are checked. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const SIZE = { small: [360, 560], phone: [390, 664], ipad: [820, 1106], laptop: [1366, 700], side: [844, 390] };
const [,, size = 'phone', what = 'practice', part = '0/1', dir] = process.argv, [w, h] = SIZE[size], [pi, pn] = part.split('/').map(Number);
const url = 'file://' + path.join(__dirname, '..', 'index.html'), bad = [], wide = w >= 700 && h > 520;

/* in the page: is the open case study whole, in bounds, and next to its question? */
function look(o) {
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless ones */ } });
  const out = [], $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s)), box = e => e.getBoundingClientRect(), squash = s => s.replace(/\s+/g, '');
  const bk = $('.bk'), t = $('.bkt', bk || document); if (!bk || !t) return ['the case study did not open'];
  const key = o.key, cs = key.includes(':') ? G.book.real(...key.split(':')) : G.book.story(key), say = squash(t.textContent), T = box(t);
  let at = 0; cs.paras.forEach((p, i) => { const s = squash(p.replace(/Useful, and mine|Useful|Mine/g, '')); const k = say.indexOf(s, at); if (k < 0) out.push('paragraph ' + (i + 1) + ' is missing or out of order'); else at = k; });
  if (cs.paras.join(' ').split(' ').length < 60) out.push('hardly any words');
  cs.l.filter(b => b.t).forEach(b => { if (!say.includes(squash(b.t))) out.push('missing a heading or source'); }); cs.l.forEach(b => (b.c || []).forEach(c => { if (!say.includes(squash(c.t))) out.push('missing a caption'); }));
  if ($('.swipe,.swn,.swc')) out.push('still split into pieces');
  const imgs = $$('img', t), want = cs.pics.length + cs.figs.length, near = document.createElement('i');
  if (imgs.length !== want) out.push(`${imgs.length} of ${want} pictures`);
  imgs.forEach(i => { const r = box(i); if (!i.complete || i.naturalWidth < 40) out.push('a picture is empty'); if (r.width < 55 || r.height < 30) out.push(`a picture is tiny: ${Math.round(r.width)}x${Math.round(r.height)}`); if (Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) > .06 * i.naturalWidth / i.naturalHeight) out.push('a picture is stretched'); if (r.width > i.naturalWidth * 1.35) out.push('a picture is blurry'); if (i.closest('.photo') && r.height > Math.max(innerHeight * .64, 305)) out.push('a photo is taller than the screen'); });
  if (cs.art) { const s = $('.art svg', t); if (!s || box(s).height < 90) out.push('no drawing'); }
  if (cs.pics.length + cs.figs.length === 0 && !cs.art) out.push('no picture at all');
  $$('.bkb,.bkb *', t).forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const r = box(e); if (r.width && (r.right > T.right + 1.5 || r.left < T.left - 1.5)) out.push('cut off at the side: ' + e.tagName + '.' + e.className); });
  if (t.scrollWidth > t.clientWidth + 2) out.push('scrolls sideways');
  const was = t.scrollTop; t.scrollTop = 1e6; const last = $$('.bkb', t).pop(), end = box(last).bottom; if (end > T.bottom + 1) out.push('the end is cut off'); t.scrollTop = was;
  const size = parseFloat(getComputedStyle($('p.bkb', t)).fontSize); if (size < 19) out.push('small words: ' + size);
  if (T.height < innerHeight * (innerHeight < 520 ? .4 : .5)) out.push(`only ${Math.round(T.height)}px for the case study`);
  const dn = $('.bkw [data-a=hd]', bk), x = dn && box(dn).width ? dn : $('.bkx', bk), X = box(x); /* while I look for facts, one "Done" button is there instead */ if (X.bottom > innerHeight + 1 || X.right > innerWidth + 1 || X.width < 60) out.push('no close button in sight');
  $$('.btn', $('.bkf', bk)).filter(b => !b.hidden).forEach(b => { const r = box(b); if (r.right > innerWidth + 1 || r.left < 0 || b.scrollWidth > b.clientWidth + 2) out.push('a button is cut off'); });
  const q = $('.bkq', bk), Q = box(q), first = squash(o.q || '').slice(0, 14);
  if (o.wide && o.see) { const P = $('.panel'), r = box(P), a = $('.qq,.kicker,.say,.qst', P); if (box(bk).right > r.left + 1) out.push('the case study covers the answer'); if (!a) out.push('no question beside it'); if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('the answer side is cut off'); const m = $('.foot .r .btn', P); if (m && box(m).bottom > innerHeight + 1) out.push('main button off screen'); }
  else { if (!Q.height || Q.top < -1 || Q.top > (o.wide ? 120 : 5)) out.push('no question bar'); if (Q.height > innerHeight * .4) out.push('the question bar is too tall when small'); if (first && !squash($('.bkqt', q).textContent).includes(first)) out.push('the bar shows a different question'); if (q.scrollWidth > q.clientWidth + 2) out.push('question bar too wide'); }
  const odd = bk.innerText.match(/.{0,20}(undefined|NaN|\[object|\*\*|\[\[|\]\]|\bnull\b).{0,20}/); if (odd) out.push('odd text: ' + odd[0]);
  return Array.from(new Set(out));
}

(async () => {
  const prof = dir && fs.existsSync(path.join(dir, 'Default')), ctx = await chromium.launchPersistentContext(prof ? dir : fs.mkdtempSync(path.join(os.tmpdir(), 'rdm-')), { viewport: { width: w, height: h } });
  const p = ctx.pages()[0]; let at = 'start', n = 0, opened = 0; p.on('pageerror', e => bad.push(at + ': ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push(at + ': ' + m.text()));
  const add = (tag, L) => L.forEach(x => bad.push(`${at} [${tag}] ${x}`)), wait = ms => p.waitForTimeout(ms);
  await p.goto(url); await p.evaluate(() => { G.S.started = 1; G.S.set.calm = true; G.S.prac.hl = {}; G.S.prac.lit = {}; delete G.S.prac.bo; G.save(); });
  if (dir && !prof) { await p.evaluate(() => G.papers.page(G.home)); await p.setInputFiles('input[type=file]', fs.readdirSync(dir).filter(f => /\.pdf$/i.test(f)).map(f => path.join(dir, f))); await p.waitForSelector('.msg.good', { timeout: 200000 }); }
  await p.evaluate(async () => { await G.papers.load(); if (G.papers.stale) await G.papers.tidy(); });
  const place = () => p.evaluate(() => { const t = document.querySelector('.bkt'); return [Math.round(t.scrollTop), t.scrollHeight - t.clientHeight]; });
  const shut = async () => { await p.click('.bkx'); if (await p.$('.bk')) bad.push(at + ': one tap did not close it'); };
  /* find them myself first: one useful, one not. Then it shows what I got, and why */
  const finding = sent => {
    const o = [], $ = x => document.querySelector(x), $$ = x => Array.from(document.querySelectorAll(x)), t = i => $(`.sen[data-s="${i}"]`), W = () => $('.bkw p').textContent; $('[data-a=hunt]').click();
    if ($$('.sen.use').length) o.push('it showed the answers before I looked'); const no = $$('.sen').map(e => +e.dataset.s).find(i => !sent.includes(i)), two = no === undefined ? 1 : 2; t(sent[0]).click(); if (two > 1) t(no).click();
    if ($$('.sen.pick').length !== two) o.push('my taps did not show'); if (!G.S.prac.cur.hu) o.push('my taps are not kept'); $('[data-a=hc]').click();
    if (!/You found 1 useful/.test(W())) o.push('wrong count: ' + W()); if (sent.some(i => !t(i).matches('.use'))) o.push('not every useful one is yellow'); if (two > 1 && !t(no).matches('.nope')) o.push('my wrong one is not marked');
    sent.forEach(i => { t(i).click(); if (!/Why it’s useful: ./.test(W()) || /It’s a fact about this business that/.test(W())) o.push(`sentence ${i} has no reason`); if (W().split(/\s+/).length > 34) o.push(`long reason ${i}: ${W()}`); }); return o;
  };
  /* open it, scroll, highlight, close, open again */
  const tryIt = async (o, mineOnly) => {
    if (!(await p.$('.bk'))) await p.click('.csopen', { timeout: 2500 }); await wait(30); opened++; add('open', await p.evaluate(look, o));
    if (!o.wide || !o.see) { await p.click('.bkqs'); const big = await p.evaluate(() => { const q = document.querySelector('.bkq'), t = document.querySelector('.bkt'); return [q.getBoundingClientRect().height, t.getBoundingClientRect().height, q.querySelectorAll('li').length, q.scrollWidth > q.clientWidth + 2]; }); if (big[1] < 80) add('bigger question', ['no room left for the case study']); if (o.opts && big[2] !== o.opts) add('bigger question', ['the options are missing']); if (big[3]) add('bigger question', ['too wide']); await p.click('.bkqs'); }
    const [, room] = await place(); let s = null;
    for (const f of [.55, .75, .3, 1]) { if (s) break; await p.evaluate(y => { document.querySelector('.bkt').scrollTop = y; }, Math.round(room * f)); await wait(20); s = await p.evaluate(() => { const t = document.querySelector('.bkt'), T = t.getBoundingClientRect(), e = Array.from(t.querySelectorAll('.sen')).find(x => { const r = x.getClientRects()[0]; return r && r.top > T.top + 12 && r.bottom < T.bottom - 12; }); if (!e) return null; const r = e.getClientRects()[0]; return [+e.dataset.s, r.left + Math.min(20, r.width / 2), r.top + r.height / 2]; }); }
    if (s) { await p.mouse.click(s[1], s[2]); if (!(await p.$(`.sen.mine[data-s="${s[0]}"]`))) add('highlight', ['tapping a sentence did not colour it']); } else if (!mineOnly) add('highlight', ['no sentence to tap']);
    const was = await place(); await shut(); await p.click('.csopen'); await wait(25); const now = await place();
    if (Math.abs(was[0] - now[0]) > 3) add('open again', [`was at ${was[0]}, now at ${now[0]}`]); if (s && !(await p.$(`.sen.mine[data-s="${s[0]}"]`))) add('open again', ['my highlight has gone']);
    return { s, was };
  };

  if (what === 'practice') {
    /* ONE=1: one question for each case study, not every question */
    const all1 = process.env.ONE && await p.evaluate(() => { const seen = {}; return G.prac.allIds().filter(id => { if (!G.prac.ready(id)) return false; const c = G.question(id, 5).cs; return c && !seen[c.key] && (seen[c.key] = 1); }); }), ONE = id => !all1 || all1.includes(id);
    const ids = (await p.evaluate(() => G.prac.allIds().filter(id => G.prac.ready(id) && G.question(id, 5).cs))).filter(ONE).filter((_, i) => i % pn === pi), seen = new Set(), kinds = await p.evaluate(ids => ids.map(id => G.question(id, 5).cs.key), ids);
    for (const [i, id] of ids.entries()) {
      at = id; n++; const first = !seen.has(kinds[i]); seen.add(kinds[i]);
      try {
        const q = await p.evaluate(id => { const s = G.S.prac, m = G.qMeta(id); delete s.bo; s.t = m.t[0]; s.f = 'mix'; s.src = 'all'; s.cur = { t: s.t, f: 'mix', id, seed: 5, ph: '', a: null }; G.pracView(); const q = G.question(id, 5); return { key: q.cs.key, q: q.real || q.gg ? q.q : G.plain(q.q), kind: q.kind, opts: q.opts && q.opts.length, sent: q.sent || [], last: G.book.count(q.cs), real: q.real }; }, id);
        if (await p.$('.bk')) add('start', ['opened by itself']);
        const mine = 'My point. This is because of this.', put = q.kind === 'mc' ? () => p.click('.opt[data-l="B"]') : () => p.fill('.answ input,.answ textarea', q.kind === 'write' ? mine : '12'), got = () => p.evaluate(() => (document.querySelector('.opt.sel') || {}).innerText || (document.querySelector('.answ input,.answ textarea') || {}).value || '');
        await put(); const a0 = await got(); if (!a0) add('answer', ['nothing typed']);
        const o = { key: q.key, q: q.q, opts: q.opts, wide, see: 1 }, r = await tryIt(o);
        if (wide) { const both = await p.evaluate(() => { const a = document.querySelector('.answ textarea,.answ input,.answ .opt').getBoundingClientRect(), b = document.querySelector('.bk').getBoundingClientRect(); return a.width > 60 && a.left > b.right - 1; }); if (!both) add('side by side', ['my answer is not beside it']); if (q.kind === 'write') { await p.fill('.answ textarea', mine + ' More.'); await p.fill('.answ textarea', mine); } }
        if (first) { /* close the whole game with it open, then carry on */
          await wait(260); await p.reload(); await p.evaluate(async () => { await G.papers.load(); G.pracView(); }); await wait(120); const now = await place().catch(() => null); if (!now) add('game closed', ['the case study was not open again']); else if (Math.abs(now[0] - r.was[0]) > 3) add('game closed', [`was at ${r.was[0]}, now at ${now[0]}`]); if (r.s && !(await p.$(`.sen.mine[data-s="${r.s[0]}"]`))) add('game closed', ['my highlight has gone']);
          if (q.real) { /* the real page, and zooming in */
            await p.click('[data-a=view]'); await p.waitForSelector('.bkt canvas', { timeout: 20000 }); const wd = () => p.evaluate(() => document.querySelector('.bkt canvas').getBoundingClientRect().width), a = await wd(); await p.click('[data-z="1"]'); const b = await wd(); if (b < a * 1.4) add('real page', ['zoom did nothing']); const blank = await p.evaluate(() => { const c = document.querySelector('.bkt canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 400) if (d[i] < 120) k++; return k; }); if (blank < 60) add('real page', ['the page is blank']); await p.click('[data-z="-1"]'); await p.click('[data-a=view]'); await wait(20);
            await p.click('.bkt [data-zoom]'); if (!(await p.$('.zoomv img'))) add('photo', ['does not zoom']); else await p.click('.zoomv .btn');
          }
        }
        await shut(); if (await got() !== a0) add('after closing', ['my answer changed']);
        /* "I don't get it": the useful parts show on the whole case study and stay there */
        await p.click('[data-a=help]'); await p.click('[data-c=hint]'); let lit = 0; for (let k = 0; k < 8; k++) { if (await p.$('[data-a=lit]')) { lit = 1; break; } const t = await p.textContent('.foot .r .btn'); if (/Try the question/.test(t)) break; await p.click('.foot .r .btn'); }
        if (q.sent.length && !lit) add('help', ['no useful parts step']);
        if (lit) { await wait(30); add('find them', await p.evaluate(finding, q.sent)); await wait(20); add('find page', await p.evaluate(look, Object.assign({}, o, { see: 0 }))); await p.click('[data-a=hd]');
          await p.click('[data-a=lit]'); await wait(30); const u = await p.evaluate(() => { const T = document.querySelector('.bkt').getBoundingClientRect(), L = Array.from(document.querySelectorAll('.sen.use')), r = L[0] && L[0].getClientRects()[0]; return [L.map(x => +x.dataset.s).join(), !!r && r.top >= T.top - 2 && r.top < T.bottom - 10]; });
          if (u[0] !== q.sent.slice().sort((a, b) => a - b).join()) add('help', [`coloured ${u[0]}, wanted ${q.sent}`]); if (!u[1]) add('help', ['did not go to the first useful part']); add('help page', await p.evaluate(look, Object.assign({}, o, { see: 0 }))); add('why', await p.evaluate(() => { const e = document.querySelector('.sen.use:not(.mine)'); if (!e) return []; e.click(); return [/Why it’s useful/.test(document.querySelector('.bkw').textContent) ? '' : 'tapping yellow does not say why', e.matches('.mine') ? 'tapping yellow made it blue' : ''].filter(Boolean); })); await shut();
          await p.click('[data-a=bk]'); if (await got() !== a0) add('after help', ['my answer changed']); await p.click('.csopen'); if ((await p.$$('.sen.use')).length !== q.sent.length) add('after help', ['the useful parts did not stay']); if (r.s && !(await p.$(`.sen.mine[data-s="${r.s[0]}"]`))) add('after help', ['my highlight has gone']);
          await p.click('[data-a=clear]'); if (await p.$('.sen.use,.sen.mine')) add('clear', ['still coloured']); await shut();
        } else await p.evaluate(() => { delete G.S.prac.cur.hp; delete G.S.prac.hl; G.pracView(); });
      } catch (e) { bad.push(id + ' STUCK ' + e.message.split('\n')[0]); }
    }
  }

  if (what === 'rounds') {
    const ids = (await p.evaluate(() => Object.keys(G.BOOKOF))).filter((_, i) => i % pn === pi);
    for (const id of ids) {
      const N = await p.evaluate(id => { G.S.cur = null; G.start(id); return G.S.cur.q.length; }, id); let reads = 0;
      for (let k = 0; k < N; k++) {
        at = `${id} step ${k + 1}`; n++;
        try {
          const s = await p.evaluate(k => { const c = G.S.cur; if (!c.q[k]) return null; c.at = k; c.sub = null; c.bo = 0; delete c.bk; delete G.S.prac.hl; G.run(); const s = G.now.s; return { t: s.type, v: !!c.q[k].v, key: G.book.forStep(G.now.ctx.night, G.now.skill, s), ph: s.ph, id: c.q[k].k || c.q[k].q }; }, k); if (!s || s.v) continue;
          if (s.t === 'read') {
            reads++; const r = await p.evaluate(() => { const t = document.querySelector('.in.bkt'), cs = G.book.story(G.now.s.book), T = t.getBoundingClientRect(), say = t.textContent.replace(/\s+/g, ''), o = []; cs.paras.forEach((q, i) => { if (!say.includes(q.replace(/\s+/g, ''))) o.push('paragraph ' + (i + 1) + ' missing'); }); if (!t.querySelector('.art svg')) o.push('no drawing'); if (t.scrollWidth > t.clientWidth + 2) o.push('scrolls sideways'); if (T.height < innerHeight * .45) o.push('only ' + Math.round(T.height) + 'px to read in'); const b = document.querySelector('.bkn').getBoundingClientRect(); if (b.top < 0 || b.bottom > T.top + 2) o.push('the task is not above it'); return { o, ev: cs.ev.length, off: document.querySelector('.foot .r .btn').disabled }; });
            add('reading', r.o); if (!r.off) add('reading', ['Next works before anything is found']); let tapped = 0; for (const e of await p.$$('.ev[data-i]')) { await e.click(); if (++tapped > 4) break; } if (await p.isDisabled('.foot .r .btn')) for (const e of (await p.$$('.ev[data-i]')).slice(tapped)) await e.click(); if (await p.isDisabled('.foot .r .btn')) add('reading', ['stuck: Next never works']);
            const kept = await p.evaluate(() => { G.run(); return [G.S.cur.ev.length, document.querySelectorAll('.ev.got').length]; }); if (!kept[0] || !kept[1]) add('reading', ['what I found was not kept']); continue;
          }
          if (!s.key) { if (s.ph !== 'problem' && !/talk|explore|sort|mcq/.test(s.t)) add('button', [`no case study button (${s.t})`]); if (await p.$('.csopen')) add('button', ['a button with no case study']); continue; }
          if (!(await p.$('.csopen'))) { add('button', ['missing']); continue; }
          const before = await p.evaluate(() => document.querySelector('.in').innerHTML.length); await tryIt({ key: s.key, wide, see: 1 }, true);
          if (reads && !(await p.$('.ev.got')) && s.key === await p.evaluate(id => G.BOOKOF[id], id)) add('open', ['the clues I found are not coloured']);
          if (wide) { const g = await p.evaluate(() => { const st = document.querySelector('.stage').getBoundingClientRect(), pn = document.querySelector('.panel').getBoundingClientRect(), i = document.querySelector('.in'); return [Math.round(st.height), Math.round(pn.top - st.bottom), i.scrollWidth - i.clientWidth]; }); if (g[0] < 60) add('beside it', ['the picture is squashed: ' + g[0]]); if (g[2] > 3) add('beside it', ['the answer side scrolls sideways']); add('beside it', await p.evaluate(() => Array.from(document.querySelectorAll('.panel .opt,.panel .btn,.panel .card,.panel .slot,.panel .bin')).filter(x => { const r = x.getBoundingClientRect(); return r.width && (x.scrollWidth > x.clientWidth + 2 || r.right > innerWidth); }).map(x => 'cut off: ' + x.innerText.slice(0, 30)))); }
          await shut(); const after = await p.evaluate(() => document.querySelector('.in').innerHTML.length); if (Math.abs(before - after) > 60) add('after closing', ['the step was drawn again']);
        } catch (e) { bad.push(at + ' STUCK ' + e.message.split('\n')[0]); }
      }
      if (reads !== 1) bad.push(`${id}: ${reads} reading steps, wants 1`);
    }
  }

  if (what === 'exam') {
    const L = (await p.evaluate(() => Object.keys(G.MOCKP).concat(G.papers.order().filter(G.papers.has)).flatMap(q => ['B', 'C'].filter(s => (G.MOCKP[q] || G.PWHERE[q]).cs[s] && G.exam.open(q, s)).map(s => [q, s])))).filter((_, i) => i % pn === pi);
    for (const [q, sec] of L) for (const big of q === 'm1' ? [1] : [0, 1]) {
      at = `${q} ${sec} ${big ? 'big text' : 'real page'}`; n++;
      try {
        const ps = await p.evaluate(([q, sec, big]) => { G.S.past = { sits: { t: { p: q, sec, id: 1, at: 1, a: {}, w: {}, pap: {}, flag: {}, used: 0, timer: 0, ph: 'do' } }, log: [], cur: 't', big, nopage: 1 }; G.save(); G.examView(); return G.exam.screens(q, sec).length; }, [q, sec, big]);
        const load = () => p.waitForFunction(() => { const b = document.querySelector('.xbook'), L = Array.from(b.querySelectorAll('img')); return !b.hidden && (L.length || b.querySelector('.art svg')) && L.every(i => i.complete && i.naturalWidth > 40); }, null, { timeout: 25000 });
        for (const k of [1, ps - 1]) {
          await p.evaluate(k => { G.S.past.sits.t.at = k; G.examView(); }, k); const ta = await p.$('.xta'); if (ta) await ta.fill('My answer stays.'); const y0 = await p.evaluate(() => { const b = document.querySelector('.xbody'); b.scrollTop = 200; return b.scrollTop; });
          await p.click('[data-a=book]'); await load(); await wait(60); opened++;
          add('open', await p.evaluate(([q, sec, big, split]) => {
            const o = [], b = document.querySelector('.xbook'), B = b.getBoundingClientRect(), cs = q === 'm1' ? G.book.story(q + sec) : G.book.real(q, sec), imgs = Array.from(b.querySelectorAll('img')), say = b.textContent.replace(/\s+/g, '');
            if (big) { cs.paras.forEach((x, i) => { if (!say.includes(x.replace(/\s+/g, ''))) o.push('paragraph ' + (i + 1) + ' missing'); }); if (imgs.length !== cs.pics.length + cs.figs.length) o.push(`${imgs.length} pictures, wants ${cs.pics.length + cs.figs.length}`); } else if (imgs.length !== cs.pg.length) o.push(`${imgs.length} pages, wants ${cs.pg.length}`);
            imgs.forEach(i => { const r = i.getBoundingClientRect(); if (r.width < 55 || r.right > B.right + 1) o.push('a picture is cut off or tiny'); }); if (b.scrollWidth > b.clientWidth + 2) o.push('scrolls sideways'); b.scrollTop = 1e6; const E = Array.from(b.querySelector('.xbin').querySelectorAll('p,img,small,svg,table')).pop().getBoundingClientRect(); if (E.bottom > B.bottom + 1) o.push('the end is cut off'); if (B.height < innerHeight * .5) o.push('not much room: ' + Math.round(B.height));
            const k = document.querySelector('.xkq').getBoundingClientRect(); if (!split && (k.height < 30 || k.top > B.top + 2 || k.top < B.top - 2)) o.push('the question is not at the top'); const c = getComputedStyle(b).backgroundColor; if (c !== 'rgb(255, 255, 255)') o.push('not white: ' + c);
            return o;
          }, [q, sec, big, w >= 900]));
          const y = await p.evaluate(() => { const b = document.querySelector('.xbook'); b.scrollTop = Math.round((b.scrollHeight - b.clientHeight) * .5); return b.scrollTop; }); await wait(20); if (w < 900) { await p.click('.xkq .xb'); await p.click('.xkq .xb'); }
          await p.click('[data-a=book]'); const y1 = await p.evaluate(() => document.querySelector('.xbody').scrollTop); if (Math.abs(y1 - y0) > 2) add('closed', [`lost my place in the questions: ${y0}, now ${y1}`]); if (ta && await p.inputValue('.xta') !== 'My answer stays.') add('closed', ['my answer changed']);
          await p.click('[data-a=book]'); await wait(40); const y2 = await p.evaluate(() => document.querySelector('.xbook').scrollTop); if (Math.abs(y2 - y) > 3) add('open again', [`was at ${y}, now at ${y2}`]); await p.click('[data-a=book]');
        }
      } catch (e) { bad.push(at + ' STUCK ' + e.message.split('\n')[0]); }
    }
  }
  const all = Array.from(new Set(bad)); console.log(`${size} ${what} ${part}: ${n} places, opened ${opened} times, ${all.length} problems`); all.slice(0, +(process.env.MAX || 20)).forEach(x => console.log('  ', x)); await ctx.close(); process.exit(all.length ? 1 : 0);
})();
