/* Core: saving, words, labelled numbers, drag and drop. */
(function () {
  const G = (window.G = window.G || {});
  G.topics = {}; G.words = {}; G.skills = {}; G.nights = {}; G.formulas = {}; G.W = {};

  /* ---------------- saving ----------------
     Rule: an update must never delete progress. Old saves are always poured onto the newest shape,
     unknown bits are kept, and a second copy is written in case the first is damaged. */
  /* the game was called Rainy Day Money before. Every saved thing keeps its old name, so nothing is lost: never change these */
  const KEY = 'rainy-day-money', BAK = KEY + '-copy';
  const fresh = () => ({
    v: 1, started: false, name: '', coat: '#FF5A45', awn: '#FF5A45', jar: 0,
    done: {}, cur: null, skills: {}, ways: {},
    mock: { '1.1': true, '1.2': true, '1.3': true, '1.4': true, '1.5': true, theme1: true, '2.1': true, '2.2': true, '2.3': true, '2.4': true, '2.5': true, theme2: true },
    set: { sound: false, calm: false, big: false, timer: false, look: 'auto' },
    lastVisit: 0, plays: 0, exam: {}, prac: { log: {}, src: 'all', n: 0, cur: null }, past: {},
    /* the town (js/town.js). v:0 means an older save whose progress still has to be turned into Sunlight */
    town: { v: 0, at: 'home', been: {}, sun: {}, top: {}, q: {}, won: {}, own: {}, mem: {}, clue: {}, glow: {}, seen: {}, later: [], fenn: 0, n: 0 }
  });
  const pour = (base, old) => { Object.keys(old || {}).forEach(k => { if (old[k] && typeof old[k] === 'object' && !Array.isArray(old[k]) && base[k] && typeof base[k] === 'object') pour(base[k], old[k]); else if (old[k] !== undefined) base[k] = old[k]; }); return base; };
  const readKey = k => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
  G.canStore = true;
  G.load = () => { const old = readKey(KEY) || readKey(BAK); G.S = pour(fresh(), old || {}); newOn(); };
  /* a topic that has just been built is switched on once, even in an older save */
  const newOn = () => { if (!G.S.on23) { G.S.mock['2.3'] = true; G.S.on23 = 1; } if (!G.S.on24) { G.S.mock['2.4'] = true; G.S.on24 = 1; } if (!G.S.on25) { G.S.mock['2.5'] = true; G.S.on25 = 1; } if (!G.S.onT2) { G.S.mock.theme2 = true; G.S.onT2 = 1; } G.town && G.town.settle(); };
  G.save = () => {
    try { const t = JSON.stringify(G.S); localStorage.setItem(KEY, t); localStorage.setItem(BAK, t); G.canStore = true; }
    catch (e) { G.canStore = false; }
  };
  const sumOf = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  /* what old screens looked like stays on this device: it would make the save code very long */
  const noPic = (k, v) => k === 'hh' ? undefined : v;
  G.exportCode = () => { const j = unescape(encodeURIComponent(JSON.stringify(G.S, noPic))); const b = btoa(j); return 'RDM1-' + sumOf(b) + '-' + b; };
  G.importCode = code => {
    /* spaces, quotes or other words copied with it do not matter */
    const m = String(code).replace(/[^A-Za-z0-9+/=-]+/g, '').match(/RDM1-([a-z0-9]+)-([A-Za-z0-9+/]+=*)/);
    if (!m || sumOf(m[2]) !== m[1]) return false;
    try { const o = JSON.parse(decodeURIComponent(escape(atob(m[2]))), noPic); G.S = pour(fresh(), o); newOn(); G.save(); return true; } catch (e) { return false; }
  };
  G.wipe = () => { const l = G.S.set.look; G.S = fresh(); G.S.set.look = l; G.town && G.town.settle(); G.save(); };
  G.day = () => { const d = new Date(Date.now() + (G.dayShift || 0) * 864e5); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };

  /* ---------------- small helpers ---------------- */
  G.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  G.$ = (s, r) => (r || document).querySelector(s);
  G.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  G.esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  G.calm = () => G.S.set.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  G.wait = (ms) => new Promise(r => setTimeout(r, G.calm() ? Math.min(ms, 60) : ms));
  G.cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  G.ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11.5 12 4l9 7.5M6 10v10h12V10"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9q2 3 0 6M19.6 6.5q4 5.5 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M4 9.5v5h4l5 4v-13l-5 4zM17 10l5 5M22 10l-5 5"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20"/></svg>',
    cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    tick: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>',
    look: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v9M12 18.5v.1"/></svg>'
  };

  /* ---------------- words and labelled numbers ----------------
     **bold**            strong
     [[fixed cost]]      a key word you can tap for its meaning
     [[Rent|fixed cost]] shows "Rent", explains "fixed cost"
     {f:£30|rent for tonight|You pay Grimble £30 for this spot.}  a number that always carries its label */
  G.KIND = {
    f: ['Fixed cost', 'A cost that stays the same, however much you sell.'],
    v: ['Variable cost', 'A cost that goes up each time you make or sell one more.'],
    t: ['Total costs', 'Fixed costs and variable costs added together.'],
    p: ['Price', 'What one customer pays for one item.'],
    r: ['Revenue', 'All the money customers pay you. Price times how many you sell.'],
    g: ['Profit', 'The money left after every cost is paid.'],
    l: ['Loss', 'Costs were bigger than revenue, so money is missing.'],
    c: ['Cash', 'Money the business has in hand right now.'],
    q: ['How many', 'A count of things, like items or customers.'],
    i: ['Percentage', 'How many out of every 100.'],
    x: ['Exchange rate', 'How much foreign money you get for £1.'],
    s: ['Sunlight', 'You earn it by showing you understand. It can’t be bought.']
  };
  const MARK = /\*\*(.+?)\*\*|\[\[(.+?)\]\]|\{([a-z]):([^|}]+)\|([^|}]*)(?:\|([^}]*))?\}/g;
  G.T = function (s) {
    if (s === undefined || s === null) return '';
    /* the joiner keeps a full stop or comma on the same line as the word before it */
    return String(s).replace(MARK, (m, b, k, kind, val, lab, why) => {
      if (b) return `<b>${G.T(b)}</b>`;
      if (k) { const [show, key] = k.split('|'); return `<button type="button" class="kw" data-w="${G.esc((key || show).toLowerCase())}">${show}</button>`; }
      return `<button type="button" class="n k-${kind}" data-k="${kind}" data-v="${G.esc(val)}" data-l="${G.esc(lab)}"${why ? ` data-why="${G.esc(why)}"` : ''}><b>${val}</b>${lab ? `<i>${lab}</i>` : ''}</button>`;
    }).replace(/(<\/button>(?:<\/b>)?)([,.:;!?’”)])/g, '$1&#8288;$2');
  };
  /* the same words and numbers, for use inside a button (nothing in it can be tapped by itself) */
  G.TF = s => G.T(s).replace(/<button type="button" class="(n k-|kw)/g, '<span class="$1').replace(/<\/button>/g, '</span>');
  G.plain = s => String(s || '').replace(MARK, (m, b, k, kind, val, lab) => b ? G.plain(b) : (k ? k.split('|')[0] : val + (lab ? ' ' + lab : '')));
  G.word = function (key) {
    key = key.toLowerCase();
    return G.words[key] || G.words[key.replace(/ies$/, 'y')] || G.words[key.replace(/(ch|sh|x|ss)es$/, '$1')] || G.words[key.replace(/s$/, '')] || null;
  };

  let popClose = null;
  G.pop = function (html) {
    G.unpop();
    const pop = document.getElementById('pop'), veil = G.h('<button type="button" class="veil" aria-label="Close"></button>');
    pop.innerHTML = html + '<button type="button" class="btn main">Got it</button>';
    pop.hidden = false; document.body.appendChild(veil);
    popClose = () => { pop.hidden = true; veil.remove(); popClose = null; };
    veil.onclick = popClose; G.$('.btn', pop).onclick = popClose;
    G.snd && G.snd('tick');
  };
  G.unpop = () => popClose && popClose();
  document.addEventListener('click', e => {
    const w = e.target.closest && e.target.closest('.kw'), n = e.target.closest && e.target.closest('button.n');
    if (w && !w.closest('.noexplain')) { const d = G.word(w.dataset.w); if (d) { e.stopPropagation(); G.pop(`<h3>${G.cap(w.dataset.w)}</h3><p>${d}</p>`); } }
    else if (n && !n.closest('.noexplain')) {
      const k = G.KIND[n.dataset.k] || ['', ''];
      e.stopPropagation();
      G.pop(`<h3 class="t-${n.dataset.k}">${n.dataset.v} ${n.dataset.l}</h3><p>${n.dataset.why ? n.dataset.why : ''}</p><p><b>${k[0]}</b> means: ${k[1].charAt(0).toLowerCase() + k[1].slice(1)}</p>`);
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') G.unpop(); });

  /* ---------------- drag and drop, with tap instead ----------------
     Every card can be dragged, or tapped and then the place tapped. If only one card is free, just tap the place.
     With one:true there is only one place to put things, so a single tap on the card is enough. */
  G.dnd = function (opts) {
    /* opts: root, cards() -> elements, spots() -> elements, drop(card, spot), pick(card) */
    let sel = null;
    const clear = () => { if (sel) sel.classList.remove('sel'); sel = null; opts.spots().forEach(s => s.classList.remove('hot')); };
    const choose = c => { clear(); sel = c; c.classList.add('sel'); opts.spots().forEach(s => s.classList.add('hot')); G.snd('tick'); opts.pick && opts.pick(c); };
    const hit = (x, y) => opts.spots().find(s => { const r = s.getBoundingClientRect(); return x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 14; });
    const live = c => c && c.isConnected && !c.disabled && !c.classList.contains('used');
    function bindCard(c) {
      if (c._dnd) return; c._dnd = true;
      c.addEventListener('pointerdown', e => {
        if (!live(c) || (e.button && e.button !== 0)) return;
        const r = c.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY;
        let fly = null, over = null; const id = e.pointerId;
        try { c.setPointerCapture(id); } catch (er) {}
        const move = ev => {
          if (ev.pointerId !== id) return;
          if (!fly && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 9) {
            fly = c.cloneNode(true); fly.classList.add('fly'); fly.classList.remove('sel'); fly.style.width = r.width + 'px'; fly.style.height = r.height + 'px'; document.body.appendChild(fly); c.classList.add('ghost'); clear(); G.snd('tick');
          }
          if (fly) { fly.style.left = ev.clientX - ox + 'px'; fly.style.top = ev.clientY - oy + 'px'; const h = hit(ev.clientX, ev.clientY); if (h !== over) { over && over.classList.remove('over'); h && h.classList.add('over'); over = h; } }
        };
        const up = ev => {
          if (ev.pointerId !== id) return;
          c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', cancel);
          if (fly) { fly.remove(); c.classList.remove('ghost'); over && over.classList.remove('over'); c._dragged = Date.now(); const h = hit(ev.clientX, ev.clientY); if (h && live(c)) opts.drop(c, h); }
        };
        const cancel = ev => { fly && fly.remove(); c.classList.remove('ghost'); over && over.classList.remove('over'); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', cancel); };
        c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', cancel);
      });
      c.addEventListener('click', e => { if (c._dragged && Date.now() - c._dragged < 350) return; if (!live(c)) return; e.stopPropagation(); if (opts.one) { clear(); opts.drop(c, opts.oneSpot ? opts.oneSpot() : opts.spots()[0]); } else if (sel === c) clear(); else choose(c); });
    }
    function bindSpot(s) {
      if (s._dnd) return; s._dnd = true;
      s.addEventListener('click', e => {
        const free = opts.cards().filter(live);
        let c = live(sel) ? sel : (free.length === 1 ? free[0] : null);
        if (c) { clear(); opts.drop(c, s); } else if (opts.empty) opts.empty(s);
        else G.toast('Tap a card first, then tap here.');
      });
    }
    const api = { refresh: () => { opts.cards().forEach(bindCard); opts.spots().forEach(bindSpot); }, clear };
    api.refresh();
    return api;
  };

  /* ---------------- little rewards ---------------- */
  G.toast = t => { G.$$('.toast').forEach(x => x.remove()); const e = G.h(`<div class="toast" role="status">${t}</div>`); document.body.appendChild(e); setTimeout(() => e.remove(), 2350); };
  G.coins = function (fromEl, n) {
    if (G.calm()) return;
    const to = G.$('.purse'); if (!to || !fromEl) return;
    const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
    for (let i = 0; i < Math.min(n, 6); i++) {
      const f = G.h(`<div class="flyc">${G.art('coin')}</div>`);
      f.style.left = a.left + a.width / 2 - 20 + (Math.random() * 60 - 30) + 'px'; f.style.top = a.top + a.height / 2 - 20 + 'px';
      document.body.appendChild(f);
      setTimeout(() => { f.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top - a.top - a.height / 2 + 14}px) scale(.45)`; f.style.opacity = .35; }, 40 + i * 70);
      setTimeout(() => f.remove(), 900 + i * 70);
    }
  };
  G.earn = function (n, el) {
    if (!n) return; G.S.jar += n; G.save(); G.coins(el, Math.ceil(n / 2)); G.snd('coin');
    const p = G.$('.purse'); if (p) { setTimeout(() => { p.querySelector('b').textContent = G.gbp(G.S.jar); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }, G.calm() ? 0 : 620); }
  };

  /* ---------------- content registration ---------------- */
  G.topic = function (t) {
    G.topics[t.id] = t;
    Object.keys(t.words || {}).forEach(k => { G.words[k.toLowerCase()] = t.words[k]; });
    Object.keys(t.formulas || {}).forEach(k => { G.formulas[k] = t.formulas[k]; });
    Object.keys(t.skills || {}).forEach(k => { if (G.skills[k]) (G.clash = G.clash || []).push(k); G.skills[k] = Object.assign({ id: k, topic: t.id }, t.skills[k]); });
    t.rounds.concat(t.caseStudy ? [t.caseStudy] : []).forEach(r => {
      r.topic = t.id;
      (r.nights || [r]).forEach((n, i, a) => {
        n.topic = t.id; n.round = r.id; n.roundName = r.name; n.part = i + 1; n.parts = a.length; n.isCase = !!r.isCase || r === t.caseStudy;
        const count = {};
        n.steps.forEach(s => { const ph = s.ph || 'learn'; count[ph] = (count[ph] || 0) + 1; s.key = s.id || ph + count[ph]; });
        G.nights[n.id] = n;
      });
    });
  };
})();
