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
  K.answer = (id, pic, o) => Object.assign({ type: 'answer', pic }, G.bank[id], o);
  const flat = s => s.paras.reduce((a, p, i) => a.concat(p.map((t, k) => ({ t, p: i, k }))), []);
  const many = (s, re) => (s.match(re) || []).length;
  G.countAnswer = s => { const x = flat(s).map(b => b.t); return { steps: s.paras.map(p => many(p.join(' '), /\^[^^]+\^/g)), all: many(x.join(' '), /\^[^^]+\^/g), ev: new Set((x.join(' ').match(/~[^~]+~/g) || []).map(q => q.toLowerCase())).size, key: many(x.join(' '), /_[^_]+_/g) }; };
  const plain = t => t.replace(/[\^~_|]/g, '');
  const ink = t => t.replace(/\|/g, '').replace(/\^([^^]+)\^/g, '<em class="aw con">$1</em>').replace(/~([^~]+)~/g, '<em class="aw ev2">$1</em>').replace(/_([^_]+)_/g, '<em class="aw key">$1</em>').replace(/(However|This depends on)/g, '<em class="aw dec">$1</em>');
  G.inkAnswer = ink; G.plainAnswer = plain;
  G.starterOf = b => { const m = b.t.split('|'); if (m.length > 1) return G.plainAnswer(m[0]).trim(); const c = b.t.match(/^\^[^^]+\^,?/); if (c) return G.plainAnswer(c[0]).replace(/,$/, ''); const w = G.plainAnswer(b.t).split(' '); return w.slice(0, Math.min(4, Math.max(2, Math.ceil(w.length / 2)))).join(' '); };
  const isCase = s => /State|Outline|Analyse|Justify|Evaluate/.test(s.cmd);
  const legend = s => `<div class="leg"><em class="aw con">joining words</em>${isCase(s) ? '<em class="aw ev2">case study facts</em>' : ''}${/_/.test(flat(s).map(b => b.t).join('')) ? '<em class="aw key">business words</em>' : ''}${/Justify|Evaluate/.test(s.cmd) ? '<em class="aw dec">deciding words</em>' : ''}</div>`;
  const whole = s => s.paras.map(p => `<p>${p.map(ink).join(' ')}</p>`).join('');
  const JOBS = {
    Outline: ['One point. Then a joining word, and what happens next. Use a fact from the case study'], Explain: ['One point, then 2 [[linked steps|linked step]]'],
    Discuss: ['Your first point, then 3 [[linked steps|linked step]]', 'Your second point, then 3 [[linked steps|linked step]]'], Analyse: ['Your first point, then 3 [[linked steps|linked step]]. Use case study facts', 'Your second point, then 3 [[linked steps|linked step]]. Use case study facts'],
    Justify: ['Choose one option. Say what’s good about it', 'Start with “However”. Say what’s bad about the same option', 'Say what you decide and your main reason. Then “This depends on…”'], Evaluate: ['Write the reasons **for**, with 3 [[linked steps|linked step]]', 'Start with “However”. Write the reasons **against**, with 3 [[linked steps|linked step]]', 'Say what you decide and your main reason. Then “This depends on…”']
  };
  G.JOBS = JOBS;
  /* the tick-list for each kind of question */
  const TICK = {
    State: ['I wrote one short, correct point', 'I used a fact from the case study'],
    Outline: ['I made a correct point', 'I used a joining word, like “as a result”', 'I used a fact from the case study'],
    Explain: ['My first sentence is my point', 'I made only **one** point (no “also” or “or”)', 'I added 2 linked steps, each with a joining word', 'I didn’t copy the question'],
    Discuss: ['I wrote 2 paragraphs, with a gap between them', 'I wrote 3 linked steps in **each** paragraph', 'I showed that I know what the business word means', 'I used the business word more than once'],
    Analyse: ['I wrote 2 different points, one in each paragraph', 'I wrote at least 5 linked steps in total', 'I used at least 4 facts from the case study', 'I said why each fact **matters**'],
    Justify: ['I wrote 3 paragraphs, all about **one** option', 'My paragraph 2 starts with “However”', 'I wrote at least 5 linked steps in total', 'I used at least 3 facts from the case study', 'I used “this depends on”', 'My last paragraph gives a **new** reason'],
    Evaluate: ['I wrote 3 paragraphs', 'My paragraph 2 starts with “However”', 'I wrote 3 linked steps in **every** paragraph', 'I used lots of facts from the case study', 'I used business words and showed I know them', 'I used “this depends on”', 'My last paragraph gives a **new** reason']
  };
  G.TICK = TICK;
  G.words['connective'] = 'A joining word, like because, therefore or as a result. It shows that one thing causes another.';
  G.words['linked step'] = 'A sentence that says what happens next, because of the sentence before. It starts with a joining word, like “As a result” or “Therefore”.';
  const LV = ['Order it', 'Finish it', 'Write it'], GO = ['Put them in order', 'Finish the sentences', 'Write my answer'];
  const open = cmd => Math.max(1, Math.min(3, (G.S.exam || {})[cmd] || 1));
  G.levelOpen = open;
  const spotted = t => { const x = ' ' + t.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/ +/g, ' ') + ' '; return G.CONN.reduce((a, c) => a + x.split(' ' + c + ' ').length - 1, 0); };
  G.spotted = spotted;

  W.answer = (s, ctx) => {
    let st = ctx.sub; const n = flat(s), tot = G.countAnswer(s), cs = isCase(s), one = s.cmd === 'State';
    if (!st || st.v !== 2) st = { v: 2, lv: s.lv ? Math.min(s.lv, open(s.cmd)) : ctx.night && ctx.night.training ? open(s.cmd) : Math.min(2, open(s.cmd)), i: 0, miss: 0, txt: [], got: [] };
    const keep = () => ctx.save(st); ctx.ans = st; ctx.flat(); G.scene(ctx, s);
    const pops = q => q ? '<div class="qrow left"><button type="button" class="btn quiet qb">The question</button></div>' : '';
    const head = () => one ? G.qLine(s) + (s.info ? G.infoHTML(s) : '') + '' : pops(1);
    const LVSAY = ['Easiest. The sentences are written for you. You put them in order.', 'Medium. The game starts each sentence. You finish it.', 'Hardest. You write the whole answer, then mark it yourself.'];
    const start = () => {
      ctx.count('Choose a level'); const top = open(s.cmd);
      ctx.inn.innerHTML = G.qLine(s) + (s.info ? G.infoHTML(s) : '') + `<div class="lvls" role="group" aria-label="Level">${LV.map((x, i) => `<button type="button" data-lv="${i + 1}" class="${st.lv === i + 1 ? 'on' : ''}" ${i + 1 > top ? 'disabled' : ''}><b>${i + 1 > top ? '🔒 ' : ''}Level ${i + 1}</b>${x}</button>`).join('')}</div>` + `<p class="job lvn">${LVSAY[st.lv - 1]}</p>`; bind();
      $$('[data-lv]', ctx.inn).forEach(q => q.onclick = () => { st.lv = +q.dataset.lv; keep(); G.snd('tick'); start(); });
      ctx.main(GO[st.lv - 1], () => { st.on = 1; keep(); go(); });
    };
    const chain = (done, ev) => { const all = tot.all; return one ? '' : `<div class="chn"><span class="lks">${Array.from({ length: all }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span><span><b>${done}</b> of ${all} linked step${all === 1 ? '' : 's'}${cs ? `. <b>${ev}</b> case study fact${ev === 1 ? '' : 's'}` : ''}</span></div>`; };
    const bind = () => { const q = $('.qb', ctx.inn); if (q) q.onclick = () => G.pop(`<h3>The question</h3>${G.qLine(s)}${s.info ? G.infoHTML(s) : ''}`); };
    const go = () => { if (!st.on && !one) return start(); if (st.mark) return st.mark === 2 ? ticks() : compare(); if (st.lv === 1) return one ? choose() : order(); if (st.lv === 2) return finish(); write(); };
    const upTo = i => G.countAnswer({ paras: [n.slice(0, i).map(b => b.t)] });

    /* level 1 */
    const choose = () => {
      ctx.inn.innerHTML = head() + say('Which answer **gets the mark**? Tap it.') + `<div class="opts">${ctx.r.shuffle([0, 1]).map(i => `<button type="button" class="opt" data-i="${i}"><span>${i ? plain(s.weak[0]) : plain(s.paras[0][0])}</span></button>`).join('')}</div>`; bind(); ctx.main(null);
      $$('.opt', ctx.inn).forEach(b => b.onclick = () => { if (b.dataset.i === '1') { const why = s.weak[1] || 'It’s true, but it could be about **any** business. It needs a fact from the case study.'; if (ctx.isQ) return ctx.wrong({ did: `You chose “${plain(s.weak[0])}”.`, why: 'It’s a true sentence.', fix: why }); st.miss++; keep(); b.classList.add('no'); b.disabled = true; G.snd('no'); return G.setFb(ctx, 'no', why); } st.i = n.length; keep(); show(); });
    };
    const order = () => {
      if (st.i >= n.length) return show();
      const p = n[st.i].p, mine = n.map((b, i) => i).filter(i => n[i].p === p), left = mine.filter(i => i >= st.i), done = mine.filter(i => i < st.i), c = upTo(st.i), cards = G.rng(st.i * 7 + n.length + 3).shuffle([st.i].concat(s.trap && !p && !st.trap ? [-1] : [], G.rng(st.i + 5).shuffle(left.slice(1))).slice(0, 3));
      ctx.count('');
      ctx.inn.innerHTML = head() + (s.paras.length > 1 ? `<p class="job"><b>Paragraph ${p + 1} of ${s.paras.length}.</b> ${T(JOBS[s.cmd][p])}.</p>` : '') + `<button type="button" class="bin ansbin">${done.slice(-1).map(i => `<span class="dn">${ink(n[i].t)}</span>`).join('')}<small>${done.length ? 'Which sentence comes next? Tap it.' : 'Which sentence comes first? Tap it.'}</small></button><div class="tray col">${cards.map(i => `<button type="button" class="card" data-i="${i}">${plain(i < 0 ? s.trap[0] : n[i].t)}</button>`).join('')}</div>`;
      bind(); ctx.main(null); const bin = $('.bin', ctx.inn);
      G.dnd({ cards: () => $$('.card', ctx.inn), spots: () => [bin], one: true, drop: q => {
        const i = +q.dataset.i;
        if (i === st.i) { st.i++; keep(); G.snd('ok'); G.setFb(ctx); const end = st.i >= n.length, brk = !end && n[st.i].p !== p; if (end || brk) { const k = upTo(st.i); $('.tray', ctx.inn).remove(); bin.innerHTML = mine.map(x => `<span class="dn">${ink(n[x].t)}</span>`).join(''); bin.insertAdjacentHTML('beforebegin', chain(k.all, k.ev)); G.setFb(ctx, 'yes', one || !tot.steps[p] ? 'Paragraph finished.' : `Paragraph finished. It has **${tot.steps[p]} linked step${tot.steps[p] === 1 ? '** (a sentence that says' : 's** (sentences that say'} what happens next).`); ctx.main(end ? 'See full answer' : 'Next paragraph', () => { G.setFb(ctx); order(); }); } else order(); return; }
        st.miss++; if (i < 0) st.trap = 1; keep(); G.snd('no'); G.jolt(q);
        if (i < 0) { q.classList.add('used'); q.style.opacity = .35; }
        G.setFb(ctx, 'no', i < 0 ? (s.trap[1] || (s.cmd === 'Explain' ? '“Also” starts a **second point**. Explain questions want only one point, so leave this out.' : 'This could be about **any** business, so it won’t get marks. Choose one with a **fact from the case study**.')) : n[st.i].k === 0 ? (/^\^/.test(n[i].t) ? 'That sentence starts with a joining word, so it can’t be first. Find the one that makes the **point**.' : 'That sentence comes later. Find the one that makes the **main point**.') : 'That sentence is right, but it comes later. What happens **straight after** the sentence above?');
      } });
    };
    const readIt = () => G.pop(`<h3>The whole answer</h3><div class="read paper ansm" style="max-height:56vh;overflow:auto">${whole(s)}</div>`);
    const show = () => {
      ctx.count(''); ctx.inn.innerHTML = one ? G.qLine(s) + legend(s) + `<div class="read paper ansm">${whole(s)}</div>` + say('One short point, with a fact from the case study.', 'small')
        : `<div class="slate ansm">${s.paras.length > 1 ? `<b>${s.paras.length} paragraphs</b>` : ''}${chain(tot.all, tot.ev)}</div>` + legend(s) + (s.paras.length > 1 ? '' : `<div class="read paper ansm">${whole(s)}</div>`);
      if (s.paras.length > 1) ctx.alt('Read the whole answer', readIt);
      if (ctx.isQ && st.miss > n.length / 2 + 1) return ctx.wrong({ did: 'You got the order wrong a few times.', why: 'Every sentence is true, so it’s easy to mix them up.', fix: 'Put the point first. Then ask “what happens because of this?” to find the next sentence.' });
      win(null);
    };
    const win = msg => { const was = open(s.cmd); G.S.exam = G.S.exam || {}; /* a second try at an old question opens nothing, so the question I came from stays the same */ if (st.lv >= was && was < 3 && !(ctx.cur && ctx.cur.re)) { G.S.exam[s.cmd] = was + 1; G.save(); msg = (msg ? msg + ' ' : '') + `**Level ${was + 1}** is now open for ${s.cmd} questions: ${['', 'finish the sentences', 'write the whole answer'][was]}.`; } ctx.right(msg || s.yes || (one ? 'One short point, with a fact from the case study.' : 'Point first, then what happens next, one step at a time.'), $('.read,.slate', ctx.inn), st.miss); };

    /* level 2 */
    const starter = G.starterOf;
    const nudge = b => b.k === 0 ? (b.p === 2 ? 'What do you **decide**, and why? Finish the sentence.' : b.p === 1 && /Justify|Evaluate/.test(s.cmd) ? 'Now write a reason **against**. Finish the sentence.' : 'What’s your **point**? Finish the sentence.') : /This depends on/.test(b.t) ? 'What could change your decision? Think about customers, rivals or workers. Finish the sentence.' : /because/.test(starter(b)) ? '**Why** is that true? Finish the sentence.' : '**What happens** because of that? Finish the sentence.';
    const finish = () => {
      if (st.i >= n.length) { st.mark = 1; keep(); return compare(); }
      const b = n[st.i], sr = starter(b), prev = st.i && n[st.i - 1].p === b.p ? st.txt[st.i - 1] : ''; ctx.count(`Sentence ${st.i + 1} of ${n.length}`);
      ctx.inn.innerHTML = head() + chain(upTo(st.i).all, upTo(st.i).ev) + (prev ? `<p class="job"><b>You wrote:</b> ${G.esc(starter(n[st.i - 1]) + ' ' + prev)}</p>` : '') + say(nudge(b) + (cs && /~/.test(b.t) ? ' Use a **fact from the case study**.' : '')) + `<p class="startr">${sr}…</p><textarea aria-label="Finish the sentence" placeholder="Type the rest of the sentence here"></textarea>`;
      const ta = $('textarea', ctx.inn); ta.value = st.txt[st.i] || ''; const upd = () => ctx.main(st.i < n.length - 1 ? 'Next sentence' : 'Check my answer', () => { st.i++; keep(); G.snd('drop'); finish(); }, ta.value.trim().length < 6); ta.oninput = () => { st.txt[st.i] = ta.value; keep(); upd(); }; upd(); bind();
      ctx.alt('Show me an example', () => G.pop(`<h3>One way to finish the sentence</h3><p>${ink(b.t)}</p>`));
    };
    const mineText = () => st.lv === 2 ? s.paras.map((p, pi) => n.map((b, i) => b.p === pi ? (starter(b) + ' ' + (st.txt[i] || '').trim()).replace(/([^.!?])$/, '$1.') : '').filter(Boolean).join(' ')).join('\n\n') : (st.txt[0] || '');

    /* six words in a row from the question means it has been copied */
    const wds = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean), copied = t => { const q = ' ' + wds(s.q).join(' ') + ' ', w = wds(t); for (let i = 0; i + 6 <= w.length; i++) if (q.includes(' ' + w.slice(i, i + 6).join(' ') + ' ')) return true; return false; };

    /* level 3 */
    const write = () => {
      ctx.count('Write your answer');
      ctx.inn.innerHTML = head() + (JOBS[s.cmd] && JOBS[s.cmd].length < 2 ? `<p class="job">${T(JOBS[s.cmd][0])}</p>` : JOBS[s.cmd] ? `<ol class="plan">${JOBS[s.cmd].map(j => `<li>${T(j)}</li>`).join('')}</ol>` : say('One short point, with a fact from the case study.')) + (st.paper ? say('Write your answer on paper. When you’ve finished, press the button.') : `<textarea class="tall" aria-label="Your answer" placeholder="Type your answer here. Start with your point."></textarea><p class="job jw" aria-live="polite"></p>`);
      const ta = $('textarea', ctx.inn), upd = () => { const t = ta ? ta.value : ''; ctx.main('Check my answer', () => { st.mark = 1; keep(); compare(); }, !!ta && t.trim().length < 10); if (!ta) return; const k = spotted(t), w = t.toLowerCase().match(/\b(also|or)\b/); $('.jw', ctx.inn).innerHTML = !t.trim() ? '' : `Joining words you’ve used: <b>${k}</b>${s.paras.length > 1 ? `. Paragraphs: <b>${t.trim().split(/\n+/).filter(x => x.trim()).length}</b>` : ''}` + (copied(t) ? '<br><b>Careful:</b> you’ve copied the question. That gets no marks. Start with your point.' : '') + (s.cmd === 'Explain' && w ? `<br><b>Careful:</b> “${w[0]}” often starts a second point. You only need one point.` : ''); };
      if (ta) { ta.value = st.txt[0] || ''; ta.oninput = () => { st.txt[0] = ta.value; keep(); upd(); }; } upd(); bind();
      const row = h('<div class="qrow"></div>'); ctx.inn.appendChild(row);
      const q = (t, fn) => { const b = h(`<button type="button" class="btn quiet">${t}</button>`); b.onclick = fn; row.appendChild(b); };
      if (ta) q('I’m stuck', () => { const a = n[0], b = n[1]; if (!ta.value.trim()) { ta.value = starter(a) + ' '; st.txt[0] = ta.value; keep(); upd(); } G.pop(`<h3>Start with this</h3><p>In the exam, always write something. You can get marks for **one point** and **what happens next**.</p><p>1. Finish this sentence: “${starter(a)}…”</p>${b ? `<p>2. Then finish this one: “${starter(b)}…”</p>` : ''}`.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')); });
      q(st.paper ? 'Type it instead' : 'Write it on paper instead', () => { st.paper = !st.paper; keep(); write(); });
    };

    /* compare, then tick */
    const paper = () => st.paper && st.lv === 3;
    const compare = () => {
      const i = Math.min(st.cmp || 0, s.paras.length - 1), N = s.paras.length, mine = mineText().split(/\n+/).filter(x => x.trim()), last = i === N - 1;
      const m = paper() ? 'Look at your answer on paper.' : N === 1 ? mine.join(' ') : last ? mine.slice(i).join(' ') : mine[i]; ctx.alt(null);
      ctx.count(N > 1 ? `Paragraph ${i + 1} of ${N}` : 'Compare the two');
      ctx.inn.innerHTML = `<div class="slate ansm"><b>Your answer</b><p>${m ? G.esc(m.trim()) : `You didn’t write this paragraph. This answer needs ${N} paragraphs.`}</p></div>` + `<div class="read paper ansm"><b>A good answer. What does it have that yours doesn’t?</b><p>${s.paras[i].map(ink).join(' ')}</p></div>` + legend(s);
      ctx.main(last ? 'Mark my answer' : 'Next paragraph', () => { if (last) { st.mark = 2; st.cmp = 0; } else st.cmp = i + 1; keep(); if (last) ticks(); else compare(); });
    };
    /* 6, 9 and 12 marks: show where I did each thing. Not finding anything counts as not done */
    const own = () => {
      ctx.count('Mark your answer'); st.ow = st.ow || {}; const Q0 = G.question('b:' + s.id, 0), end = mk => { st.mk = mk; keep(); ctx.alt(null); if (!mk && ctx.isQ) return ctx.wrong({ did: 'You couldn’t find any marks this time.', why: 'Long answers take practice.', fix: 'Next time, write your point first. Then start a new sentence with “As a result”.' }); ctx.inn.innerHTML = `<div class="slate">You gave it <b>${mk} out of ${s.marks}</b></div>`; win(mk >= s.marks * .8 ? 'You found almost everything. Well done!' : 'Thanks for being honest. Finding what’s missing helps you get it next time.'); };
      ctx.inn.innerHTML = say('Now find your marks. Show **where** you did each thing. If you can’t find it, it doesn’t count.'); ctx.alt('See both answers again', () => { st.mark = 1; keep(); compare(); }); ctx.main(st.ow.i ? 'Carry on marking' : 'Find my marks', () => G.exr.own(Q0, paper() ? '' : mineText(), st.ow, keep, end));
    };
    const ticks = () => {
      if (s.marks > 3 && G.exr) return own();
      const L = TICK[s.cmd], t = mineText(), k = st.paper && st.lv === 3 ? null : spotted(t); ctx.count('Mark your answer');
      ctx.inn.innerHTML = say('What did **your answer** have? Tick each one that’s true.') + (k === null || one ? '' : `<p class="job">You used <b>${k}</b> joining word${k === 1 ? '' : 's'}. The good answer used <b>${tot.all}</b>.</p>`) + `<div class="opts">${L.map((c, i) => `<button type="button" class="check" role="checkbox" aria-checked="${st.got.includes(i)}"><span class="bx">${G.ICON.tick}</span><span>${T(c)}</span></button>`).join('')}</div>`;
      $$('.check', ctx.inn).forEach((b, i) => b.onclick = () => { const at = st.got.indexOf(i); if (at < 0) st.got.push(i); else st.got.splice(at, 1); b.setAttribute('aria-checked', at < 0); G.snd('tick'); keep(); });
      ctx.alt('See both answers again', () => { st.mark = 1; keep(); compare(); });
      ctx.main('Finish marking', () => { ctx.alt(null); const miss = L.filter((_, i) => !st.got.includes(i)); if (!st.got.length && ctx.isQ) return ctx.wrong({ did: 'You didn’t tick anything on the list.', why: 'Long answers take practice.', fix: `Next time, start with this one: “${L[0].replace(/\*\*/g, '')}”.` }); ctx.inn.innerHTML = `<div class="slate">You ticked <b>${st.got.length} of ${L.length}</b></div>`; win(miss.length ? `Thanks for being honest. Next time, try this one: “${miss[0]}”.` : 'You ticked everything. Well done!'); });
    };
    go();
  };

  /* a finished answer, one paragraph at a time, with the colours explained */
  W.model = (s, ctx) => {
    let i = 0; const c = G.countAnswer(s); ctx.flat(); G.scene(ctx, s);
    const draw = () => { const p = s.paras[i]; ctx.count(''); ctx.inn.innerHTML = G.qLine(s) + (JOBS[s.cmd] ? `<p class="job">${s.paras.length > 1 ? `<b>Paragraph ${i + 1} of ${s.paras.length}.</b> ` : ''}${T(JOBS[s.cmd][i])}.</p>` : '') + legend(s) + `<div class="read paper ansm"><p>${p.map(ink).join(' ')}</p></div>` + (c.steps[i] ? say(`This is a good answer. It has **${c.steps[i]} linked step${c.steps[i] === 1 ? '' : 's'}** (sentences that say what happens next).`, 'small') : ''); ctx.main(i < s.paras.length - 1 ? 'Next paragraph' : 'Next', () => { if (++i < s.paras.length) draw(); else ctx.next(); }); };
    draw();
  };
  /* a weak answer to fix.  opts: right one first, then [words, why not] */
  W.weak = (s, ctx) => {
    ctx.flat(); G.scene(ctx, s); const L = ctx.r.shuffle(s.opts.map((_, i) => i));
    ctx.inn.innerHTML = G.qLine(s) + `<div class="read paper ansm"><b>This answer only got ${s.got}</b><p>${s.weak}</p></div>` + say(s.say || 'What would make this answer better?') + `<div class="opts">${L.map(i => `<button type="button" class="opt" data-i="${i}"><span>${T(s.opts[i][0])}</span></button>`).join('')}</div>`;
    ctx.main(null);
    $$('.opt', ctx.inn).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i) { b.classList.add('no'); b.disabled = true; G.snd('no'); return G.setFb(ctx, 'no', s.opts[i][1]); } G.snd('ok'); ctx.inn.innerHTML = G.qLine(s) + `<div class="read paper ansm"><b>The better answer: ${s.now}</b><p>${ink(s.fixed)}</p></div>`; G.setFb(ctx, 'yes', s.yes); ctx.main('Next', ctx.next); });
  };

  /* what each command word wants, said the same way everywhere */
  const TIP = {
    Explain: ['3 marks. Write **one** point. Then 2 sentences that say what happens next. These are called **[[linked steps|linked step]]**.', '3 marks. Make only **one** point. Don’t write “also” or “or”, because they start a second point.', '3 marks. Don’t copy the question. Write your point, then “because…”, then “As a result…”.'],
    Discuss: ['6 marks. Write **2 paragraphs**. In each one, make a point, then write 3 [[linked steps|linked step]].', '6 marks. If you don’t say what happens next, you can only get 3 marks. Leave a gap between your 2 paragraphs.', '6 marks. If it asks about an **impact** (effect), write one good effect and one bad effect.'],
    Analyse: ['6 marks. Write **2 paragraphs**, with a different point in each. Use at least 4 facts from the case study.'],
    Justify: ['9 marks. Choose **one** option. Write what’s good about it. Then “However” and what’s bad about it. Then your decision.'],
    Evaluate: ['12 marks, only in Section C. Write the reasons for. Then “However” and the reasons against. Then your decision.']
  };
  /* tipFor('Explain', 'extra words for this question', which tip) */
  K.tipFor = (cmd, lead, i) => K.tip(`**[[${cmd}]]**: ${TIP[cmd][(i || 0) % TIP[cmd].length]}${lead ? ' ' + lead : ''}`, cmd === 'Explain' ? null : 'This one is worth more marks.');

  /* ---------------- exam training: one kind of question by itself ---------------- */
  G.examMenu = function () {
    const app = document.getElementById('app'), mark = id => G.S.done[id] ? '<span class="d">Done</span>' : (G.S.cur && G.S.cur.n === id) || (G.S.parked && G.S.parked[id]) ? '<span class="d" style="background:var(--amber)">Halfway</span>' : '', row = id => `<button type="button" class="nbtn" data-n="${id}"><span>${G.nights[id].menu || G.nights[id].title}</span>${mark(id)}</button>`;
    app.innerHTML = `<div class="scr"><div class="sheet"><header><h2>Exam training</h2><button type="button" class="btn" data-a="x" style="padding:9px 18px 11px;min-height:46px">Back</button></header><div class="body">${G.exr.card()}${G.TRAIN.map(t => `<div class="tcard"><div class="h"><b>${t.name}</b>${MARKS[t.cmd] ? `<span class="lvn">Level ${open(t.cmd)} of 3 open</span>` : ''}</div>${t.ids.map(row).join('')}</div>`).join('')}</div></div></div>`;
    $('[data-a=x]', app).onclick = () => G.map(); G.exr.wire(app, G.examMenu);
    $$('[data-n]', app).forEach(b => b.onclick = () => G.open(b.dataset.n));
  };
})();
