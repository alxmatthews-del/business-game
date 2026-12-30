/* Written answers. One bank of model answers (content/answers.js) drives everything:
   level 1 order it, level 2 finish it, level 3 write it, then a tick-list for that kind of question.
   In a model:  ^As a result^ is a connective (one linked step),  ~£25~ is a case study detail,  _brand_ is a key term. */
(function () {
  const G = window.G, W = G.W, K = G.K, T = G.T, h = G.h, $ = G.$, $$ = G.$$, say = G.sayHTML;
  const MARKS = { State: 1, Outline: 2, Explain: 3, Discuss: 6, Analyse: 6, Justify: 9, Evaluate: 12 };
  G.CONN = ['because', 'leading to', 'leads to', 'therefore', 'consequently', 'thus', 'as a result'];
  G.bank = {};
  /* A(id, command word, question, paragraphs, extras) */
  G.answers = list => Object.keys(list).forEach(id => { const [cmd, q, paras, o] = list[id]; G.bank[id] = Object.assign({ id, cmd, q, paras, marks: MARKS[cmd] }, o); });
  K.answer = (id, pic) => Object.assign({ type: 'answer', pic }, G.bank[id]);
  const flat = s => s.paras.reduce((a, p, i) => a.concat(p.map((t, k) => ({ t, p: i, k }))), []);
  const many = (s, re) => (s.match(re) || []).length;
  G.countAnswer = s => { const x = flat(s).map(b => b.t); return { steps: s.paras.map(p => many(p.join(' '), /\^[^^]+\^/g)), all: many(x.join(' '), /\^[^^]+\^/g), ev: new Set((x.join(' ').match(/~[^~]+~/g) || []).map(q => q.toLowerCase())).size, key: many(x.join(' '), /_[^_]+_/g) }; };
  const plain = t => t.replace(/[\^~_|]/g, '');
  const ink = t => t.replace(/\|/g, '').replace(/\^([^^]+)\^/g, '<em class="aw con">$1</em>').replace(/~([^~]+)~/g, '<em class="aw ev2">$1</em>').replace(/_([^_]+)_/g, '<em class="aw key">$1</em>').replace(/(However|This depends on)/g, '<em class="aw dec">$1</em>');
  G.inkAnswer = ink; G.plainAnswer = plain;
  G.starterOf = b => { const m = b.t.split('|'); if (m.length > 1) return G.plainAnswer(m[0]).trim(); const c = b.t.match(/^\^[^^]+\^,?/); if (c) return G.plainAnswer(c[0]).replace(/,$/, ''); const w = G.plainAnswer(b.t).split(' '); return w.slice(0, Math.min(4, Math.max(2, Math.ceil(w.length / 2)))).join(' '); };
  const isCase = s => /State|Outline|Analyse|Justify|Evaluate/.test(s.cmd);
  const legend = s => `<div class="leg"><em class="aw con">connective</em>${isCase(s) ? '<em class="aw ev2">case study detail</em>' : ''}${/_/.test(flat(s).map(b => b.t).join('')) ? '<em class="aw key">key term</em>' : ''}${/Justify|Evaluate/.test(s.cmd) ? '<em class="aw dec">judgement words</em>' : ''}</div>`;
  const whole = s => s.paras.map(p => `<p>${p.map(ink).join(' ')}</p>`).join('');
  const JOBS = {
    Outline: ['A point, a connective and a case study detail'], Explain: ['One point, then two linked steps'],
    Discuss: ['First point, then 3 linked steps', 'Second point, then 3 linked steps'], Analyse: ['First point, 3 linked steps, case details', 'Second point, 3 linked steps, case details'],
    Justify: ['Say which option. Give its advantages', 'However… its drawbacks', 'Decide. Give the key reason. This depends on…'], Evaluate: ['One side, with 3 linked steps', 'However… the other side, with 3 linked steps', 'Decide. Give the key reason. This depends on…']
  };
  G.JOBS = JOBS;
  /* the tick-list for each kind of question */
  const TICK = {
    State: ['One short, correct point', 'A detail from the case study'],
    Outline: ['A correct point', 'A connective, like “as a result”', 'A detail from the case study'],
    Explain: ['The point comes first', 'Only **one** point (no “also” or “or”)', 'Two linked steps, each with a connective', 'I didn’t copy out the question'],
    Discuss: ['Two paragraphs, with a line between', '3 linked steps in **each** paragraph (6 in all)', 'About 3 points that show I know the key term', 'I kept using the key term'],
    Analyse: ['Two different points, one paragraph each', 'At least 5 linked steps in all', 'At least 4 case study details', 'I **used** the details, not just copied them'],
    Justify: ['Three paragraphs, all about **one** option', 'Paragraph 2 starts with “However”', 'At least 5 linked steps in all', 'At least 3 case study details', 'I used “this depends on”', 'My conclusion adds a **new** key reason'],
    Evaluate: ['Three paragraphs', 'Paragraph 2 starts with “However”', '3 linked steps in **every** paragraph', 'Lots of case study details', 'I explained the key business ideas', 'I used “this depends on”', 'My conclusion adds a **new** key reason']
  };
  G.TICK = TICK;
  G.words['connective'] = 'A joining word like because, therefore or as a result. It shows how one thing causes the next.';
  G.words['linked step'] = 'A sentence that says why, or what happens next. It starts with a connective.';
  const LV = ['Order it', 'Finish it', 'Write it'];
  const open = cmd => Math.max(1, Math.min(3, (G.S.exam || {})[cmd] || 1));
  G.levelOpen = open;
  const spotted = t => { const x = ' ' + t.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/ +/g, ' ') + ' '; return G.CONN.reduce((a, c) => a + x.split(' ' + c + ' ').length - 1, 0); };
  G.spotted = spotted;

  W.answer = (s, ctx) => {
    let st = ctx.sub; const n = flat(s), tot = G.countAnswer(s), cs = isCase(s), one = s.cmd === 'State';
    if (!st || st.v !== 2) st = { v: 2, lv: s.lv ? Math.min(s.lv, open(s.cmd)) : ctx.night && ctx.night.training ? open(s.cmd) : Math.min(2, open(s.cmd)), i: 0, miss: 0, txt: [], got: [] };
    const keep = () => ctx.save(st); ctx.ans = st; ctx.flat(); G.scene(ctx, s);
    const pops = (q, story) => `<div class="qrow left">${q ? '<button type="button" class="btn quiet qb">The question</button>' : ''}${story && s.story ? '<button type="button" class="btn quiet stb">The story</button>' : ''}</div>`;
    const head = () => one ? G.qLine(s) + (s.info ? G.infoHTML(s) : '') + pops(0, 1) : pops(1, 1);
    const LVSAY = ['Put ready-made sentences in the right order.', 'I start each sentence. You finish it.', 'Write the whole answer. Then mark it yourself.'];
    const start = () => {
      ctx.count('Pick a level'); const top = open(s.cmd);
      ctx.inn.innerHTML = G.qLine(s) + (s.info ? G.infoHTML(s) : '') + pops(0, 1) + `<div class="lvls" role="group" aria-label="Level">${LV.map((x, i) => `<button type="button" data-lv="${i + 1}" class="${st.lv === i + 1 ? 'on' : ''}" ${i + 1 > top ? 'disabled' : ''}><b>${i + 1 > top ? '🔒 ' : ''}Level ${i + 1}</b>${x}</button>`).join('')}</div>` + `<p class="job lvt">${LVSAY[st.lv - 1]}</p>`; bind();
      $$('[data-lv]', ctx.inn).forEach(q => q.onclick = () => { st.lv = +q.dataset.lv; keep(); G.snd('tick'); start(); });
      ctx.main('Start', () => { st.on = 1; keep(); go(); });
    };
    const chain = (done, ev) => { const all = tot.all; return one ? '' : `<div class="chn"><span class="lks">${Array.from({ length: all }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span><span><b>${done}</b> of ${all} linked step${all === 1 ? '' : 's'}${cs ? `. <b>${ev}</b> case detail${ev === 1 ? '' : 's'}` : ''}</span></div>`; };
    const bind = () => { const b = $('.stb', ctx.inn), q = $('.qb', ctx.inn); if (q) q.onclick = () => G.pop(`<h3>The question</h3>${G.qLine(s)}${s.info ? G.infoHTML(s) : ''}`); if (b) b.onclick = () => G.pop(`<h3>The story</h3><div class="read paper" style="max-height:56vh;overflow:auto">${T(s.story)}</div>`); };
    const go = () => { if (!st.on && !one) return start(); if (st.mark) return st.mark === 2 ? ticks() : compare(); if (st.lv === 1) return one ? choose() : order(); if (st.lv === 2) return finish(); write(); };
    const upTo = i => G.countAnswer({ paras: [n.slice(0, i).map(b => b.t)] });

    /* level 1 */
    const choose = () => {
      ctx.inn.innerHTML = head() + say('Which one **earns the mark**?') + `<div class="opts">${ctx.r.shuffle([0, 1]).map(i => `<button type="button" class="opt" data-i="${i}"><span>${i ? plain(s.weak[0]) : plain(s.paras[0][0])}</span></button>`).join('')}</div>`; bind(); ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { if (b.dataset.i === '1') { const why = s.weak[1] || 'Right idea, but it could be about **any** business. It needs a detail from the story.'; if (ctx.isQ) return ctx.wrong({ did: `You picked “${plain(s.weak[0])}”`, why: 'It’s true, and nice and short.', fix: why }); st.miss++; keep(); b.classList.add('no'); b.disabled = true; G.snd('no'); return G.setFb(ctx, 'no', why); } st.i = n.length; keep(); show(); });
    };
    const order = () => {
      if (st.i >= n.length) return show();
      const p = n[st.i].p, mine = n.map((b, i) => i).filter(i => n[i].p === p), left = mine.filter(i => i >= st.i), done = mine.filter(i => i < st.i), c = upTo(st.i), cards = G.rng(st.i * 7 + n.length + 3).shuffle([st.i].concat(s.trap && !p && !st.trap ? [-1] : [], G.rng(st.i + 5).shuffle(left.slice(1))).slice(0, 3));
      ctx.count('');
      ctx.inn.innerHTML = head() + chain(c.all, c.ev) + (s.paras.length > 1 ? `<p class="job"><b>Paragraph ${p + 1} of ${s.paras.length}.</b> ${JOBS[s.cmd][p]}</p>` : '') + `<button type="button" class="bin ansbin">${done.slice(-1).map(i => `<span class="dn">${ink(n[i].t)}</span>`).join('')}<small>${done.length ? 'What comes next?' : 'What comes first?'}</small></button><div class="tray col">${cards.map(i => `<button type="button" class="card" data-i="${i}">${plain(i < 0 ? s.trap[0] : n[i].t)}</button>`).join('')}</div>`;
      bind(); ctx.main(null); const bin = $('.bin', ctx.inn);
      G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => [bin], one: true, drop: q => {
        const i = +q.dataset.i;
        if (i === st.i) { st.i++; keep(); G.snd('ok'); G.setFb(ctx); const end = st.i >= n.length, brk = !end && n[st.i].p !== p; if (end || brk) { const k = upTo(st.i); $('.tray', ctx.inn).remove(); bin.innerHTML = mine.map(x => `<span class="dn">${ink(n[x].t)}</span>`).join(''); $('.chn', ctx.inn).outerHTML = chain(k.all, k.ev); G.setFb(ctx, 'yes', `That paragraph has **${tot.steps[p]} linked step${tot.steps[p] === 1 ? '' : 's'}**.`); ctx.main(end ? 'Finish' : 'Next paragraph', () => { G.setFb(ctx); order(); }); } else order(); return; }
        st.miss++; if (i < 0) st.trap = 1; keep(); G.snd('no'); G.jolt(q);
        if (i < 0) { q.classList.add('used'); q.style.opacity = .35; }
        G.setFb(ctx, 'no', i < 0 ? (s.trap[1] || (s.cmd === 'Explain' ? '“Also” starts a **second point**. Explain wants one point, linked twice.' : 'True for any business, so it earns nothing extra. Find the one with a **detail from the story**.')) : n[st.i].k === 0 ? 'Start with the **point**. That card links back to something, so it comes later.' : 'Good sentence, but it comes later. What happens **straight after** the last one?');
      } });
    };
    const readIt = () => G.pop(`<h3>The whole answer</h3><div class="read paper ansm" style="max-height:56vh;overflow:auto">${whole(s)}</div>`);
    const show = () => {
      ctx.count(''); ctx.inn.innerHTML = one ? G.qLine(s) + legend(s) + `<div class="read paper ansm">${whole(s)}</div>` + say('One short point, tied to the story.', 'small')
        : `<div class="slate ansm">${s.paras.length > 1 ? `<b>${s.paras.length} paragraphs</b>` : ''}${chain(tot.all, tot.ev)}</div>` + legend(s) + (s.paras.length > 1 ? '' : `<div class="read paper ansm">${whole(s)}</div>`);
      if (s.paras.length > 1) ctx.alt('Read the whole answer', readIt);
      if (ctx.isQ && st.miss > n.length / 2 + 1) return ctx.wrong({ did: 'Several sentences bounced back.', why: 'They were all true, so the order is easy to mix up.', fix: 'Point first. Then ask “so what happens next?” after every sentence.' });
      win(null);
    };
    const win = msg => { const was = open(s.cmd); G.S.exam = G.S.exam || {}; if (st.lv >= was && was < 3) { G.S.exam[s.cmd] = was + 1; G.save(); msg = (msg ? msg + ' ' : '') + `**Level ${was + 1} unlocked** for ${s.cmd}: ${['', 'finish it', 'write it'][was]}.`; } ctx.right(msg || s.yes || 'Point first, then link after link.', $('.read,.slate', ctx.inn), st.miss); };

    /* level 2 */
    const starter = G.starterOf;
    const nudge = b => b.k === 0 ? (b.p === 2 ? 'Make your **decision**.' : b.p === 1 && /Justify|Evaluate/.test(s.cmd) ? 'Now the **other side**.' : 'Make your **point**.') : /This depends on/.test(b.t) ? 'What could make it succeed or fail? Customers, rivals, workers or the economy?' : /because/.test(starter(b)) ? '**Why** is that?' : '**So what** happens next?';
    const finish = () => {
      if (st.i >= n.length) { st.mark = 1; keep(); return compare(); }
      const b = n[st.i], sr = starter(b), prev = st.i && n[st.i - 1].p === b.p ? st.txt[st.i - 1] : ''; ctx.count(`Sentence ${st.i + 1} of ${n.length}`);
      ctx.inn.innerHTML = head() + chain(upTo(st.i).all, upTo(st.i).ev) + (prev ? `<p class="job"><b>You wrote:</b> ${G.esc(starter(n[st.i - 1]) + ' ' + prev)}</p>` : '') + say(nudge(b) + (cs && /~/.test(b.t) ? ' Use a **case detail**.' : '')) + `<p class="startr">${sr}…</p><textarea aria-label="Finish the sentence" placeholder="Finish it"></textarea>`;
      const ta = $('textarea', ctx.inn); ta.value = st.txt[st.i] || ''; const upd = () => ctx.main('Add it', () => { st.i++; keep(); G.snd('drop'); finish(); }, ta.value.trim().length < 6); ta.oninput = () => { st.txt[st.i] = ta.value; keep(); upd(); }; upd(); bind();
      ctx.alt('Show me one', () => G.pop(`<h3>One way to finish it</h3><p>${ink(b.t)}</p>`));
    };
    const mineText = () => st.lv === 2 ? s.paras.map((p, pi) => n.map((b, i) => b.p === pi ? (starter(b) + ' ' + (st.txt[i] || '').trim()) : '').filter(Boolean).join(' ')).join('\n\n') : (st.txt[0] || '');

    /* six words in a row from the question means it has been copied */
    const wds = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean), copied = t => { const q = ' ' + wds(s.q).join(' ') + ' ', w = wds(t); for (let i = 0; i + 6 <= w.length; i++) if (q.includes(' ' + w.slice(i, i + 6).join(' ') + ' ')) return true; return false; };

    /* level 3 */
    const write = () => {
      ctx.count('Your turn');
      ctx.inn.innerHTML = head() + (JOBS[s.cmd] && JOBS[s.cmd].length < 2 ? `<p class="job">${JOBS[s.cmd][0]}</p>` : JOBS[s.cmd] ? `<ol class="plan">${JOBS[s.cmd].map(j => `<li>${j}</li>`).join('')}</ol>` : say('One short point, with a detail from the story.')) + (st.paper ? say('Write it on paper. Then come back and tick your list.') : `<textarea class="tall" aria-label="Your answer" placeholder="Start with your point. Don’t copy the question."></textarea><p class="job lv" aria-live="polite"></p>`);
      const ta = $('textarea', ctx.inn), upd = () => { const t = ta ? ta.value : ''; ctx.main('Compare it', () => { st.mark = 1; keep(); compare(); }, !!ta && t.trim().length < 10); if (!ta) return; const k = spotted(t), w = t.toLowerCase().match(/\b(also|or)\b/); $('.lv', ctx.inn).innerHTML = !t.trim() ? '' : `Connectives spotted: <b>${k}</b>${s.paras.length > 1 ? `. Paragraphs: <b>${t.trim().split(/\n+/).filter(x => x.trim()).length}</b>` : ''}` + (copied(t) ? '<br><b>Careful:</b> that looks like the question copied out. It earns nothing, so start with your point.' : '') + (s.cmd === 'Explain' && w ? `<br><b>Careful:</b> “${w[0]}” often starts a second point. You only need one.` : ''); };
      if (ta) { ta.value = st.txt[0] || ''; ta.oninput = () => { st.txt[0] = ta.value; keep(); upd(); }; } upd(); bind();
      const row = h('<div class="qrow"></div>'); ctx.inn.appendChild(row);
      const q = (t, fn) => { const b = h(`<button type="button" class="btn quiet">${t}</button>`); b.onclick = fn; row.appendChild(b); };
      if (ta) q('I’m stuck', () => { const a = n[0], b = n[1]; if (!ta.value.trim()) { ta.value = starter(a) + ' '; st.txt[0] = ta.value; keep(); upd(); } G.pop(`<h3>Get some marks</h3><p>Never leave a blank. Write **one point** and **one linked step**.</p><p>1. Finish this: “${starter(a)}…”</p>${b ? `<p>2. Then add: “${starter(b)}…”</p>` : ''}`.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')); });
      q(st.paper ? 'I’ll type it' : 'I’ll use paper', () => { st.paper = !st.paper; keep(); write(); });
    };

    /* compare, then tick */
    const paper = () => st.paper && st.lv === 3;
    const compare = () => {
      const i = Math.min(st.cmp || 0, s.paras.length - 1), N = s.paras.length, mine = mineText().split(/\n+/).filter(x => x.trim()), last = i === N - 1;
      const m = paper() ? 'Yours is on paper.' : N === 1 ? mine.join(' ') : last ? mine.slice(i).join(' ') : mine[i]; ctx.alt(null);
      ctx.count(N > 1 ? `Compare ${i + 1} of ${N}` : 'Compare them');
      ctx.inn.innerHTML = `<div class="slate ansm"><b>Yours</b><p>${m ? G.esc(m.trim()) : `You didn’t start a new paragraph here. This answer needs ${N}.`}</p></div>` + legend(s) + `<div class="read paper ansm"><b>One good answer</b><p>${s.paras[i].map(ink).join(' ')}</p></div>`;
      ctx.main(last ? 'Tick my list' : 'Next paragraph', () => { if (last) { st.mark = 2; st.cmp = 0; } else st.cmp = i + 1; keep(); if (last) ticks(); else compare(); });
    };
    const ticks = () => {
      const L = TICK[s.cmd], t = mineText(), k = st.paper && st.lv === 3 ? null : spotted(t); ctx.count('Mark your own');
      ctx.inn.innerHTML = say('Be honest. Tick what **yours** has.') + (k === null || one ? '' : `<p class="job">Connectives the game spotted in yours: <b>${k}</b>. The model has <b>${tot.all}</b>${cs ? ` and <b>${tot.ev}</b> case details` : ''}.</p>`) + `<div class="opts">${L.map((c, i) => `<button type="button" class="check" role="checkbox" aria-checked="${st.got.includes(i)}"><span class="bx">${G.ICON.tick}</span><span>${T(c)}</span></button>`).join('')}</div>`;
      $$('.check', ctx.inn).forEach((b, i) => b.onclick = () => { const at = st.got.indexOf(i); if (at < 0) st.got.push(i); else st.got.splice(at, 1); b.setAttribute('aria-checked', at < 0); G.snd('tick'); keep(); });
      ctx.alt('Look at them again', () => { st.mark = 1; keep(); compare(); });
      ctx.main('Done', () => { ctx.alt(null); const miss = L.filter((_, i) => !st.got.includes(i)); if (!st.got.length && ctx.isQ) return ctx.wrong({ did: 'You marked your own answer, and it needs more work.', why: 'Long answers take a few goes to stick.', fix: `Get this in first: **${L[0].replace(/\*\*/g, '')}**.` }); ctx.inn.innerHTML = `<div class="slate"><b>${st.got.length} of ${L.length}</b> on your list</div>`; win(miss.length ? `Good honest marking. Next time, add this: ${miss[0]}.` : 'Everything on the list. Well done!'); });
    };
    go();
  };

  /* a finished answer, one paragraph at a time, with the colours explained */
  W.model = (s, ctx) => {
    let i = 0; const c = G.countAnswer(s); ctx.flat(); G.scene(ctx, s);
    const draw = () => { const p = s.paras[i]; ctx.count(''); ctx.inn.innerHTML = G.qLine(s) + (JOBS[s.cmd] ? `<p class="job">${s.paras.length > 1 ? `<b>Paragraph ${i + 1} of ${s.paras.length}.</b> ` : ''}${JOBS[s.cmd][i]}</p>` : '') + legend(s) + `<div class="read paper ansm"><p>${p.map(ink).join(' ')}</p></div>` + (c.steps[i] ? say(`Count them: **${c.steps[i]} linked step${c.steps[i] === 1 ? '' : 's'}**.`, 'small') : ''); ctx.main(i < s.paras.length - 1 ? 'Next paragraph' : 'Next', () => { if (++i < s.paras.length) draw(); else ctx.next(); }); };
    draw();
  };
  /* a weak answer to fix.  opts: right one first, then [words, why not] */
  W.weak = (s, ctx) => {
    ctx.flat(); G.scene(ctx, s); const L = ctx.r.shuffle(s.opts.map((_, i) => i));
    ctx.inn.innerHTML = G.qLine(s) + `<div class="read paper ansm"><b>A weak answer: ${s.got}</b><p>${s.weak}</p></div>` + say(s.say || 'What would fix it?') + `<div class="opts">${L.map(i => `<button type="button" class="opt" data-i="${i}"><span>${T(s.opts[i][0])}</span></button>`).join('')}</div>`;
    ctx.main(null);
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i) { b.classList.add('no'); b.disabled = true; G.snd('no'); return G.setFb(ctx, 'no', s.opts[i][1]); } G.snd('ok'); ctx.inn.innerHTML = G.qLine(s) + `<div class="read paper ansm"><b>Fixed: ${s.now}</b><p>${ink(s.fixed)}</p></div>`; G.setFb(ctx, 'yes', s.yes); ctx.main('Next', ctx.next); });
  };

  /* what each command word wants, said the same way everywhere */
  const TIP = {
    Explain: ['3 marks, about 3 sentences. **One** point first, then two [[linked steps|linked step]].', '3 marks. One point only. “Also” and “or” start a second point, so leave them out.', '3 marks. Don’t copy the question. Point first, then “because”, then “as a result”.'],
    Discuss: ['6 marks. **Two paragraphs**, with **3 linked steps** in each. Keep using the key term.', '6 marks. Without linked steps, you can only get 3. Leave a line between your two paragraphs.', '6 marks. For an **impact**, one good and one bad is best. 3 linked steps each.'],
    Analyse: ['6 marks. **Two** points, one paragraph each. 5 linked steps and 4 case study details.'],
    Justify: ['9 marks, about 10 minutes. Pick **one** option. Advantages, then “However”, then decide with “this depends on”.'],
    Evaluate: ['12 marks, only in Section C. One side, “However”, then decide. **3 linked steps** in every paragraph.']
  };
  /* tipFor('Explain', 'extra words for this question', which tip) */
  K.tipFor = (cmd, lead, i) => K.tip(`**[[${cmd}]]**: ${TIP[cmd][(i || 0) % TIP[cmd].length]}${lead ? ' ' + lead : ''}`, cmd === 'Explain' ? null : 'A bigger one!');

  /* ---------------- exam training: one kind of question by itself ---------------- */
  G.examMenu = function () {
    const app = document.getElementById('app'), mark = id => G.S.done[id] ? '<span class="d">Done</span>' : (G.S.cur && G.S.cur.n === id) || (G.S.parked && G.S.parked[id]) ? '<span class="d" style="background:#B65F00">Halfway</span>' : '', row = id => `<button type="button" class="nbtn" data-n="${id}"><span>${G.nights[id].menu || G.nights[id].title}</span>${mark(id)}</button>`;
    app.innerHTML = `<div class="scr"><div class="sheet"><header><h2>Exam training</h2><button type="button" class="btn" data-a="x" style="padding:9px 18px 11px;min-height:46px">Back</button></header><div class="body">${G.TRAIN.map(t => `<div class="tcard"><div class="h"><b>${t.name}</b>${MARKS[t.cmd] ? `<span class="lvn">Level ${open(t.cmd)} of 3 open</span>` : ''}</div>${t.ids.map(row).join('')}</div>`).join('')}</div></div></div>`;
    $('[data-a=x]', app).onclick = () => G.map();
    $$('[data-n]', app).forEach(b => b.onclick = () => G.open(b.dataset.n));
  };
})();
