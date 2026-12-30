/* Short ways to write the common steps, so each topic file stays easy to read.
   P('cat', {say:'Hi'}) is one thing in a picture. Everything else returns a finished step. */
(function () {
  const G = window.G, A = Object.assign, K = {}; G.K = K;
  K.P = (a, cap, o) => typeof cap === 'object' ? A({ a }, cap) : A({ a, cap }, o);
  K.talk = (pic, say, o) => A({ type: 'talk', pic, say }, o);
  /* [[choice, what it says back], …] */
  K.guess = (pic, say, opts, o) => A({ ph: 'problem', type: 'guess', pic, say, opts: opts.map(q => ({ t: q[0], fb: q[1], a: q[2], o: q[3] })) }, o);
  /* tap each one: [[title, picture, words, extra], …] */
  K.tap = (pic, say, items, o) => A({ type: 'explore', pic, say, items: items.map(q => A({ t: q[0], a: q[1], say: q[2] }, q[3])) }, o);
  /* the first word is the right one */
  K.gap = (pic, say, words, yes, no, o) => A({ type: 'gap', pic, say, words, ok: 0, yes, no: { 1: no[0], 2: no[1] } }, o);
  /* right answer, then wrong ones: [[words, why it is tempting, what to change], …] */
  K.mc = (pic, say, right, wrong, yes, o) => A({ type: 'mcq', pic, say, opts: [].concat(right).map(t => ({ t, ok: 1 })).concat(wrong.map(q => ({ t: q[0], why: q[1], fix: q[2], fb: q[2] }))), yes }, o);
  K.exam = (pic, say, right, wrong, yes, o) => K.mc(pic, say, right, wrong, yes, A({ exam: 1, kick: Array.isArray(right) && right.length > 1 ? `Pick ${right.length} (${right.length} marks)` : 'Multiple choice (1 mark)' }, o));
  /* bins [[id, title, small words, picture], …], cards [[words, bin, why], …] */
  K.sort = (say, bins, cards, yes, trap, o) => A({ type: 'sort', say, bins: bins.map(q => ({ id: q[0], t: q[1], s: q[2], a: q[3], o: q[4] })), cards: cards.map(q => ({ t: q[0], bin: q[1], why: q[2] })), yes, trap }, o);
  /* things {id: 'words'}, rounds [[who, what they say, right id, why, hint, only these ids], …] */
  K.give = (say, things, rounds, yes, o) => A({ type: 'give', say, things: Object.keys(things).map(id => typeof things[id] === 'string' ? { id, t: things[id] } : A({ id }, things[id])), rounds: rounds.map(q => ({ who: q[0], ask: q[1], ok: q[2], why: q[3], hint: q[4] || `Listen again: “${q[1]}”`, only: q[5] })), yes, nextWord: 'Next one' }, o);
  /* a few from a bigger set, each with the right card and two others to choose between */
  K.some = (r, things, pool, n, k) => { const ids = Object.keys(things); return r.sample(pool, n).map(q => [q[0], q[1], q[2], q[3], q[4], [q[2]].concat(r.sample(ids.filter(i => i !== q[2]), (k || 3) - 1))]); };
  /* a story told one line at a time: [[big words or a sum, meaning, picture], …] */
  K.worked = (why, rows, o) => A({ type: 'worked', why, rows: rows.map(q => typeof q[2] === 'function' ? { sum: q[0], say: q[1], draw: q[2] } : { sum: q[0], say: q[1], pic: q[2] }) }, o);
  /* links [[role, hint, mark, right, why right, wrong, why wrong], …]  write [role, prompt, start, model, [ticks]] */
  K.chain = (cmd, marks, q, pic, links, write, o) => A({ type: 'chain', cmd, marks, q, pic, links: links.map(l => ({ role: l[0], hint: l[1], mark: l[2], opts: [{ t: l[3], ok: 1, why: l[4] }, { t: l[5], why: l[6] }].concat(l[7] ? [{ t: l[7], why: l[8] }] : []) })), write: write && A({ role: write[0], prompt: write[1], start: write[2], model: write[3], check: write[4] }, write[5]) }, o);
  K.write = (cmd, marks, q, pic, prompt, start, model, check, o) => A({ type: 'write', cmd, marks, q, pic, prompt, start, model, check }, o);
  /* a whole answer: plan is a sort (which side does each fact help?), parts [[role, prompt, start, [[job, example], …], side of the plan], …] */
  K.essay = (cmd, marks, q, pic, plan, parts, o) => A({ type: 'essay', cmd, marks, q, pic, plan, parts: parts.map(p => ({ role: p[0], prompt: p[1], start: p[2], check: p[3], side: p[4] })) }, o);
  /* another way to explain: skills it helps, then [picture, words, sum] screens */
  K.way = (skills, ...s) => ({ for: skills.split(' '), s: s.map(q => ({ pic: q[0], say: q[1], sum: q[2] })) });
  /* a small case study to read: text is words, or [words, card, why], or [words, 0, why it does not help] */
  K.read = (pic, say, text, o) => A({ type: 'read', pic, say, text: text.map(q => typeof q === 'string' ? q : q[1] ? { t: q[0], card: q[1], ok: 1, why: q[2] } : { t: q[0], why: q[2] }) }, o);
  K.versus = (pic, q, general, specific, marked, why, o) => A({ type: 'versus', pic, q, general, specific, marked, why }, o);
  K.play = (type, o) => A({ ph: 'play', type }, o);
  K.ask = (...q) => q.map(id => ({ ph: 'prove', q: id }));
  K.try = (q, o) => A({ ph: 'learn', q }, o);
  /* a chain tip before a long answer */
  K.tip = (say, bub) => ({ ph: 'prove', type: 'talk', pic: [{ a: 'cat', say: bub || 'This one’s like the real exam.', h: 92 }], say });
  /* case study questions, added once the topic exists */
  K.add = topic => (id, name, make, o) => { G.skills[id] = A({ id, topic, name, make }, o); };
})();
