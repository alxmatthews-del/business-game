/* Your own exam papers. They stay on this device: nothing is sent anywhere, and nothing goes in the save code.
   The PDF reader (pdf.js, in lib/) only loads when it is needed. */
(function () {
  const G = window.G, { h, $, $$ } = G, app = document.getElementById('app');
  const DB = 'rainy-day-papers', CUT = 5; /* change CUT when the index changes: papers already added are then sorted again */
  const P = G.papers = { files: {}, cuts: {}, other: [], auto: {}, ask: [], ok: true };

  /* ---------------- keeping them on the device ---------------- */
  let dbp = null; const mem = { files: new Map(), cuts: new Map() };
  const open = () => dbp || (dbp = new Promise(res => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('files', { keyPath: 'id' }); r.result.createObjectStore('cuts', { keyPath: 'id' }); }; r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => { P.ok = false; res(null); }; } catch (e) { P.ok = false; res(null); } }));
  const tx = (store, mode, fn) => open().then(db => db ? new Promise((res, rej) => { try { const t = db.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); } catch (e) { rej(e); } }) : null);
  const put = (store, v) => { mem[store].set(v.id, v); return tx(store, 'readwrite', s => s.put(v)).catch(() => { P.ok = false; }); };
  const get = (store, id) => mem[store].has(id) ? Promise.resolve(mem[store].get(id)) : tx(store, 'readonly', s => s.get(id)).catch(() => null);
  const all = store => tx(store, 'readonly', s => s.getAll()).then(a => a || Array.from(mem[store].values())).catch(() => Array.from(mem[store].values()));
  const del = (store, id) => { mem[store].delete(id); return tx(store, 'readwrite', s => s.delete(id)).catch(() => 0); };

  const keepList = () => put('cuts', { id: 'list', files: P.files, other: P.other });
  /* what is on this device: only names and cut-up questions are read here, so it is quick */
  let loading = null;
  P.load = () => loading || (loading = (async () => {
    const cuts = await all('cuts'); cuts.forEach(c => { if (c.id === 'list') { P.files = c.files; P.other = c.other || []; } else if (c.id === 'auto') P.auto = c.papers || {}; else P.cuts[c.id] = c; });
    P.sortedHere();
    /* the game may have learnt about a paper since it was added, or may now use a better copy */
    let moved = 0; for (const o of P.other.slice()) { const key = Object.keys(G.PFILES).find(k => 'x-' + G.PFILES[k].fp === o.id); if (!key) continue; if (!P.files[key]) { const f = await get('files', o.id); if (!f) continue; await put('files', Object.assign({}, f, { id: key })); P.files[key] = { n: o.n }; } await del('files', o.id); P.other = P.other.filter(x => x !== o); moved = 1; }
    Object.keys(P.files).filter(k => !G.PFILES[k] && !P.files[k].own).forEach(k => { P.other.push({ id: k, name: k.replace(/\.pdf$/i, ''), n: P.files[k].n, ok: true }); delete P.files[k]; moved = 1; });
    if (moved) await keepList();
    const old = Object.keys(G.PWHERE).filter(id => P.files[G.PWHERE[id].q] && (!P.cuts[id] || P.cuts[id].v !== CUT || (P.files[G.PWHERE[id].a] && !P.cuts[id].a)));
    const fresh = P.other.filter(o => o.ok && o.tr !== G.SORTER).map(o => o.id), redo = Object.keys(P.auto).filter(id => P.auto[id].sv !== G.SORTER).map(id => 'again:' + id); /* papers from before the game could sort them itself */
    if (old.length || fresh.length || redo.length) P.stale = redo.concat(old.filter(id => !P.auto[id] || P.auto[id].sv === G.SORTER), fresh);
    return P;
  })());
  /* June 2025 could be used as a mock, so it stays out of sight until the switch in My papers is on. The PDFs are kept. */
  P.off = id => { const i = (P.auto && P.auto[id] || {}).i || {}; return (/^25-/.test(id) || (i.year === 2025 && !i.late)) && !G.S.set.j25; };
  P.has = id => !!(P.cuts[id] && P.cuts[id].v === CUT) && !P.off(id);
  P.count = () => Object.keys(G.PWHERE).filter(P.has).length;

  /* ---------------- the PDF reader ---------------- */
  const script = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('reader')); document.head.appendChild(s); });
  let lib = null;
  const reader = () => lib || (lib = (async () => { if (!window.pdfjsLib) await script('lib/pdf.min.js'); if (!window.pdfjsWorker) await script('lib/pdf.worker.min.js'); return window.pdfjsLib; })().catch(e => { lib = null; throw e; }));
  const docs = {};
  /* isEvalSupported is off, so a PDF can never run code */
  const openPdf = async data => (await reader()).getDocument({ data: new Uint8Array(data.slice(0)), isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 }).promise;
  P.doc = async key => { if (docs[key]) return docs[key]; const f = await get('files', key); if (!f) return null; const ks = Object.keys(docs); if (ks.length > 2) { const k = ks[0]; docs[k].destroy(); delete docs[k]; } return docs[key] = await joined(await openPdf(f.data), (P.files[key] || {}).bk || []); };
  /* case studies that came in a PDF of their own: its pages follow the paper's pages, as if they were one PDF */
  async function joined(doc, bk) { const D = [doc]; for (const k of bk) { const f = await get('files', k); if (f) D.push(await openPdf(f.data)); } if (D.length < 2) return doc; return { own: doc.numPages, numPages: D.reduce((s, d) => s + d.numPages, 0), getPage(n) { let i = 0; while (i < D.length - 1 && n > D[i].numPages) n -= D[i++].numPages; return D[i].getPage(n); }, destroy() { D.forEach(d => d.destroy()); } }; }
  const shut = key => { if (docs[key]) { docs[key].destroy(); delete docs[key]; } };
  /* draw a page, or a box cut out of it. box: [left, top, right, bottom], measured from the top left */
  P.draw = async function (doc, n, scale, box, note) {
    const pg = await doc.getPage(n), v = pg.getViewport({ scale }), [x0, y0, x1, y1] = box || [0, 0, v.width / scale, v.height / scale], c = document.createElement('canvas');
    c.width = Math.round((x1 - x0) * scale); c.height = Math.round((y1 - y0) * scale); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    /* note where each picture on the page lands */
    if (note) { const own = g.drawImage; c.pics = []; g.drawImage = function (im, ...a) { const [x, y, w, h] = a.length > 4 ? a.slice(4) : a.length > 2 ? a : [a[0], a[1], im.width, im.height], m = g.getTransform(), X = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([p, q]) => [m.a * p + m.c * q + m.e, m.b * p + m.d * q + m.f]), xs = X.map(q => q[0]), ys = X.map(q => q[1]); c.pics.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]); return own.call(g, im, ...a); }; }
    await pg.render({ canvasContext: g, viewport: pg.getViewport({ scale, offsetX: -x0 * scale, offsetY: -y0 * scale }) }).promise; pg.cleanup(); return c;
  };
  /* the same page the way it should look just now: dark at night, with its photos left alone. Saved cut-outs always use P.draw */
  P.show = async function (doc, n, scale, box, now) { const dark = now === undefined ? G.look.pages() : now, c = await P.draw(doc, n, scale, box, 1); return dark ? G.look.turn(c, c.pics, scale) : c; };
  const linesOf = async (doc, want) => { const out = {}; for (const n of want) { const pg = await doc.getPage(n); out[n] = G.pageLines(await pg.getTextContent(), pg.view); pg.cleanup(); } return out; };
  /* cut the empty white edges off, so a graph is as big as it can be on a phone */
  const trim = async (doc, f) => { const c = await P.draw(doc, f[0], 1, f.slice(1)), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return x1 <= x0 ? f.slice(1) : [f[1] + Math.max(0, x0 - 5), f[2] + Math.max(0, y0 - 5), Math.min(f[3], f[1] + x1 + 6), Math.min(f[4], f[2] + y1 + 6)]; };
  /* every line, page size and photo of a PDF: what the sorter (js/sorter.js) needs for a paper the game doesn't know */
  const readAll = async doc => { const OPS = (await reader()).OPS, o = { pages: {}, size: {}, img: {} }; for (let n = 1; n <= doc.numPages; n++) { const pg = await doc.getPage(n); o.pages[n] = G.pageLines(await pg.getTextContent(), pg.view); o.size[n] = [pg.view[2] - pg.view[0], pg.view[3] - pg.view[1]]; o.img[n] = G.pageImages(await pg.getOperatorList(), OPS, pg.view); pg.cleanup(); if (n % 4 === 0) await pause(); } return o; };
  const pause = () => new Promise(r => setTimeout(r, 0));

  /* ---------------- cutting one paper into questions ---------------- */
  const pagesFor = (w, key) => { const s = new Set(), add = r => (r || []).forEach(x => s.add(x[0])); Object.values(w.qs).forEach(q => key === 'a' ? add(q.a) : (add(q.s), add(q.q), add(q.o))); if (key === 'q') Object.values(w.cs).forEach(c => { add(c.t); add(c.p); add(c.f); }); return Array.from(s); };
  async function cutPaper(id, step) {
    const w = G.PWHERE[id], dq = await P.doc(w.q), da = P.files[w.a] ? await P.doc(w.a) : null; if (!dq) return;
    /* questions sorted by version 4 are still right: only the case studies need doing again, which is quick */
    const was = P.cuts[id], quick = !!(was && was.v === 4 && !!was.a === !!da);
    const Q = await linesOf(dq, quick ? Array.from(new Set(Object.values(w.cs).flatMap(c => [].concat(c.t, c.p || [], c.f || []).map(b => b[0])))) : pagesFor(w, 'q')), A = da && !quick ? await linesOf(da, pagesFor(w, 'a')) : null, out = { id, v: CUT, a: !!da, qs: quick ? was.qs : {}, cs: {}, figs: quick ? was.figs : {} };
    const crop = async (doc, f, k) => { if (!out.figs[k]) { const b = await trim(doc, f), c = await P.draw(doc, f[0], 2, b); out.figs[k] = { d: c.toDataURL('image/png'), x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }; } return k; };
    for (const s in w.cs) { out.cs[s] = { t: G.cutCase(Q, w.cs[s].t), f: [] }; for (const f of w.cs[s].f || []) out.cs[s].f.push(await crop(dq, f, f.join('_'))); await story(out, s); }
    if (quick) { P.cuts[id] = out; await put('cuts', out); if (step) step(1); return; }
    /* photos: big enough for a laptop, small enough to store */
    async function story(o, s) {
      const c = o.cs[s], L = G.cutStory(Q, w.cs[s]); c.l = L.l; c.pg = L.pg; c.p = [];
      for (const f of w.cs[s].p || []) { const k = 'p' + f.join('_'); try { if (!o.figs[k]) { const b = await trim(dq, f), cv = await P.draw(dq, f[0], Math.min(3, 1200 / (b[2] - b[0])), b); o.figs[k] = { d: cv.toDataURL('image/jpeg', .86), x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }; if (b[2] - b[0] < 20) c.bad = 1; } } catch (e) { c.bad = 1; } c.p.push(k); }
      if (c.t.join(' ').split(' ').length < 60) c.bad = 1; /* words that didn't read properly: the game shows the real page instead */
    }
    let i = 0; const N = Object.keys(w.qs).length;
    for (const n in w.qs) {
      const q = w.qs[n], c = G.cutQuestion(Q, q); if (q.f) { c.f = []; for (const f of q.f) c.f.push(await crop(dq, f, f.join('_'))); }
      if (A) { const s = G.cutScheme(A, q, q.o ? 'mc' : q.c === 'C' ? 'num' : q.c === 'T' ? 'two' : ''); c.ms = s.text; if (s.ans !== undefined && s.ans !== null) c.ans = s.ans; if (q.af) c.af = await crop(da, q.af[0], 'a' + q.af[0].join('_')); }
      out.qs[n] = c; if (step) step(++i / N); if (i % 6 === 0) await pause();
    }
    P.cuts[id] = out; await put('cuts', out);
  }
  P.tidy = async step => { const L = P.stale || []; P.stale = null; for (let i = 0; i < L.length; i++) { if (step) step(i, L.length); try { if (/^again:/.test(L[i])) await P.sortAgain(L[i].slice(6)); else if (/^x-/.test(L[i])) await P.sortOther(L[i]); else await cutPaper(L[i]); } catch (e) { console.warn('Could not sort ' + L[i], e.message); } } };

  /* ---------------- which paper is this? ---------------- */
  const known = (fp, name, n) => Object.keys(G.PFILES).find(k => G.PFILES[k].fp === fp) || Object.keys(G.PFILES).find(k => G.PFILES[k].n === n && k.toLowerCase() === name.toLowerCase().replace(/\s?\(\d+\)(?=\.pdf$)/, ''));
  const NAME = id => P.auto[id] ? P.auto[id].nm : id === 's1' ? 'Sample Paper 1' : id === 's2' ? 'Sample Paper 2' : `20${id.slice(0, 2)} Paper ${id[3]}`;
  P.name = NAME; P.kit = { shut, put, get, del, trim, readAll, openPdf, cutPaper, keepList: () => keepList() };
  P.order = () => Object.keys(G.PWHERE).sort((a, b) => (a[0] === 's' ? '00' : a.slice(0, 2)).localeCompare(b[0] === 's' ? '00' : b.slice(0, 2)) || a.slice(-1).localeCompare(b.slice(-1)));
  /* to: the paper that this booklet belongs to, when you chose it yourself */
  P.add = async function (list, step, sure, to) {
    const res = { good: [], again: [], other: [], wrong: [], bad: [], own: [], scan: [], late: 0 }, touched = new Set(), fresh = []; await P.load(); const had = new Set(P.realReady());
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* not on this browser */ }
    for (let i = 0; i < list.length; i++) {
      const f = list[i]; step(i / list.length * .4, `Opening ${i + 1} of ${list.length}`); let doc = null;
      try {
        const data = await f.arrayBuffer(); doc = await openPdf(data); const fp = doc.fingerprints[0], key = known(fp, f.name, doc.numPages);
        if (key) { const was = P.files[key]; await put('files', { id: key, name: f.name, n: doc.numPages, data }); P.files[key] = { n: doc.numPages }; (was ? res.again : res.good).push(key); Object.keys(G.PWHERE).forEach(id => { const w = G.PWHERE[id]; if (w.q === key || w.a === key) touched.add(id); }); }
        else {
          /* a paper the game doesn't know: read it all, then see what it is */
          const id = 'x-' + fp, all = await readAll(doc), t = [1, 2, 3].map(n => (all.pages[n] || []).map(l => l.s).join(' ')).join(' '), i = G.whatPaper(t, f.name);
          if (P.files[id] || P.other.some(o => o.id === id && o.tr === G.SORTER && !sure && !to)) res.again.push(f.name);
          else if (i.code !== '1BS0' && !sure && !to) { res.wrong.push(f.name); P.ask = P.ask.filter(x => x.f.name !== f.name).concat({ f, code: i.code, scan: t.length < 40 }); }
          else fresh.push({ id, name: f.name, n: doc.numPages, data, all, i });
        }
      } catch (e) { if (e.message === 'reader') throw e; res.bad.push(f.name); }
      if (doc) doc.destroy();
    }
    if (fresh.length) { step(.4, 'Splitting your new paper into questions'); await P.sortNew(fresh, res, touched, to); }
    await keepList(); const T = Array.from(touched).filter(id => P.files[G.PWHERE[id].q]);
    for (let i = 0; i < T.length; i++) { const at = x => step(.4 + .6 * (i + x) / T.length, `Sorting ${NAME(T[i])}`); at(0); try { await cutPaper(T[i], at); } catch (e) { console.warn('Could not sort ' + T[i], e); res.bad.push(NAME(T[i])); } }
    await keepList(); res.gain = P.realReady().filter(id => !had.has(id)); step(1, 'Done'); return res;
  };
  /* this question exactly as it looks in the paper, for "See it in the paper" */
  P.crop = async function (id, n) {
    const w = G.PWHERE[id], q = w.qs[n], doc = await P.doc(w.q), by = {}; if (!doc) throw new Error('missing');
    if (q.box) by[q.box[0]] = [q.box[1] + 6, q.box[2] - 8]; else [].concat(q.s || [], q.q || [], q.o || [], (q.f || []).map(f => [f[0], f[2], f[4]])).forEach(([p, a, b]) => { by[p] = by[p] ? [Math.min(by[p][0], a), Math.max(by[p][1], b)] : [a, b]; });
    const out = []; for (const p of Object.keys(by)) out.push(await P.show(doc, +p, 2, [36, Math.max(0, by[p][0] - 6), 562, by[p][1] + 8])); return out;
  };
  /* the matching part of the real mark scheme page */
  P.cropScheme = async function (id, n) { const w = G.PWHERE[id], doc = await P.doc(w.a), out = []; if (!doc) throw new Error('missing'); for (const [p, a, b] of w.qs[n].a) { const v = (await doc.getPage(p)).getViewport({ scale: 1 }); out.push(await P.show(doc, p, 2, [30, Math.max(0, a - 12), v.width - 30, Math.min(v.height, b + 10)])); } return out; };
  P.clear = async () => { for (const k of Object.keys(P.files).concat(P.other.map(o => o.id))) await del('files', k); for (const k of Object.keys(P.cuts).concat('list', 'auto')) await del('cuts', k); P.forget(); P.files = {}; P.cuts = {}; P.other = []; Object.keys(docs).forEach(k => { docs[k].destroy(); delete docs[k]; }); };

  /* ---------------- the "Add my papers" page ---------------- */
  P.page = async function (back) {
    await P.load(); const sheet = G.ui.sheet;
    const have = f => !!P.files[f], L = P.order().filter(id => !P.off(id) && !P.auto[id]), late = P.order().some(id => /^25-/.test(id) && have(G.PWHERE[id].q)), n = P.count(), qs = P.order().filter(P.has).reduce((a, id) => a + Object.keys(P.cuts[id].qs).length, 0);
    sheet('My papers', P.askHTML() + `<div class="setcol addp"><b>${n ? `${n} paper${n === 1 ? '' : 's'} added: ${qs} real questions` : 'Add your past papers'}</b><p>${n ? 'They’re saved on this device only. You can add more at any time.' : 'Save the PDFs on this device first. Then tap the button and pick them **all together**. Any Edexcel 1BS0 paper works. If its case studies are in another PDF, pick that too.'.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</p><label class="btn main addb">${n ? 'Add more papers' : 'Choose my PDFs'}<input type="file" accept="application/pdf,.pdf" multiple aria-label="Choose PDF papers"></label><div class="pgs" hidden><div class="bar"><i></i></div><p class="pt" aria-live="polite"></p></div><div class="msg" aria-live="polite"></div></div>`
      + P.ownHTML() + `<div class="tcard"><div class="h"><b>Papers this game knows</b></div>${L.map(id => { const w = G.PWHERE[id], a = have(w.q), b = have(w.a); return `<div class="prow"><b>${NAME(id)}</b><span class="${a ? 'on' : ''}">${a ? '✓ Questions' : 'Questions: not added'}</span><span class="${b ? 'on' : ''}">${b ? '✓ Mark scheme' : 'Mark scheme: not added'}</span></div>`; }).join('')}</div>`
      + `<div class="setrow"><div><b>Show June 2025</b><p>${late ? 'You’ve added it. ' : ''}It’s hidden, because it might be your mock. Turn this on after your mocks.</p></div>${G.ui.sw('j25', G.S.set.j25, '')}</div>`
      + (P.other.length ? `<div class="tcard"><div class="h"><b>Other papers</b></div><p class="job">These aren’t split into questions. You can still read them here.</p>${P.other.map(o => `<button type="button" class="nbtn" data-o="${o.id}"><span>${G.esc(o.name)}${o.ok ? '' : '<br><small>I couldn’t find 1BS0 in this one. Check it’s the right course.</small>'}</span><span class="d">Read</span></button>${o.bk && P.short().length ? `<button type="button" class="btn" data-jn="${o.id}">Join it to its paper</button>` : ''}`).join('')}</div>` : '')
      + (Object.keys(P.files).length || P.other.length ? `<div class="setcol"><b>Take them off this device</b><p>This removes the PDFs from the game. Your progress stays.</p><button type="button" class="btn" data-a="clr">Remove my papers</button></div>` : ''), back);
    G.ui.flip($('[data-sw=j25]', app), v => { G.S.set.j25 = v; G.save(); P.page(back); });
    const inp = $('input[type=file]', app), box = $('.pgs', app), msg = $('.msg', app);
    if (!P.ok) msg.innerHTML = '<p><b>This browser won’t keep files.</b> You can still use papers until you close the game. Private browsing is the usual reason.</p>';
    inp.onchange = async () => {
      const list = Array.from(inp.files || []); if (!list.length) return; $('.addb', app).style.display = 'none'; box.hidden = false; msg.innerHTML = '';
      const step = (x, t) => { if (!box.isConnected) return; $('i', box).style.width = Math.max(4, x * 100) + '%'; $('.pt', box).textContent = t; };
      try { const r = await P.add(list, step); G.snd('win'); if (!box.isConnected) return; P.last = r; await P.page(back); P.tell(r, $('.msg', app), back); }
      catch (e) { console.warn(e); if (!box.isConnected) return; box.hidden = true; $('.addb', app).style.display = ''; msg.innerHTML = `<p><b>${e.message === 'reader' ? 'The PDF reader didn’t load.' : 'Something went wrong.'}</b> Close the game, open it again and try once more. Nothing you’ve done is lost.</p>`; }
    };
    P.pageOn(back);
    $$('[data-o]', app).forEach(b => b.onclick = () => P.read(b.dataset.o, () => P.page(back)));
    let sure = 0; const c = $('[data-a=clr]', app); if (c) c.onclick = async () => { if (!sure++) { c.textContent = 'Tap again to remove them'; return; } await P.clear(); P.page(back); };
  };

  /* ---------------- just read a PDF, page by page ---------------- */
  P.read = async function (key, back, from) {
    const doc = await P.doc(key), o = P.other.find(x => x.id === key); if (!doc) return back(); let n = from || 1;
    app.innerHTML = `<div class="scr paperv"><div class="pvbar"><button type="button" class="btn" data-a="x">Back</button><b class="pvn"></b><span>${G.look.btn('btn')} <button type="button" class="btn" data-a="p" aria-label="Page before">←</button> <button type="button" class="btn" data-a="n" aria-label="Next page">→</button></span></div><div class="pvpage" tabindex="0"></div></div>`;
    const show = async () => { $('.pvn', app).textContent = `Page ${n} of ${doc.numPages}`; const box = $('.pvpage', app), w = Math.min(box.clientWidth - 12, 900), k = n; const c = await P.show(doc, n, w / 595 * Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1))); if (k !== n || !box.isConnected) return; box.innerHTML = ''; c.style.width = w + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Page ${n}`); box.appendChild(c); box.scrollTop = 0; };
    $('[data-a=x]', app).onclick = back; $('[data-a=p]', app).onclick = () => { if (n > 1) { n--; show(); } }; $('[data-a=n]', app).onclick = () => { if (n < doc.numPages) { n++; show(); } }; G.look.live($('.pvpage', app), show); show();
  };
})();
